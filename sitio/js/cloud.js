// =====================================================================
// CLOSET — Cuentas reales y guardado en la nube (Supabase)
// Se carga después de js/closet.js.
//   • Sin sesión: todo funciona como invitado (datos solo en este navegador).
//   • Con sesión: prendas, fotos y favoritos se guardan en tu cuenta y
//     aparecen en cualquier dispositivo donde entres.
// La clave de abajo es PÚBLICA por diseño (publishable key). La seguridad
// la ponen las reglas de la base de datos: cada usuario solo ve lo suyo.
// NUNCA pongas aquí la "secret key" ni la contraseña de la base de datos.
// =====================================================================

const SUPABASE_URL = 'https://iqslkvpcjoskuespcutm.supabase.co';
const SUPABASE_KEY = 'sb_publishable_iryGAxzCh1rsHk39vZH9mQ_yCU7g-Vi';
const PHOTO_BUCKET = 'prendas';
const SIGNED_URL_SECONDS = 60 * 60 * 24; // las fotos privadas se muestran con enlaces temporales

const CLOUD = { client: null, user: null };
window.CLOUD = CLOUD;

// ---------------------------------------------------------------------
// ARRANQUE
// ---------------------------------------------------------------------
function initCloud() {
    renderNewPasswordModal();
    if (!window.supabase) { renderAuthArea(); return; } // sin internet: modo invitado
    // Si llegó desde un correo de invitación, al entrar le pedimos crear su contraseña
    CLOUD.needsPassword = /type=invite/.test(window.location.hash);
    CLOUD.client = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    CLOUD.client.auth.onAuthStateChange((event, session) => {
        // setTimeout evita llamar a Supabase dentro del propio aviso (recomendación oficial)
        setTimeout(() => handleAuthChange(event, session), 0);
    });
}

async function handleAuthChange(event, session) {
    if (event === 'PASSWORD_RECOVERY' || (CLOUD.needsPassword && session)) {
        CLOUD.needsPassword = false;
        showModal('new-password-modal');
    }
    if (event === 'SIGNED_OUT') { window.location.reload(); return; }

    const user = session ? session.user : null;
    const changed = (user && user.id) !== (CLOUD.user && CLOUD.user.id);
    CLOUD.user = user;
    renderAuthArea();
    if (user && changed) await loadCloudData();
}

// ---------------------------------------------------------------------
// ENCABEZADO: botones de sesión
// ---------------------------------------------------------------------
function firstName() {
    const meta = (CLOUD.user && CLOUD.user.user_metadata) || {};
    const name = (meta.full_name || '').trim().split(/\s+/)[0];
    return name || (CLOUD.user ? CLOUD.user.email.split('@')[0] : '');
}

function renderAuthArea() {
    const area = document.getElementById('auth-area');
    if (!area) return;
    if (!CLOUD.user) {
        area.innerHTML = `
            <button type="button" onclick="openAuthModal('login')" class="whitespace-nowrap px-3.5 sm:px-4 py-2.5 rounded-full bg-pastel-mamey hover:bg-pastel-mamey-light text-navy-logo text-xs sm:text-sm font-bold border border-navy-logo/15 transition-all cursor-pointer">
                <span class="sm:hidden">Entrar</span><span class="hidden sm:inline">Iniciar sesión</span>
            </button>
            <button type="button" onclick="openAuthModal('register')" class="whitespace-nowrap px-3.5 sm:px-5 py-2.5 rounded-full bg-navy-logo hover:bg-navy-soft text-white text-xs sm:text-sm font-semibold shadow-sm transition-all cursor-pointer">
                Crear cuenta
            </button>`;
        return;
    }
    const name = firstName();
    area.innerHTML = `
        <span class="flex items-center gap-2 text-navy-logo" title="${escapeHtml(CLOUD.user.email)}">
            <span class="w-9 h-9 rounded-full bg-navy-logo text-white text-sm font-bold flex items-center justify-center uppercase">${escapeHtml(name.charAt(0))}</span>
            <span class="hidden sm:inline text-sm font-bold whitespace-nowrap">Hola, ${escapeHtml(name)}</span>
        </span>
        <button type="button" onclick="cloudSignOut()" class="whitespace-nowrap px-3.5 sm:px-4 py-2.5 rounded-full bg-white/80 hover:bg-white text-navy-logo text-xs sm:text-sm font-bold border border-navy-logo/15 transition-all cursor-pointer">
            <span class="sm:hidden">Salir</span><span class="hidden sm:inline">Cerrar sesión</span>
        </button>`;
}

