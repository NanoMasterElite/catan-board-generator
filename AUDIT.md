# Auditoría Integral Solo-Lectura — SettlerLab (`catan-board-generator`)

> **Estado (2026-12-28):** Fase 1 (seguridad P0/P1, `firestore.rules`, outbox/tombstones, `sw.js` en `--mobile`, `backButton`/`safe-area`, `index.html` como fuente única y limpieza) y Fase 2 (tratamiento Anti-Slop `light`: `#toolbarMore`, targets `≥ 44 px`, 12 `aria-label`, tokens CSS y purga de emojis de chrome) **aplicadas en `main` (`438299b`)** con `8/8` suites en verde.  
> **Avance (2026-12-29, `main`):** **Web Worker del solver (`P1 #6`)** (`solver.worker.js`, **170.2 KB min / 42.1 KB gzip**), **Editor interactivo de fotos de perfil (`V7.5.2`)**, **Firebase SDK local (`P0 #4` cerrado)** (`vendor/firebase-sdk.js`, **355.7 KB min / 109.7 KB gzip**, sin `gstatic.com`; benchmark `P1 #7` abajo), **Modularización progresiva (`P1 #14` completado)** (`styles/` en 5 archivos → `styles.css` `122.5 KB`, `index.html` `39.2 KB / 467 L`, **32 módulos en `src/`**) y **Bloque C** (evaluación App Check documentada abajo, `cap:sync` y **AAB release firmado `app-release.aab` `6.35 MB`**).  
> **Pendiente manual (requiere tu sesión/dispositivo):** autenticar Firebase CLI y publicar `firestore.rules` (`npx firebase-tools login` → `npx firebase-tools deploy --only firestore:rules --project catan-board-gensync`), activar App Check en modo *Monitor* si se decide adoptarlo, y prueba en dispositivo físico Android.

- **Alcance auditado**: `src/`, `index.html`, `scripts/`, `sw.js`, `manifest.json`, `_headers`, `capacitor.config.json`, `firestore.rules`, `firestore.indexes.json`, `package.json`, `firebase.json` (ignorando `dist/`, `www/`, `node_modules/`, `android/app/build/`; archivos legacy en raíz verificados solo por referencias activas).
- **Estado del repo**: `node scripts/build.js --check` verde; `firebase-security-rules-auditor`: **4 / 5**; clasificación Anti-Slop: **`light`**.
- **Nota de rendimiento**: Todos los hallazgos de rendimiento derivados de análisis estático (sin medición en ejecución) se marcan explícitamente como **`no perfilado`**.

---

## P0 — Seguridad, `firestore.rules`, Bugs Rotos y Pérdida de Datos

### Seguridad y `firestore.rules`

1. **Stored SVG/DOM XSS vía `boardSnapshot` no validado (backup JSON o Firestore)**
   - **Archivos**: `src/storage/persistence.js:733`, `firestore.rules:305`, `src/ui/mapgen.js:1661-1665`, `src/engine/solver.js:48-49`, `src/renderer/svg.js:481,521,592,597,673,903,1290`, `src/ui/boardEditor.js:273-281`.
   - **Problema**: `migrateGame()` y `firestore.rules` (`isOptionalNullableMap(..., 24)`) aceptan `boardSnapshot` sin validar su esquema interno. `restoreBoardSnapshot()` copia `snap.res`, `snap.num` y `snap.ports[i]` sin allowlist; `formatNumberToken()` devuelve cualquier `string` verbatim y `svg.js`/`boardEditor.js` interpolan valores en atributos/nodos SVG y HTML mediante `innerHTML`.
   - **Impacto**: Importar un backup `.json` manipulado (o un doc `games/{id}` alterado) y abrir «Ver mapa» ejecuta JS arbitrario en el origen, exponiendo IndexedDB (incluidas credenciales de sesión de Firebase Auth en `firebaseLocalStorageDb`) y todos los datos del usuario.
   - **Acción**: Validar `boardSnapshot` con allowlists estrictas de terrenos, tipos de puerto y números (`^\d{1,2}(\/\d{1,2})?$`) en `migrateGame`, `restoreBoardSnapshot` y `firestore.rules`, y escapar siempre en `svg.js` / `boardEditor.js`.

