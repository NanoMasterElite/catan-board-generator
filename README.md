# Generador de Mapas de Catán (V6.2 · 6.ª Edición 2025)

![Catan](https://img.shields.io/badge/BoardGame-Catan-orange?style=flat-square)
![Vanilla JS](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![SVG](https://img.shields.io/badge/Render-SVG-FFB13B?style=flat-square&logo=svg&logoColor=white)

Un generador avanzado, determinista y 100 % offline de mapas para el juego de mesa Catán. Soporta las **5 expansiones oficiales de 6.ª edición (76 plantillas exactas)**: Juego Base, Navegantes (1–9 + **27 combinaciones oficiales con Mercaderes y Bárbaros**), Ciudades y Caballeros (con reglas oficiales combinadas con Navegantes y M&B), Mercaderes y Bárbaros (1–5 + **6 combinaciones internas** + variantes), Exploradores y Piratas (1–5, 2–6j), *Los Ayudantes de Catán* y *Entre Amigos*.

## ✨ Características Principales

* **Generación Procedimental Justa (CSP) y Fairness Score:** Evita concentraciones desbalanceadas de recursos o números rojos (6 y 8) adyacentes con ajustes rápidos (*Oficial / Equilibrado / Caótico*), restricciones avanzadas (incluyendo **Equilibrar pips por recurso**), **Fairness Score `0–100`** y desglose de **pips totales por recurso** con alertas de escasez.
* **76 Plantillas Oficiales 6.ª Ed. (compatibles ~95 % con 5.ª Ed.):** Marcos hexagonales exactos, losetas de río estrictamente rectas (estáticas y dinámicas), metas de Puntos de Victoria dinámicas, fichas dobles genéricas (`2/12`, `2/11`, `3/12`, `11/12`), caladeros de pesca en muescas "V" de 2 hexágonos, ubicación oficial de puertos o aleatoria por patrones, combinaciones oficiales **M&B + CyC**, **Navegantes + M&B** y **M&B + M&B**, y guía rápida de compatibilidad **5.ª vs. 6.ª Edición** integrada en la interfaz.
* **UX de Armado Físico en Mesa, Renderizado SVG y Exportación:** Marco físico tipo rompecabezas en las 76 plantillas, zoom centrado en cursor/pellizco (`0.65x`–`2.5x`), arrastre 1:1, **rotación del tablero (`60°` / `R`) manteniendo los números siempre derechos**, **Modo Armado por Pasos** (1. Marco y mar → 2. Terrenos fila por fila → 3. Fichas y ladrón → 4. Puertos y caladeros), **Wake Lock** (*Pantalla encendida*), **Modo Alto Contraste / Daltonismo** (paleta segura *Okabe-Ito* y siglas de color en Estadísticas), resaltado de **Top 4 vértices** en la capa `P`, exportación en **PNG**, **SVG vectorial** y **hoja de impresión / PDF**.
* **Semillas Autocontenidas, Enlace Directo e Historial Reciente:** Cada mapa genera una semilla compartible (ej. `CATAN-60-XXXX:desierto4:3r`) que incluye escenario, jugadores y opciones, con botones para copiar semilla (`📋`) o enlace directo (`🔗 #seed=...`), historial persistente de los últimos 12 mapas generados (`🕘 Mapas recientes`) y compatibilidad con semillas antiguas.
* **Edición Manual, Atajos y Accesibilidad:** Permite editar terrenos (filtrados por escenario con opción de ver los 18), fichas, ladrón o intercambiar hexágonos con barra de cancelación (`Esc`), historial de 40 pasos (`↶`/`↷` y `Ctrl+Z`/`Ctrl+Y`), recálculo automático de equilibrio, resaltado en rojo de reglas infringidas, atajos rápidos (`G`, `H`, `P`, `E`, `+`/`-`/`0`), navegación de hexágonos SVG con teclado (`Tab`, flechas y `Enter`/`Espacio`), foco accesible en modal, roles `tablist` y `:focus-visible`.
* **PWA Instalable, Multiidioma (`ES` / `EN`) y 100 % Offline (incl. Fuentes Locales e IndexedDB):** Incluye `index.html`, `manifest.json`, Service Worker (`sw.js`) con caché auto-versionada por hash, selector de idioma `ES | EN` en vivo para las 76 plantillas/SVG/estadísticas, iconos propios para Android/iOS, fuentes `Fraunces` e `Inter` empaquetadas localmente (0 llamadas externas), botón `📲 Instalar App` y almacenamiento persistente en **IndexedDB** (con migración automática desde `localStorage`).
* **Preferencias Guardadas y Acceso Móvil:** Recuerda tu última expansión, escenario, módulos y restricciones, e incluye botón `🎲 Nuevo` directo en la barra superior del tablero.
* **Registro de Partidas y Estadísticas con Gráficas:** Persistencia local en IndexedDB con jugadores (color habitual opcional, resumen de partidas y `+ Jugador rápido` inline), color de ficha exclusivo por partida, grupos, registro de partidas con **preservación de borrador**, modo **⚡ Rápida / 📊 Detallada**, columna **`± Extra`** para PV especiales de escenario, ganador exclusivo automático, **Historial filtrable con botón `🔁 Revancha`**, filtros combinables por grupo/expansión/fechas, gráficas SVG nativas (KPIs, tasa de victoria, rendimiento promedio, estadísticas globales por color con siglas y evolución), **Matriz Jugador × Color**, comparador **Cara a cara (Head-to-Head)**, columnas dinámicas (incl. misiones de E&P), fotos de tablero (*snapshots*), migraciones automáticas, contador pasivo en `💾 Respaldo` y respaldos JSON.

## 🧠 Arquitectura y Algoritmos

Construido en **Vanilla JavaScript (ES6+)** sin dependencias externas:

1. **Grafos Hexagonales:** Coordenadas axiales `(q, r)` para mapeo, geometría de marcos y adyacencia en `O(N)`.
2. **Backtracking & MRV:** Satisfacción de restricciones (CSP) para asignación de terrenos y fichas numéricas, más coordinación geométrica de puertos y caladeros.
3. **Renderizado Declarativo:** Motor de columnas (`COLUMNS`) para adaptar el registro de partidas a cada expansión y variante sin duplicar código.
4. **Migraciones Seguras:** Versionado de esquemas (`SCHEMA_VERSION`) con copias preventivas antes de migrar o reemplazar respaldos.

## 🚀 Cómo usar este proyecto (Local o como App PWA)

`Generador CATAN V6.html` (y `index.html`, sincronizado automáticamente) cargan el bundle compilado (`main_monolith_v6.js`) y las fuentes locales en `fonts/`, por lo que **no requiere Node.js ni servidor** y funciona **100 % sin conexión** con tipografía idéntica:

1. **Uso local (`file://`):** Clona este repositorio y abre `Generador CATAN V6.html` directamente en cualquier navegador moderno.
2. **Como App instalable (GitHub Pages / PWA):** Activa **GitHub Pages** en *Settings → Pages → Deploy from a branch → `main` / `(root)`* y abre la URL desde Android, iOS o escritorio para instalarla con el botón `📲 Instalar App` (o *Compartir → Añadir a pantalla de inicio* en Safari iOS).
3. *(Opcional)*: Abre con `?debug` para ejecutar `validateTemplates()` en consola o `?selftest` para probar las 76 plantillas en el navegador.

## 🧩 Estructura del Proyecto y Compilación

```text
catan-board-generator/
├── index.html                      # Entrada PWA / GitHub Pages (sincronizada por build.js)
├── Generador CATAN V6.html         # Interfaz principal (ejecutable offline vía file://)
├── main_monolith_v6.js             # Bundle autogenerado desde src/ (no editar a mano)
├── manifest.json                   # Web App Manifest (PWA standalone)
├── sw.js                           # Service Worker offline (caché de app, fuentes e iconos)
├── icons/                          # Iconos propios SVG y PNG (192, 512, maskable, Apple)
├── fonts/                          # Fuentes variables locales Fraunces e Inter (.woff2)
├── CHANGELOG.md                    # Historial detallado de cambios
├── ROADMAP.md                      # Análisis de mejoras de producto y evolución a App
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
│   ├── renderer/svg.js             # Render SVG por capas (<g id="layer-*">), zoom/pan y tooltips
│   ├── storage/persistence.js      # localStorage, migraciones y respaldos JSON
│   ├── ui/
│   │   ├── boardEditor.js          # Edición manual, historial Deshacer/Rehacer, modal e intercambio
│   │   ├── mapgen.js               # Controles del generador de mapas y leyenda
│   │   └── stats.js                # Jugadores, grupos, partidas y estadísticas
│   └── main.js                     # Autodiagnóstico e inicialización
├── scripts/
│   └── build.js                    # Compilador sin dependencias (--check y --standalone)
└── tests/
    ├── run_all.js                  # Ejecuta todas las verificaciones de una vez
    ├── determinism.test.js         # Huellas deterministas (76 plantillas / 79 casos), semillas y snapshots
    ├── edit.test.js                # Edición manual, validación en vivo y Deshacer/Rehacer
    ├── selftest.js                 # validateTemplates() + generación de las 76 plantillas
    ├── columns.test.js             # Reglas de expansiones y columnas de estadísticas
    └── browser.e2e.js              # Pruebas E2E en navegador real (escritorio + móvil vía CDP)
```

Después de editar archivos en `src/`, recompila y verifica con:
```bash
node scripts/build.js               # Recompila main_monolith_v6.js
node scripts/build.js --standalone  # Genera dist/Generador_CATAN_Movil_TodoEnUno.html (dist/ está en .gitignore)
node tests/run_all.js               # Verifica bundle, huellas (79), edición, selftest (76×5) y columnas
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

Consulta el historial completo en [CHANGELOG.md](CHANGELOG.md).
