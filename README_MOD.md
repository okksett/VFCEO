# VFCEO — Venezuela Freestyle CEO (Mod autorizado de FMS CEO)

**VFCEO** es un mod comunitario autorizado de **FMS CEO** (creado por **Medster / @MedsterRM**), enfocado en el ecosistema real e histórico del freestyle venezolano, con modo **Red Bull CEO (Sandbox)**, **God Level**, transiciones históricas por temporada (`Red Bull VE → NSAP`), regionales por ciudad, jueces configurables y sección **In Memoriam**.

---

## Arquitectura aislada del mod

Todo el código, estilos, datos y recursos del mod viven aislados en `/src/mods/vfceo/`:

```text
src/mods/vfceo/
├── assets/
│   └── vfceo-logo.svg          # Identidad visual VFCEO (vinotinto, amarillo, azul y blanco)
├── data/
│   ├── venezuela.json          # Circuito Venezuela, eras, regionales, jueces y base de MCs
│   ├── credits.json            # Créditos permanentes al creador de FMS CEO, homenaje e In Memoriam
│   └── vfceo-data-bundle.js    # Cargador síncrono/asíncrono compatible con file://, Electron y PWA
├── logic/
│   └── vfceo-engine.js         # Eras (transitionSeason), pipelines (RSG directo), regionales, jueces, Red Bull CEO, God Level y balance de MCs
└── ui/
    ├── vfceo-theme.css         # Paleta vinotinto dominante + layout responsive / mobile-first
    └── vfceo-ui.js             # Selector de modos, confirmación manual de clasificados, casilla fija de créditos y modal In Memoriam
```

Los archivos base de FMS CEO (`index.html`, `main.js`, `package.json`, `manifest.webmanifest`, `sw.js`) solo reciben hooks mínimos documentados en [MIGRATION_LOG.md](MIGRATION_LOG.md).

---

## Flujo Git recomendado para recibir actualizaciones oficiales de FMS CEO

Para actualizar la base de FMS CEO cuando **Medster (@MedsterRM)** publique nuevas versiones sin perder el mod VFCEO:

1. **Rama `upstream`**: contiene únicamente la base limpia oficial de FMS CEO sin modificaciones del mod.
2. **Rama `main`**: contiene la base + `/src/mods/vfceo/` + los hooks mínimos listados en `MIGRATION_LOG.md`.

### Configuración inicial recomendada

```bash
git init
git checkout -b upstream
# (Commit inicial con la versión limpia de FMS CEO)
git checkout -b main
# (Commit con el mod VFCEO y los hooks mínimos)
```

### Cuando salga una actualización oficial de FMS CEO (ej. v1.3.0)

```bash
git checkout upstream
# Reemplaza los archivos oficiales de FMS CEO (index.html, main.js, build/, etc.)
git add .
git commit -m "upstream: FMS CEO v1.3.0"

git checkout main
git merge upstream
# Si hay conflicto, solo ocurrirá en los hooks mínimos listados en MIGRATION_LOG.md (5-8 líneas).
# Resuelve conservando los hooks de VFCEO y haz commit.
```

---

## Cómo ejecutar y compilar a `.exe` (Windows)

Requiere [Node.js](https://nodejs.org/) (v18 o superior):

```bash
npm install
npm start            # Abre VFCEO en ventana de escritorio (Electron)
npm run build:win    # Genera el ejecutable portable dist/VFCEO.exe
```

### Modo Web / PWA (móvil y navegador)

- Puedes abrir `index.html` directamente en Chrome/Edge/Firefox, o servir la carpeta en GitHub Pages / Netlify / Cloudflare Pages.
- La interfaz está adaptada con Flexbox y CSS Grid para funcionar tanto en pantallas de escritorio como en teléfonos en orientación vertical u horizontal.

---

## Créditos obligatorios

- **Motor y base original:** FMS CEO por **Medster ([@MedsterRM](https://x.com/MedsterRM))** — https://medsterrm.github.io/FMS_CEO/
- **Homenaje:** Formato FMS y **Misionero**.
- **In Memoriam:** Ardilla y Caprista (Q.E.P.D.) y todas las leyendas eternas del freestyle venezolano.
