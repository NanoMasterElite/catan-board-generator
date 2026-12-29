# Roadmap de Producto y Evolución a App — SettlerLab (V7)

Documento de referencia con el análisis de próximos pasos para evolucionar el proyecto de herramienta web offline a producto completo y aplicación instalable / nativa.

---

## Estado Actual (Base V7.5.0 / Motor `v62` · Schema `v4`)

- **Motor y plantillas:** 76 plantillas exactas de 6.ª edición (Catán Básico, Navegantes 1–9 + 27 combinaciones oficiales con M&B, sección propia `⚔️ Ciudades y Caballeros` con sus ramas compatibles oficiales Base/Navegantes/M&B, Mercaderes y Bárbaros 1–5 + 6 combinaciones internas, Exploradores y Piratas 1–5 y Los Ayudantes de Catán), marcos físicos exactos, losetas de río estrictamente rectas, solver bitmask MRV + forward checking + orden determinista independiente de motor JS, **Fairness Score `0–100`** (incluyendo pips de **Lagos +6** y **Caladeros costeros** en `🎯 Pips` y Top 4, evitando además que un caladero comparta número con sus terrenos adyacentes), **reglas caseras opcionales** (`Desierto al centro`, `Tope ≤ 12 pips/vértice`, `Sin puerto 2:1 junto a su recurso`, bits 18–20 retrocompatibles) y 79 huellas deterministas `v62`.
- **Edición, mesa e interacción:** Render SVG por capas con marco cacheado y capas perezosas (`Heatmap`/`Pips`), sin `feDropShadow` repetidos ni `backdrop-filter` en la barra, pan/zoom/hover `requestAnimationFrame` con indicador `%`, **toolbar compacta** (`#toolbarMore` plegable en `<1080 px` y targets táctiles `≥ 44 px`), **rotación `60°` con contra-rotación**, **Modo Foco / Pantalla Completa (`Foco` / `F` / `Esc`)**, **Modo Armado por Pasos** (con puertos impresos desde el Paso 1 en marco físico y fila por fila), **Asistente de Mesa** (orden serpiente `1→N→1` aleatorio/manual, lanzador de dados / mazo de 37 Cartas de Evento M&B / modo manual físico con widget visual compartido, vibración háptica y **Temporizador opcional por turno** integrado con los jugadores), **resaltador instantáneo por recurso y por tirada (`2–12`)**, **Wake Lock**, **Tema Nocturno completo (`Oscuro`)**, **Modo Alto Contraste / Daltonismo** (*Okabe-Ito* con uniones del marco resaltadas), edición manual con modal accesible (**trampa de foco unificada y scroll-lock en los 6 modales, incluido `#reauthModalOverlay`**), Deshacer/Rehacer (40 pasos), semillas `#seed=...` + **Código QR en SVG** + Web Share en móvil, historial reciente (12 mapas), guía 5.ª/6.ª Ed., exportación PNG proporcional/SVG/impresión y **Tarjeta PNG de resultado de partida** (con avatares locales opcionales).
- **Registro, persistencia, seguridad y pruebas:** Jugadores con color habitual opcional (`radiogroup` accesible) y **fotos de perfil 100 % locales sin EXIF** en IndexedDB (con purga automática de huérfanos y opt-in en respaldos JSON), vista **Tabla / Tarjetas** (automática en móvil `≤ 640 px`) con controles táctiles `▼`/`▲`, **Perfil individual de Jugador** (rachas, mejor expansión, némesis y rival favorable), persistencia blindada IndexedDB + `localStorage` con sobres de revisión y saneamiento estricto `boardSnapshot`, `sw.js` Stale-While-Revalidate (incluido en `www/` y con `privacy.html` offline), cabeceras CSP/HSTS/`X-Frame-Options` en `_headers`, sincronización Local-First Firebase con cola secuencial por `updatedAt`, tombstones, reconciliación adaptativa, cuadro Local vs. Nube y visor/restauración de conflictos, `firestore.rules` endurecidas, soporte `safe-area-inset-*` y `backButton` completo en Android Capacitor, y **8 suites automatizadas en modo estricto** (`index.html` como única fuente de verdad).

---

## 1. Mejoras de Producto (Valor Directo en Mesa)

