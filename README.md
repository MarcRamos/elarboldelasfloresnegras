# 🌑 El Árbol de las Flores Negras - Web de la trilogía

Web promocional de la trilogía de fantasía oscura *El Árbol de las Flores Negras*, de Marc Ramos Bruach.

## 🏗️ Estructura del proyecto

- `index.html` - Página principal: hero, galería de portadas que abre cada libro a pantalla completa (`<dialog>`) y contenido extra
- `assets/` - CSS, JS e imágenes
- `sw.js.njk` - Plantilla del service worker
- `favicon_io/` - Iconos

## 🚀 Desarrollo con 11ty

El proyecto usa [Eleventy (11ty)](https://www.11ty.dev/) para copiar los assets estáticos y generar el service worker.

### Instalación

```bash
npm install
```

### Ver la web en local

```bash
npm start
```

Abre <http://localhost:8080/> (si el puerto está ocupado, la terminal muestra cuál usa). La página se recarga al guardar cambios. Para parar el servidor: `Ctrl+C`.

La web carga `style.min.css`: después de editar `assets/css/style.css`, ejecuta `npm run minify:css` para ver los cambios. El hook de pre-commit también lo regenera al hacer commit.

Si sigues viendo una versión antigua, es la caché del service worker: recarga con `Ctrl+Shift+R`.

### Comandos disponibles

- `npm run build` - Genera el sitio en `_site/`
- `npm run serve` - Inicia servidor de desarrollo con live reload
- `npm start` - Igual que `serve`
- `npm run minify:css` - Regenera `style.min.css` a partir de `style.css`

## 🛠️ Herramientas adicionales

- `tools/optimize-images.py` - Genera variantes WebP responsivas (480w/768w/1200w)

## 🚢 Despliegue

El sitio es estático. `npm run build` genera `_site/` y el workflow de GitHub Actions lo publica en AWS S3 + CloudFront (`.github/workflows/deploy.yml`).