2. **Auditoría `firestore.rules` (Score 4/5): abuso de almacenamiento/DoS y desalineación que bloquea `writeBatch`**
   - **Archivos**: `firestore.rules:99-101,107-115,169-171,218,239,264,294-307,366-367`, `firebase.json:10`, `src/storage/firebaseClient.js:11`, `src/storage/cloudSync.js:126,137,151-158`.
   - **Problema**:
     - *Contenedores anidados sin esquema*: `recentMaps` (`<= 12`), `groups.playerIds` (`<= 30`), `games.entries` (`<= 12`), `diceLog` (`<= 16` claves), `boardSnapshot` (`<= 24` claves) y `tags` (`<= 6`) solo acotan longitud/claves raíz, sin validar tipos, claves permitidas ni tamaños internos. Sumado a `emailPassword: true` sin `email_verified == true` ni App Check, permite rellenar documentos hasta 1 MiB y agotar cuotas Spark (o costes en Blaze).
     - *Desalineación cliente ↔ reglas*: `_sanitizeForFirestore()` en `cloudSync.js` no acota `targetVp` a entero `1..40` ni trunca `id`/`groupId`/`boardId`/`deviceId` a `<= 64` chars, mientras `firestore.rules:294,299-300` los rechazan. Un registro importado fuera de rango hace fallar con `PERMISSION_DENIED` todo el `writeBatch` (hasta 450 ops) y bloquea indefinidamente la cola de sync.
     - *Validaciones laxas / muertas*: `updatedAt`/`deletedAt` solo validan longitud `10..40` (sin regex ISO 8601); `player.color` acepta cualquier string `0..16` (sin `#RRGGBB`); `uidUnchanged`/`uidNotModified` (`:107-115,366-367`) son redundantes porque `isValidUserDoc` ya excluye `'uid'`.
   - **Nota positiva**: Aislamiento estricto por `isOwner(uid)` bajo `/users/{uid}` con `deny` global por defecto (`firestore.rules:364-401`); sin escalada de privilegios ni fugas cross-user; consultas en `firebaseClient.js:165-169` compatibles con `firestore.indexes.json` vacío.

3. **Activación de emulador HTTP (`127.0.0.1`) en producción mediante `?emulator=1`**
   - **Archivos**: `src/storage/firebaseClient.js:79-86`.
   - **Problema**: `window.location.search.includes('emulator=1')` conecta Auth y Firestore a `http://127.0.0.1:9099` y `:8080` sin comprobar que `hostname` sea `localhost`/`127.0.0.1`.
   - **Impacto**: Un enlace malicioso hacia producción redirige credenciales email/password y datos a HTTP local sin cifrar o provoca DoS de sincronización.

4. **Ausencia de CSP, anti-clickjacking, HSTS y `Permissions-Policy` + Firebase SDK desde CDN sin SRI**
   - **Archivos**: `_headers:19-21`, `index.html:4-30`, `src/storage/firebaseClient.js:6,68-73`, `package.json:17-27`.
   - **Problema**: `_headers` solo envía `X-Content-Type-Options` y `Referrer-Policy` (sin CSP ni `X-Frame-Options`/`frame-ancestors`), lo que deja sin defensa en profundidad frente al XSS P0 y habilita clickjacking sobre acciones destructivas. Además, `firebaseClient.js` importa `firebase-{app,auth,firestore}.js` `11.4.0` dinámicamente desde `gstatic.com` sin SRI ni presencia en `package.json` (fuera de `npm audit`, incluso en Android Capacitor).

### Bugs Rotos y Riesgos de Pérdida de Datos

5. **Condición de carrera en outbox descarta ediciones locales concurrentes con la sincronización**
   - **Archivos**: `src/storage/persistence.js:210-221`, `src/storage/cloudSync.js:353,447,569-587,651,736,999`.
   - **Problema**: `clearOutboxEntries(keys)` borra entradas solo por `op.key` sin comparar `updatedAt`. Si el usuario edita un registro mientras `pushOutboxNow()`, `runFirstLoginMerge()`, `pushAllLocalToCloud()` o `replaceLocalWithCloud()` esperan promesas de red, la edición más reciente se elimina silenciosamente del outbox. Además `_syncInFlight` solo protege `syncNow()`, no el resto de operaciones cloud.
   - **Impacto**: Pérdida silenciosa de cambios locales en la nube o sobreescritura posterior desde otro dispositivo.