### 1.1 Filtros y Profundidad en Estadísticas ✅ *(Completado — 2026-12-05)*
- [x] **Barra de filtros combinables:** filtrar KPIs, gráficas y tabla por **Grupo**, **Expansión** y **Rango de fechas** (`Desde` / `Hasta`), con indicador de partidas filtradas y botón de limpieza rápida.
- [x] **Matriz Jugador × Color:** tabla cruzada que muestra victorias/partidas y rendimiento de cada jugador con cada color de ficha.
- [x] **Cara a cara (Head-to-Head):** comparativa directa entre dos jugadores en las partidas que jugaron juntos (duelos ganados, victorias de partida, promedio de PV y `% Meta PV`).

### 1.1b V6.1: Equilibrio, Armado Físico en Mesa, Accesibilidad y Pulido UX ✅ *(Completado — 2026-12-09)*
- [x] **Fairness Score `0–100`, pips por recurso y balance por recurso (bit 17):** tira de pips por recurso con alertas de escasez, Top 4 vértices resaltados en capa `P` y opción avanzada `Equilibrar pips por recurso`.
- [x] **UX de armado físico en mesa:** rotación del tablero (`60°` / `R`) con contra-rotación de números/etiquetas, **Modo Armado por Pasos** (4 pasos con resaltado fila por fila) y **Wake Lock** (*Pantalla encendida*).
- [x] **Accesibilidad y compatibilidad:** **Modo Alto Contraste / Daltonismo** (*Okabe-Ito* + siglas de color en Estadísticas), guía bilingüe `5.ª vs. 6.ª Ed.`, retirada de *Ladrón Amigable* (bit 10 reservado), unificación de puertos y aleatorización completa de los 22 hexágonos remotos + pirata en marco en `desierto6` (`v59`).
- [x] **Registro de partidas e Historial mejorados:** preservación de borrador en tabla, `Dev Totales` y `Puntos` en solo lectura + columna `± Extra`, `<optgroup>` en 43 tableros, modo `⚡ Rápida / 📊 Detallada`, `+ Jugador rápido` inline, ganador exclusivo automático, filtros + `🔁 Revancha` en Historial, columnas E&P de misiones en Estadísticas y badge `💾 Respaldo (N)`.

### 1.1c V6.2: Combinaciones Oficiales M&B (CyC, Navegantes y M&B Interno) y Motor `v60` ✅ *(Completado — 2026-12-10)*
- [x] **76 plantillas oficiales de 6.ª edición (2025):** añadidas las reglas y tableros oficiales de **M&B + Ciudades y Caballeros**, **27 combinaciones Navegantes + M&B (3–4j)** y **6 combinaciones internas de M&B (3–4j)** con fichas dobles genéricas y reglas de Pescadores.
- [x] **Geometría exacta de ríos y auditoría de diagramas:** tiras de río estrictamente rectas en plantillas estáticas y en `placeDynamicRivers()` (`v60`), ícono distintivo de pantano (`🌿`), y validación completa de castillos, desiertos y destinos contra los PDF oficiales.
- [x] **Menú unificado de 4 expansiones:** combinaciones Navegantes + M&B integradas bajo `⛵ Navegantes` con puente inteligente `⛵ + Navegantes ↗` desde `🏰 Mercaderes & Bárbaros` y estilos nativos `.subgroup-seg`.

