# CLOSET — Guardarropa digital

Sitio web de CLOSET: organiza tus prendas, combina outfits y guarda tus favoritos.

## Estructura

```
sitio/            ← todo lo que se publica en internet
  index.html        Página de inicio
  combinador.html   Combinador de outfits
  favoritos.html    Mis outfits favoritos
  privacidad.html   Aviso de Privacidad
  terminos.html     Términos y Condiciones
  cookies.html      Política de Cookies
  404.html          Página de "no encontrado"
  js/closet.js      Funcionamiento compartido (menú, ventanas, datos legales)
  js/cloud.js       Cuentas reales y guardado en la nube (Supabase)
  css/closet.css    Estilos compartidos
.github/workflows/publicar-pagina.yml   Publica la carpeta sitio en GitHub Pages
```

## Publicar cambios

1. Edita los archivos de `sitio/`.
2. En **GitHub Desktop** escribe un resumen del cambio y presiona **Commit to main**.
3. Presiona **Push origin**. En 1–2 minutos la página se actualiza sola.

## Antes de lanzar

- Cambia tus datos legales en `sitio/js/closet.js` (sección `const LEGAL`).