6. **`pushAllLocalToCloud()` ignora tombstones locales y vacía operaciones `delete` pendientes**
   - **Archivos**: `src/storage/cloudSync.js:613-685` (esp. `:634-652`).
   - **Problema**: Sube solo arrays activos (`players`, `groups`, `games`), omite `getTombstones()` y luego vacía completamente `_syncOutbox`.
   - **Impacto**: Los registros borrados localmente nunca se eliminan en Firestore y reaparecen al siguiente `fullReconcile`.

7. **`sw.js` omitido del build `--mobile` (`www/`), rompiendo PWA offline en despliegues Cloudflare Pages**
   - **Archivos**: `scripts/build.js:147-162,241-257`, `_headers:1-2`, `src/main.js:107`.
   - **Problema**: `build:mobile` copia `PRECACHE_URLS` + `_headers` + `og-preview.png` a `www/`, pero nunca llama `copyAsset('sw.js')`, pese a que `_headers:1` configura `/sw.js` y `www/` se usa para Cloudflare Pages y `cap sync`.
   - **Impacto**: `navigator.serviceWorker.register('./sw.js')` recibe `404` en producción web servida desde `www/`.

8. **Botón físico/gesto Atrás de Android (`backButton`) nunca cierra `#editModal` ni estados activos**
   - **Archivos**: `src/storage/nativeBridge.js:146-182` (esp. `:161-165`) vs `src/ui/boardEditor.js:284-285,344-346`.
   - **Problema**: `nativeBridge.js` comprueba `editModal.classList.contains('open')`, pero `boardEditor.js` alterna únicamente `modal.style.display = 'block' | 'none'`. Tampoco cierra `swapBanner`, modo edición ni `#buildGuideBar`.
   - **Impacto**: Pulsar Atrás con el editor de hexágono abierto minimiza/cierra la app en Android.

9. **`viewport-fit=cover` sin `env(safe-area-inset-*)` + colisión de media queries móviles**
   - **Archivos**: `index.html:6,10,1719-1725,3563-3566,4314-4317,4860-4894`, `capacitor.config.json:1-16`.
   - **Problema**: Se declara `viewport-fit=cover` y `black-translucent`, pero no existe ningún `env(safe-area-inset-*)` ni configuración `StatusBar`/`SystemBars`. Además `@media (max-width:640px) { body { padding: 8px 8px 36px; } }` (`:3563-3566`) es sobrescrita por `@media (max-width:900px) { body { padding: 14px 10px 44px; } }` (`:4860-4863`).
   - **Impacto**: Header, `.board-focus-mode`, `.edit-modal` y `.toast-host` colisionan con notch y barra de gestos en Android edge-to-edge.

---

## P1 — Alto Impacto en UX Móvil/Web, Rendimiento y Mantenibilidad

### UX Móvil/Web, Accesibilidad y Flujo Auth

1. **HUD sobrecargado alrededor del tablero hexagonal**
   - **Archivos**: `index.html:4917-4932,5155-5178,5206-5208`, `src/ui/mapgen.js:239-247`.
   - **Impacto**: `.board-toolbar` apila **15 controles** simultáneos sobre el mapa (partiéndose en 3–4 filas en 360–412px y comprimiendo el tablero ya acotado a `min(460px, 56vh)` en `:4877-4879`), mientras `#btnToggleShortcuts` ("Atajos" de teclado) se muestra incluso en Android táctil.

2. **Targets táctiles inferiores a 44–48px en controles principales**
   - **Archivos**: `index.html:462-467,525-538,585-598,940-954,992-1002,1183-1195,1618-1650,3209-3222`.
   - **Impacto**: Incluso bajo `(pointer: coarse)` quedan en `32–40px`: `.lang-switcher button` (`32×32`), `.dice-chip` (`36×36`), `.btn-icon` de cierre de los 5 modales (`36×36`), `.tb-btn` (`38px`), `.switch` (`38×22`), `.num-step-btn` (`38×40`).