### 1.1d V6.3: Endurecimiento, Solver MRV Bitmask (`v61`), Piezas CyC, Accesibilidad y Registro Inteligente ✅ *(Completado — 2026-12-22)*
- [x] **Motor `v61` optimizado y determinista multi-motor:** MRV dinámico + forward checking con máscaras de bits sin asignaciones en heap, `buildAdjacency` $O(N)$, orden determinista sin `rng() - 0.5`, preferencia estricta sobre `relaxed` y respaldo de caladeros en `desierto3`.
- [x] **Persistencia confiable:** sobres versionados `{ rev, data }`, transacciones IDB atómicas con `tx.onabort`, importación todo-o-nada, `BroadcastChannel` entre pestañas y pruebas de fallos inyectados (`tests/persistence.test.js`).
- [x] **Accesibilidad, diseño y fluidez:** contraste WCAG AA en foco, títulos y terrenos oscuros, modal con trampa/preservación de foco, selector de color en `radiogroup`, protección + toggle de atajos, encuadre SVG ampliado, **Pista de Bárbaros y pieza del Comerciante en CyC**, capas perezosas (`Heatmap`/`Pips`), resaltado instantáneo sin rebuild para leyenda y tiradas (`2–12`), pan `rAF`, Web Share en móvil y exportación PNG proporcional.
- [x] **Registro de partidas simplificado y estadísticas pulidas:** filtro dinámico **Expansión/Reglas → Tableros compatibles**, límites físicos reales (5 poblados, 4 piezas de ciudad, 3 metrópolis/partida, 5 cartas PV), auto-descuento `ciudades → poblados` y `metrópolis → ciudades` en CyC, columna `+ Esc.` / `± Esc.` estrictamente contextual, ordenamiento de tabla instantáneo en sitio (preservando scroll horizontal), `Tasa de Victoria` solo con ganadores, Bota Vieja con victorias `(🏆N)`, **Cara a Cara** con últimos 5 duelos y layout balanceado sin espacios muertos.

### 1.2 Asistente de Mesa durante la Partida ✅ *(Completado en V6.4 — 2026-12-22)*
- [x] **Sorteo de orden de turno y colocación inicial (serpiente 1→N→1 + orden manual):** desde grupos, jugadores o nombres rápidos, con botones `‹`/`›` para ajustar asientos sincronizando Ronda 2 en reversa y marca de ciudad inicial en CyC.
- [x] **Lanzador de dados / Mazo de Cartas de Evento (M&B) / Registro manual (dados físicos) + estadísticas:** teclado rápido `2–12` con `↶ Deshacer`, mazo oficial de 37 cartas, dado de eventos CyC, persistencia de sesión activa, vínculo automático a `game.diceLog` en *Registrar Partida*, mini-gráfica en *Historial* y tarjeta global *Distribución Acumulada de Dados* en *Estadísticas*.
- [x] **Temporizador opcional por turno** ✅ *(Completado en V6.6 — 2026-12-23)*: pestaña `⏱️ Temporizador` en `🎲 Mesa` y barra compacta sincronizada en **Registrar Partida**, con presets `60/90/120/180 s` + duración personalizada, `+30 s`, rotación automática de jugadores y aviso visual/sonoro suave en los últimos 15 s y al finalizar.

### 1.3 Compartir sin Fricción e Internacionalización ✅ *(Completado en V6.4 — 2026-12-22)*
- [x] **Soporte multiidioma (`es` / `en`)** ✅ *(Completado — 2026-12-09 · ampliado a 76 plantillas — 2026-12-16)*: selector `ES | EN` en cabecera con autodetección del navegador, diccionario `src/i18n/i18n.js` (0 dependencias) traduciendo UI, SVG, editor, las 76 plantillas de 6.ª ed., Los 10 Ayudantes, estadísticas y respaldos sin alterar claves internas de partidas; más auto-versionado SHA-256 de caché (incluyendo fuentes e iconos) en `sw.js`.
- [x] **Código QR en SVG** para el enlace `#seed=...` (ISO/IEC 18004 puro sin dependencias, escaneo instantáneo en la mesa).
- [x] **Tarjeta PNG de resultado de partida** (1200×675 con podio, colores, PV, insignias y miniatura del mapa lista para WhatsApp/Telegram).

