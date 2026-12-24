# MIGRATION_LOG — Hooks mínimos en la base de FMS CEO

Este registro documenta **cada archivo base de FMS CEO modificado** y las líneas mínimas agregadas para conectar el mod **VFCEO — Venezuela Freestyle CEO**. Todo el código del mod reside de forma aislada en `src/mods/vfceo/`.

Al actualizar la rama `upstream` con una nueva versión oficial de FMS CEO, solo es necesario verificar o reaplicar estos hooks:

---

## 1. `index.html`
- **Hook 1 (`<head>`, título y hoja de estilos del mod):**
  - Se actualiza `<title>` a `VFCEO — Venezuela Freestyle CEO (Mod de FMS CEO)` y `theme-color` a `#6D071A`.
  - Se agrega `<link rel="stylesheet" href="src/mods/vfceo/ui/vfceo-theme.css">` justo antes de `</head>`.
- **Hook 2 (final de `<script>` y `<body>`):**
  - Se expone `window.__FMS_CORE__` en 1 línea al final del `<script>` base para conectar `state`, `REAL_PRESET`, `STYLE_PRESET`, `FACES`, `LEAGUES`, `STYLES`, `RB_EVENTS` y utilidades sin reescribir el motor original.
  - Se cargan los 3 scripts aislados del mod en orden justo antes de `</body>`:
    1. `<script src="src/mods/vfceo/data/vfceo-data-bundle.js"></script>`
    2. `<script src="src/mods/vfceo/logic/vfceo-engine.js"></script>`
    3. `<script src="src/mods/vfceo/ui/vfceo-ui.js"></script>`
  - No se reescribe ninguna función interna del motor de FMS CEO dentro de `index.html`; `vfceo-ui.js` y `vfceo-engine.js` se enganchan de forma no destructiva en tiempo de ejecución sobre `render`, `renderTopbar`, `renderMenu`, `renderView`, `renderRBEvent`, `generatePool`, `load` y `startSeason`.

## 2. `main.js`
- Título de ventana cambiado de `'FMS CEO'` a `'VFCEO — Venezuela Freestyle CEO'`.
- `backgroundColor` actualizado a `'#141114'` (fondo oscuro del tema vinotinto).
- `minWidth` reducido a `360` y `minHeight` a `540` para permitir pruebas y ventanas compactas responsive.

## 3. `package.json`
- `name`: `"vfceo"`, `productName`: `"VFCEO"`.
- `description`: menciona explícitamente que es un mod autorizado de FMS CEO por Medster (`@MedsterRM`).
- `build.files`: incluye `"src/mods/vfceo/**/*"` para que el ejecutable `.exe` empaquete todos los datos, lógica, estilos y assets del mod.
- `build.portable.artifactName`: `"VFCEO.exe"`.
- Scripts listos: `"start"`, `"build:win"`, `"build:win:nsis"`.

## 4. `manifest.webmanifest`
- Actualizado `name`, `short_name`, `background_color` (`#141114`), `theme_color` (`#6D071A`) y `orientation: "any"` para soporte PWA móvil en vertical y horizontal.

## 5. `sw.js`
- Versión de caché actualizada a `vfceo-v1.0.0` e inclusión de los archivos de `src/mods/vfceo/` en la lista `FILES` para funcionamiento offline en PWA.