3. **12 botones solo-icono sin `aria-label` y `<textarea>` sin `<label>`**
   - **Archivos**: `index.html:5116-5118,5160,5162,5175-5176,5194,5245,5257,5272,5297`, `src/ui/stats.js:825`.
   - **Impacto**: 7 botones SVG (`#btnCopySeed`, `#btnCopyLink`, `#btnShowQr`, `#btnZoomIn`, `#btnZoomOut`, `#btnUndoEdit`, `#btnRedoEdit`) y 5 cierres `✕` carecen de `aria-label`; `#ngMatchNote` depende solo de `placeholder`.

4. **Modales sin scroll-lock/`inert` + `window.prompt()` en texto plano para contraseña**
   - **Archivos**: `index.html:2402-2412,5281`, `src/ui/cloudUi.js:40-64,312-345,395-417,437`, `src/ui/qr.js:365-384`, `src/ui/tabletop.js:1391-1404`, `src/ui/stats.js:3579-3651`.
   - **Impacto**: Scroll-chaining detrás de `.dialog-overlay` en Android WebView; `window.prompt()` (`cloudUi.js:343`) pide la contraseña de reautenticación en texto plano; `#cloudPasswordInput.value` no se limpia al cerrar/enviar y mantiene `autocomplete="current-password"` en modo registro.

5. **Desincronización Auth Capacitor/Web, ventana destructiva en `deleteAccount()` y pulido móvil**
   - **Archivos**: `capacitor.config.json:10-15`, `src/storage/firebaseClient.js:121-131,190-196,218-226`, `src/storage/cloudSync.js:888-921`, `src/storage/nativeBridge.js:28-59`, `src/ui/boardEditor.js:420-450`, `src/ui/mapgen.js:1210-1228,1946-1966`, `src/ui/cloudUi.js:167-173,178,353-357,391,412`.
   - **Detalle**: (a) En Capacitor, si falla `signInWithCredential` tras login nativo queda sesión nativa huérfana y si el plugin falta cae a popup (rechazado en WebView); `deleteAccount()` borra todos los docs Firestore antes de `deleteUser()`, dejando pérdida permanente si falla/cancela reauth; (b) `Escape` en modo foco + edición cierra ambas capas en una pulsación (`boardEditor.js` + `mapgen.js`); (c) `nativeHaptic()` solo se usa en `tabletop.js:179`, nunca en el tablero/long-press; (d) `#btnCloudGoogle` sin estado loading/disabled, sin indicador `online`/`offline`, `theme-color` sin actualizar en modo oscuro y errores crudos `err.message` de Firebase en UI.

### Rendimiento (estático — impactos marcados como `no perfilado`)

6. **Generación de tableros 100 % síncrona en main thread con `TIME_BUDGET_MS = 0` (`no perfilado`)**
   - **Archivos**: `src/engine/solver.js:113,132,138,171-185,498-525,997-1484`, `src/ui/mapgen.js:848,1424`, `index.html:5076`.
   - **Problema**: `getOpts()` fija `pipAttempts: 30` sin pasar `timeBudgetMs` (desactivando el deadline) y sin Web Worker; `assignResourcesRegionOnce` asigna `Set`/arrays por nodo de backtracking. Riesgo de Long Tasks / INP > 500 ms en escenarios grandes (Navegantes / 5–6j) en Android WebView (`no perfilado`).

7. **Bundle monolítico ~995 KB JS sin minificar ni code-splitting + 151 KB `index.html` inline (`no perfilado`)**
   - **Archivos**: `scripts/build.js:24-52,85-105`, `index.html:31-4896,5305`.
   - **Problema**: Se concatenan los 26 módulos (incluidos ambos idiomas ES+EN = 123 KB y las 76 plantillas) en `main_monolith_v6.js` síncrono + 4,865 líneas de CSS inline. Penaliza LCP/TTI/parse en móvil (`no perfilado`).