### 1.4 Sincronización Multi-dispositivo (Cuentas Local-First) ✅ *(Completado en V7.0–V7.2 — 2026-12-24)*
- [x] **Sincronización opcional con cuenta (Firebase Auth + Firestore, plan Spark gratuito):** permite usar la app 100 % offline sin cuenta como hoy (0 red en `file://`), o iniciar sesión con Google/correo para sincronizar jugadores, grupos, partidas y preferencias entre PC y celular automáticamente (Schema `v4`, tombstones, cola offline persistente, First-Login Merge sin duplicados, visor/restauración de conflictos, `firestore.rules` por `uid` y eliminación completa de cuenta).
- [x] **V7.2–V7.4 · UX Móvil, Fotos Locales Privadas, Análisis Avanzado y Endurecimiento Post-Auditoría:** Vista de Tarjetas en *Registrar Partida* (`📋 Tabla / 🃏 Tarjetas`), Modo Foco / Pantalla Completa (`⛶` / `F` / `Esc`), vibración y atajos `Espacio`/`N` en `🎲 Mesa`, Perfil individual de Jugador con **gráfica SVG de evolución `% Meta PV`**, **notas breves + etiquetas rápidas de 1 toque**, **exportación CSV** (Excel) en *Historial* y *Estadísticas*, arranque instantáneo PWA (*Stale-While-Revalidate* + `privacy.html` offline), panel Local vs. Nube con reconciliación adaptativa, fotos locales privadas sin EXIF con **editor interactivo (arrastre, pinch, rueda, zoom `1×–3×`, rotación `90°` y reajuste de fotos ya guardadas)** y purga de huérfanos, y correcciones de layout 320/390 px, impresión y ergonomía táctil.

---

## 2. Ruta Técnica para Convertir el Proyecto en App

La base actual en Vanilla JS + SVG (~1 030 KB sin minificar / ~226 KB gzip, 0 dependencias) permite crecer por etapas sin reescribir el proyecto desde cero.

| Etapa | Tecnología | Costo y esfuerzo | Beneficios principales | Consideraciones / Límites |
| :--- | :--- | :--- | :--- | :--- |
| **Etapa 1: PWA Instalable** ✅ *(Completada — 2026-12-05)* | GitHub Pages + `manifest.json` + `sw.js` + iconos propios + fuentes locales + IndexedDB | **\$0** · Completada | Se instala en pantalla de inicio en Android e iOS con ícono propio, pantalla completa, **100 % offline** (sin Google Fonts), persistencia en IndexedDB y actualizaciones automáticas vía GitHub Pages. | No aparece en Play Store/App Store; en iOS se instala mediante *Compartir → Añadir a pantalla de inicio*. |
| **Etapa 2: Sincronización Local-First en la Nube** ✅ *(Completada — 2026-12-24)* | Firebase Auth (Google/Correo) + Cloud Firestore Spark (`users/{uid}`) | **\$0** · Completada | Sincronización multi-dispositivo opcional, cola offline, reconciliación adaptativa y `firestore.rules` endurecidas. | Fotos de perfil permanecen 100 % locales por privacidad. |
| **Etapa 3: App Híbrida en Tiendas** ✅ *(En progreso — APK debug listo)* | **Capacitor 6** envolviendo el HTML/CSS/JS actual | **\$0** (Web/GitHub/itch.io/Samsung/Uptodown) · **\$25** Google Play opcional · **\$99/año** Apple (descartado) | Reutiliza ~95 % del código actual, suma 5 plugins nativos (háptica, compartir/guardar archivos, botón *Atrás* y Google Sign-In nativo). | Falta `google-services.json` + keystore release (`android/keystore.properties`) para firma de producción y tiendas. |

---

## 3. Requisitos Clave Antes de Publicar al Público

1. **Propiedad intelectual y marcas registradas (crítico para Play Store / App Store):**
   - *CATAN* es marca registrada de CATAN GmbH / Asmodee. Las tiendas suelen rechazar apps con la marca en el título principal o arte oficial copiado.
   - Ventaja actual: todo el arte del tablero es **SVG procedimental propio**. Para distribución pública en tiendas conviene usar un nombre neutro (p. ej. *HexaMap · Generador de Tableros Hexagonales*) con aviso explícito de herramienta no oficial.
2. **Persistencia robusta más allá de `localStorage`:** ✅ *(Completado en Etapa 1 — 2026-12-05)*
   - Almacenamiento principal migrado a **IndexedDB** (`catan_board_gen_db`) con migración automática desde `localStorage`, solicitud de almacenamiento persistente (`navigator.storage.persist()`) y respaldos JSON.
3. **Tipografías 100 % empaquetadas:** ✅ *(Completado en Etapa 1 — 2026-12-05)*
   - Empaquetados los 4 archivos `.woff2` locales (`Fraunces` e `Inter`, `latin` y `latin-ext`) en `fonts/`, precacheados por `sw.js` e incrustados en `dist/Generador_CATAN_Movil_TodoEnUno.html` (0 llamadas a `fonts.googleapis.com`).

---