// ---------------------------------------------------------------------
// INICIAR SESIÓN, CREAR CUENTA Y RECUPERAR CONTRASEÑA
// ---------------------------------------------------------------------
// Las páginas a las que regresan los correos de Supabase (deben estar
// permitidas en Supabase → Authentication → URL Configuration)
function returnUrl() {
    return window.location.origin + window.location.pathname;
}

function translateAuthError(error) {
    const messages = {
        invalid_credentials: 'Correo o contraseña incorrectos.',
        email_not_confirmed: 'Aún no confirmas tu correo. Revisa tu bandeja de entrada (y la de spam).',
        user_already_exists: 'Ya existe una cuenta con ese correo. Inicia sesión.',
        email_exists: 'Ya existe una cuenta con ese correo. Inicia sesión.',
        weak_password: 'La contraseña es muy débil. Usa al menos 8 caracteres con letras y números.',
        same_password: 'La nueva contraseña debe ser distinta a la anterior.',
        email_address_invalid: 'Ese correo no es válido.',
        over_email_send_rate_limit: 'Enviamos demasiados correos. Espera unos minutos e intenta de nuevo.',
        over_request_rate_limit: 'Demasiados intentos. Espera unos minutos e intenta de nuevo.',
        email_address_not_authorized: 'Por ahora no podemos enviar correos a esa dirección. Intenta más tarde.',
        signup_disabled: 'Por ahora no se pueden crear cuentas nuevas.'
    };
    return (error && messages[error.code]) || 'Algo salió mal. Revisa tu conexión e intenta de nuevo.';
}

async function cloudAuthSubmit() {
    if (!CLOUD.client) return showAuthMessage('No pudimos conectar con el servidor. Recarga la página.');
    const isRegister = document.getElementById('auth-modal').dataset.mode === 'register';
    const email = document.getElementById('auth-email-input').value.trim();
    const password = document.getElementById('auth-password-input').value;
    const fullName = document.getElementById('auth-name-input').value.trim().slice(0, 80);
    const button = document.getElementById('auth-submit-btn');
    const label = button.textContent;

    button.disabled = true;
    button.textContent = 'Un momento…';
    showAuthMessage('');
    try {
        if (isRegister) {
            const { data, error } = await CLOUD.client.auth.signUp({
                email,
                password,
                options: {
                    emailRedirectTo: returnUrl(),
                    data: { full_name: fullName, terms_accepted_at: new Date().toISOString() }
                }
            });
            if (error) throw error;
            if (data.session) {
                closeAuthModal();
                showToast('¡Tu cuenta está lista!');
            } else {
                showAuthMessage(`Te enviamos un correo a ${email}. Ábrelo y presiona el enlace para activar tu cuenta.`, 'ok');
            }
        } else {
            const { error } = await CLOUD.client.auth.signInWithPassword({ email, password });
            if (error) throw error;
            closeAuthModal();
            showToast('¡Bienvenida de nuevo!');
        }
        document.getElementById('auth-password-input').value = '';
    } catch (error) {
        showAuthMessage(translateAuthError(error));
    } finally {
        button.disabled = false;
        button.textContent = label;
    }
}

async function cloudForgotPassword() {
    const email = document.getElementById('auth-email-input').value.trim();
    if (!email) return showAuthMessage('Escribe tu correo arriba y vuelve a presionar "¿Olvidaste tu contraseña?".');
    if (!CLOUD.client) return showAuthMessage('No pudimos conectar con el servidor. Recarga la página.');
    const { error } = await CLOUD.client.auth.resetPasswordForEmail(email, { redirectTo: returnUrl() });
    if (error) return showAuthMessage(translateAuthError(error));
    showAuthMessage(`Si existe una cuenta con ${email}, te llegará un correo para crear una nueva contraseña.`, 'ok');
}