8. **Coste SVG/GPU en Android WebView: `feDropShadow`, atributo `transform`, `backdrop-filter` y reflows (`no perfilado`)**
   - **Archivos**: `src/renderer/svg.js:27,116,192-194,304,345,514,659,691,711,760,854-863,889-923,1003-1018,1057-1072,1214-1224,1252,1282-1297`, `src/ui/boardEditor.js:126-447`, `src/ui/mapgen.js:1326-1340`, `index.html:925,1130,2407,2682`.
   - **Problema**: (a) Decenas de nodos con `feDropShadow` dentro de `#viewportGroup` re-rasterizados en CPU al mutar el atributo SVG `transform` en pan/pinch; (b) 3 capas con `backdrop-filter: blur(...)` sobre el SVG; (c) reflows síncronos en `mousemove` (`showHexTooltip`), pinch y `wheel` (`getScreenCTM()`/`getBoundingClientRect()`); (d) reconstrucción total del SVG (`vp.innerHTML = renderBoardSVG(...)`) al abrir/cerrar edición o cambiar fila de guía (`no perfilado`).

9. **Hot paths de DOM, doble generación en snapshots y serialización síncrona en `localStorage` (`no perfilado`)**
   - **Archivos**: `src/ui/tabletop.js:248-313,505-523,1293-1361`, `src/ui/mapgen.js:1656-1683,2048-2085`, `src/ui/stats.js:2089-2339,3133-3260,3715-3727`, `src/storage/persistence.js:155,223-345,503-526,613-615,842-853`, `src/main.js:226-290`, `sw.js:2-18,65-88`, `src/storage/nativeBridge.js:61-91`.
   - **Problema**: (a) Timer de mesa cada 200 ms ejecuta 7 `querySelectorAll`, reescribe `innerHTML` y anima `style.width` (en vez de `scaleX()`); (b) `restoreBoardSnapshot()` y `buildMiniBoardSvgForCard()` ejecutan `generateBoard()` completo innecesariamente (y `restoreBoardSnapshot` renderiza dos veces); (c) cada guardado escribe `localStorage` síncrono + clona con `JSON.parse(JSON.stringify)` (y `loadKey` siempre parsea `localStorage`); (d) ~16 `await loadKey` en serie al arrancar, historial sin paginación, SW SWR revalidando ~1.15 MB en cada visita pese a `CACHE_NAME` con hash SHA-256, y pico de memoria en exportación PNG 1800px + base64 en WebView (`no perfilado`).

### Bugs Funcionales, Consistencia de Builds y Mantenibilidad

10. **Visor de conflictos y perfil de jugador leen `e.playerName` en lugar de `e.name`**
    - **Archivos**: `src/ui/cloudUi.js:189-190`, `src/ui/stats.js:3384` (vs `src/storage/persistence.js:696`).
    - **Impacto**: Los conflictos muestran siempre `?:10, ?:8` y los rivales eliminados aparecen como `?`.

11. **Claves i18n faltantes (`chartWinPct`, `chartGoalPct`), 5 toasts sin traducir y colisión en `localStorage['catan_lang']`**
    - **Archivos**: `src/ui/stats.js:2658,2669`, `src/ui/mapgen.js:1650-1685`, `src/i18n/i18n.js:1802,1817`, `src/main.js:216,228,298`.
    - **Impacto**: `aria-label` literales en gráficas SVG, español fijo en modo `en` al restaurar snapshots, y `setLang()` sobrescribiendo con texto plano `'es'`/`'en'` el sobre JSON que `saveKey('catan_lang')` espera parsear.

12. **`importBackup('merge')` re-encola toda la BD; `friendlyRobber` perdido en sync; botón sync duplicado**
    - **Archivos**: `src/storage/persistence.js:1309-1344`, `src/storage/cloudSync.js:155-180`, `src/ui/cloudUi.js:288-305`.
    - **Detalle**: (a) `merge` pasa `forceTouchTimestamp: true`, tocando `updatedAt` de registros intactos y disparando escrituras masivas a Firestore (además `idMap`/`mergedAvatars` usan `{}` plano vulnerable a colisión de prototipo); (b) `_sanitizeForFirestore('games')` omite `friendlyRobber`; (c) `#btnCloudSyncNow` y `#btnCloudReconcileAll` ejecutan ambos `syncNow({ fullReconcile: true })`.

