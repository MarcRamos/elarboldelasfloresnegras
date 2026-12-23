# 🌑 El Árbol de las Flores Negras - Web de la trilogía

Web promocional de la trilogía de fantasía oscura *El Árbol de las Flores Negras*, de Marc Ramos Bruach.

## 🏗️ Estructura del proyecto

- `index.html` - Página principal: hero y una sección a pantalla completa por libro
- `assets/` - CSS, JS e imágenes
- `sw.js.njk` - Plantilla del service worker
- `favicon_io/` - Iconos

## 🚀 Desarrollo con 11ty

El proyecto usa [Eleventy (11ty)](https://www.11ty.dev/) para copiar los assets estáticos y generar el service worker.

### Instalación

```bash
npm install
```

### Comandos disponibles

- `npm run build` - Genera el sitio en `_site/`
- `npm run serve` - Inicia servidor de desarrollo con live reload
- `npm start` - Igual que `serve`

## 🛠️ Herramientas adicionales

- `tools/optimize-images.py` - Genera variantes WebP responsivas (480w/768w/1200w)

## 🚢 Despliegue

El sitio es estático. `npm run build` genera `_site/` y el workflow de GitHub Actions lo publica en AWS S3 + CloudFront (`.github/workflows/deploy.yml`).