async function cloudSignOut() {
    if (CLOUD.client) await CLOUD.client.auth.signOut();
}

// Ventana para escribir la nueva contraseña (al abrir el enlace del correo)
function renderNewPasswordModal() {
    document.body.insertAdjacentHTML('beforeend', `
    <div id="new-password-modal" class="fixed inset-0 z-[90] hidden items-center justify-center p-4 bg-navy-logo/50 backdrop-blur-sm">
        <div class="bg-pastel-cream border-4 border-pastel-blue rounded-3xl max-w-md w-full p-7 sm:p-8 shadow-2xl">
            <h3 class="font-serif text-3xl font-bold text-navy-logo mb-1">Crea tu nueva contraseña</h3>
            <p class="text-xs text-muted-slate mb-5">Escribe una contraseña nueva de al menos 8 caracteres.</p>
            <form onsubmit="cloudSaveNewPassword(event)" class="space-y-4">
                <input id="new-password-input" type="password" required minlength="8" autocomplete="new-password" placeholder="Nueva contraseña" class="w-full px-4 py-3 rounded-xl bg-white border-2 border-pastel-blue/70 text-sm focus:outline-none focus:border-navy-logo">
                <p id="new-password-message" class="hidden text-xs font-semibold rounded-xl px-3.5 py-2.5 bg-red-50 text-red-700 border border-red-200"></p>
                <button type="submit" class="w-full py-3.5 rounded-full bg-navy-logo hover:bg-navy-soft text-white text-sm font-semibold shadow-md cursor-pointer">Guardar contraseña</button>
            </form>
        </div>
    </div>`);
}

async function cloudSaveNewPassword(event) {
    event.preventDefault();
    const password = document.getElementById('new-password-input').value;
    const { error } = await CLOUD.client.auth.updateUser({ password });
    if (error) {
        const box = document.getElementById('new-password-message');
        box.textContent = translateAuthError(error);
        box.classList.remove('hidden');
        return;
    }
    hideModal('new-password-modal');
    showToast('Contraseña actualizada');
}

// ---------------------------------------------------------------------
// CARGAR TU CLÓSET DESDE LA NUBE
// ---------------------------------------------------------------------
async function loadCloudData(alreadyImported = false) {
    const db = CLOUD.client;
    const [garmentsRes, outfitsRes] = await Promise.all([
        db.from('garments').select('id, name, category, image_path, image_url, created_at').order('created_at', { ascending: false }),
        db.from('outfits').select('id, title, top_id, bottom_id, shoes_id, created_at').order('created_at', { ascending: false })
    ]);
    if (garmentsRes.error || outfitsRes.error) {
        showToast('No pudimos cargar tu clóset. Recarga la página.');
        return;
    }

    // Primera vez con esta cuenta: pasamos lo que ya tenías en este navegador
    if (garmentsRes.data.length === 0 && !alreadyImported) {
        await importLocalCloset();
        return loadCloudData(true);
    }

    const paths = garmentsRes.data.filter(g => g.image_path).map(g => g.image_path);
    const photoUrls = {};
    if (paths.length) {
        const { data } = await db.storage.from(PHOTO_BUCKET).createSignedUrls(paths, SIGNED_URL_SECONDS);
        (data || []).forEach(s => { if (s.signedUrl) photoUrls[s.path] = s.signedUrl; });
    }

    wardrobeData = { top: [], bottom: [], shoes: [] };
    garmentsRes.data.forEach(g => {
        wardrobeData[g.category].push({
            id: g.id,
            name: g.name,
            img: g.image_url || photoUrls[g.image_path] || PLACEHOLDER_IMG,
            path: g.image_path
        });
    });
    savedOutfits = outfitsRes.data.map(o => ({
        id: o.id,
        title: o.title,
        top: o.top_id,
        bottom: o.bottom_id,
        shoes: o.shoes_id,
        createdAt: o.created_at.slice(0, 10)
    }));

    if (PAGE === 'combinador') loadOutfitFromUrl();
    renderHeroWardrobe();
    updateCombinadorUI();
    updatePortfolioCounter();
    renderFavorites();
}