13. **Fuente de verdad invertida (`Generador CATAN V6.html` sobrescribe `index.html`) y enlaces rotos en `build:standalone`**
    - **Archivos**: `scripts/build.js:19,211,221-236`, `index.html:27-30,5218`, `scripts/serve_local.js:38-48`.
    - **Detalle**: `npm run build` sobrescribe `index.html` desde `Generador CATAN V6.html` (destruyendo ediciones directas a `index.html`); `build:standalone` deja rotos `./manifest.json`, `./icons/*` y `./privacy.html`. Adicionalmente, `scripts/serve_local.js` sufre path traversal a directorios hermanos (`!filePath.startsWith(ROOT)` sin `path.sep`), expone archivos ocultos (`.git/*`) y crashea sin `try/catch` en `decodeURIComponent()`.

14. **Deuda arquitectónica (monolitos y bundler por regex)**
    - **Archivos**: `index.html` (**5,308 L**, 91.7 % CSS inline), `src/ui/stats.js` (**4,056 L / 200 KB**), `src/ui/mapgen.js` (**2,134 L**), `src/i18n/i18n.js` (**1,929 L**), `src/engine/solver.js` (**1,578 L**), `src/ui/tabletop.js` (**1,481 L**), `src/storage/persistence.js` (**1,420 L**), `src/renderer/svg.js` (**1,297 L**), `scripts/build.js:55-64`.
    - **Impacto**: El bundler concatena ES modules quitando `import`/`export` por regex a un único scope global (riesgo silencioso de colisión de símbolos y sin soporte para `export default` o alias `as`). Conviene extraer el CSS a `styles/` y trocear `stats.js` (métricas/CSV, gráficas/PNG, formulario, historial, jugadores/grupos) y `persistence.js` (avatares, backup).

---

## Redundancias y Limpieza (Código y Archivos Legacy)

### Estado de archivos legacy en raíz (solo referencias activas)
| Archivo | Estado | Evidencia |
|---|---|---|
| `Abrir CATAN con Nube.bat` | **Eliminable** | 0 referencias en `src/`, `scripts/`, `package.json`, `index.html`, `sw.js` o `tests/`; lanzador manual antiguo con marca/URL vieja. |
| `Generador CATAN V6.html` | **No eliminable aún** | Idéntico byte-a-byte a `index.html`, pero `scripts/build.js:19,211` lo usa como archivo *fuente* y `tests/edit.test.js:434,574` lo lee. Eliminable tras invertir la fuente a `index.html`. |
| `main_monolith_v6.js` | **No eliminable** | Bundle activo cargado en `index.html:5305`, precacheado en `sw.js:6` y evaluado por las 6 suites en `tests/`. |
| `privacy.html` | **No eliminable** | Activo en `index.html:5218`, `i18n.js`, `cloudUi.js`, `sw.js:8` y tests. |

### Código muerto, imports y claves huérfanas
- **Funciones/estado sin llamadores**:
  - `src/storage/persistence.js:394` (`resetPersistenceDbHandle`), `:1205` (`processAvatarImageFile`), `:490` (ternario redundante con ambas ramas iguales).
  - `src/ui/mapgen.js:852` (`qualityBadge`), `:825` (variable local `hasRobber` sin uso).
  - `src/state/appState.js:54` + `src/ui/stats.js:3995` (`appState.lastStatsSub` solo escritura).
  - `firestore.rules:107-115,366-367` (`uidUnchanged`, `uidNotModified`).
- **11 imports sin uso**:
  - `src/engine/solver.js`: `poolFromCounts`, `poolFromSequence`, `buildHexes`, `axialToPixel`, `hexCorner`, `buildBoundaryLoops`.
  - `src/ui/boardEditor.js`: `NO_NUMBER_TYPES`.
  - `src/ui/mapgen.js`: `NO_NUMBER_TYPES`, `getForeignIslandVp`.
  - `src/ui/stats.js`: `getExpRules`, `generateRandomSeed`.
- **15 claves i18n huérfanas en `src/i18n/i18n.js`**: `secCk`, `optCkLabel`, `optCkHint`, `optFriendlyRobber`, `optFriendlyRobberHint`, `summaryNoPorts`, `summaryNone`, `statsFriendlyRobberBadge`, `statsBalance`, `statsScoreGood`, `statsScoreMid`, `statsScoreLow`, `ckHintTbDefault`, `qualityUneval`, `ngOptFriendlyRobber`.

