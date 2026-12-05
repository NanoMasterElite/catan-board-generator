# Generador de Mapas de Catán (6.ª Edición 2025)

![Catan](https://img.shields.io/badge/BoardGame-Catan-orange?style=flat-square)
![Vanilla JS](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![SVG](https://img.shields.io/badge/Render-SVG-FFB13B?style=flat-square&logo=svg&logoColor=white)

Un generador avanzado, determinista y 100 % offline de mapas para el juego de mesa Catán. Soporta las **5 expansiones oficiales de 6.ª edición (43 plantillas exactas)**: Juego Base, Navegantes (1–9), Ciudades y Caballeros, Mercaderes y Bárbaros (1–5 + variantes), Exploradores y Piratas (1–5, 2–6j), *Los Ayudantes de Catán* y *Entre Amigos*.

## ✨ Características Principales

* **Generación Procedimental Justa (CSP):** Evita concentraciones desbalanceadas de recursos o números rojos (6 y 8) adyacentes con ajustes rápidos (*Oficial / Equilibrado / Caótico*) y restricciones avanzadas personalizables.
* **43 Plantillas Oficiales 6.ª Ed.:** Marcos hexagonales exactos, metas de Puntos de Victoria dinámicas, caladeros de pesca en muescas "V" de 2 hexágonos, ubicación oficial de puertos o aleatoria por patrones, e islotes/regiones variables.
* **Renderizado SVG por Capas, Exportación e Impresión:** Marco físico del tablero con piezas tipo rompecabezas en las 43 plantillas (costa arenosa en Básico/M&B, mar abierto en Navegantes y pistas de misión en Exploradores y Piratas), zoom centrado en cursor/pellizco (`0.65x`–`2.5x`), arrastre fluido 1:1, exportación en **PNG**, **SVG vectorial** y **hoja de impresión / PDF** (`@media print` con preparación del escenario), vista optimizada para móvil, mapa de calor, pips por intersección y resaltado desde la leyenda.
* **Semillas Autocontenidas, Enlace Directo e Historial Reciente:** Cada mapa genera una semilla compartible (ej. `CATAN-58-XXXX:desierto4:3r`) que incluye escenario, jugadores y opciones, con botones para copiar semilla (`📋`) o enlace directo (`🔗 #seed=...`), historial persistente de los últimos 12 mapas generados (`🕘 Mapas recientes`) y compatibilidad con semillas antiguas.
* **Edición Manual, Atajos y Accesibilidad:** Permite editar terrenos (filtrados por escenario con opción de ver los 18), fichas, ladrón o intercambiar hexágonos con barra de cancelación (`Esc`), historial de 40 pasos (`↶`/`↷` y `Ctrl+Z`/`Ctrl+Y`), recálculo automático de equilibrio, resaltado en rojo de reglas infringidas, atajos rápidos (`G`, `H`, `P`, `E`, `+`/`-`/`0`), navegación de hexágonos SVG con teclado (`Tab`, flechas y `Enter`/`Espacio`), foco accesible en modal, roles `tablist` y `:focus-visible`.
* **Preferencias Guardadas y Acceso Móvil:** Recuerda tu última expansión, escenario, módulos y restricciones en `localStorage`, e incluye botón `🎲 Nuevo` directo en la barra superior del tablero.
* **Registro de Partidas y Estadísticas con Gráficas:** Persistencia local en `localStorage` con jugadores (color habitual opcional), color de ficha exclusivo por partida, grupos, filtros combinables por grupo/expansión/fechas, gráficas SVG nativas (KPIs, tasa de victoria, rendimiento promedio, estadísticas globales por color y evolución), **Matriz Jugador × Color**, comparador **Cara a cara (Head-to-Head)**, tabla de puntuación con columna fija (*sticky*), fotos de tablero (*snapshots*), migraciones automáticas y respaldos JSON.

## 🧠 Arquitectura y Algoritmos

Construido en **Vanilla JavaScript (ES6+)** sin dependencias externas:

1. **Grafos Hexagonales:** Coordenadas axiales `(q, r)` para mapeo, geometría de marcos y adyacencia en `O(N)`.
2. **Backtracking & MRV:** Satisfacción de restricciones (CSP) para asignación de terrenos y fichas numéricas, más coordinación geométrica de puertos y caladeros.
3. **Renderizado Declarativo:** Motor de columnas (`COLUMNS`) para adaptar el registro de partidas a cada expansión y variante sin duplicar código.
4. **Migraciones Seguras:** Versionado de esquemas (`SCHEMA_VERSION`) con copias preventivas antes de migrar o reemplazar respaldos.

## 🚀 Cómo usar este proyecto localmente

`Generador CATAN V6.html` carga el bundle compilado (`main_monolith_v6.js`), por lo que **no requiere Node.js ni servidor** para abrirlo y jugar (funciona 100 % sin conexión; si no hay internet, las tipografías de Google Fonts caen automáticamente a fuentes del sistema):

1. Clona este repositorio o descarga los archivos.
2. Abre `Generador CATAN V6.html` directamente (doble clic por `file://`) en cualquier navegador moderno.
3. *(Opcional)*: Abre con `?debug` para ejecutar `validateTemplates()` en consola o `?selftest` para probar las 43 plantillas en el navegador.

## 🧩 Estructura del Proyecto y Compilación

```text
catan-board-generator/
├── Generador CATAN V6.html         # Interfaz principal (ejecutable offline vía file://)
├── main_monolith_v6.js             # Bundle autogenerado desde src/ (no editar a mano)
├── CHANGELOG.md                    # Historial detallado de cambios
├── ROADMAP.md                      # Análisis de mejoras de producto y evolución a App
├── src/
│   ├── config/constants.js         # Reglas, metadatos, colores, PRNG y familias
│   ├── state/appState.js           # Estado compartido de UI y sesión
│   ├── engine/
│   │   ├── geometry.js             # Coordenadas axiales, adyacencia y marcos
│   │   ├── ports.js                # Puertos oficiales, piezas impresas del marco y patrones
│   │   ├── fisheries.js            # Caladeros de pesca en muescas "V"
│   │   └── solver.js               # Motor CSP, ladrón inicial, validación y generación
│   ├── templates/
│   │   ├── base.js                 # Catán Básico (3–4 y 5–6 jugadores)
│   │   ├── seafarers.js            # Navegantes 6.ª ed. (Escenarios 1–9)
│   │   ├── traders_barbarians.js   # Mercaderes y Bárbaros (Escenarios 1–5)
│   │   ├── explorers_pirates.js    # Exploradores y Piratas 6.ª ed. (Escenarios 1–5, 2–6j)
│   │   ├── normalize.js            # Normalización de regiones
│   │   └── index.js                # Registro unificado BOARD_TEMPLATES (43 plantillas)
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
    ├── determinism.test.js         # Huellas deterministas (43 plantillas), semillas y snapshots
    ├── edit.test.js                # Edición manual, validación en vivo y Deshacer/Rehacer
    ├── selftest.js                 # validateTemplates() + generación de las 43 plantillas
    ├── columns.test.js             # Reglas de expansiones y columnas de estadísticas
    └── browser.e2e.js              # Pruebas E2E en navegador real (escritorio + móvil vía CDP)
```

Después de editar archivos en `src/`, recompila y verifica con:
```bash
node scripts/build.js               # Recompila main_monolith_v6.js
node scripts/build.js --standalone  # Genera dist/Generador_CATAN_Movil_TodoEnUno.html (dist/ está en .gitignore)
node tests/run_all.js               # Verifica bundle, huellas (43), edición, selftest y columnas
```

## 🔮 Estado del Proyecto
- [x] Plantillas exactas de 6.ª edición (2025) para las 5 expansiones (43 escenarios, 0 `approximate`, 0 `dataWarning`).
- [x] Arquitectura modular en `src/` con compilador sin dependencias (`scripts/build.js`) y versión todo-en-uno para móvil.
- [x] Capas SVG semánticas (`<g id="layer-...">`), zoom centrado, experiencia móvil y columna fija en registro/estadísticas.
- [x] Puertos oficiales vs. aleatorios por patrones, caladeros en muescas "V", variabilidad de islotes y variantes (*Entre Amigos*, M&B y *Los Ayudantes de Catán*).

Consulta el historial completo en [CHANGELOG.md](CHANGELOG.md).