## 4. Orden Sugerido de Ejecución

1. ~~**Profundidad en Estadísticas**~~ ✅ *(completado: filtros por grupo/expansión/fechas, Matriz Jugador × Color y Cara a cara)*.
2. ~~**PWA Instalable en GitHub Pages**~~ ✅ *(completado: `index.html`, `manifest.json`, `sw.js`, iconos PNG/SVG, fuentes locales `.woff2`, botón `📲 Instalar App`, `.nojekyll` e IndexedDB)*.
3. ~~**Multiidioma (`es` / `en`) + Auto-versionado SW**~~ ✅ *(completado: `src/i18n/i18n.js`, selector `ES | EN` en vivo y hash automático en `sw.js`)*.
4. ~~**V6.1 (`v59`): Feedback comunitario, Armado en Mesa, Alto Contraste y Pulido UX**~~ ✅ *(completado: Fairness Score, pips por recurso, rotación, armado por pasos, Wake Lock, Okabe-Ito, `desierto6` en marco y mejoras A–H en Jugadores/Partidas)*.
5. ~~**V6.2 (`v60`): Combinaciones oficiales M&B (CyC, Navegantes y M&B interno) + Menú unificado**~~ ✅ *(completado: 76 plantillas exactas, ríos estrictamente rectos, auditoría de diagramas 2025 y selector `.subgroup-seg` con puente desde M&B)*.
6. ~~**V6.3 (`v61`): Endurecimiento, Solver MRV Bitmask, Piezas CyC, Accesibilidad, Registro Inteligente y Dashboard Optimizado**~~ ✅ *(completado: motor `v61` bitmask MRV, persistencia blindada con sobres de revisión y `BroadcastChannel`, pista bárbara y Comerciante CyC, límites físicos 5/4/3, filtro Expansión → Tableros y estadísticas sin huecos con ordenamiento en sitio)*.
7. ~~**V6.4 · Asistente de Mesa + Compartir con QR / Tarjeta PNG + Expansión C&K + Marco Alto Contraste**~~ ✅ *(completado: sección propia `⚔️ Ciudades y Caballeros` con compatibilidad oficial, piezas de marco resaltadas en `◐ Contraste`, puertos impresos en Paso 1 de `🧩 Armar`, código QR ISO 18004 en SVG, Tarjeta PNG 1200×675 de partida y Asistente de Mesa con serpiente `1→N→1` + dados/mazo 37 cartas M&B + distribución SVG)*.
8. ~~**V6.5 · Reglas Caseras Opcionales + Tema Nocturno Completo + Mejoras de Pescadores (`v62`)**~~ ✅ *(completado: `Desierto al centro`, `Tope ≤ 12 pips/vértice`, `Sin puerto 2:1 junto a su recurso` en bits 18–20 retrocompatibles, toggle persistido `🌙 Oscuro` con gráficas SVG adaptables y `@media print` en claro, pips de lagos `+6` y caladeros en `🎯 Pips`/Top 4/Fairness y caladeros sin número repetido junto a terrenos adyacentes)*.
9. ~~**V6.6 · Temporizador opcional por turno y endurecimiento integral**~~ ✅ *(completado: pestaña `⏱️ Temporizador` en `🎲 Mesa` con presets `60/90/120/180 s`, rotación de jugadores y aviso suave Web Audio, más las 4 tandas de auditoría en persistencia, motor, rendimiento y pruebas estrictas)*.
10. **V6.7 *(opcional)* · Extensiones 5–6j en combinaciones Navegantes + M&B** *(sujeto a publicación de reglamentos oficiales 5–6j)*.
11. ~~**V7.0–V7.3.1 · Sincronización Local-First, UX Móvil/Mesa, Fotos Locales Privadas y Endurecimiento Post-Auditoría**~~ ✅ *(completado: Firebase Auth Google/Correo + Cloud Firestore `nam5` con `firestore.rules`, Schema `v4`, tombstones, outbox offline, reconciliación adaptativa, cuadro Local vs. Nube, Vista de Tarjetas, Modo Foco, Perfil de Jugador, fotos locales sin EXIF con purga de huérfanos, layout 0 desborde verificado con `clientWidth`, impresión limpia y `privacy.html` offline)*.
12. ~~**V7.5.0 · Empaquetado Capacitor Android + Preparación de Lanzamiento**~~ ✅ *(APK debug y AAB release firmado `app-release.aab` `6.35 MB` compilados para `com.nanomasterelite.settlerlab`).*
13. ~~**V7.5.0 · Hardening Post-Auditoría & Pulido UI Anti-Slop (`light`)**~~ ✅ *(completado en `438299b`: XSS `boardSnapshot`, `firestore.rules` endurecidas, CSP/`_headers`, outbox por `updatedAt` + tombstones, `sw.js` en `www/`, `backButton` + `safe-area`, `index.html` como fuente única, `#toolbarMore`, targets `≥ 44 px`, 12 `aria-label`, purga de emojis de chrome y tokens CSS).*