---

## Diagnóstico Anti-Slop

### Clasificación: **`light`**
- **Por qué no es `heavy`**: Tiene dirección e identidad genuinas — paleta náutica/pergamino coherente (`--sea-*`, `--parchment*`, `--brass*`, `index.html:60-90`), tipografía autoalojada con carácter (`Fraunces` + `Inter`, `:32-59`), `prefers-reduced-motion`, `:focus-visible`, modo alto contraste para daltonismo, tema nocturno, navegación direccional por teclado en el SVG (`svg.js:1080-1131`) y sistema inicial de iconos SVG propios (`.ui-ico`).
- **Por qué no es `healthy`**: Persisten los P0 de Capacitor (`backButton` y `safe-area`), targets táctiles `<44px`, HUD sobrecargado alrededor del mapa, y señales claras de slop residual:
  - **~130 emojis Unicode** mezclados con `.ui-ico` SVG en sidebar, modales, pestaña `💾 Respaldo` y estadísticas (`index.html`, `mapgen.js`, `tabletop.js`, `stats.js` — 41 hits `emoji-icon`).
  - **Sprawl de micro-tokens**: 14 valores distintos de `border-radius` sin escala en `:root`, 31 `box-shadow`, ~27 reglas `font-size` entre `8px` y `10.5px`, 6 `tracked-caps-label`, `transition: .15s` (all implícito) y `:hover` sin `@media (hover: hover)`.
  - **Indicador solo por color**: `.cloud-tab-dot` (`7×7px`, `aria-hidden="true"`, `cloudUi.js:88-100`) comunica error/pendiente únicamente por color + `title`.

### Dirección visual propuesta para *SettlerLab* (5 líneas)
- **Product**: Generador determinista offline de mapas hexagonales, asistente de mesa y registro de partidas compatible con Catán (6.ª ed.) para preparar y jugar partidas físicas desde teléfono o escritorio.
- **Character**: Cartográfico, táctil y sobrio — precisión de instrumento náutico sin ruido de tablero de control.
- **World**: Carta marina profunda (`#0A2A35`) y pergamino mate (`#EFE5C8`) con acentos de latón (`#C0912E`), donde el tablero hexagonal ocupa el centro absoluto y los controles se repliegan como herramientas de mesa.
- **Moments**: Al abrir la app el mapa domina la vista; en la mesa, un toque resalta el número de dado o edita un hexágono sin taparlo, con respuesta háptica breve y botón Atrás predecible en Android.
- **Signature**: La rosa de los vientos de latón y el anillo de foco dorado sobre el hexágono activo — un único acento cartográfico compartido entre el tablero, el armado paso a paso y el modo foco.

- **Evaluación `P1 #7` (medida el 2026-12-29 con `esbuild` + `zlib.gzipSync`)**:
  - `main_monolith_v6.js`: `1 097.2 KB` raw / `242.6 KB` gzip (actual) vs `695.9 KB` raw / `188.2 KB` gzip (minificado con `esbuild`, ahorro `-36.6%` raw / `-22.4%` gzip = `54.4 KB` gzip).
  - `solver.worker.js`: `278.6 KB` raw → **`170.2 KB` min / `42.1 KB` gzip** (`-38.9%` raw, aplicado).
  - `vendor/firebase-sdk.js` (ESM perezoso tree-shaken): **`355.7 KB` min / `109.7 KB` gzip** (0 KB al abrir la app offline; aplicado).
  - Candidatos a code-splitting: `src/ui/stats.js` (`203.7 KB` raw / `46.9 KB` gzip) e `src/i18n/i18n.js` (`122.2 KB` raw / `39.1 KB` gzip).
  - **Decisión justificada**: `main_monolith_v6.js` se mantiene sin minificar en esta iteración porque (1) el ahorro de transferencia real sobre gzip es moderado (`54.4 KB`), (2) `tests/columns.test.js` y `scripts/build.js` (`verifyAnchors`) validan anclas exactas sobre el código legible y (3) `build:standalone` (`file://`) no soporta chunks ESM dinámicos; en cambio, `solver.worker.js` y `vendor/firebase-sdk.js` sí se empaquetan minificados.
