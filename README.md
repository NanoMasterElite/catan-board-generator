# Generador de Mapas de Catán (V5.1)

![Catan](https://img.shields.io/badge/BoardGame-Catan-orange?style=flat-square)
![Vanilla JS](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![SVG](https://img.shields.io/badge/Render-SVG-FFB13B?style=flat-square&logo=svg&logoColor=white)

Un generador avanzado, altamente personalizable y determinista de mapas para el juego de mesa Catán. Diseñado para soportar todas las expansiones oficiales de 6.ª edición (Juego Base, Navegantes, Ciudades y Caballeros, Mercaderes y Bárbaros, y Exploradores y Piratas), garantizando que los tableros generados sean matemáticamente jugables y fieles al juego físico.

## ✨ Características Principales

* **Generación Procedimental Justa:** Evita concentraciones desbalanceadas de recursos o números rojos (6 y 8) adyacentes utilizando un motor de restricciones avanzado.
* **Soporte Multi-Expansión:** Calcula correctamente la cantidad de hexágonos, puertos, y metas de Puntos de Victoria dependiendo de las expansiones seleccionadas.
* **Renderizado SVG Nativo:** Dibuja el tablero dinámicamente mediante SVG puro, soportando zoom delimitado, arrastre interactivo (drag & pan) y capas superpuestas.
* **Análisis Térmico (Mapa de Calor):** Visualiza la distribución de probabilidad (Pips) en el tablero para evaluar la equidad de las posiciones iniciales.
* **Semillas Deterministas (Seeds):** Cada tablero generado produce una "Semilla" única (ej. `CATAN-51-1A2B3C`) que permite recrear exactamente el mismo mapa en el futuro.
* **Persistencia y Registro:** Sistema integrado en `localStorage` para llevar el registro de partidas jugadas, puntos por jugador, y calcular estadísticas o porcentajes de victoria de tu grupo de amigos.

## 🧠 Arquitectura y Algoritmos (Technical Stack)

Este proyecto no depende de frameworks pesados de frontend (React/Angular/Vue); todo el motor lógico y de renderizado está construido en Vanilla JavaScript moderno (ES6+), demostrando dominio en:

1. **Grafos Hexagonales:** Utiliza un sistema de coordenadas axiales `(q, r)` para el mapeo, rotación y adyacencia de la cuadrícula hexagonal de manera eficiente en `O(N)`.
2. **Backtracking & MRV (Minimum Remaining Values):** La asignación de números y recursos a los hexágonos se resuelve mediante un algoritmo de satisfacción de restricciones (CSP). El motor prioriza los hexágonos con menos opciones disponibles y retrocede (*backtracks*) si se acorrala, garantizando tableros válidos.
3. **Renderizado Declarativo:** Las estadísticas de la partida se construyen a través de un motor de vistas basado en arreglos de columnas (`COLUMNS`), permitiendo inyectar nuevas reglas de expansión de forma puramente declarativa sin duplicar código de interfaz.
4. **Migraciones Seguras:** Incluye un sistema de versionado de esquemas de datos (`SCHEMA_VERSION`) que actualiza la estructura de datos almacenados en caché de versiones antiguas a las nuevas sin pérdida de información de los usuarios.

## 📝 Historial de Cambios / CHANGELOG

### [V5.1] - Correcciones de auditoría
* **Correcciones de UI y datos:** `expEl` en el registro desde semilla, escapado de semillas e IDs, y TDZ en `validateTemplates`.
* **Motor:** orden de `computeRobberHexId` con `fishermenMode`, validación de `numberCounts` y `validateTemplates` sin supresión por `dataWarning`.
* **Partidas:** Capitán de Puerto desactivado por defecto, lectura de `editGame.portCaptain` y validación de versión en snapshots.
* **Infraestructura:** V5.1 es la fuente canónica; `v4.5/` y `build_v5.py` quedan archivados en `legacy/`.

## 🚀 Cómo usar este proyecto localmente

Dado que `Generador CATAN V5.1.html` carga el bundle compilado (`main_monolith_v5.1.js`), **no se requiere Node.js ni un servidor** para abrirlo y jugar:

1. Clona este repositorio o descarga los archivos.
2. Abre `Generador CATAN V5.1.html` directamente (doble clic por `file://`) en cualquier navegador moderno (Chrome, Firefox, Safari).
3. *(Opcional)*: Para desarrollo, abre `Generador CATAN V5.1.html?debug` para validar las plantillas o `Generador CATAN V5.1.html?selftest` para ejecutar el selftest.

## 🧩 Estructura Modular (`src/`) y Compilación

El código fuente vive en **15 módulos ES nativos** bajo `src/` (listos para desplegarse como aplicación web en el futuro), y se compilan al bundle local `main_monolith_v5.1.js` con un script sin dependencias (`scripts/build.js`):

```text
src/
├── config/constants.js             # Reglas, metadatos, colores, PRNG y familias
├── state/appState.js               # Estado compartido de UI y sesión
├── engine/
│   ├── geometry.js                 # Coordenadas axiales, adyacencia y grillas
│   └── solver.js                   # Motor CSP (MRV/backtracking), puertos, caladeros y validación
├── templates/
│   ├── base.js                     # Catán Básico (3–4 y 5–6 jugadores)
│   ├── seafarers.js                # Navegantes 6.ª ed. (Escenarios 1–9)
│   ├── traders_barbarians.js       # Mercaderes y Bárbaros (Escenarios 1–5)
│   ├── explorers_pirates.js        # Exploradores y Piratas 6.ª ed. (Escenarios 1–5, 2–6j)
│   ├── normalize.js                # Normalización automática de regiones
│   └── index.js                    # Registro unificado BOARD_TEMPLATES (43 plantillas)
├── renderer/svg.js                 # Render SVG por capas semánticas (<g id="layer-*">) y zoom/pan
├── storage/persistence.js          # localStorage, migraciones y respaldos JSON
├── ui/
│   ├── mapgen.js                   # Controles del generador de mapas y leyenda
│   └── stats.js                    # Jugadores, grupos, partidas y estadísticas
└── main.js                         # Autodiagnóstico e inicialización
```

Después de editar archivos en `src/`, recompila y verifica con:
```bash
node scripts/build.js               # Recompila main_monolith_v5.1.js
node scripts/build.js --check       # Verifica que el bundle esté sincronizado con src/
node scripts/run_selftest_node.js   # Selftest de las 43 plantillas
node scripts/test_v5.js             # Pruebas de columnas y expansiones
```

## 🧪 Verificación
- `?debug`: ejecuta `validateTemplates()` y muestra por consola los problemas de datos.
- `?selftest`: ejecuta el selftest de las 43 plantillas.

## 🔮 Estado del Roadmap (100% Completado — 6.ª Edición 2025)
- [x] Completar las plantillas exactas (6.ª ed. 2025) de todos los Escenarios 1–9 de Navegantes y 1–5 de Mercaderes y Bárbaros.
- [x] Modularización del `main_monolith_v5.1.js` en ES Modules (`src/`) con compilador local sin dependencias (`scripts/build.js`).
- [x] Refactorización del SVG a capas separadas (`<g id="layer-...">`) para toggle instantáneo de Mapa de Calor y Pips sin re-renderizado del DOM.
- [x] Soporte completo para Exploradores y Piratas 6.ª ed. (Escenarios 1–5, 2–4 y 5–6 jugadores, 9 plantillas exactas).
- [x] Variantes de Mercaderes y Bárbaros (Capitán de Puerto, Ladrón Amigable, Cartas de Evento, Catán para Dos) y *Los Ayudantes de Catán* (con guía rápida de los 10 ayudantes).