---

## 5. Siguientes Pasos (Pendientes)

1. **Publicar `firestore.rules` endurecidas y evaluar App Check:**
   - Localmente verificadas en `tests/sync.test.js`; `npx firebase-tools@16.0.1` confirmó que **no hay sesión CLI activa** en esta máquina. Para publicar manualmente tras iniciar sesión:
     `npx firebase-tools login && npx firebase-tools deploy --only firestore:rules --project catan-board-gensync`
   - Evaluación técnica de **Firebase App Check** completada en `AUDIT.md` (reCAPTCHA v3 en Web + Play Integrity en Android vía `@capacitor-firebase/app-check`, despliegue recomendado *Monitor → Enforce*, impacto nulo offline/`file://`).
2. **Sincronización y firma de producción Android (Capacitor):** ✅ *(instalado `7.5.5` / `versionCode 2` en dispositivo físico — migración a `release` pendiente)*
   - `npm run cap:sync` ejecutado (5 plugins nativos + `styles.css`, `solver.worker.js`, `vendor/firebase-sdk.js`, `sw.js`, `_headers`).
   - Compilados y listos: `app-release.apk` (firmado), `app-debug.apk` y `app-release.aab` (`android/app/build/outputs/`). Añadido script `npm run android:apk:release`.
   - **Estado instalado (`SM_S721U1` / 2026-12-29):** se instaló `app-debug.apk` (`7.5.5`, `versionCode 2`) vía `adb install -r` para conservar el historial local de `7.5.0` (que tenía firma distinta al APK `release`).
   - **Migración futura a `release` firmado (`app-release.apk`):**
     1. Exportar respaldo JSON dentro de la app (y/o confirmar que la sincronización con Firebase está al día).
     2. Desinstalar la compilación `debug`: `adb uninstall com.nanomasterelite.settlerlab`.
     3. Instalar el APK firmado: `adb install android/app/build/outputs/apk/release/app-release.apk`.
     4. Importar el respaldo JSON o iniciar sesión para restaurar los datos.
   - *Pendiente de campo:* probar en dispositivo físico Android (safe areas edge-to-edge, botón/gesto *Atrás*, Web Worker en WebView, editor interactivo de avatar y Google Sign-In).
3. **Fase Futura Técnica (registrada en `AUDIT.md`):**
   - ~~**Web Worker del solver (`#6`):**~~ ✅ *(completado — `solver.worker.js`, 12 módulos puros, minificado `170.2 KB / 42.1 KB gzip`, fallback síncrono en `file://`/Node y `worker-src 'self'` en `_headers`, sin `timeBudgetMs` por reloj para preservar determinismo multi-dispositivo).*
   - ~~**Firebase SDK local + Evaluación minificación/splitting (`#4` / `#7`):**~~ ✅ *(completado — `vendor/firebase-sdk.js` `355.7 KB min / 109.7 KB gzip`, `gstatic.com` eliminado de `firebaseClient.js` y `_headers`; benchmark `P1 #7` y `npm audit` registrados en `AUDIT.md`).*
   - ~~**Modularización de monolitos (`#14`):**~~ ✅ *(completado — `styles/` en 5 archivos → `styles.css` `122.5 KB`, `index.html` `467 L`; `persistence.js` → 3 módulos y `stats.js` → 5 módulos, total `32` módulos en `src/`).*
4. **Opcional:** extensiones 5–6j para combinaciones Navegantes + M&B cuando existan reglamentos oficiales.
