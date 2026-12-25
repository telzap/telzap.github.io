# Página web de TelZap

Para verla, haz doble clic en `index.html`.

## Antes de mostrarla al cliente
Abre `js/config.js` y completa el WhatsApp, el teléfono y el correo. Es el único lugar donde se cambian.

## Qué hay en cada archivo
- `index.html`: los textos y las secciones
- `css/estilos.css`: el diseño. Los colores están en las primeras líneas
- `js/config.js`: los datos de contacto
- `js/app.js`: el menú, el plano, el mapa y el formulario
- `img/` y `fonts/`: imágenes y tipografía (Archivo, de uso libre)

## Subirla a GitHub Pages (gratis)
1. En github.com crea un repositorio público, por ejemplo `telzap`.
2. Entra a "uploading an existing file" y arrastra **todo lo que hay dentro** de esta carpeta, incluidas las subcarpetas. Luego "Commit changes".
3. En Settings > Pages elige "Deploy from a branch", rama `main`, carpeta `/ (root)`, y guarda.
4. En unos minutos queda en `https://TU-USUARIO.github.io/telzap/`.

## Al pasarla al dominio .cl
1. En `index.html` borra la línea `<meta name="robots" content="noindex">`. Mientras esté, Google no muestra la página.
2. En la línea `og:image` pon la dirección completa, por ejemplo `https://midominio.cl/img/compartir.jpg`, para que salga la foto al compartir el enlace.