// Copia el clóset de invitado (o el de ejemplo) a la cuenta recién creada
async function importLocalCloset() {
    const local = loadJSON(STORAGE_KEYS.wardrobe, null) || DEFAULT_WARDROBE;
    const localOutfits = loadJSON(STORAGE_KEYS.outfits, null) || DEFAULT_OUTFITS;
    const newIds = {};
    let order = 0;

    for (const cat of CATEGORIES) {
        for (const item of local[cat] || []) {
            const saved = await insertGarment(cat, item.name, item.img, Date.now() - (order++) * 1000);
            if (saved) newIds[item.id] = saved.id;
        }
    }

    const rows = localOutfits.map((o, i) => ({
        title: String(o.title).slice(0, 60),
        top_id: newIds[o.top] || null,
        bottom_id: newIds[o.bottom] || null,
        shoes_id: newIds[o.shoes] || null,
        created_at: new Date(Date.now() - i * 1000).toISOString()
    }));
    if (rows.length) await CLOUD.client.from('outfits').insert(rows);
    showToast('Guardamos tu clóset en tu cuenta');
}

// ---------------------------------------------------------------------
// GUARDAR CAMBIOS EN LA NUBE (los llama js/closet.js)
// ---------------------------------------------------------------------
async function insertGarment(cat, name, img, createdAtMs) {
    const db = CLOUD.client;
    let imagePath = null;
    let imageUrl = null;

    if (img && img.startsWith('data:')) {
        const blob = await (await fetch(img)).blob();
        imagePath = `${CLOUD.user.id}/${crypto.randomUUID()}.jpg`;
        const { error } = await db.storage.from(PHOTO_BUCKET).upload(imagePath, blob, { contentType: 'image/jpeg', upsert: false });
        if (error) return null;
    } else if (img && img.startsWith('https://images.unsplash.com/')) {
        imageUrl = img;
    } else {
        return null;
    }

    const row = { name: String(name).slice(0, 60), category: cat, image_path: imagePath, image_url: imageUrl };
    if (createdAtMs) row.created_at = new Date(createdAtMs).toISOString();
    const { data, error } = await db.from('garments').insert(row).select('id').single();
    if (error) {
        if (imagePath) await db.storage.from(PHOTO_BUCKET).remove([imagePath]);
        return null;
    }
    return { id: data.id, path: imagePath };
}

async function cloudAddGarment(cat, garment) {
    const saved = await insertGarment(cat, garment.name, garment.img);
    if (!saved) {
        showToast('No pudimos guardar la prenda. Intenta de nuevo.');
        return null;
    }
    return { id: saved.id, name: garment.name, img: garment.img, path: saved.path };
}

async function cloudAddOutfit(outfit) {
    const { data, error } = await CLOUD.client.from('outfits')
        .insert({ title: outfit.title, top_id: outfit.top, bottom_id: outfit.bottom, shoes_id: outfit.shoes })
        .select('id, created_at').single();
    if (error) {
        showToast('No pudimos guardar el outfit. Intenta de nuevo.');
        return null;
    }
    return { ...outfit, id: data.id, createdAt: data.created_at.slice(0, 10) };
}

async function cloudRenameOutfit(id, title) {
    const { error } = await CLOUD.client.from('outfits').update({ title }).eq('id', id);
    if (error) showToast('No pudimos cambiar el nombre. Intenta de nuevo.');
    return !error;
}

async function cloudDeleteOutfit(id) {
    const { error } = await CLOUD.client.from('outfits').delete().eq('id', id);
    if (error) showToast('No pudimos eliminar el outfit. Intenta de nuevo.');
    return !error;
}

initCloud();
