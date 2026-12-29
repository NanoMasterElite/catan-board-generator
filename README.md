# SettlerLab — Mapas y Partidas (V7.5.0 · 6.ª Edición 2025)

![SettlerLab](https://img.shields.io/badge/App-SettlerLab-123E4C?style=flat-square)
![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg?style=flat-square)
![Vanilla JS](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![SVG](https://img.shields.io/badge/Render-SVG-FFB13B?style=flat-square&logo=svg&logoColor=white)

Un generador avanzado, determinista y 100 % offline de mapas para el juego de mesa Catán. Soporta las **5 expansiones oficiales de 6.ª edición (76 plantillas exactas)**: Juego Base, Navegantes (1–9 + **27 combinaciones oficiales con Mercaderes y Bárbaros**), Ciudades y Caballeros (con reglas oficiales combinadas con Navegantes y M&B), Mercaderes y Bárbaros (1–5 + **6 combinaciones internas** + variantes), Exploradores y Piratas (1–5, 2–6j), *Los Ayudantes de Catán* y *Entre Amigos*.

## ✨ Características Principales

* **Generación Procedimental Justa (CSP `v62`), Reglas Caseras y Fairness Score:** Solver bitmask con MRV dinámico, forward checking, orden determinista independiente del motor JS, preferencia estricta sobre candidatos relajados y presupuesto configurable; incluye presets (*Oficial / Equilibrado / Caótico*), **Equilibrar pips por recurso**, **reglas caseras opcionales** (*Desierto al centro*, *Tope ≤ 12 pips por vértice* y *Sin puerto 2:1 junto a su recurso*, codificadas en bits 18–20 de la semilla), **Fairness Score `0–100`**, desglose de **pips totales por recurso (y pesca `🐟`)** integrando **Lagos (`+6` pips) y Caladeros costeros** en `🎯 Pips`/Top 4 y evitando que un caladero comparta número con sus terrenos adyacentes.
* **76 Plantillas Oficiales 6.ª Ed. (compatibles ~95 % con 5.ª Ed.):** Marcos hexagonales exactos, losetas de río estrictamente rectas (estáticas y dinámicas), **Pista de la Llegada de los Bárbaros (8 casillas con barco bárbaro)** y **pieza del Comerciante (`+1 PV`)** renderizadas al activar Ciudades y Caballeros, metas de PV dinámicas, fichas dobles genéricas (`2/12`, `2/11`, `3/12`, `11/12`), caladeros de pesca en muescas "V", puertos oficiales o aleatorios, combinaciones oficiales **M&B + CyC**, **Navegantes + M&B** y **M&B + M&B**, y guía **5.ª vs. 6.ª Edición**.
* **UX de Armado Físico en Mesa, Asistente y Exportación:** Marco físico tipo rompecabezas con caché (sin `feDropShadow` repetidos ni `backdrop-filter` sobre el tablero), **capas perezosas (`Heatmap`/`Pips`)**, resaltado instantáneo sin rebuild para **leyenda y tiradas de dados (`2–12`)**, **barra de herramientas compacta** (controles secundarios plegados en **Más** bajo `1080 px` y targets táctiles `≥ 44 px`), **Modo Foco / Pantalla Completa (`Foco` / `F` / `Esc`)**, zoom `rAF` con indicador `%` (`0.65x`–`2.5x`), **rotación `60°` (`R`)** con contra-rotación, **Modo Armado por Pasos** (mostrando puertos impresos desde el Paso 1 en marco físico), **Asistente de Mesa (`Mesa`)** con orden serpiente `1→N→1` (aleatorio o manual reordenable), lanzador de 2 dados / mazo de 37 Cartas de Evento M&B / **modo manual para dados físicos (`2–12` + deshacer + autoguardado)** vinculado al registro de partidas y a la **Distribución Acumulada de Dados** en Estadísticas, **Temporizador opcional por turno (`60/90/120/180 s` o personalizado, `+30 s`, avance de jugador, aviso sonoro + vibración suave y atajos `Espacio`/`N` en Mesa, sincronizado también dentro de *Registrar Partida*)**, **Wake Lock**, **Tema Nocturno completo (`Oscuro`)**, **Modo Alto Contraste / Daltonismo** (*Okabe-Ito* con piezas del marco resaltadas), Top 4 vértices en capa `P`, exportación en **PNG proporcional**, **SVG vectorial**, **hoja de impresión / PDF** y **Tarjeta PNG de resultado de partida**.
* **Semillas Autocontenidas, Código QR e Historial Reciente:** Semillas compartibles `v62` (ej. `CATAN-62-XXXX:desierto4:3r`), botones para copiar semilla (`📋`), compartir enlace (`🔗 #seed=...`, con Web Share en móvil) o mostrar **Código QR en SVG (`📱`)** 100 % offline, historial de 12 mapas recientes y compatibilidad con semillas antiguas.
* **Edición Manual, Atajos y Accesibilidad:** Edición de terrenos, fichas, ladrón o intercambio con historial de 40 pasos (`Ctrl+Z`/`Ctrl+Y`), validación en vivo, protección de atajos (confirmación con `G` si hay ediciones, ignorados en modales, y toggle `⌨️ Atajos` WCAG 2.1.4), modal con `aria-modal`/trampa/preservación de foco, selector de color en `radiogroup` y cabeceras ordenables por teclado (`aria-sort`).
* **PWA Instalable, Seguridad, Multiidioma (`ES` / `EN`) y Sincronización Local-First (`Schema v4`):** `index.html` (`467` líneas), `styles.css` (compilado desde 5 archivos en `styles/`), `solver.worker.js` (Web Worker determinista minificado), `manifest.json`, `sw.js` con estrategia **Stale-While-Revalidate** (incluido en `www/` para Cloudflare Pages), cabeceras de seguridad/CSP sin `gstatic.com` en `_headers`, saneamiento estricto de `boardSnapshot`, IndexedDB + `localStorage` con sobres de revisión (`{ _catanEnv: 1, rev, data }`), transacciones atómicas (`tx.onabort`), importación todo-o-nada, sincronización entre pestañas (`BroadcastChannel`) y **sincronización multi-dispositivo opcional con cuenta (Firebase SDK local `vendor/firebase-sdk.js` Auth Google/Correo + Cloud Firestore `users/{uid}`)** con carga perezosa (0 tráfico en `file://` o sin cuenta), cola offline secuencial por `updatedAt`, propagación de tombstones, auto-sync de preferencias, visor/restauración de conflictos, reautenticación modal (`#reauthModalOverlay`), `firestore.rules` endurecidas y política de privacidad (`privacy.html`).
* **Preferencias Guardadas y Acceso Móvil / Android:** Recuerda tu última expansión, escenario, módulos, atajos y restricciones; soporte `env(safe-area-inset-*)`, manejo completo del botón *Atrás* nativo en Capacitor Android (`#editModal`, intercambio, edición, guía de armado, foco y modales), targets táctiles `≥ 44 px` bajo `(pointer: coarse)` y vista móvil sin desborde desde 320 px.
* **Registro de Partidas y Estadísticas con Gráficas:** Selector simplificado **Expansión/Reglas → Tableros compatibles**, **fotos de perfil locales de jugadores** (editor interactivo con arrastre, pinch táctil, rueda, zoom `1×–3×`, rotación `90°` y reajuste de fotos ya guardadas en `192×192` sin metadatos EXIF en IndexedDB, nunca subidas a la nube, con inclusión opcional en respaldos JSON y tarjetas PNG), vista **📋 Tabla / 🃏 Tarjetas** (automática en móvil `≤ 640 px`) con controles táctiles `▼`/`▲`, **notas breves (`≤ 280` car.) y etiquetas rápidas de 1 toque** buscables en *Historial*, límites físicos reales en vivo y al guardar (**máx. 5 poblados, 4 piezas de ciudad incluyendo metrópolis, 3 metrópolis globales y 5 cartas PV de desarrollo**), auto-descuento `ciudades → poblados` en todos los escenarios y `metrópolis → ciudades` en CyC, columna `+ Esc.` / `± Esc.` estrictamente contextual, preservación de borrador, modo **⚡ Rápida / 📊 Detallada**, `+ Jugador rápido`, ganador exclusivo, **Historial filtrable con `🔁 Revancha` y `📥 CSV`**, filtros combinables, tabla con ordenamiento instantáneo en sitio y **exportación `📥 CSV` (Excel)**, **Perfil individual de Jugador** (rachas, **gráfica SVG de evolución `% Meta PV`**, mejor expansión, némesis, rival favorable y últimas partidas), `Tasa de Victoria` enfocada en ganadores, **Matriz Jugador × Color**, **Cara a cara** con historial de duelos recientes y respaldos JSON atómicos.

## 🧠 Arquitectura y Algoritmos

Construido en **Vanilla JavaScript (ES6+)** sin dependencias externas:

1. **Grafos Hexagonales:** Coordenadas axiales `(q, r)` para mapeo, geometría de marcos y adyacencia en `O(N)`.
2. **Backtracking & MRV:** Satisfacción de restricciones (CSP) para asignación de terrenos y fichas numéricas, más coordinación geométrica de puertos y caladeros.
3. **Renderizado Declarativo:** Motor de columnas (`COLUMNS`) para adaptar el registro de partidas a cada expansión y variante sin duplicar código.
4. **Migraciones Seguras:** Versionado de esquemas (`SCHEMA_VERSION`) con copias preventivas antes de migrar o reemplazar respaldos.

## 🚀 Cómo usar este proyecto (Local o como App PWA)

`index.html` es la única entrada y fuente de verdad del proyecto: carga el bundle compilado (`main_monolith_v6.js`) y las fuentes locales en `fonts/`, por lo que **no requiere Node.js ni servidor** y funciona **100 % sin conexión** con tipografía idéntica:

1. **Uso local (`file://`):** Clona este repositorio y abre `index.html` directamente en cualquier navegador moderno.
2. **Como App instalable (GitHub Pages / Cloudflare Pages / PWA):** Activa **GitHub Pages** en *Settings → Pages → Deploy from a branch → `main` / `(root)`* (o despliega `www/` generado con `bun run build:mobile`, que ya incluye `sw.js` y `_headers`) y abre la URL desde Android, iOS o escritorio para instalarla con el botón `Instalar App` (o *Compartir → Añadir a pantalla de inicio* en Safari iOS).
3. *(Opcional)*: Abre con `?debug` para ejecutar `validateTemplates()` en consola o `?selftest` para probar las 76 plantillas en el navegador.

## 🧩 Estructura del Proyecto y Compilación

```text
catan-board-generator/
├── index.html                      # Fuente de verdad HTML (467 L) y entrada offline/PWA/Capacitor
├── styles.css                      # CSS compilado desde styles/ (no editar a mano)
├── styles/                         # 5 hojas CSS modulares ordenadas por cascada
├── main_monolith_v6.js             # Bundle autogenerado desde src/ (32 módulos, no editar a mano)
├── solver.worker.js                # Web Worker puro y minificado del solver (12 módulos)
├── vendor/firebase-sdk.js          # Firebase SDK v11 local tree-shaken (carga perezosa, sin CDN)
├── manifest.json                   # Web App Manifest (PWA standalone)
├── sw.js                           # Service Worker offline (SWR + precaché de app, worker, CSS, Firebase local, privacy.html, fuentes e iconos)
├── _headers                        # Cabeceras HTTP de caché y seguridad (CSP sin gstatic.com, worker-src 'self', HSTS, X-Frame-Options)
├── privacy.html                    # Política de privacidad (precacheadas offline)
├── firestore.rules                 # Reglas de seguridad Firestore endurecidas por propietario (users/{uid})
├── firebase.json                   # Configuración de Firebase Firestore
├── icons/                          # Iconos propios SVG y PNG (192, 512, maskable, Apple)
├── fonts/                          # Fuentes variables locales Fraunces e Inter (.woff2)
├── LICENSE                         # Licencia GNU GPLv3 (GPL-3.0-or-later)
├── package.json                    # Metadatos npm, versión 7.5.0 y scripts Capacitor/Android
├── capacitor.config.json           # Configuración Capacitor 6 (com.nanomasterelite.settlerlab)
├── android/                        # Proyecto nativo Android (Gradle, iconos adaptativos y splash screens)
├── AUDIT.md                        # Auditoría integral (hallazgos resueltos y fase técnica futura)
├── CHANGELOG.md                    # Historial detallado de cambios
├── ROADMAP.md                      # Análisis de mejoras de producto y próximos pasos
├── src/
│   ├── config/constants.js         # Reglas, metadatos, colores, PRNG y familias
│   ├── state/appState.js           # Estado compartido de UI y sesión
│   ├── i18n/i18n.js                # Diccionarios y traductores ES / EN (0 dependencias)
│   ├── engine/
│   │   ├── geometry.js             # Coordenadas axiales, adyacencia y marcos
│   │   ├── ports.js                # Puertos oficiales, piezas impresas del marco y patrones
│   │   ├── fisheries.js            # Caladeros de pesca en muescas "V"
│   │   └── solver.js               # Motor CSP, ladrón inicial, validación y generación
│   ├── templates/
│   │   ├── base.js                 # Catán Básico (3–4 y 5–6 jugadores)
│   │   ├── seafarers.js            # Navegantes 6.ª ed. (Escenarios 1–9)
│   │   ├── traders_barbarians.js   # Mercaderes y Bárbaros (Escenarios 1–5 + 6 combos internos)
│   │   ├── seafarers_tb.js         # Combinaciones oficiales Navegantes + M&B (27 plantillas 3–4j)
│   │   ├── explorers_pirates.js    # Exploradores y Piratas 6.ª ed. (Escenarios 1–5, 2–6j)
│   │   ├── normalize.js            # Normalización de regiones
│   │   └── index.js                # Registro unificado BOARD_TEMPLATES (76 plantillas)
│   ├── renderer/svg.js             # Render SVG por capas (<g id="layer-*">), CyC, zoom/pan rAF y tooltips
│   ├── storage/
│   │   ├── nativeBridge.js         # Puente nativo Capacitor Android (háptica, compartir, Auth y botón Atrás; no-op en web)
│   │   ├── persistence.js          # IndexedDB + localStorage con sobres de revisión, outbox, tombstones y migraciones
│   │   ├── avatars.js              # Avatares locales privados (sin EXIF, recorte/zoom/rotación 90°)
│   │   ├── backup.js               # Exportación, importación y vista de respaldos JSON
│   │   ├── firebaseClient.js       # Adaptador perezoso de Firebase SDK local (0 red en file://)
│   │   └── cloudSync.js            # Motor Local-First (outbox, delta pull, reconciliación adaptativa y conflictos)
│   ├── ui/
│   │   ├── boardEditor.js          # Edición manual, historial Deshacer/Rehacer, modal accesible e intercambio
│   │   ├── cloudUi.js              # Tarjeta de sincronización Local vs. Nube y modal de inicio de sesión
│   │   ├── qr.js                   # Generador QR ISO/IEC 18004 puro en SVG (0 dependencias) y modal QR
│   │   ├── tabletop.js             # Asistente de mesa (sorteo serpiente, dados 2d6/CyC, mazo 37 cartas M&B y temporizador)
│   │   ├── mapgen.js               # Controles del generador, Web Worker async, modo foco, leyenda y tiradas (2–12)
│   │   ├── statsPlayers.js         # Jugadores (editor interactivo de foto), grupos y contexto de puntuación
│   │   ├── statsNewGame.js         # Formulario de registro y edición de partidas (Tabla / Tarjetas)
│   │   ├── statsHistory.js         # Historial filtrable y Tarjeta PNG compartible
│   │   ├── statsMetrics.js         # Métricas, gráficas SVG, Matriz, Cara a Cara y exportación CSV
│   │   └── stats.js                # Vista agregada de Estadísticas, perfil individual de jugador y listeners
│   └── main.js                     # Autodiagnóstico, PWA, sincronización entre pestañas e inicialización
├── scripts/
│   ├── build.js                    # Compilador (--check, --standalone, --mobile, CSS, worker y Firebase local con esbuild)
│   ├── firebase-sdk-entry.js       # Entry point tree-shaken para vendor/firebase-sdk.js
│   └── serve_local.js              # Servidor HTTP local ligero (puerto 4173) para probar nube/PWA en local
└── tests/
    ├── run_all.js                  # Ejecuta las 8 verificaciones en orden
    ├── determinism.test.js         # Huellas deterministas v62 (76 plantillas / 79 casos), semillas y snapshots
    ├── edit.test.js                # Edición manual, capas perezosas, validación en vivo, perfil y Deshacer/Rehacer
    ├── persistence.test.js         # Sobres de revisión, fallos inyectados IDB/LS, avatares locales, migraciones y presupuesto CSP
    ├── sync.test.js                # Sincronización Local-First (2 dispositivos, merge, offline/tombstones, conflictos y reglas)
    ├── selftest.js                 # validateTemplates() + generación de las 76 plantillas
    ├── columns.test.js             # Reglas de expansiones, contextos de escenario y columnas de estadísticas
    └── browser.e2e.js              # Pruebas E2E en navegador real (1440 / 390 / 320 px + SW offline vía CDP)
```

Después de editar archivos en `src/`, recompila y verifica con:
```bash
node scripts/build.js               # Recompila main_monolith_v6.js, styles.css, solver.worker.js, vendor/firebase-sdk.js y sw.js
node scripts/build.js --standalone  # Genera dist/Generador_CATAN_Movil_TodoEnUno.html (dist/ está en .gitignore)
node scripts/build.js --mobile      # Sincroniza www/ para Capacitor Android (www/ está en .gitignore)
bun run cap:sync                    # Ejecuta build --mobile + bun x cap sync android
bun run android:apk                 # Compila APK debug (android/app/build/outputs/apk/debug/app-debug.apk)
bun run android:apk:release         # Compila APK release firmado (android/app/build/outputs/apk/release/app-release.apk)
bun run android:aab                 # Compila AAB release firmado (android/app/build/outputs/bundle/release/app-release.aab)
bun run test                        # Ejecuta las 8 suites (bundle, huellas, edición, persistencia, sync, selftest, columnas y E2E)
```

## 🧭 Compatibilidad con 5.ª Edición (2015–2024)

Todas las plantillas están verificadas contra los reglamentos de **6.ª edición (2025)**, pero son ~95 % compatibles con cajas de **5.ª edición**:
- **Catán Básico / 5–6j:** En 6.ª ed. los puertos vienen impresos en las piezas del marco: usa *Marco oficial* o *Barajar piezas*. Si tu caja antigua trae fichas de puerto sueltas, puedes mezclarlas manualmente sobre las posiciones mostradas.
- **Navegantes:** Si en tu edición el pirata inicia en mar abierto (en vez del marco exterior), colócalo en una casilla de mar; usa *Puertos aleatorios* si tu caja trae puertos sueltos.
- **Mercaderes y Bárbaros / CyC / E&P:** Los componentes son equivalentes en mesa (los carromatos grises de 6.ª ed. equivalen a los camellos/caravanas de 5.ª ed.).

## 🔮 Estado del Proyecto
- [x] Plantillas exactas de 6.ª edición (2025) para las 5 expansiones y sus combinaciones oficiales M&B + CyC / Navegantes / M&B (76 escenarios, 0 `approximate`, 0 `dataWarning`).
- [x] Arquitectura modular en `src/` con compilador sin dependencias (`scripts/build.js`) y versión todo-en-uno para móvil.
- [x] Capas SVG semánticas (`<g id="layer-...">`), zoom centrado, experiencia móvil y columna fija en registro/estadísticas.
- [x] Puertos oficiales vs. aleatorios por patrones, caladeros en muescas "V", variabilidad de islotes y variantes (*Entre Amigos*, M&B y *Los Ayudantes de Catán*).

## 📄 Licencia

El código fuente de **SettlerLab** se distribuye bajo la licencia **GNU General Public License v3.0 or later (`GPL-3.0-or-later`)** — consulta el archivo [LICENSE](LICENSE). Como titular único de los derechos de autor, es posible publicar futuras versiones bajo otra licencia o licencia dual si se requiere (las copias ya distribuidas conservan la licencia con la que fueron publicadas).

*SettlerLab es una herramienta complementaria independiente y no oficial, no afiliada ni respaldada por CATAN GmbH, CATAN Studio ni Asmodee. «CATAN» es marca registrada de CATAN GmbH.*

Consulta el historial completo en [CHANGELOG.md](CHANGELOG.md).
