// =====================================================================
// CLOSET — código compartido por todas las páginas
//   index.html       → landing (página de inicio)
//   combinador.html  → combinador de outfits
//   favoritos.html   → mis outfits favoritos
// Las prendas y outfits se guardan en el navegador (localStorage), así
// no se pierden al cambiar de página ni al recargar.
// =====================================================================

const PAGE = document.body.dataset.page || 'inicio';

// ---------------------------------------------------------------------
// DATOS Y GUARDADO
// ---------------------------------------------------------------------
const STORAGE_KEYS = {
    wardrobe: 'closet.wardrobe.v1',
    outfits: 'closet.outfits.v1',
    current: 'closet.current.v1'
};

const PLACEHOLDER_IMG = 'https://placehold.co/400x300/FADCC8/0E233A?text=Prenda';

const DEFAULT_WARDROBE = {
    top: [
        { id: 't1', name: 'Blazer Beige', img: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=500&q=80' },
        { id: 't2', name: 'Playera Blanca Básica', img: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=500&q=80' },
        { id: 't3', name: 'Suéter Tejido Pastel', img: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=500&q=80' },
        { id: 't4', name: 'Camisa Azul Cielo', img: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=500&q=80' }
    ],
    bottom: [
        { id: 'b1', name: 'Mom Jeans Clásicos', img: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=500&q=80' },
        { id: 'b2', name: 'Falda Midi Plisada', img: 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=500&q=80' },
        { id: 'b3', name: 'Pantalón Sastre Crema', img: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=500&q=80' }
    ],
    shoes: [
        { id: 's1', name: 'Tenis Blancos', img: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=500&q=80' },
        { id: 's2', name: 'Botines Negros', img: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=500&q=80' },
        { id: 's3', name: 'Mocasines Clásicos', img: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=500&q=80' }
    ]
};

const DEFAULT_OUTFITS = [
    { id: 1, title: 'Look Casual de Oficina', top: 't1', bottom: 'b1', shoes: 's1', createdAt: '2026-11-20' },
    { id: 2, title: 'Tarde Pastel Primavera', top: 't3', bottom: 'b2', shoes: 's3', createdAt: '2026-11-28' }
];

const CATEGORIES = ['top', 'bottom', 'shoes'];
const CAT_LABELS = { top: 'Top', bottom: 'Bottom', shoes: 'Calzado' };
const CAT_NAMES = { top: 'Parte Superior (Top)', bottom: 'Parte Inferior (Bottom)', shoes: 'Calzado' };

function loadJSON(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
        return fallback;
    }
}

function saveJSON(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (e) {
        showToast('El navegador ya no tiene espacio para guardar más fotos');
        return false;
    }
}

let wardrobeData = loadJSON(STORAGE_KEYS.wardrobe, null) || JSON.parse(JSON.stringify(DEFAULT_WARDROBE));
let savedOutfits = loadJSON(STORAGE_KEYS.outfits, null) || JSON.parse(JSON.stringify(DEFAULT_OUTFITS));
let currentOutfit = loadJSON(STORAGE_KEYS.current, null) || { top: 't1', bottom: 'b1', shoes: 's1' };

// Con sesión iniciada los datos viven en Supabase (js/cloud.js), no en el navegador
function isCloud() { return !!(window.CLOUD && CLOUD.user); }
function saveWardrobe() { return isCloud() || saveJSON(STORAGE_KEYS.wardrobe, wardrobeData); }
function saveOutfits() { return isCloud() || saveJSON(STORAGE_KEYS.outfits, savedOutfits); }
function saveCurrent() { return saveJSON(STORAGE_KEYS.current, currentOutfit); }

function findGarment(cat, id) {
    const list = wardrobeData[cat] || [];
    return list.find(i => i.id === id) || { id, name: 'Prenda no disponible', img: PLACEHOLDER_IMG };
}

function currentIndex(cat) {
    const idx = (wardrobeData[cat] || []).findIndex(i => i.id === currentOutfit[cat]);
    return idx >= 0 ? idx : 0;
}

function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function refreshIcons() {
    if (window.lucide) lucide.createIcons();
}

// ---------------------------------------------------------------------
// ENCABEZADO, PIE DE PÁGINA Y VENTANAS (se insertan en cada página)
// ---------------------------------------------------------------------
function logoSvg(sizeClass) {
    return `
    <svg class="${sizeClass} w-auto" viewBox="0 0 385 118" fill="none" xmlns="http://www.w3.org/2000/svg">
        <text x="10" y="88" fill="#0E233A" font-family="'Cormorant Garamond', Georgia, serif" font-size="72" font-weight="600" letter-spacing="5">CLOSE</text>
        <g stroke="#0E233A" stroke-linecap="round" stroke-linejoin="round" fill="none">
            <path d="M294 26 C294 11, 316 10, 317 25 C318 35, 306 39, 306 47" stroke-width="5.2"/>
            <path d="M306 48 C293 38, 272 39, 272 51 C272 62, 290 59, 306 48 C322 38, 341 39, 341 51 C341 62, 322 59, 306 48 Z" stroke-width="4.8"/>
            <path d="M306 49 C297 72, 295 103, 305 104 C315 105, 314 73, 306 49 Z" stroke-width="5"/>
        </g>
    </svg>`;
}

// En la landing los enlaces internos son "#seccion"; en las demás páginas apuntan a index.html
const HOME = PAGE === 'inicio' ? '' : 'index.html';

const NAV_LINKS = [
    { href: `${HOME}#inicio`, label: 'Inicio', page: 'inicio' },
    { href: `${HOME}#como-funciona`, label: 'Cómo funciona' },
    { href: `${HOME}#funciones`, label: 'Funciones' },
    { href: 'combinador.html', label: 'Combinador', page: 'combinador', icon: 'layers' },
    { href: 'favoritos.html', label: 'Mis favoritos', page: 'favoritos', icon: 'heart' }
];

function navLinkHtml(link, mobile) {
    const active = link.page && link.page === PAGE && PAGE !== 'inicio';
    const base = mobile
        ? 'shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors'
        : 'inline-flex items-center gap-1.5 whitespace-nowrap transition-opacity';
    const state = mobile
        ? (active ? 'bg-navy-logo text-white' : 'bg-white/70 text-navy-logo')
        : (active ? 'px-3.5 py-1.5 rounded-full bg-white text-navy-logo shadow-sm' : 'hover:opacity-70');
    const icon = link.icon && !mobile ? `<i data-lucide="${link.icon}" class="w-4 h-4"></i>` : '';
    return `<a href="${link.href}" class="${base} ${state}"${active ? ' aria-current="page"' : ''}>${icon}${link.label}</a>`;
}

function renderSiteHeader() {
    const slot = document.getElementById('site-header');
    if (!slot) return;
    slot.outerHTML = `
    <header class="sticky top-0 z-40 bg-pastel-blue/95 backdrop-blur-md border-b border-navy-logo/10 shadow-sm">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3 sm:gap-4">
            <a href="${HOME}#inicio" class="flex items-center cursor-pointer shrink-0" aria-label="CLOSET Inicio">
                ${logoSvg('h-10 sm:h-12')}
            </a>
            <nav class="hidden lg:flex items-center gap-4 xl:gap-6 text-sm font-bold text-navy-logo">
                ${NAV_LINKS.map(l => navLinkHtml(l, false)).join('')}
            </nav>
            <div id="auth-area" class="flex items-center gap-2 sm:gap-3 shrink-0">
                <button type="button" onclick="openAuthModal('login')" class="whitespace-nowrap px-3.5 sm:px-4 py-2.5 rounded-full bg-pastel-mamey hover:bg-pastel-mamey-light text-navy-logo text-xs sm:text-sm font-bold border border-navy-logo/15 transition-all cursor-pointer">
                    <span class="sm:hidden">Entrar</span><span class="hidden sm:inline">Iniciar sesión</span>
                </button>
                <button type="button" onclick="openAuthModal('register')" class="whitespace-nowrap px-3.5 sm:px-5 py-2.5 rounded-full bg-navy-logo hover:bg-navy-soft text-white text-xs sm:text-sm font-semibold shadow-sm transition-all cursor-pointer">
                    Crear cuenta
                </button>
            </div>
        </div>
        <!-- Menú para celular -->
        <nav class="lg:hidden no-scrollbar flex items-center gap-2 overflow-x-auto px-4 pb-3 -mt-1">
            ${NAV_LINKS.map(l => navLinkHtml(l, true)).join('')}
        </nav>
    </header>`;
}

function renderSiteFooter() {
    const slot = document.getElementById('site-footer');
    if (!slot) return;
    slot.outerHTML = `
    <footer class="bg-pastel-blue border-t border-navy-logo/10 py-10 px-4 sm:px-6 lg:px-8">
        <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
            <a href="${HOME}#inicio" class="flex items-center cursor-pointer" aria-label="CLOSET">
                ${logoSvg('h-11')}
            </a>
            <p class="text-xs sm:text-sm font-medium text-navy-logo/85 text-center">
                © 2026 CLOSET · Guardarropa Digital & Portafolio de Outfits
            </p>
            <div class="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-bold text-navy-logo">
                <a href="${HOME}#inicio" class="hover:underline">Inicio</a>
                <a href="${HOME}#como-funciona" class="hover:underline">Cómo funciona</a>
                <a href="combinador.html" class="hover:underline">Combinador</a>
                <a href="favoritos.html" class="hover:underline">Mis favoritos</a>
            </div>
        </div>
        <!-- Enlaces legales -->
        <div class="max-w-7xl mx-auto mt-8 pt-6 border-t border-navy-logo/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-navy-logo/80">
            <nav class="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-semibold" aria-label="Información legal">
                <a href="privacidad.html" class="hover:underline">Aviso de Privacidad</a>
                <a href="terminos.html" class="hover:underline">Términos y Condiciones</a>
                <a href="cookies.html" class="hover:underline">Política de Cookies</a>
                <button type="button" onclick="openCookieSettings()" class="hover:underline cursor-pointer">Configurar cookies</button>
            </nav>
            <p class="text-center">Contacto: <a data-legal="email" data-legal-mailto class="underline"></a></p>
        </div>
    </footer>`;
}

// ---------------------------------------------------------------------
// DATOS LEGALES — ✏️ CAMBIA ESTOS DATOS POR LOS TUYOS antes de publicar.
// Se usan en el pie de página y en las páginas de Aviso de Privacidad,
// Términos y Condiciones y Política de Cookies.
// ---------------------------------------------------------------------
const LEGAL = {
    responsable: '[Tu nombre completo o razón social]',
    email: 'privacidad@tudominio.com',
    domicilio: '[Ciudad, Estado], México',
    sitio: 'CLOSET',
    actualizado: '9 de diciembre de 2026'
};

function fillLegalData() {
    document.querySelectorAll('[data-legal]').forEach(el => {
        const value = LEGAL[el.dataset.legal] || '';
        el.textContent = value;
        if (el.hasAttribute('data-legal-mailto')) el.href = `mailto:${value}`;
        // Resalta en amarillo lo que todavía no has llenado
        if (value.startsWith('[') || value.includes('tudominio.com')) el.classList.add('bg-yellow-200', 'px-1', 'rounded');
    });
}

// ---------------------------------------------------------------------
// AVISO DE COOKIES
// Hoy CLOSET solo usa almacenamiento necesario (tu sesión y tu clóset).
// Si algún día agregas Google Analytics u otra herramienta de medición,
// cárgala SOLO si hasCookieConsent('analytics') es verdadero.
// ---------------------------------------------------------------------
const COOKIE_KEY = 'closet.cookies.v1';

function getCookieConsent() {
    return loadJSON(COOKIE_KEY, null);
}

function hasCookieConsent(category) {
    const consent = getCookieConsent();
    return category === 'necessary' || !!(consent && consent[category]);
}

function saveCookieConsent(analytics) {
    localStorage.setItem(COOKIE_KEY, JSON.stringify({ necessary: true, analytics, date: new Date().toISOString() }));
    hideCookieBanner();
    hideModal('cookie-modal');
    showToast('Preferencias de cookies guardadas');
}

function acceptAllCookies() { saveCookieConsent(true); }
function rejectOptionalCookies() { saveCookieConsent(false); }
function saveCookieSettings() { saveCookieConsent(document.getElementById('cookie-analytics-toggle').checked); }

function hideCookieBanner() {
    const banner = document.getElementById('cookie-banner');
    if (banner) banner.remove();
}

function openCookieSettings() {
    closeLegalModal();
    const consent = getCookieConsent();
    document.getElementById('cookie-analytics-toggle').checked = !!(consent && consent.analytics);
    showModal('cookie-modal');
}

// ---------------------------------------------------------------------
// VENTANA FLOTANTE PARA TEXTOS LEGALES
// Los enlaces a privacidad.html, terminos.html y cookies.html se abren
// encima de la página actual, sin salir de ella. Las páginas completas
// siguen existiendo (sirven para buscadores o si alguien comparte el link).
// ---------------------------------------------------------------------
const LEGAL_PAGES = ['privacidad.html', 'terminos.html', 'cookies.html'];
const legalCache = {};

function renderLegalModal() {
    document.body.insertAdjacentHTML('beforeend', `
    <div id="legal-modal" onclick="if(event.target === this) closeLegalModal()" class="fixed inset-0 z-[80] hidden items-center justify-center p-3 sm:p-6 bg-navy-logo/50 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="legal-modal-title">
        <div class="bg-pastel-cream border-4 border-pastel-blue rounded-3xl max-w-3xl w-full max-h-[88vh] shadow-2xl flex flex-col overflow-hidden">
            <div class="flex items-center justify-between gap-3 px-5 sm:px-8 py-4 bg-white border-b border-border-soft">
                <div class="min-w-0">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-muted-slate">Información legal</span>
                    <h3 id="legal-modal-title" class="font-serif text-2xl sm:text-3xl font-bold text-navy-logo leading-tight truncate">Cargando…</h3>
                </div>
                <button type="button" onclick="closeLegalModal()" class="shrink-0 w-9 h-9 rounded-full bg-pastel-mamey text-navy-logo hover:bg-pastel-blue flex items-center justify-center transition-colors cursor-pointer" aria-label="Cerrar">
                    <i data-lucide="x" class="w-4 h-4"></i>
                </button>
            </div>
            <div id="legal-modal-body" class="legal overflow-y-auto px-5 sm:px-8 py-6"></div>
            <div class="px-5 sm:px-8 py-3 bg-white border-t border-border-soft flex items-center justify-between gap-3 text-xs">
                <span class="text-muted-slate">Toca fuera de esta ventana o presiona Esc para cerrarla.</span>
                <button type="button" onclick="closeLegalModal()" class="shrink-0 px-5 py-2 rounded-full bg-navy-logo hover:bg-navy-soft text-white font-semibold transition-colors cursor-pointer">Entendido</button>
            </div>
        </div>
    </div>`);
}

function isLegalModalOpen() {
    const modal = document.getElementById('legal-modal');
    return !!modal && modal.classList.contains('flex');
}

async function openLegalModal(page) {
    const title = document.getElementById('legal-modal-title');
    const body = document.getElementById('legal-modal-body');

    if (!legalCache[page]) {
        try {
            const res = await fetch(page);
            if (!res.ok) throw new Error(res.status);
            const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
            const article = doc.querySelector('article.legal');
            if (!article) throw new Error('sin contenido');
            legalCache[page] = { title: doc.querySelector('h1').textContent, html: article.innerHTML };
        } catch (e) {
            window.location.href = page; // si algo falla, abre la página normal
            return;
        }
    }

    title.textContent = legalCache[page].title;
    body.innerHTML = `<p class="text-xs" style="margin-bottom:1.25rem">Última actualización: <span data-legal="actualizado"></span></p>` + legalCache[page].html;
    fillLegalData();
    showModal('legal-modal');
    body.scrollTop = 0;
    document.body.style.overflow = 'hidden'; // evita que la página de atrás se mueva
    refreshIcons();
}

function closeLegalModal() {
    if (!isLegalModalOpen()) return;
    hideModal('legal-modal');
    document.body.style.overflow = '';
}

// Intercepta los clics en enlaces legales en todo el sitio
document.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    const page = link.getAttribute('href');
    if (!LEGAL_PAGES.includes(page) || `${PAGE}.html` === page) return;
    e.preventDefault();
    openLegalModal(page);
});

function renderCookieUI() {
    document.body.insertAdjacentHTML('beforeend', `
    <!-- VENTANA DE CONFIGURACIÓN DE COOKIES -->
    <div id="cookie-modal" onclick="if(event.target === this) hideModal('cookie-modal')" class="fixed inset-0 z-[70] hidden items-center justify-center p-4 bg-navy-logo/50 backdrop-blur-sm" role="dialog" aria-labelledby="cookie-modal-title">
        <div class="bg-pastel-cream border-4 border-pastel-blue rounded-3xl max-w-lg w-full p-7 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button type="button" onclick="hideModal('cookie-modal')" class="absolute top-5 right-5 w-8 h-8 rounded-full bg-pastel-mamey text-navy-logo hover:bg-pastel-blue flex items-center justify-center transition-colors cursor-pointer" aria-label="Cerrar">
                <i data-lucide="x" class="w-4 h-4"></i>
            </button>
            <span class="inline-block px-3 py-1 rounded-full bg-pastel-mamey text-[11px] font-bold uppercase tracking-wider text-navy-logo mb-2">Tu privacidad</span>
            <h3 id="cookie-modal-title" class="font-serif text-3xl font-bold text-navy-logo mb-2">Configurar cookies</h3>
            <p class="text-xs text-muted-slate mb-5">Elige qué tipos de cookies y almacenamiento local permites. Puedes cambiarlo cuando quieras desde el pie de página. <a href="cookies.html" class="underline font-semibold text-navy-logo">Más información</a></p>

            <div class="space-y-3">
                <div class="bg-white rounded-2xl p-4 border border-border-soft flex items-start justify-between gap-4">
                    <div>
                        <p class="text-sm font-bold text-navy-logo">Necesarias</p>
                        <p class="text-xs text-muted-slate mt-0.5">Hacen funcionar el sitio: mantener tu sesión, guardar tu clóset, tus outfits favoritos y esta misma elección. No se pueden desactivar.</p>
                    </div>
                    <span class="shrink-0 px-2.5 py-1 rounded-full bg-pastel-blue text-navy-logo text-[10px] font-bold">Siempre activas</span>
                </div>
                <label class="bg-white rounded-2xl p-4 border border-border-soft flex items-start justify-between gap-4 cursor-pointer">
                    <div>
                        <p class="text-sm font-bold text-navy-logo">Analíticas</p>
                        <p class="text-xs text-muted-slate mt-0.5">Nos ayudarían a entender, de forma agregada, cómo se usa CLOSET para mejorarlo. Actualmente no usamos ninguna.</p>
                    </div>
                    <input id="cookie-analytics-toggle" type="checkbox" class="shrink-0 mt-1 w-5 h-5 accent-[#0E233A] cursor-pointer">
                </label>
            </div>

            <div class="mt-6 flex flex-col sm:flex-row gap-3">
                <button type="button" onclick="rejectOptionalCookies()" class="flex-1 py-3 rounded-full bg-white hover:bg-pastel-mamey-light text-navy-logo text-sm font-bold border border-navy-logo/15 transition-colors cursor-pointer">Solo necesarias</button>
                <button type="button" onclick="saveCookieSettings()" class="flex-1 py-3 rounded-full bg-navy-logo hover:bg-navy-soft text-white text-sm font-semibold shadow-md transition-colors cursor-pointer">Guardar preferencias</button>
            </div>
        </div>
    </div>`);

    if (getCookieConsent()) return;

    document.body.insertAdjacentHTML('beforeend', `
    <!-- BANNER DE COOKIES (aparece hasta que eliges una opción) -->
    <div id="cookie-banner" class="fixed bottom-0 inset-x-0 z-[45] p-3 sm:p-5" role="region" aria-label="Aviso de cookies">
        <div class="max-w-5xl mx-auto bg-white border-2 border-pastel-blue rounded-3xl shadow-2xl shadow-navy-logo/20 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-6">
            <div class="flex items-start gap-3.5 flex-1">
                <div class="w-11 h-11 rounded-2xl bg-pastel-mamey-light text-navy-logo flex items-center justify-center shrink-0">
                    <i data-lucide="cookie" class="w-5 h-5"></i>
                </div>
                <div>
                    <p class="font-serif text-xl font-bold text-navy-logo leading-tight">Usamos cookies 🍪</p>
                    <p class="text-xs sm:text-sm text-muted-slate mt-1 leading-relaxed">
                        Utilizamos cookies y almacenamiento local necesarios para que CLOSET funcione, como mantener tu sesión y guardar tu clóset. Con tu permiso, también podríamos usar cookies analíticas para mejorar el sitio.
                        Consulta nuestra <a href="cookies.html" class="underline font-semibold text-navy-logo">Política de Cookies</a> y nuestro <a href="privacidad.html" class="underline font-semibold text-navy-logo">Aviso de Privacidad</a>.
                    </p>
                </div>
            </div>
            <div class="flex flex-col sm:flex-row gap-2.5 shrink-0">
                <button type="button" onclick="openCookieSettings()" class="px-5 py-3 rounded-full text-navy-logo text-xs sm:text-sm font-bold hover:bg-pastel-blue-light transition-colors cursor-pointer">Configurar</button>
                <button type="button" onclick="rejectOptionalCookies()" class="px-5 py-3 rounded-full bg-pastel-mamey hover:bg-pastel-mamey-light text-navy-logo text-xs sm:text-sm font-bold border border-navy-logo/15 transition-colors cursor-pointer">Solo necesarias</button>
                <button type="button" onclick="acceptAllCookies()" class="px-5 py-3 rounded-full bg-navy-logo hover:bg-navy-soft text-white text-xs sm:text-sm font-semibold shadow-md transition-colors cursor-pointer">Aceptar todas</button>
            </div>
        </div>
    </div>`);
}

function renderModals() {
    document.body.insertAdjacentHTML('beforeend', `
    <!-- MODAL DE AUTENTICACIÓN (LOGIN / REGISTRO) -->
    <div id="auth-modal" class="fixed inset-0 z-50 hidden items-center justify-center p-4 bg-navy-logo/50 backdrop-blur-sm">
        <div class="bg-pastel-cream border-4 border-pastel-blue rounded-3xl max-w-md w-full p-7 sm:p-8 shadow-2xl relative">
            <button type="button" onclick="closeAuthModal()" class="absolute top-5 right-5 w-8 h-8 rounded-full bg-pastel-mamey text-navy-logo hover:bg-pastel-blue flex items-center justify-center transition-colors cursor-pointer" aria-label="Cerrar">
                <i data-lucide="x" class="w-4 h-4"></i>
            </button>
            <div class="text-center mb-6">
                <div class="flex justify-center mb-2">${logoSvg('h-11')}</div>
                <h3 id="auth-modal-title" class="font-serif text-3xl font-bold text-navy-logo">Bienvenida de nuevo</h3>
                <p id="auth-modal-subtitle" class="text-xs text-muted-slate mt-1">Ingresa a tu guardarropa digital personal.</p>
            </div>
            <div class="grid grid-cols-2 gap-2 p-1 rounded-full bg-pastel-mamey-light mb-5">
                <button type="button" id="tab-login-btn" onclick="switchAuthMode('login')" class="py-2 rounded-full text-xs font-bold bg-white text-navy-logo shadow-sm transition-all cursor-pointer">Iniciar sesión</button>
                <button type="button" id="tab-register-btn" onclick="switchAuthMode('register')" class="py-2 rounded-full text-xs font-bold text-navy-logo/70 hover:text-navy-logo transition-all cursor-pointer">Crear cuenta</button>
            </div>
            <form onsubmit="handleAuthSubmit(event)" class="space-y-4">
                <div id="auth-name-field" class="hidden">
                    <label class="block text-xs font-bold text-navy-logo mb-1.5">Nombre completo</label>
                    <input id="auth-name-input" type="text" placeholder="Ej. Sofía Martínez" class="w-full px-4 py-3 rounded-xl bg-white border-2 border-pastel-blue/70 text-sm focus:outline-none focus:border-navy-logo">
                </div>
                <div>
                    <label class="block text-xs font-bold text-navy-logo mb-1.5">Correo electrónico</label>
                    <input id="auth-email-input" type="email" required autocomplete="email" placeholder="tu@correo.com" class="w-full px-4 py-3 rounded-xl bg-white border-2 border-pastel-blue/70 text-sm focus:outline-none focus:border-navy-logo">
                </div>
                <div>
                    <div class="flex items-center justify-between mb-1.5">
                        <label class="block text-xs font-bold text-navy-logo">Contraseña</label>
                        <button type="button" id="auth-forgot-btn" onclick="cloudForgotPassword()" class="text-[11px] font-semibold text-navy-logo underline cursor-pointer">¿Olvidaste tu contraseña?</button>
                    </div>
                    <input id="auth-password-input" type="password" required minlength="8" autocomplete="current-password" placeholder="Mínimo 8 caracteres" class="w-full px-4 py-3 rounded-xl bg-white border-2 border-pastel-blue/70 text-sm focus:outline-none focus:border-navy-logo">
                </div>
                <p id="auth-message" class="hidden text-xs font-semibold rounded-xl px-3.5 py-2.5" role="alert"></p>
                <!-- Aceptación de términos (solo al crear cuenta) -->
                <label id="auth-terms-field" class="hidden items-start gap-2.5 text-xs text-muted-slate leading-relaxed cursor-pointer">
                    <input id="auth-terms-input" type="checkbox" class="mt-0.5 w-4 h-4 shrink-0 accent-[#0E233A] cursor-pointer">
                    <span>He leído y acepto los <a href="terminos.html" class="underline font-semibold text-navy-logo">Términos y Condiciones</a> y el <a href="privacidad.html" class="underline font-semibold text-navy-logo">Aviso de Privacidad</a>, y consiento el tratamiento de mis datos personales.</span>
                </label>
                <p id="auth-login-legal" class="text-[11px] text-muted-slate text-center">
                    Al iniciar sesión aceptas nuestros <a href="terminos.html" class="underline">Términos</a> y nuestro <a href="privacidad.html" class="underline">Aviso de Privacidad</a>.
                </p>
                <button type="submit" id="auth-submit-btn" class="w-full py-3.5 rounded-full bg-navy-logo hover:bg-navy-soft text-white text-sm font-semibold shadow-md transition-all cursor-pointer">
                    Entrar a mi clóset
                </button>
            </form>
        </div>
    </div>

    <!-- MODAL DE SUBIR PRENDA (CÁMARA / GALERÍA) -->
    <div id="upload-modal" class="fixed inset-0 z-50 hidden items-center justify-center p-4 bg-navy-logo/50 backdrop-blur-sm">
        <div class="bg-pastel-cream border-4 border-pastel-mamey rounded-3xl max-w-md w-full p-7 sm:p-8 shadow-2xl relative">
            <button type="button" onclick="closeUploadModal()" class="absolute top-5 right-5 w-8 h-8 rounded-full bg-pastel-mamey text-navy-logo hover:bg-pastel-blue flex items-center justify-center transition-colors cursor-pointer" aria-label="Cerrar">
                <i data-lucide="x" class="w-4 h-4"></i>
            </button>
            <div class="mb-5">
                <span class="inline-block px-3 py-1 rounded-full bg-pastel-blue text-[11px] font-bold uppercase tracking-wider text-navy-logo mb-2">Digitalizador de Prendas</span>
                <h3 class="font-serif text-3xl font-bold text-navy-logo">Añadir prenda al clóset</h3>
                <p class="text-xs text-muted-slate mt-1">Toma una foto con tu cámara o selecciona una imagen de tu galería.</p>
            </div>
            <form onsubmit="handleGarmentUpload(event)" class="space-y-4">
                <div class="w-full h-44 rounded-2xl border-2 border-dashed border-navy-logo/30 bg-white overflow-hidden relative flex items-center justify-center">
                    <img id="upload-preview-img" src="" alt="Vista previa" class="hidden w-full h-full object-cover">
                    <div id="upload-placeholder" class="w-full h-full flex flex-col items-center justify-center text-center p-4">
                        <div class="w-11 h-11 rounded-full bg-pastel-mamey-light flex items-center justify-center text-navy-logo mb-2">
                            <i data-lucide="shirt" class="w-5 h-5"></i>
                        </div>
                        <span class="text-xs font-bold text-navy-logo">Elige cámara o galería para previsualizar</span>
                        <span class="text-[11px] text-muted-slate mt-1">PNG, JPG o WEBP</span>
                    </div>
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <button type="button" onclick="document.getElementById('garment-camera-input').click()" class="py-2.5 px-3 rounded-xl bg-pastel-mamey hover:bg-pastel-blue text-navy-logo text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer">
                        <i data-lucide="camera" class="w-4 h-4"></i><span>Usar Cámara</span>
                    </button>
                    <button type="button" onclick="document.getElementById('garment-gallery-input').click()" class="py-2.5 px-3 rounded-xl bg-pastel-blue hover:bg-pastel-mamey text-navy-logo text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer">
                        <i data-lucide="image" class="w-4 h-4"></i><span>Subir de Galería</span>
                    </button>
                </div>
                <input id="garment-camera-input" type="file" accept="image/*" capture="environment" onchange="previewUploadedFile(event)" class="hidden">
                <input id="garment-gallery-input" type="file" accept="image/*" onchange="previewUploadedFile(event)" class="hidden">
                <div>
                    <label class="block text-xs font-bold text-navy-logo mb-1.5">Nombre de la prenda</label>
                    <input id="garment-name-input" type="text" required maxlength="40" placeholder="Ej. Blusa Pastel Durazno" class="w-full px-4 py-3 rounded-xl bg-white border-2 border-pastel-blue/70 text-sm focus:outline-none focus:border-navy-logo">
                </div>
                <div>
                    <label class="block text-xs font-bold text-navy-logo mb-1.5">Categoría</label>
                    <select id="garment-category-input" class="w-full px-4 py-3 rounded-xl bg-white border-2 border-pastel-blue/70 text-sm font-medium text-navy-logo focus:outline-none focus:border-navy-logo">
                        <option value="top">Parte Superior (Top)</option>
                        <option value="bottom">Parte Inferior (Bottom)</option>
                        <option value="shoes">Calzado</option>
                    </select>
                </div>
                <button type="submit" class="w-full py-3.5 rounded-full bg-navy-logo hover:bg-navy-soft text-white text-sm font-semibold shadow-md transition-all inline-flex items-center justify-center gap-2 cursor-pointer">
                    <i data-lucide="plus-circle" class="w-4 h-4"></i><span>Agregar a mi clóset</span>
                </button>
            </form>
        </div>
    </div>

    <!-- MODAL DE ZOOM DE DETALLE DE PRENDA -->
    <div id="zoom-modal" onclick="if(event.target === this) closeZoomModal()" class="fixed inset-0 z-50 hidden items-center justify-center p-4 bg-navy-logo/65 backdrop-blur-sm">
        <div class="bg-pastel-cream border-4 border-pastel-blue rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl relative">
            <button type="button" onclick="closeZoomModal()" class="absolute top-5 right-5 z-10 w-9 h-9 rounded-full bg-pastel-mamey text-navy-logo hover:bg-pastel-blue flex items-center justify-center transition-colors cursor-pointer" aria-label="Cerrar zoom">
                <i data-lucide="x" class="w-4 h-4"></i>
            </button>
            <div class="mb-4 pr-10">
                <span id="zoom-category-badge" class="inline-block px-3 py-1 rounded-full bg-pastel-mamey text-[11px] font-bold uppercase tracking-wider text-navy-logo mb-1.5">Parte Superior</span>
                <h3 id="zoom-garment-title" class="font-serif text-2xl sm:text-3xl font-bold text-navy-logo">Prenda</h3>
            </div>
            <div id="zoom-image-container" onmousemove="handleZoomMove(event)" onclick="toggleZoomLock(event)" class="relative w-full h-80 sm:h-96 rounded-2xl overflow-hidden bg-white border-2 border-pastel-blue/70 cursor-zoom-in select-none">
                <img id="zoom-garment-img" src="" alt="Prenda ampliada" class="w-full h-full object-cover transition-transform duration-200 ease-out origin-center">
                <div class="absolute bottom-3 left-3 px-3 py-1.5 rounded-full bg-navy-logo/85 text-white text-[11px] font-medium flex items-center gap-1.5 pointer-events-none">
                    <i data-lucide="search" class="w-3.5 h-3.5 text-pastel-mamey"></i>
                    <span id="zoom-hint-text">Haz clic en la foto para hacer zoom 2x</span>
                </div>
            </div>
            <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
                <button type="button" onclick="toggleZoomLock()" class="px-4 py-2.5 rounded-full bg-pastel-blue hover:bg-pastel-mamey text-navy-logo text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer">
                    <i data-lucide="zoom-in" class="w-4 h-4"></i>
                    <span id="zoom-toggle-label">Activar Zoom 2x</span>
                </button>
                <button type="button" onclick="equipFromZoomModal()" class="flex-1 sm:flex-initial px-5 py-2.5 rounded-full bg-navy-logo hover:bg-navy-soft text-white text-xs sm:text-sm font-semibold shadow-sm transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer">
                    <i data-lucide="sparkles" class="w-4 h-4 text-pastel-mamey"></i>
                    <span>Equipar en el combinador</span>
                </button>
            </div>
        </div>
    </div>

    <!-- Notificación flotante -->
    <div id="toast-notification" class="fixed bottom-6 right-6 z-50 hidden items-center gap-2.5 px-5 py-3.5 rounded-full bg-navy-logo text-white text-xs font-semibold shadow-xl">
        <i data-lucide="sparkles" class="w-4 h-4 text-pastel-mamey"></i>
        <span id="toast-message">Acción completada</span>
    </div>`);
}

function showModal(id) {
    const modal = document.getElementById(id);
    if (modal) { modal.classList.remove('hidden'); modal.classList.add('flex'); }
}

function hideModal(id) {
    const modal = document.getElementById(id);
    if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
}

// Cerrar cualquier ventana con la tecla Escape
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        if (isLegalModalOpen()) { closeLegalModal(); return; }
        ['auth-modal', 'upload-modal', 'cookie-modal'].forEach(hideModal);
        closeZoomModal();
    }
});

// ---------------------------------------------------------------------
// CATÁLOGO "MI CLÓSET" (landing y combinador)
// ---------------------------------------------------------------------
let currentHeroFilter = 'all';

function renderHeroWardrobe() {
    const grid = document.getElementById('hero-wardrobe-grid');
    const badge = document.getElementById('wardrobe-total-badge');
    if (!grid) return;

    const total = CATEGORIES.reduce((n, c) => n + wardrobeData[c].length, 0);
    if (badge) badge.textContent = `${total} prendas`;

    const items = [];
    CATEGORIES.forEach(cat => {
        if (currentHeroFilter === 'all' || currentHeroFilter === cat) {
            wardrobeData[cat].forEach(item => items.push({ ...item, cat }));
        }
    });

    // En el combinador, al tocar una prenda se equipa; en la landing se abre el zoom
    const onCombinador = PAGE === 'combinador';

    grid.innerHTML = items.map(item => {
        const equipped = onCombinador && currentOutfit[item.cat] === item.id;
        const action = onCombinador ? `equipGarment('${item.cat}', '${item.id}')` : `openGarmentZoom('${item.cat}', '${item.id}')`;
        const hint = onCombinador ? 'Clic para equipar en el combinador' : 'Clic para ampliar y ver detalle';
        return `
        <button type="button" onclick="${action}" title="${hint}" class="group text-left bg-pastel-cream hover:bg-pastel-mamey-light rounded-2xl overflow-hidden border ${equipped ? 'border-navy-logo ring-2 ring-navy-logo/30' : 'border-border-soft hover:border-pastel-blue'} transition-all hover:-translate-y-0.5 ${onCombinador ? 'cursor-pointer' : 'cursor-zoom-in'}">
            <div class="relative h-28 w-full overflow-hidden bg-white">
                <img src="${item.img}" alt="${escapeHtml(item.name)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" onerror="this.src='${PLACEHOLDER_IMG}'">
                ${equipped
                    ? `<span class="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-navy-logo text-white text-[10px] font-bold">Puesto</span>`
                    : `<span class="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/90 text-navy-logo flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <i data-lucide="${onCombinador ? 'plus' : 'zoom-in'}" class="w-3.5 h-3.5"></i></span>`}
            </div>
            <div class="p-2.5 flex items-center justify-between gap-1.5">
                <span class="text-xs font-bold text-navy-logo truncate">${escapeHtml(item.name)}</span>
                <span class="px-2 py-0.5 rounded-full bg-pastel-mamey text-navy-logo text-[10px] font-bold shrink-0">${CAT_LABELS[item.cat]}</span>
            </div>
        </button>`;
    }).join('');

    refreshIcons();
}

function filterHeroWardrobe(category, btn) {
    currentHeroFilter = category;
    document.querySelectorAll('.hero-tab').forEach(tab => {
        tab.classList.remove('bg-pastel-blue');
        tab.classList.add('bg-pastel-mamey-light');
    });
    if (btn) {
        btn.classList.remove('bg-pastel-mamey-light');
        btn.classList.add('bg-pastel-blue');
    }
    renderHeroWardrobe();
}

// Equipa una prenda. Si no estás en el combinador, te lleva a él.
function equipGarment(cat, id) {
    currentOutfit[cat] = id;
    saveCurrent();
    if (PAGE !== 'combinador') {
        window.location.href = 'combinador.html';
        return;
    }
    updateCombinadorUI();
    renderHeroWardrobe();
    hideSavedBanner();
    const status = document.getElementById('hero-selection-status');
    const item = findGarment(cat, id);
    if (status) status.textContent = `Equipado: ${item.name}`;
    showToast(`"${item.name}" equipado`);
}

// ---------------------------------------------------------------------
// ZOOM DE DETALLE DE PRENDA
// ---------------------------------------------------------------------
let zoomedItemState = { cat: 'top', id: 't1' };
let isZoomLocked = false;

function openGarmentZoom(cat, id) {
    const item = findGarment(cat, id);
    zoomedItemState = { cat, id };
    isZoomLocked = false;

    const img = document.getElementById('zoom-garment-img');
    if (img) {
        img.src = item.img;
        img.style.transform = 'scale(1)';
        img.style.transformOrigin = 'center center';
    }
    document.getElementById('zoom-garment-title').textContent = item.name;
    document.getElementById('zoom-category-badge').textContent = CAT_NAMES[cat] || 'Prenda';
    updateZoomButtonState();
    showModal('zoom-modal');
    refreshIcons();
}

function openZoomFromSlot(cat) {
    openGarmentZoom(cat, wardrobeData[cat][currentIndex(cat)].id);
}

function closeZoomModal() {
    isZoomLocked = false;
    hideModal('zoom-modal');
}

// El zoom SOLO se activa con clic. Si haces clic en la foto, amplía justo
// en ese punto; mientras está ampliada, mover el cursor recorre la foto.
// Otro clic (o el botón) la regresa a su tamaño normal.
function toggleZoomLock(event) {
    isZoomLocked = !isZoomLocked;
    const img = document.getElementById('zoom-garment-img');
    if (img) {
        if (isZoomLocked) {
            img.style.transformOrigin = event ? zoomOriginFrom(event) : 'center center';
            img.style.transform = 'scale(2)';
        } else {
            img.style.transform = 'scale(1)';
            img.style.transformOrigin = 'center center';
        }
    }
    updateZoomButtonState();
}

function zoomOriginFrom(event) {
    const rect = document.getElementById('zoom-image-container').getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    return `${x}% ${y}%`;
}

function updateZoomButtonState() {
    const label = document.getElementById('zoom-toggle-label');
    const container = document.getElementById('zoom-image-container');
    if (label) label.textContent = isZoomLocked ? 'Restaurar vista (1x)' : 'Activar Zoom 2x';
    const hint = document.getElementById('zoom-hint-text');
    if (hint) hint.textContent = isZoomLocked ? 'Mueve el cursor para recorrer · clic para alejar' : 'Haz clic en la foto para hacer zoom 2x';
    if (container) {
        container.classList.toggle('cursor-zoom-out', isZoomLocked);
        container.classList.toggle('cursor-zoom-in', !isZoomLocked);
    }
}

// Solo mueve la vista cuando el zoom ya está activado por clic
function handleZoomMove(event) {
    if (!isZoomLocked) return;
    const img = document.getElementById('zoom-garment-img');
    if (img) img.style.transformOrigin = zoomOriginFrom(event);
}

function resetZoomLens() {
    if (isZoomLocked) return;
    const img = document.getElementById('zoom-garment-img');
    if (img) {
        img.style.transform = 'scale(1)';
        img.style.transformOrigin = 'center center';
    }
}

function equipFromZoomModal() {
    closeZoomModal();
    equipGarment(zoomedItemState.cat, zoomedItemState.id);
}

// ---------------------------------------------------------------------
// COMBINADOR DE OUTFITS (combinador.html)
// ---------------------------------------------------------------------
function updateCombinadorUI() {
    CATEGORIES.forEach(cat => {
        const item = wardrobeData[cat][currentIndex(cat)];
        const img = document.getElementById(`slot-${cat}-img`);
        const name = document.getElementById(`slot-${cat}-name`);
        if (img && name && item) {
            img.src = item.img;
            img.alt = item.name;
            name.textContent = item.name;
        }
    });
}

function hideSavedBanner() {
    const banner = document.getElementById('saved-outfit-banner');
    if (banner) { banner.classList.add('hidden'); banner.classList.remove('flex'); }
}

function cycleSlot(cat, dir) {
    const list = wardrobeData[cat];
    if (!list || list.length === 0) return;
    const next = (currentIndex(cat) + dir + list.length) % list.length;
    currentOutfit[cat] = list[next].id;
    saveCurrent();
    updateCombinadorUI();
    renderHeroWardrobe();
    hideSavedBanner();
}

function randomizeOutfit() {
    CATEGORIES.forEach(cat => {
        const list = wardrobeData[cat];
        currentOutfit[cat] = list[Math.floor(Math.random() * list.length)].id;
    });
    saveCurrent();
    updateCombinadorUI();
    renderHeroWardrobe();
    hideSavedBanner();
    showToast('¡Nueva combinación generada!');
}

async function saveCurrentOutfit() {
    const nameInput = document.getElementById('outfit-name-input');
    const typed = nameInput ? nameInput.value.trim() : '';
    let outfit = {
        id: Date.now(),
        title: (typed || `Look Combinado #${savedOutfits.length + 1}`).slice(0, 60),
        top: wardrobeData.top[currentIndex('top')].id,
        bottom: wardrobeData.bottom[currentIndex('bottom')].id,
        shoes: wardrobeData.shoes[currentIndex('shoes')].id,
        createdAt: new Date().toISOString().slice(0, 10)
    };
    if (isCloud()) {
        outfit = await cloudAddOutfit(outfit);
        if (!outfit) return;
        savedOutfits.unshift(outfit);
    } else {
        savedOutfits.unshift(outfit);
        if (!saveOutfits()) { savedOutfits.shift(); return; }
    }
    if (nameInput) nameInput.value = '';
    updatePortfolioCounter();
    const banner = document.getElementById('saved-outfit-banner');
    if (banner) { banner.classList.remove('hidden'); banner.classList.add('flex'); }
    showToast(`"${outfit.title}" guardado en tus favoritos`);
}

// Si la URL trae ?outfit=ID (desde favoritos), carga ese look en el combinador
function loadOutfitFromUrl() {
    const id = new URLSearchParams(window.location.search).get('outfit');
    if (!id) return;
    const found = savedOutfits.find(o => String(o.id) === id);
    if (!found) return;
    CATEGORIES.forEach(cat => { currentOutfit[cat] = found[cat]; });
    saveCurrent();
    history.replaceState(null, '', 'combinador.html');
    showToast(`"${found.title}" cargado en el combinador`);
}

function focusHeroCatalog() {
    const card = document.getElementById('hero-closet-card');
    if (!card) return;
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    card.classList.remove('highlight-pulse');
    void card.offsetWidth;
    card.classList.add('highlight-pulse');
}

// ---------------------------------------------------------------------
// MIS OUTFITS FAVORITOS (favoritos.html)
// ---------------------------------------------------------------------
function updatePortfolioCounter() {
    document.querySelectorAll('[data-outfit-count]').forEach(el => { el.textContent = savedOutfits.length; });
}

function formatDate(iso) {
    if (!iso) return '';
    const d = new Date(iso + 'T12:00:00');
    return d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
}

function renderFavorites() {
    const container = document.getElementById('favorites-grid');
    if (!container) return;

    if (savedOutfits.length === 0) {
        container.innerHTML = `
        <div class="col-span-full text-center py-16 px-6 bg-white rounded-3xl border-2 border-dashed border-pastel-blue">
            <div class="w-14 h-14 mx-auto rounded-full bg-pastel-mamey-light text-navy-logo flex items-center justify-center mb-4">
                <i data-lucide="heart" class="w-6 h-6"></i>
            </div>
            <p class="font-serif text-2xl font-bold text-navy-logo">Aún no tienes outfits favoritos</p>
            <p class="text-sm text-muted-slate mt-1 mb-6">Arma un look en el combinador y guárdalo para verlo aquí.</p>
            <a href="combinador.html" class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-navy-logo hover:bg-navy-soft text-white text-sm font-semibold shadow-md transition-all">
                <i data-lucide="layers" class="w-4 h-4"></i> Ir al combinador
            </a>
        </div>`;
        refreshIcons();
        return;
    }

    container.innerHTML = savedOutfits.map(outfit => {
        const pieces = CATEGORIES.map(cat => ({ cat, ...findGarment(cat, outfit[cat]) }));
        return `
        <article class="bg-white rounded-3xl p-4 border border-border-soft shadow-md hover:shadow-xl transition-shadow flex flex-col">
            <div class="grid grid-cols-3 gap-2 mb-4">
                ${pieces.map(p => `
                <button type="button" onclick="openGarmentZoom('${p.cat}', '${p.id}')" title="Ver ${escapeHtml(p.name)}" class="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-pastel-cream cursor-zoom-in">
                    <img src="${p.img}" alt="${escapeHtml(p.name)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" onerror="this.src='${PLACEHOLDER_IMG}'">
                    <span class="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-white/90 text-navy-logo text-[9px] font-bold">${CAT_LABELS[p.cat]}</span>
                </button>`).join('')}
            </div>
            <div class="flex items-start justify-between gap-2 mb-1">
                <h3 class="font-serif text-2xl font-bold text-navy-logo leading-tight">${escapeHtml(outfit.title)}</h3>
                <button type="button" onclick="renameOutfit('${outfit.id}')" class="shrink-0 p-1.5 rounded-full hover:bg-pastel-blue/60 text-navy-logo transition-colors cursor-pointer" aria-label="Cambiar nombre">
                    <i data-lucide="pencil" class="w-4 h-4"></i>
                </button>
            </div>
            <p class="text-xs text-muted-slate mb-1">${pieces.map(p => escapeHtml(p.name)).join(' · ')}</p>
            <p class="text-[11px] text-muted-slate/80 mb-4">${outfit.createdAt ? 'Guardado el ' + formatDate(outfit.createdAt) : ''}</p>
            <div class="mt-auto flex items-center gap-2">
                <a href="combinador.html?outfit=${outfit.id}" class="flex-1 text-center px-4 py-2.5 rounded-full bg-navy-logo hover:bg-navy-soft text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5">
                    <i data-lucide="layers" class="w-3.5 h-3.5"></i> Probar en el combinador
                </a>
                <button type="button" onclick="deleteSavedOutfit('${outfit.id}')" class="p-2.5 rounded-full bg-pastel-mamey-light hover:bg-red-100 text-navy-logo hover:text-red-700 transition-colors cursor-pointer" aria-label="Eliminar look">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
            </div>
        </article>`;
    }).join('');

    refreshIcons();
}

async function renameOutfit(id) {
    const outfit = savedOutfits.find(o => String(o.id) === String(id));
    if (!outfit) return;
    const name = prompt('Nuevo nombre para este outfit:', outfit.title);
    if (name === null || !name.trim()) return;
    const title = name.trim().slice(0, 60);
    if (isCloud() && !(await cloudRenameOutfit(outfit.id, title))) return;
    outfit.title = title;
    saveOutfits();
    renderFavorites();
    showToast('Nombre actualizado');
}

async function deleteSavedOutfit(id) {
    const outfit = savedOutfits.find(o => String(o.id) === String(id));
    if (!outfit || !confirm(`¿Eliminar "${outfit.title}" de tus favoritos?`)) return;
    if (isCloud() && !(await cloudDeleteOutfit(outfit.id))) return;
    savedOutfits = savedOutfits.filter(o => o !== outfit);
    saveOutfits();
    updatePortfolioCounter();
    renderFavorites();
    showToast('Look eliminado de tus favoritos');
}

// ---------------------------------------------------------------------
// SUBIR PRENDA (CÁMARA / GALERÍA)
// ---------------------------------------------------------------------
let tempUploadedImage = '';

function openUploadModal() { showModal('upload-modal'); }
function closeUploadModal() { hideModal('upload-modal'); }

// Reduce la foto (máx. 600 px) para que quepa en el almacenamiento del navegador
function shrinkImage(dataUrl, maxSize = 600) {
    return new Promise(resolve => {
        const img = new Image();
        img.onload = () => {
            const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', 0.8));
        };
        img.onerror = () => resolve(dataUrl);
        img.src = dataUrl;
    });
}

function previewUploadedFile(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async e => {
        tempUploadedImage = await shrinkImage(e.target.result);
        const img = document.getElementById('upload-preview-img');
        const placeholder = document.getElementById('upload-placeholder');
        if (img && placeholder) {
            img.src = tempUploadedImage;
            img.classList.remove('hidden');
            placeholder.classList.add('hidden');
        }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
}

async function handleGarmentUpload(event) {
    event.preventDefault();
    const nameInput = document.getElementById('garment-name-input');
    const cat = document.getElementById('garment-category-input').value;
    const name = (nameInput.value.trim() || 'Nueva Prenda').slice(0, 60);

    const fallbackImages = {
        top: 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?auto=format&fit=crop&w=500&q=80',
        bottom: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=500&q=80',
        shoes: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=500&q=80'
    };

    let garment = { id: `${cat[0]}${Date.now()}`, name, img: tempUploadedImage || fallbackImages[cat] };
    if (isCloud()) {
        const submit = event.submitter;
        if (submit) submit.disabled = true;
        garment = await cloudAddGarment(cat, garment);
        if (submit) submit.disabled = false;
        if (!garment) return;
        wardrobeData[cat].unshift(garment);
    } else {
        wardrobeData[cat].unshift(garment);
        if (!saveWardrobe()) { wardrobeData[cat].shift(); return; }
    }

    currentOutfit[cat] = garment.id;
    saveCurrent();
    renderHeroWardrobe();
    updateCombinadorUI();

    nameInput.value = '';
    tempUploadedImage = '';
    const img = document.getElementById('upload-preview-img');
    const placeholder = document.getElementById('upload-placeholder');
    img.src = '';
    img.classList.add('hidden');
    placeholder.classList.remove('hidden');

    closeUploadModal();
    showToast(`"${name}" añadida a tu clóset`);
}

// ---------------------------------------------------------------------
// INICIO DE SESIÓN / CREAR CUENTA (las cuentas reales están en js/cloud.js)
// ---------------------------------------------------------------------
function openAuthModal(mode = 'login') {
    switchAuthMode(mode);
    showModal('auth-modal');
}

function closeAuthModal() { hideModal('auth-modal'); }

function switchAuthMode(mode) {
    const isRegister = mode === 'register';
    const activeTab = document.getElementById(isRegister ? 'tab-register-btn' : 'tab-login-btn');
    const otherTab = document.getElementById(isRegister ? 'tab-login-btn' : 'tab-register-btn');
    document.getElementById('auth-name-field').classList.toggle('hidden', !isRegister);
    const terms = document.getElementById('auth-terms-field');
    terms.classList.toggle('hidden', !isRegister);
    terms.classList.toggle('flex', isRegister);
    document.getElementById('auth-terms-input').required = isRegister;
    document.getElementById('auth-login-legal').classList.toggle('hidden', isRegister);
    document.getElementById('auth-forgot-btn').classList.toggle('hidden', isRegister);
    document.getElementById('auth-password-input').autocomplete = isRegister ? 'new-password' : 'current-password';
    document.getElementById('auth-modal').dataset.mode = isRegister ? 'register' : 'login';
    showAuthMessage('');
    document.getElementById('auth-modal-title').textContent = isRegister ? 'Crea tu cuenta en CLOSET' : 'Bienvenida de nuevo';
    document.getElementById('auth-modal-subtitle').textContent = isRegister ? 'Comienza a digitalizar tus prendas y looks hoy.' : 'Ingresa a tu guardarropa digital personal.';
    document.getElementById('auth-submit-btn').textContent = isRegister ? 'Crear mi clóset' : 'Entrar a mi clóset';
    activeTab.classList.add('bg-white', 'text-navy-logo', 'shadow-sm');
    activeTab.classList.remove('text-navy-logo/70');
    otherTab.classList.remove('bg-white', 'text-navy-logo', 'shadow-sm');
    otherTab.classList.add('text-navy-logo/70');
}

function handleAuthSubmit(event) {
    event.preventDefault();
    if (window.cloudAuthSubmit) cloudAuthSubmit(event);
    else showAuthMessage('No pudimos conectar con el servidor. Revisa tu internet y recarga la página.', 'error');
}

function showAuthMessage(text, type = 'error') {
    const box = document.getElementById('auth-message');
    if (!box) return;
    box.textContent = text;
    box.className = `text-xs font-semibold rounded-xl px-3.5 py-2.5 ${type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-pastel-blue/60 text-navy-logo'}`;
    box.classList.toggle('hidden', !text);
}

// ---------------------------------------------------------------------
// NOTIFICACIÓN FLOTANTE
// ---------------------------------------------------------------------
let toastTimeout;
function showToast(message) {
    const toast = document.getElementById('toast-notification');
    const msg = document.getElementById('toast-message');
    if (!toast || !msg) return;
    msg.textContent = message;
    toast.classList.remove('hidden');
    toast.classList.add('flex');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.add('hidden');
        toast.classList.remove('flex');
    }, 3000);
}

// ---------------------------------------------------------------------
// ARRANQUE
// ---------------------------------------------------------------------
renderSiteHeader();
window.addEventListener("load", scrollMobileNavToActive);
renderSiteFooter();
renderModals();
renderCookieUI();
renderLegalModal();
fillLegalData();
if (PAGE === 'combinador') loadOutfitFromUrl();
renderHeroWardrobe();
updateCombinadorUI();
updatePortfolioCounter();
renderFavorites();
refreshIcons();

// En celular el menú se desliza de lado: centra la página en la que estás
function scrollMobileNavToActive() {
    const nav = document.querySelector('header nav.no-scrollbar');
    const active = nav && nav.querySelector('[aria-current="page"]');
    if (!active) return;
    nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
}