- **Resultado `npm audit` (2026-12-29, tras instalar `firebase@11` + `esbuild@0.28.2`)**:
  - Producción (`--omit=dev`): `5 high` transitivas en `@grpc/grpc-js <= 1.13.5` (transporte gRPC Node.js de `@firebase/firestore`, **excluido** del bundle de navegador `vendor/firebase-sdk.js`; fix exige `firebase@13.5.1`, breaking change incompatible con `@capacitor-firebase/authentication@6.3.1`).
  - Solo desarrollo: `@capacitor/cli` arrastra `rimraf`/`glob`/`minimatch` (`moderate`) y `tar` (`critical`), no incluidos en builds web ni Android.
- **Estado de `firestore.rules` (Bloque C, 2026-12-29)**:
  - Reglas locales endurecidas y verificadas por `tests/sync.test.js` (`rules_version = '2'`, `isOwner(uid)`, `hasOnly`, ISO 8601, `#RRGGBB`, esquemas `diceLog`/`boardSnapshot`/`tags`/`friendlyRobber`).
  - `npx firebase-tools@16.0.1 projects:list --non-interactive` confirmó que **no hay sesión Firebase CLI autenticada** en esta máquina (sin despliegue remoto automático).
  - Comando listo para publicar tras autenticar:
    `npx firebase-tools login` → `npx firebase-tools deploy --only firestore:rules --project catan-board-gensync`
- **Evaluación técnica de Firebase App Check (Plan Spark · Web + Capacitor Android)**:
  - **Objetivo**: proteger cuotas gratuitas de Spark (Auth email/password y escrituras/lecturas Firestore) frente a clientes automatizados o fuera de la app oficial.
  - **Proveedores recomendados**:
    - **Web (`settlerlab.pages.dev` y GitHub Pages)**: **reCAPTCHA v3** (gratis hasta 10 000 evaluaciones/mes en reCAPTCHA Enterprise o cuota estándar v3; invisible al usuario). *Matiz CSP:* exigiría volver a permitir `https://www.google.com/recaptcha/` y `https://www.gstatic.com/recaptcha/` en `script-src`/`frame-src` de `_headers`.
    - **Android Capacitor (`com.nanomasterelite.settlerlab`)**: **Play Integrity API** (incluida sin coste extra con cuenta Google Play Console; requiere `@capacitor-firebase/app-check` y SHA-256 de firma release registrado en Firebase Console).
  - **Impacto en modo Local-First / Offline / `file://`**: **nulo** para usuarios sin cuenta o en `file://`, porque Firebase SDK (`vendor/firebase-sdk.js`) ni siquiera se carga hasta que el usuario abre Nube. Los usuarios offline con sesión activa dependen del caché local (IndexedDB + outbox) hasta recuperar red para obtener token App Check.
  - **Plan de despliegue seguro (sin romper clientes existentes)**:
    1. Registrar ambos proveedores (Web + Play Integrity) en Firebase Console.
    2. Activar primero en modo **Monitor (Unenforced)** durante 1–2 semanas y revisar métricas de *Verified* vs *Unverified* en Auth y Firestore.
    3. Solo cuando >98 % de tráfico legítimo (web + AAB) esté verificado, activar **Enforce** en Firestore y luego en Auth.
  - **Limitación en plan Spark**: el riesgo principal sin App Check es el abuso de creación masiva de cuentas/escrituras; las reglas actuales ya aíslan por `uid` y acotan tamaños de documento y campos permitidos.

---

## Controles Positivos Verificados
- `escapeHtml()`, `sanitizeColor()` (`persistence.js:74-79`), `sanitizeAvatarDataUrl()` (`persistence.js:1041-1047`) y mitigación de CSV formula injection (`stats.js:3491-3494`) aplicados de forma consistente fuera de `boardSnapshot`.
- `sw.js:41-44` restringido a GET same-origin; `capacitor.config.json:5-7` usa `androidScheme: "https"` sin `cleartext`; fuentes `.woff2` autoalojadas con `font-display: swap`.
- Geometría con spatial hashing O(n) (`geometry.js:28-67`), solver numérico con `Int32Array`/bitmasks (`solver.js:226-495`) y capas Heatmap/Pips lazy (`svg.js:796-800`).
