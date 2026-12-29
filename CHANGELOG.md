# Registro de Cambios (Changelog) — SettlerLab

Este documento registra las modificaciones realizadas al código, las fechas en las que se implementaron y la justificación técnica de cada cambio para mantener un historial claro del proyecto.

## [2026-12-29] - V7.5.5 (Bloque C: App Check, `cap:sync`, AAB Release Firmado y Cierre Documental)
- **Evaluación de `firestore.rules` y Firebase App Check (`AUDIT.md`, `ROADMAP.md`):**
  - Verificado `npx firebase-tools@16.0.1`: sin sesión autenticada en esta máquina (sin despliegue remoto automático); documentado comando exacto listo para publicar `firestore.rules`.
  - Añadida evaluación técnica de **Firebase App Check** (reCAPTCHA v3 Web + Play Integrity Android, impacto nulo offline/`file://`, despliegue gradual *Monitor → Enforce* e implicaciones CSP en `_headers`).
- **Sincronización Capacitor y Release Android (`package.json`, `android/app/build.gradle`, `cap:sync`, `android:apk`, `android:apk:release`, `android:aab`):**
  - Subida versión Android/npm a **`7.5.5` (`versionCode 2`)** y añadido script `npm run android:apk:release` para generar APK release firmado.
  - Propagados los nuevos artefactos (`styles.css`, `solver.worker.js`, `vendor/firebase-sdk.js`, `sw.js`, `_headers` y 5 plugins nativos) a `android/`.
  - Compilados `app-debug.apk`, `app-release.apk` (firmado) y `app-release.aab` (firmado) bajo `android/app/build/outputs/` para instalación inmediata por cable USB (`adb`).
- **Documentación sincronizada (`README.md`, `AUDIT.md`, `ROADMAP.md`, `CHANGELOG.md`):**
  - Actualizado árbol de proyecto y contadores (`32` módulos en `src/`, `5` hojas en `styles/`, `index.html` de `467 L`, tamaños exactos de `main_monolith_v6.js`, `solver.worker.js`, `vendor/firebase-sdk.js` y `styles.css`).

## [2026-12-29] - V7.5.4 (Modularización Progresiva `P1 #14`: `styles/` + Split de Monolitos)
- **CSS externo modular (`styles/`, `styles.css`, `index.html`, `scripts/build.js`, `sw.js`):**
  - Extraídas las `5 045` líneas de `<style>` de `index.html` (de `5 513` a **`467` líneas**) a 5 hojas ordenadas por cascada (`styles/00-tokens-fonts.css`, `10-layout-board.css`, `20-tabletop-stats.css`, `30-modals-cloud.css`, `40-themes-responsive.css`), compiladas en `styles.css` (`122.5 KB`), precacheadas en `sw.js`/`www/` y re-incrustadas automáticamente (con fuentes `.woff2` en base64) en `build:standalone`.
  - Verificado balance exacto de llaves (`depth = 0`) en todos los cortes para preservar la cascada CSS byte a byte.
- **División de `persistence.js` y `stats.js` (`src/storage/`, `src/ui/`, `scripts/build.js`):**
  - `src/storage/persistence.js` (`1 546 L`) → `persistence.js` (`1 145 L`), `avatars.js` (`213 L`) y `backup.js` (`208 L`).
  - `src/ui/stats.js` (`4 199 L`) → `statsPlayers.js` (`599 L`), `statsNewGame.js` (`1 633 L`), `statsHistory.js` (`613 L`), `statsMetrics.js` (`1 024 L`) y `stats.js` (`396 L`).
  - Total en `MODULE_ORDER`: **`26` → `32` módulos**. Actualizados `import`/`export` ESM válidos en `cloudSync.js`, `cloudUi.js`, `persistence.js`, `avatars.js`, `backup.js` y los 5 módulos `stats*.js`, preservando las anclas de `tests/columns.test.js` y `verifyAnchors`. Verificados `build:standalone`, `build:mobile` y `8/8` suites en verde.

## [2026-12-29] - V7.5.3 (Firebase SDK Local `P0 #4` y Benchmark `P1 #7`)
- **Seguridad y empaquetado local (`package.json`, `scripts/firebase-sdk-entry.js`, `scripts/build.js`, `src/storage/firebaseClient.js`, `_headers`, `vendor/firebase-sdk.js`, `sw.js`, `tests/`):**
  - Añadidos `firebase@^11` (`dependencies`) y `esbuild` (`devDependencies`).
  - Creado `scripts/firebase-sdk-entry.js` (tree-shaking explícito de los símbolos exactos usados de `app`, `auth` y `firestore`) y compilado desde `scripts/build.js` a `vendor/firebase-sdk.js` (**355.7 KB min / 109.7 KB gzip**, precacheado en `sw.js`/`www/` y verificado en `--check`).
  - Reemplazadas las 3 importaciones dinámicas a `https://www.gstatic.com` por un único `import('./vendor/firebase-sdk.js')` perezoso en `firebaseClient.js`; eliminada `https://www.gstatic.com` de `script-src` y `connect-src` en `_headers`.
  - Minificado `solver.worker.js` con `esbuild` (`278.6 KB raw → 170.2 KB min / 42.1 KB gzip`, `-38.9%` raw).
  - Documentado benchmark `P1 #7` (raw/gzip de `main_monolith_v6.js`, `solver.worker.js`, `vendor/firebase-sdk.js`, `stats.js` e `i18n.js`) y resultado de `npm audit` en `AUDIT.md`.
  - Añadidas pruebas estática (`tests/sync.test.js` §10) y E2E de importación ESM real en Chrome (`tests/browser.e2e.js`).

## [2026-12-29] - V7.5.2 (Editor Interactivo de Fotos de Perfil)
- **Avatares ajustables (`src/storage/persistence.js`, `src/ui/stats.js`, `src/i18n/i18n.js`, `index.html`, `tests/`):**
  - Añadidos `normalizeAvatarCropParams()` (`zoom 1..3`, `panX/panY -1..1`, `rotation` ajustada a `0°/90°/180°/270°`), `loadImageFromDataUrl()` (con saneamiento estricto anti-SVG) y soporte de `rotation` + `targetCanvas` en `renderCroppedAvatarFromImage()` (mantiene 100 % eliminación de EXIF/GPS y almacenamiento exclusivo en IndexedDB).
  - Sustituidos los 3 sliders aislados por un visor interactivo `#avatarCropStage` (`168×168 px`, máscara circular, indicador `#avatarCropZoomVal`) con **arrastre ratón/táctil (pointer drag)**, **pellizco táctil (pinch-to-zoom)**, **rueda de ratón**, **atajos de teclado** (flechas, `+`/`-`, `R`), botones de rotación `↶ 90°` / `↷ 90°` y botón **`Ajustar foto`** disponible tanto sobre fotos recién cargadas como sobre avatares ya guardados (y acceso rápido desde el modal de perfil de jugador).
  - Añadidas pruebas unitarias (`tests/persistence.test.js` §8i) y E2E en navegador real (`tests/browser.e2e.js`: reajuste, rotación, zoom `200%` y persistencia en IndexedDB).

## [2026-12-29] - V7.5.1 (Web Worker del Solver `P1 #6` y Limpieza)
- **Solver en Web Worker (`solver.worker.js`, `src/ui/mapgen.js`, `scripts/build.js`, `sw.js`, `_headers`, `tests/browser.e2e.js`):**
  - Generado `solver.worker.js` (12 módulos puros sin DOM) desde `scripts/build.js` e incluido explícitamente en `PRECACHE_URLS`, `www/` (`--mobile`) y en el hash SHA-256 de `sw.js` (`workerBundle`), garantizando invalidación de caché si cambia el wrapper `self.onmessage`.
  - Añadida `doGenerateAsync()` con fallback síncrono automático en `file://`/Node o ante error del worker, cancelación de respuestas obsoletas (`_activeGenReqId`) e indicador `aria-busy="true"` en `#btnGenerate`/`#btnGenerateTop`.
  - *Justificación determinista:* se mantiene deliberadamente sin `timeBudgetMs` por reloj para garantizar tableros idénticos entre dispositivos para la misma semilla.
  - Añadida directiva `worker-src 'self'` a `Content-Security-Policy` en `_headers`.
  - Eliminada la variable sin uso `hasRobber` (`src/ui/mapgen.js`) y la clave i18n huérfana `optFriendlyRobber` (`src/i18n/i18n.js`).

## [2026-12-28] - V7.5.0 (Hardening Post-Auditoría & Pulido UI Light · `438299b`)
- **Seguridad y `firestore.rules` (`persistence.js`, `mapgen.js`, `svg.js`, `boardEditor.js`, `firestore.rules`, `cloudSync.js`, `firebaseClient.js`, `_headers`, `serve_local.js`):**
  - Añadido `sanitizeBoardSnapshot()` con allowlists estrictas de terrenos, puertos, números (simples/duales) y `opts`, aplicado en `migrateGame()`, `restoreBoardSnapshot()` y `_sanitizeForFirestore()`, además de escape SVG/HTML en `svg.js` y `boardEditor.js` (cierra Stored SVG/DOM XSS).
  - Endurecido `firestore.rules` (delegado a `firestore-rules-author`): validación ISO 8601 en timestamps, color hex `#RRGGBB`, esquemas internos de `diceLog`, `boardSnapshot` (con `shareSeed`/`inputSeed` opcionales), `tags`, campo opcional `friendlyRobber` y limpieza de `uidUnchanged`/`uidNotModified`.
  - Alineado `_sanitizeForFirestore()` (`targetVp` entero `1..40`, IDs `≤ 64`, `friendlyRobber`, color hex y `boardSnapshot` saneado).
  - Restringido `?emulator=1` estrictamente a `localhost`/`127.0.0.1`, guardia contra DOM clobbering en `CATAN_FIREBASE_CONFIG`, manejo seguro de Google Sign-In nativo en Capacitor (sin fallback a popup WebView y con `nativeSignOut()` si falla `signInWithCredential`).
  - Añadidas cabeceras `Content-Security-Policy`, `X-Frame-Options: DENY`, `Strict-Transport-Security` y `Permissions-Policy` en `_headers`.
  - Reemplazado `window.prompt()` en texto plano por `#reauthModalOverlay`, limpieza de `#cloudPasswordInput`, `autocomplete="new-password"` en registro, mapeo de `err.code` sin exponer mensajes crudos y `#btnCloudGoogle` deshabilitado durante login.
  - Corregido `scripts/serve_local.js`: `try/catch` en `decodeURIComponent`, validación estricta `ROOT + path.sep` y bloqueo de rutas con segmentos ocultos (`/.`).
- **Sincronización, Builds y Capacitor Android (`cloudSync.js`, `persistence.js`, `nativeBridge.js`, `scripts/build.js`, `index.html`, `tests/`):**
  - Cola secuencial compartida `_enqueueCloudOp()`, `clearOutboxEntries()` sensible a `updatedAt`, captura de `ackEntries` antes de llamadas de red, propagación de `tombstones` en `pushAllLocalToCloud()` y reautenticación previa reforzada en `deleteCloudAccountAndData()`.
  - Invertida la fuente de verdad a `index.html` en `scripts/build.js` (eliminados `Generador CATAN V6.html` y `Abrir CATAN con Nube.bat`), añadido `copyAsset('sw.js')` en `--mobile` (`www/`) y neutralizados enlaces relativos rotos en `--standalone`.
  - Corregido `backButton` de Android en `nativeBridge.js` (`editModal.style.display === 'block'`, `swapBanner`, modo edición, guía de armado y `#reauthModalOverlay`), añadido `env(safe-area-inset-*)` y corregido el orden `@media (max-width:640px)` vs `(max-width:900px)`.
  - Protegido el fallback web `navigator.vibrate()` con `(!navigator.userActivation || navigator.userActivation.hasBeenActive)` para evitar avisos de Chrome en carga inicial.
- **Bugs Funcionales, Rendimiento Seguro y Pulido Anti-Slop `light` (`cloudUi.js`, `stats.js`, `i18n.js`, `mapgen.js`, `tabletop.js`, `svg.js`, `index.html`):**
  - Corregido `e.name || e.playerName` en conflictos y perfil de jugador; añadidas claves i18n faltantes (`chartWinPct`, `chartGoalPct` y 5 toasts de `restoreBoardSnapshot`); corregida colisión de sobre JSON/texto plano en `localStorage['catan_lang']`; `forceTouchTimestamp: mode === 'replace'` y `Object.create(null)` en `importBackup()`; `#btnCloudSyncNow` usando sync delta; `Escape` con `stopImmediatePropagation()` en `boardEditor.js`; sincronización de `<meta name="theme-color">` en modo oscuro; `body.modal-open` scroll-lock.
  - Retirados `feDropShadow` repetidos en nodos del tablero y `backdrop-filter` de `.board-toolbar`/`.hex-tooltip`; `rAF` en `wheel`/`mousemove` y CTM cacheado en pinch; barra de temporizador con `transform: scaleX()` y memoización de `ngPlayerSlot`; restauración de snapshots sin doble solver; `loadKey()` paralelizados en arranque y nube; limpieza de código muerto, 11 imports sin uso y 14 claves i18n huérfanas.
  - Pulido UI `light`: tokens `--radius-*` y `--shadow-*`, transiciones explícitas, `@media (hover: hover)`, fuentes mínimas `11 px`, toolbar compacta con `#toolbarMore` plegable `<1080 px`, `#btnToggleShortcuts` oculto en táctil, targets `≥ 44 px` en `(pointer: coarse)`, 12 `aria-label` + `<label>` de `#ngMatchNote`, `.cloud-tab-dot` con forma distintiva + `.sr-only` y purga de 55 emojis decorativos en ES/EN (`detect.js`: **57 → 28**; `record.js --check`: **300/300 IDs, 6/6 links**; **8/8 suites en verde**).

## [2026-12-28] - V7.5.0: App Android Nativa (Capacitor 6), Higiene de Marca, SEO/OpenGraph, i18n Completo y Licencia GPLv3
- **Empaquetado Capacitor 6 Android (`package.json`, `capacitor.config.json`, `android/`, `src/storage/nativeBridge.js`, `scripts/build.js`):**
  - Configurado `com.nanomasterelite.settlerlab` (`targetSdkVersion 35`, `minSdkVersion 23`, `versionName 7.5.0`) con 5 plugins nativos (`@capacitor/app`, `@capacitor/filesystem`, `@capacitor/share`, `@capacitor/haptics`, `@capacitor-firebase/authentication`), iconos adaptativos y splash screens propios sin texto de marca de terceros.
  - Cableado `nativeShareOrSaveFile()` también en exportación PNG/SVG del tablero (`src/ui/mapgen.js`) y añadida configuración condicional `signingConfigs.release` leyendo `android/keystore.properties` (ignorado en `.gitignore`) en `android/app/build.gradle`.
  - Añadido modo `--mobile` en `scripts/build.js` para sincronizar `www/`.
- **Higiene de marca SettlerLab y metadatos SEO/OpenGraph (`Generador CATAN V6.html`, `manifest.json`, `firebase.json`, `src/storage/persistence.js`, `src/ui/mapgen.js`):**
  - Actualizado `oAuthBrandDisplayName` a `"SettlerLab"`, `manifest.json` neutral en inglés, `app: 'SettlerLab'` (`appVersion: '7.5.0'`) en respaldos JSON, nombres de archivo `settlerlab-map-*` en PNG/SVG y etiquetas `<meta name="description">`, `og:*` y `twitter:*` en `<head>`.
- **Paridad i18n 100 % ES/EN (`src/i18n/i18n.js`, `src/storage/nativeBridge.js`, `Generador CATAN V6.html`, `privacy.html`):**
  - Extendido `applyStaticTranslations()` para soportar `data-i18n-aria-label` y `data-i18n-placeholder`; añadidas 9 claves en `es` y `en` cubriendo `#topTabs`, `#seedInput`, `#buildGuideBar`, `#diceStrip`, `#statsSubnav`, `#langSwitcher`, `#btnGenerateTop`, `#btnToggleShortcuts` y el error nativo de Google Sign-In.
  - Completadas en inglés las secciones 1–3 de `privacy.html` con el mismo nivel de detalle que español.
- **Licencia y documentación (`LICENSE`, `package.json`, `README.md`, `ROADMAP.md`, `CHANGELOG.md`):**
  - Añadido archivo oficial `LICENSE` bajo **GNU GPLv3 (`GPL-3.0-or-later`)** y sincronizada toda la documentación y footer a `V7.5.0`.

## [2026-12-27] - V7.4.1: Identidad SettlerLab, Privacidad Play Store y Borrado Seguro de Cuenta
- Rebranding a **SettlerLab**, política de privacidad bilingüe con sección de eliminación de cuenta y tabla *Data Safety* en `privacy.html`, y endurecimiento de re-autenticación previa obligatoria antes de borrar documentos en Firestore (`src/storage/cloudSync.js`, `tests/sync.test.js`).

## [2026-12-25] - V7.4: Notas/Etiquetas Rápidas de Partida, Tendencia SVG en Perfil, Exportación CSV y Encuadre Manual de Foto
- **Notas breves y etiquetas rápidas de 1 toque (`src/config/constants.js`, `src/storage/persistence.js`, `src/storage/cloudSync.js`, `src/ui/stats.js`, `firestore.rules`):**
  - Bloque plegable opcional `#ngNoteDetails` en *Registrar Partida* con 8 chips rápidos (`🔥 Final cerrado`, `🔄 Remontada`, `🛣️ Robo de Ruta`, `⚔️ Robo de Ejército`, `🎲 Dados locos`, `⚡ Partida rápida`, `⏳ Partida larga`, `🏴‍☠️ Bárbaros`; máx. 6) y nota libre (`≤ 280` caracteres), preservados en borrador, mostrados y buscables en *Historial*, y sincronizados en Firestore (`note` y `tags` opcionales añadidos a `firestore.rules`).
- **Gráfica de evolución temporal en Perfil de Jugador (`src/ui/stats.js`, `Generador CATAN V6.html`):**
  - `buildPlayerTrendSvg()` dibuja la curva cronológica de `% Meta PV` (últimas 20 partidas) con línea de referencia `100%` y puntos diferenciados para victorias en `#playerProfileModalOverlay`.
- **Exportación CSV compatible con Excel (`src/ui/stats.js`):**
  - Botones **`📥 CSV`** en *Historial* (`buildHistoryCsv`) y *Estadísticas* (`buildStatsCsv`) con BOM UTF-8 (`\uFEFF`) y protección contra inyección de fórmulas (`=`, `+`, `-`, `@`).
- **Encuadre manual y zoom de foto de perfil (`src/storage/persistence.js`, `src/ui/stats.js`, `Generador CATAN V6.html`):**
  - Deslizadores de **Zoom (`1×–2.5×`)**, **Horizontal**, **Vertical** y **`↺ Centrar`** sobre vista previa local en vivo (`loadImageFromAvatarFile` + `renderCroppedAvatarFromImage`), manteniendo el recorte 100 % local sin EXIF.

## [2026-12-25] - V7.3.1: Fixes Post-Auditoría OpenCode (F1–F8: Layout Móvil 320/390, SW Tarjetas, Purga Avatares, Impresión, Táctil y Docs)
- **Layout móvil sin desborde real (`F1`) y objetivos táctiles (`F5`) (`Generador CATAN V6.html`, `tests/browser.e2e.js`):**
  - Añadido `flex-wrap: wrap` en `header` y `.header-actions` (`flex-shrink: 1; max-width: 100%; width: 100%`) bajo `@media (max-width:640px)`, eliminando el desborde horizontal a 487 px en 320/390 px y el recorte del modal de perfil.
  - Ampliados objetivos táctiles en `(pointer: coarse)` / `≤ 640 px`: `.num-step-btn` (`38×40 px`), `.tb-btn` (`min-height: 38 px`), `.dice-chip` (`36×36 px`) y controles de cabecera (`36 px`).
  - Corregidas todas las aserciones de desborde en `tests/browser.e2e.js` para medir contra `document.documentElement.clientWidth` (no `window.innerWidth`, que Chrome móvil inflaba al layout desbordado).
- **Protección de borrador SW (`F2`), impresión limpia (`F4`) y `privacy.html` offline (`F7`) (`src/main.js`, `Generador CATAN V6.html`, `scripts/build.js`, `sw.js`):**
  - Selector del toast SW actualizado a `#sub-newgame #ngStatsTable [data-player-row] || appState.newGameDraft` para proteger también la vista móvil de Tarjetas.
  - Añadido `.dice-strip` a `display: none !important` en `@media print` y `'./privacy.html'` a `PRECACHE_URLS` (14 activos precacheados).
- **Purga de avatares huérfanos (`F3`) y rollback en fallo IndexedDB (`F6`) (`src/storage/persistence.js`, `src/ui/stats.js`, `src/i18n/i18n.js`):**
  - Añadido `pruneLocalAvatars(validPlayerIds)` ejecutado tras `applyRemoteSyncSnapshot()` (después de `remapLocalAvatars`) y tras `importBackup()` (en modos `merge` y `replace`, incluso sin `localAvatars` en el JSON); filtrado por IDs activos en `exportBackup()` y el contador de *💾 Respaldo*.
  - `_persistLocalAvatarsMap()` revierte `appState.playerAvatars` si falla `idbSet` y `handleSavePlayer` muestra toast `avatarSaveError` en fallo.
- **Unificación de versiones y documentación (`F8`) (`src/i18n/i18n.js`, `src/ui/stats.js`, `src/storage/persistence.js`, `README.md`, `ROADMAP.md`):**
  - Footer actualizado a `V7.3` (incluyendo atajo `F`), placeholder de semilla a `CATAN-62-XXXX`, `appVersion: '7.3'`, y `README.md` / `ROADMAP.md` sincronizados (8 suites, árbol completo, 5 modales y tamaño real).

## [2026-12-25] - V7.3: Fotos de Perfil Locales de Jugadores (Privacidad por Diseño, Sin EXIF y 0 Nube)
- **Almacenamiento local aislado y saneamiento EXIF (`src/storage/persistence.js`, `src/state/appState.js`, `src/storage/cloudSync.js`):**
  - Avatares guardados exclusivamente en IndexedDB bajo `catan_player_avatars_local` (nunca en `catan_players`, nunca en `localStorage`, nunca en `catan_sync_outbox` ni en Firestore).
  - `processAvatarImageFile()` recorta en cuadrado centrado (`192×192 px`) mediante `<canvas>` local y re-codifica a WebP/JPEG (`0.82`), eliminando el 100 % de metadatos EXIF/GPS y validando MIME/tamaño (`≤ 15 MB`).
  - Limpieza automática al borrar un jugador o elegir *«Limpiar datos locales»* al cerrar sesión, más `remapLocalAvatars()` para preservar la foto al unificar jugadores por nombre durante una fusión.
- **UI de foto, respaldo JSON y tarjeta PNG opcionales (`src/ui/stats.js`, `Generador CATAN V6.html`, `src/i18n/i18n.js`, `privacy.html`):**
  - Selector circular (`56×56 px`) con botones **`📷 Elegir foto`** / **`🗑️ Quitar`** y aviso de privacidad en *Jugadores*; render unificado `renderPlayerAvatarHtml()` en *Jugadores*, *Grupos*, *Registrar Partida*, *Estadísticas* y *Perfil de Jugador*.
  - Casilla **desmarcada por defecto** en *💾 Respaldo* (*«Incluir fotos locales en este archivo JSON»*) y casilla **desmarcada por defecto** en *Historial* (*«Mostrar fotos en tarjeta PNG»*), con respaldo automático al punto de color habitual.
  - Actualizada `privacy.html` documentando explícitamente el manejo 100 % local sin EXIF; añadidas pruebas en `tests/persistence.test.js`, `tests/sync.test.js` y `tests/browser.e2e.js` (**8/8 suites en verde**).

## [2026-12-24] - V7.2.1: Fix de Sincronización de Partidas Históricas, Panel Local vs. Nube, Fix de Lápiz `✏️` y Háptica en Dados
- **Sincronización de partidas importadas y reconciliación completa (`src/storage/persistence.js`, `src/storage/cloudSync.js`):**
  - Añadido `forceTouchTimestamp: true` en `importBackup()` para estampar `updatedAt = nowIso` en partidas antiguas importadas desde JSON (evitando que sus fechas históricas queden invisibles ante el cursor incremental de otros dispositivos).
  - `syncNow({ fullReconcile: true })` (usado en el botón **`🔄 Sincronizar ahora`**) reconcilia todas las colecciones completas; al abrir sesión se activa **reconciliación adaptativa automática** (`shouldRunAdaptiveFullReconcile()`: cada 24 h con `≤ 100` documentos y cada 7 días con `> 100` documentos, usando *delta pull* en aperturas intermedias y conservando el conteo en caché local para multiplicar ~5× la capacidad gratuita de Firestore).
- **Resumen Local vs. Nube y controles avanzados (`src/storage/cloudSync.js`, `src/ui/cloudUi.js`, `src/i18n/i18n.js`, `Generador CATAN V6.html`):**
  - Nueva tabla comparativa **En este dispositivo vs. En la nube** (jugadores, grupos y partidas) + botón **`🔍 Revisar nube`** (`fetchCloudSummary()`).
  - Bloque desplegable **`⚙️ Opciones avanzadas de nube`** con **`🔀 Combinar todo`**, **`⬆️ Subir todo desde este dispositivo`** (`pushAllLocalToCloud()`) y **`⬇️ Reemplazar local con la nube`** (`replaceLocalWithCloud()`, con auto-respaldo previo).
- **Fix del botón lápiz `✏️` y mejoras táctiles (`src/ui/stats.js`, `Generador CATAN V6.html`):**
  - Al pulsar `✏️` en **Jugadores**, **Grupos** o **Historial**, la vista hace scroll suave al formulario, enfoca el campo de nombre y resalta la tarjeta activa (`.list-card.is-editing`); comparación de color case-insensitive, `type="button"` en botones de icono y área táctil mínima de `36×36 px` en `.btn-icon`.
- **Vibración háptica en dados virtuales y manuales (`src/ui/tabletop.js`):**
  - `navigator.vibrate` al pulsar **`🎲 Lanzar`** (`25 ms` normal, `[30, 35, 55]` al sacar 7 / Ladrón) y al tocar botones de tirada manual `2–12` (`14 ms`), respetando el interruptor de sonido/háptico.

## [2026-12-24] - V7.2: UX Móvil y Mesa (Tarjetas, Modo Foco, Perfil de Jugador, Vibración/Atajos, SWR y Visor de Conflictos)
- **Vista de Tarjetas en móvil para *Registrar Partida* (`src/ui/stats.js`, `src/state/appState.js`, `Generador CATAN V6.html`, `src/i18n/i18n.js`):**
  - Añadido selector **`📋 Tabla / 🃏 Tarjetas`** (`#ngLayoutModeSeg`) junto a `⚡ Rápida / 📊 Detallada`, activado automáticamente en Tarjetas en pantallas `≤ 640 px` (0 scroll horizontal desde 320 px) y reutilizando exactamente la misma lógica de validación, límites físicos, auto-descuento, borrador y controles táctiles `.num-stepper`.
- **Modo Pantalla Completa / Foco del Tablero (`src/ui/mapgen.js`, `src/main.js`, `Generador CATAN V6.html`):**
  - Nuevo botón **`⛶ Foco`** (`#btnBoardFullscreen`) en la barra del tablero y atajo **`F`** (salida con **`Esc`** o `fullscreenchange`), activando `body.board-focus-mode` (con soporte opcional para la Fullscreen API nativa) para dedicar el 100 % de la pantalla al mapa, barra compacta y tira de dados `2–12`.
- **Vibración suave y atajos de teclado en `🎲 Mesa` (`src/ui/tabletop.js`):**
  - Integrado `navigator.vibrate(120)` en el aviso de 15 s y `[180, 90, 220]` al expirar el reloj (respetando el interruptor de aviso/sonido).
  - Añadidos atajos dentro del modal de Mesa: **`Espacio`** para lanzar dados/cartas (en pestaña *Dados*) o iniciar/pausar el reloj (en *Temporizador*), y **`N`** para pasar al siguiente turno.
- **Perfil individual de Jugador en *Estadísticas* (`src/ui/stats.js`, `Generador CATAN V6.html`):**
  - Los nombres en la tabla de *Estadísticas* ahora abren un modal accesible (`#playerProfileModalOverlay`) con `computePlayerProfile()`: KPIs, **racha actual / mejor racha**, **mejor expansión**, color favorito/ganador, **némesis**, **rival favorable** y **últimas 6 partidas**.
- **Arranque instantáneo PWA (Stale-While-Revalidate) y Visor de Conflictos de Sync (`sw.js`, `src/storage/cloudSync.js`, `src/ui/cloudUi.js`):**
  - `sw.js` sirve HTML/JS/manifest con estrategia **Stale-While-Revalidate** para arranque instantáneo desde caché local mientras actualiza en segundo plano.
  - Añadidos `restoreSyncConflictLocal()` y `dismissSyncConflict()` junto a un bloque desplegable interactivo en *💾 Respaldo* para revisar conflictos de sincronización y restaurar la versión local con un clic.
  - Ampliadas las pruebas unitarias y E2E en Chrome real (`tests/edit.test.js`, `tests/sync.test.js`, `tests/browser.e2e.js`) — **8/8 suites en verde** y **79/79 huellas `v62`** intactas.

## [2026-12-24] - V7.1: Auto-Sync de Preferencias, Indicadores de Nube, Aviso SW Interactivo y E2E Offline Real
- **Pulido de sincronización y PWA (`src/storage/cloudSync.js`, `src/ui/cloudUi.js`, `src/ui/mapgen.js`, `src/ui/tabletop.js`, `src/main.js`, `Generador CATAN V6.html`):**
  - Añadido `schedulePrefsSync()` (debounce 1.5 s) que propaga automáticamente a `users/{uid}.prefs` cambios de idioma, tema nocturno, alto contraste, atajos y configuración del temporizador (`timerDurationSec`, `timerSound`), con `applyTimerPrefsFromCloud()` al recibir preferencias remotas.
  - Indicador visual discreto (`.cloud-tab-dot`) en la pestaña *Jugadores y Partidas* / *💾 Respaldo* cuando existen cambios pendientes offline o error de sincronización.
  - Toast interactivo de actualización de Service Worker con botón **`🔄 Recargar`** y confirmación protectora si hay un registro de partida activo.
- **Higiene técnica y pruebas offline reales (`src/ui/stats.js`, `src/i18n/i18n.js`, `tests/sync.test.js`, `tests/browser.e2e.js`):**
  - Extraídos `readNewGameRowDraft()` y `validateNewGameEntries()` fuera de `renderNewGameView` y migrados los textos inline ES/EN restantes al diccionario `src/i18n/i18n.js`.
  - Añadida prueba E2E de ciclo **offline real** vía CDP (`Network.emulateNetworkConditions`) verificando generación de tableros y respuesta `./index.html` desde caché del Service Worker (**8/8 suites en verde**).

## [2026-12-24] - V7.0: Sincronización Multi-Dispositivo Local-First (Firebase Auth + Cloud Firestore) y Controles Táctiles (`Schema v4`)
- **Sincronización Local-First activa con Firebase Spark (`catan-board-gensync` — `src/storage/firebaseClient.js`, `src/storage/cloudSync.js`, `src/ui/cloudUi.js`, `firestore.rules`, `.firebaserc`, `firebase.json`, `privacy.html`):**
  - Conectado el proyecto Firebase `catan-board-gensync` (Authentication con **Google** + **Correo/Contraseña**, dominio autorizado `nanomasterelite.github.io`, Cloud Firestore `nam5` en modo producción con reglas `firestore.rules` endurecidas por propietario `uid` y `hasOnly`).
  - Carga perezosa del SDK modular v11.4.0 solo bajo `https:`/`localhost` y cuando el usuario activa sincronización (0 peticiones de red en `file://`, `dist/` standalone o uso 100 % local).
  - Migración automática `Schema v3 → v4` con `updatedAt`, `deletedAt` (tombstones con purga a 90 días), `deviceId`, cola offline persistente (`catan_sync_outbox`), First-Login Merge con respaldo previo y unificación de jugadores por nombre, delta pull, cierre de sesión (conservar o limpiar copia local), eliminación completa de cuenta/datos en nube y nueva 8.ª suite `tests/sync.test.js` (**8/8 suites en verde**).
- **Controles táctiles `▼`/`▲` en *Registrar Partida* (`src/ui/stats.js`, `Generador CATAN V6.html`, `src/i18n/i18n.js`, `tests/browser.e2e.js`):**
  - Envoltorio táctil `.num-stepper` en **Meta de PV (`#ngTargetVp`)** y en **todas las columnas numéricas** de la tabla de captura (poblados, ciudades, metrópolis, desarrollo, misiones E&P, extra PV, etc.), con `touch-action: manipulation`, objetivos táctiles ampliados en móvil, tema claro/oscuro, clamping automático de límites físicos y verificación E2E en Chrome real.

## [2026-12-23] - V6.6: Temporizador Opcional por Turno en Mesa y Endurecimiento Integral Post-Auditoría (`v62`)
- **Temporizador opcional por turno en `🎲 Asistente de Mesa` y en `Registrar Partida` (`src/ui/tabletop.js`, `src/ui/stats.js`, `Generador CATAN V6.html`, `src/i18n/i18n.js`):**
  - Añadida la 3.ª pestaña **`⏱️ Temporizador`** en `#tabletopTabs` y un widget compacto sincronizado 1:1 (`mountTurnTimerWidget` en `#ngTimerDetails`) justo encima de la tabla de captura de **Registrar Partida**, para cronometrar turnos sin entrar ni salir del modal mientras se anotan puntos.
  - Presets rápidos (`60 / 90 / 120 / 180 s`), duración personalizada (`15–600 s`), controles **`▶️ Iniciar / ⏸️ Pausar`**, **`⏭️ Siguiente turno`**, **`+30 s`** y **`↺ Reiniciar`**, y contador en vivo en la pestaña y en el encabezado plegable.
  - Integrado automáticamente con el **Orden de turno** sorteado/manual (y como respaldo con los jugadores seleccionados en la partida), mostrando turno actual, jugador activo con color y siguiente jugador; `⏭️ Siguiente turno` rota de forma cíclica y reinicia el reloj.
  - Barra de progreso visual con estados accesibles (normal, aviso suave en los últimos 15 s y tiempo cumplido) + **aviso sonoro suave opcional** por Web Audio API (0 dependencias), preferencias persistidas (`catan_timer_prefs`), soporte completo en Tema Nocturno y bilingüe `ES`/`EN`.
- **Integridad de datos, estado UI y accesibilidad (Tandas 1 y 4 de auditoría — `src/storage/persistence.js`, `src/engine/geometry.js`, `src/ui/stats.js`, `src/ui/boardEditor.js`, `src/ui/qr.js`, `src/ui/tabletop.js`, `src/renderer/svg.js`, `src/main.js`):**
  - Bloqueo preventivo de guardados sobre `catan_players`/`catan_groups`/`catan_games` si falla el respaldo premigración en `loadAllData`, con reintento automático (clave única por intento) al recuperarse el almacenamiento; rollback atómico y `_notifyTabs` en `saveKeysAtomic` para `window.storage`.
  - Copia defensiva de `template.fixedHexes` en `buildTemplateHexes`; `try/finally` en `buildMiniBoardSvgForCard`; preservación del borrador de «Nueva partida» (`appState.newGameDraft` / `captureNewGameDraft`) ante cambios de idioma o sincronización entre pestañas.
  - Idempotencia garantizada en todos los `init*`/`setupInteractiveControls`, guards `?.` en botones SVG, clave de caché de marco corregida (`board.selectedVariant?.variantName`), y trampa de foco `handleModalFocusTrap` compartida en los 3 modales (`editModal`, `qrModalOverlay`, `tabletopModalOverlay`).
- **Correctitud del motor, rendimiento y cierre de «falsos verdes» (Tandas 2, 3 y 4 — `src/engine/solver.js`, `src/engine/ports.js`, `src/engine/fisheries.js`, `scripts/build.js`, `sw.js`, `tests/*`):**
  - Unificado `tokenHasNum(n, target, template)` para fichas duales `2/12` (tanto `dualTwoTwelve` numérico como `'2/12'` string) en el solver, evaluador y `computeRobberHexId`; alineado `allowRedOnGold` en `evaluateBoardRules`; propagado deadline acotado al fallback relajado; `fisheryDeficit` + `portDeficit` expuestos en `board.warnings` y UI; guard anti-`TypeError` en `assignPrintedFramePorts` y helper único `edgeKey`/`edgeKeyOf` en `geometry.js`.
  - Rendimiento: debounce de 150 ms en el buscador de Historial, `computeAllPlayerStatsMap` en una sola pasada $O(G \cdot E)$, `computeColorStats` deduplicado a 1 llamada por render y `_deepEqual` sin doble `JSON.stringify` en `migrateCollection`.
  - Build/Tests: `PRECACHE_URLS` única sincronizada y verificada entre `scripts/build.js` y `sw.js`, validación de sintaxis con `vm.Script` y detección de módulos huérfanos en `src/`; `tests/run_all.js` ejecuta E2E con `--strict` por defecto; `tests/selftest.js` aserta `approximate === 0`, `dataWarning === 0`, `fisheryDeficit === 0` y `violations === 0` en las 76 plantillas; eliminado asset muerto `icons/icon-maskable.svg`; añadidas pruebas unitarias y E2E del temporizador y de todas las regresiones (**7/7 suites** y **79/79 huellas `v62`** intactas).

## [2026-12-23] - V6.5: Reglas Caseras Opcionales, Tema Nocturno Completo y Mejoras de Pescadores (Motor `v62`)
- **Pescadores de Catán — Pips de lagos/caladeros y caladeros sin número repetido (`src/engine/fisheries.js`, `src/engine/solver.js`, `src/renderer/svg.js`, `src/ui/mapgen.js`, `src/config/constants.js`):**
  - Incluidos los **Lagos** (`2/3/11/12` y `4/10` → `+6` pips en sus 6 vértices) y los **Caladeros costeros** (`+pipCount(num)` en sus 3 vértices de la muesca "V") en el cálculo de pips por intersección (`🎯 Pips`), **Top 4 vértices**, **Fairness Score** y tope `≤ 12 pips`, además de un chip `🐟 N` en el desglose de pips cuando la pesca está activa.
  - Añadido backtracking determinista en `assignFisheries` para evitar que un caladero costero comparta número con cualquiera de sus dos hexágonos terrestres adyacentes (`f.hexIds`, respetando `islandTokenGroups`), junto a la validación en vivo `fisherySameNum` en `evaluateBoardRules`.
  - Optimizado `assignNumbersRegionOnce` en `src/engine/solver.js` con pila plana preasignada (`candStack`) y máscara incremental $O(1)$ de números vecinos (`nbTokCount`/`nbTokMask`), eliminando asignaciones en heap durante el backtracking sin alterar las 79 huellas `v62`.
  - Actualizado `GENERATOR_VERSION` de `'61'` a `'62'` (solo cambiaron 2 de las 79 huellas deterministas: `pescadores6` y `desierto6` con pesca).
- **Reglas caseras opcionales retrocompatibles (`src/config/constants.js`, `src/engine/solver.js`, `src/engine/ports.js`, `src/ui/mapgen.js`):**
  - Empaquetados 3 nuevos bits en `SHARE_EXTRA_OPT_BITS` (`18–20`) sin afectar los presets oficiales (*Oficial / Equilibrado / Caótico*):
    - **`🏜️ Desierto al centro` (`centerDesert`):** fija el desierto libre más cercano al centro geométrico de la isla principal (oculto automáticamente en escenarios sin desierto libre).
    - **`⚖️ Tope de pips por vértice (≤ 12)` (`capVertexPips`):** prioriza candidatos sin intersecciones de `13–15` pips y reporta aviso en vivo si algún vértice supera `12`.
    - **`⚓ Sin puerto 2:1 junto a su recurso` (`noMatchingPort`):** evita emparejar un puerto `2:1 X` adyacente a su recurso `X` al colocar puertos aleatorios/mezclados o piezas barajadas del marco, y valida en vivo en `evaluateBoardRules`.
- **Tema nocturno completo (`Generador CATAN V6.html`, `src/ui/mapgen.js`, `src/main.js`, `src/ui/stats.js`, `src/ui/tabletop.js`, `src/i18n/i18n.js`):**
  - Nuevo toggle persistido **`🌙 Oscuro` / `☀️ Claro`** en cabecera (`catan_dark_mode` en IndexedDB + `localStorage`) con paleta marina oscura (`body.dark-theme`) de contraste WCAG AA/AAA en paneles, formularios, tablas con columna fija, modales (`Editar`, `QR`, `Mesa`), toasts y badges.
  - Migrados los textos y rejillas de las gráficas SVG de *Estadísticas* y *Asistente de Mesa* a variables CSS (`var(--ink)`, `var(--ink-soft)`, `var(--brass-dark)`), preservando `@media print` en papel claro y código QR con fondo blanco.
- **Pruebas automatizadas (`tests/determinism.test.js`, `tests/edit.test.js`, `tests/browser.e2e.js`):**
  - Verificadas las 3 reglas caseras (incl. ida y vuelta en `encodeShareSeed`/`decodeShareSeed`), pips de lagos y caladeros, 0 caladeros con número repetido respecto a sus hexágonos adyacentes, validación `fisherySameNum`, las 79 huellas deterministas `v62` y el toggle de Tema Nocturno en Chrome real (**7/7 suites**).

## [2026-12-22] - V6.4: Expansión Ciudades y Caballeros, Marco en Alto Contraste, Código QR, Tarjeta PNG y Asistente de Mesa
- **Sección propia `⚔️ Ciudades y Caballeros` y compatibilidad oficial 6.ª ed. (`src/config/constants.js`, `src/ui/mapgen.js`, `Generador CATAN V6.html`, `src/i18n/i18n.js`):**
  - Reorganizado `EXPANSIÓN / MODO` en `🏠 Catán Básico` (fila superior) + cuadrícula 2×2 simétrica para las 4 expansiones (`⛵ Navegantes`, `⚔️ Ciudades y Caballeros`, `🏰 Mercaderes & Bárbaros`, `🧭 Exploradores & Piratas`), retirando el checkbox redundante `#optCitiesAndKnights` de `🎛️ Módulos y Puertos` con 100 % retrocompatibilidad para semillas `v61`, snapshots y preferencias previas.
  - Filtrada la rama `⛵ + Navegantes (aptos)` dentro de C&K a los **4 escenarios de isla principal sin exploración oculta** (`Rumbo a Nuevas Orillas`, `A Través del Desierto`, `El Pueblo Perdido` y `Las Maravillas Catanas`) según `CN3087` p. 12 y `catan.com`; verificados los **5 escenarios base de Mercaderes y Bárbaros + C&K** (y *Catán para Dos*) contra los 6 PDFs oficiales 2025, con notas exactas por escenario y sin opción no oficial 3-way de Pescadores.
- **Marco resaltado y Modo Armar (`🧩 Armar`) mejorado (`src/renderer/svg.js`, `src/ui/mapgen.js`, `src/i18n/i18n.js`):**
  - En `◐ Contraste`, `renderBoardFrameSVG` resalta las uniones tipo rompecabezas (`frame.seams`), el contorno exterior y el borde interior del marco con doble trazo Okabe-Ito (`#041521` + `#F0E442`).
  - En tableros con puertos impresos en marco (`framePortLayout`: Catán Básico y M&B), el **Paso 1** de `🧩 Armar` muestra ahora los puertos impresos desde el inicio junto a las uniones resaltadas y ajusta dinámicamente a 3 o 4 pasos según existan caladeros de pesca sueltos.
- **Código QR en SVG, Tarjeta PNG de partida y Asistente de Mesa (`src/ui/qr.js`, `src/ui/tabletop.js`, `src/ui/stats.js`, `scripts/build.js`):**
  - Nuevo generador **QR ISO/IEC 18004 puro en JS/SVG** (0 dependencias, 100 % offline, versiones 1–10 con corrección Reed-Solomon) accesible desde `📱` en la barra de semilla para escanear `#seed=...` al instante en la mesa.
  - Nuevo botón `🖼️` en cada tarjeta del **Historial** para exportar una **Tarjeta PNG 1200×675** lista para compartir (podio con colores/PV/`🏆`/insignias, metadatos y miniatura del mapa si tiene instantánea o semilla; Web Share en móvil con descarga de respaldo).
  - Nuevo modal **🎲 Asistente de Mesa** (`src/ui/tabletop.js`) con **Sorteo serpiente (`1→N→1`) y orden manual con botones `‹`/`›`**, **Lanzador de 2 dados / Mazo oficial de 37 Cartas de Evento M&B** (Año Nuevo a 5 cartas del fondo) y modo **✋ Manual (dados físicos)** con teclado rápido `2–12`, dado de eventos CyC opcional (`0/7`), `↶ Deshacer última`, autoguardado de sesión (`catan_dice_session`), resaltado automático en el tablero y gráfica SVG real vs. teórica (`2–12`).
  - **Vínculo bidireccional de tiradas con Partidas y Estadísticas (`src/ui/tabletop.js`, `src/ui/stats.js`, `src/storage/persistence.js`):** desde `🎲 Mesa` se puede pulsar **`📝 Registrar nueva partida`** (precargando mapa, jugadores elegidos y tiradas) o **`📌 Guardar en una partida ya registrada`**; en *Registrar Partida* se usa el mismo **widget visual compartido** (`Teclado 2–12` con badges de conteo, toggle `⌨️ Editar totales` y gráfica SVG en vivo), además de insignia y gráfica desplegable en *Historial*, dato en la Tarjeta PNG y tarjeta **🎲 Distribución Acumulada de Dados (Real vs. Teórica)** en *Estadísticas*.
- **Pruebas automatizadas (`tests/edit.test.js`, `tests/browser.e2e.js`):**
  - Verificados el QR ISO 18004, marco en alto contraste, Paso 1 con puertos impresos, rama C&K + Navegantes/M&B, sorteo serpiente, mazo de 37 cartas M&B, tiradas con distribución SVG y Tarjeta PNG en las **7 suites** (incluido E2E en navegador real).

## [2026-12-22] - V6.3: Motor `v61` (MRV Bitmask), Persistencia Blindada, Accesibilidad WCAG, Piezas CyC y Registro Inteligente
- **Motor CSP `v61`, geometría $O(N)$ y reglas físicas (`src/engine/solver.js`, `src/engine/geometry.js`, `src/engine/fisheries.js`, `src/config/constants.js`):**
  - Reescrito `assignNumbersRegionOnce` con máscaras de bits sin asignaciones en heap, MRV dinámico + forward checking, prechequeo de factibilidad y presupuesto escalonado por reinicio (escenarios pesados con todas las restricciones pasaron de ~11,6 s a <0,7 s y el selftest de 76 plantillas promedia 4–10 ms).
  - Eliminado el comparador no transitivo `rng() - 0.5` en favor de orden determinista estable multi-motor (`sortIdsByDegreeDeterministic`), preferencia estricta sobre soluciones `relaxed`, soporte de deadline interno y bump único a `GENERATOR_VERSION = '61'`.
  - Migrado `buildAdjacency` a grilla espacial $O(N)$ preservando orden exacto de vecinos, y añadido respaldo `allowSharedOuterVertex = true` en `varyRemoteFisheries` (`fisheries.js`) para garantizar 6 caladeros en `desierto3`.
- **Persistencia blindada e integridad de datos (`src/storage/persistence.js`, `src/ui/stats.js`, `src/main.js`, `sw.js`, `scripts/build.js`):**
  - Sobres de revisión `{ _catanEnv: 1, rev, updatedAt, data }` en IndexedDB y `localStorage` para resolver autoridad y autorreparar copias viejas; `idbSetMany` atómico con `tx.onabort` y recuperación en `onblocked`/`onclose`/`onversionchange`; `BroadcastChannel` + `storage` entre pestañas.
  - `importBackup` todo-o-nada (sin mutar `appState` antes de guardar; rechaza esquemas futuros), verificación real del retorno de `saveKey` en toda la UI, limpieza de `playerIds` huérfanos en grupos al borrar jugador, fix de `migrateGame` (`out.botaVieja`) y `migratePlayer` (preserva `color: ''`), estado real de `navigator.storage.persisted()` y banner de recuperación en `init()`.
  - `sw.js` con `event.waitUntil` en `cache.put` y lectura acotada a `CACHE_NAME`; `scripts/build.js` incluye fuentes, iconos y `manifest.json` en el hash de caché y falla si falta `GENERATOR_VERSION`.
- **Renderizado SVG, Ciudades y Caballeros, rendimiento UI y exportación (`src/renderer/svg.js`, `src/ui/mapgen.js`, `Generador CATAN V6.html`, `src/i18n/i18n.js`):**
  - Añadidos la **Pista de la Llegada de los Bárbaros** (8 casillas con Barco Bárbaro en salida y casilla de ataque; omitida en *Ataque de los Bárbaros*) y la **pieza del Comerciante** (cono imperial violeta/dorado `+1 PV`) en `#layer-ck` y leyenda al activar Ciudades y Caballeros.
  - Contraste WCAG AA en terrenos oscuros y puertos `2:1` con halo `paint-order="stroke"`, encuadre `viewBox` ajustado sin espacio muerto, capas perezosas (`Heatmap`/`Pips`), caché de `computeBoardFrame`, resaltado instantáneo sin rebuild para leyenda y **tira de tiradas de dados (`2–12`)**, pan/pinch con `requestAnimationFrame` + indicador `%` de zoom, Web Share en móvil y exportación PNG proporcional usando `buildStandaloneBoardSvg` sin fugas de URL.
- **Accesibilidad, atajos, estadísticas optimizadas y registro de partidas (`src/ui/boardEditor.js`, `src/ui/stats.js`, `Generador CATAN V6.html`, `src/i18n/i18n.js`):**
  - Modal de edición con `aria-modal`, trampa `Tab`/`Shift+Tab`, preservación y retorno de foco; selector de color en `radiogroup` navegable por flechas; cabeceras ordenables con `<button>`, clic delegado en todo el `<th>` y `aria-sort`; doble anillo de foco de alto contraste; toggle `⌨️ Atajos` (WCAG 2.1.4) + confirmación antes de descartar ediciones con `G`; CTAs en estados vacíos y 0 desborde en 320 px.
  - En *Registrar Partida*: **Expansión / Reglas jugadas** primero con filtrado dinámico de `#ngBoard` mostrando solo tableros compatibles; auto-descuento `ciudades → poblados` en todos los escenarios (incl. CyC) y `metrópolis → ciudades` en CyC; límites físicos estrictos en vivo y al guardar (**5 poblados, 4 piezas de ciudad incl. metrópolis, 3 metrópolis por partida, 5 cartas PV de desarrollo y `missions.length` bonos E&P**); columna `+ Esc.` / `± Esc.` mostrada solo en escenarios que la requieren; y reglas exactas para `telas`, `piratas`, `epLandHo4` y combos `nav_barbaros_*`.
  - En *Estadísticas*: ordenamiento instantáneo en sitio (solo actualiza `<thead>`/`<tbody>` sin reconstruir gráficas ni perder `scrollLeft`, con desempate determinista); indicador ` (🏆N)` y tooltip explícito para victorias manteniendo la **Bota Vieja** (`👢`); `🏆 Tasa de Victoria` filtrada a jugadores con ≥1 victoria; layout equilibrado con columnas apiladas (`.stats-col-stack` + `align-items: start`), barras compactas (>10 jugadores) y `Matriz Jugador × Color` ordenada por partidas sin huecos verticales; y **Cara a Cara** con lista de los últimos 5 duelos compartidos y actualización en sitio.
- **Pruebas automatizadas (`tests/persistence.test.js`, `tests/columns.test.js`, `tests/edit.test.js`, `tests/browser.e2e.js`, `tests/run_all.js`):**
  - Suite ampliada a **7 verificaciones**: añadida `tests/persistence.test.js` (fallos inyectados IDB/LS, `tx.onabort`, importación atómica, migraciones y presupuesto CSP), más pruebas de filtrado Expansión → Tablero, límites 5/4/3, piezas CyC, leyenda/tiradas sin rebuild, 320 px e i18n EN.

## [2026-12-10] - V6.2: Combinaciones Oficiales M&B (CyC, Navegantes y M&B Interno), Geometría de Ríos Rectos y Motor `v60`
- **Combinaciones oficiales Mercaderes y Bárbaros + Ciudades y Caballeros (`src/templates/traders_barbarians.js`, `src/config/constants.js`, `src/ui/mapgen.js`, `src/ui/stats.js`):**
  - Añadida categoría `Ciudades y Caballeros + Mercaderes y Bárbaros` en reglas y registro de partidas (`EXPANSION_RULES`, `COLUMNS` y estadísticas).
  - Aplicadas reglas oficiales de tablero y metas de PV (6.ª ed. 2025) para cada escenario de M&B con CyC (incluyendo ajuste de terrenos `ckResourceCounts` en *Mercaderes y Bárbaros* y pista bárbara desactivada en *Ataque de los Bárbaros*).
- **Combinaciones oficiales Navegantes + Mercaderes y Bárbaros — 27 plantillas 3–4j (`src/templates/seafarers_tb.js`, `src/engine/fisheries.js`, `src/engine/solver.js`, `src/config/constants.js`, `src/i18n/i18n.js`):**
  - Incorporadas las 17 combinaciones oficiales (27 plantillas 3–4j) de los reglamentos 2025 (*Ríos*, *Caravanas*, *Ataque Bárbaro* y *Mercaderes y Bárbaros* combinados con *Navegantes*), además de reglas de *Pescadores + Navegantes* (escenarios sin Lago, solo caladeros costeros) y soporte generalizado para fichas dobles (`2/12`, `2/11`, `3/12`, `11/12`).
  - **Auditoría y corrección exacta contra diagramas oficiales 2025:** corregidos los 6 mapas estáticos de *Ríos + Navegantes* (tiras 100 % rectas y pantanos exactos en `riosRumbo3/4`, `riosOceania3/4` y variantes #1/#2 de `riosDesierto3/4`), castillos/desiertos/`noPirate` en *Ataque Bárbaro + Navegantes* (`barbarosRumbo4`, `barbarosDesierto3/4`, `barbarosPueblo4`, `barbarosPiratas4`, `barbarosMaravillas4`) y cuadrícula/destinos en *Mercaderes y Bárbaros + Navegantes* (`mbRumbo3/4`, `mbDesierto3/4`).
- **Combinaciones internas entre escenarios de Mercaderes y Bárbaros — 6 plantillas 3–4j (`src/templates/traders_barbarians.js`, `src/engine/solver.js`, `src/renderer/svg.js`):**
  - Añadidas las 6 combinaciones oficiales internas (`riosCaravanas4`, `riosBarbaros4`, `riosMercaderes4`, `caravanasBarbaros4`, `caravanasMercaderes4`, `barbarosMercaderes4`), soporte para destinos numerables (`allowNumbersOnTypes`) y notas oficiales de *Pescadores* con cada escenario de M&B.
- **Motor `v60`, ríos rectos garantizados y mejoras visuales (`src/engine/solver.js`, `src/renderer/svg.js`, `src/config/constants.js`):**
  - Reescrito `placeDynamicRivers()` para generar exclusivamente tiras hexagonales estrictamente rectas (ángulo constante, sin tocarse y con pantano en costa), corrigiendo `riosPueblo4`, `riosNuevoMundo4` y `riosMercaderes4`.
  - Cambiado el ícono de `Pantano` (`swamp`) de `🌾` a `🌿` y ajustada la desembocadura azul del río en `svg.js` para no solapar el texto ni el ladrón.
  - Subido `GENERATOR_VERSION` a **`'60'`** (caché PWA `catan-pwa-v6-60-<hash>`).
- **Reestructuración limpia del menú lateral (`src/config/constants.js`, `src/ui/mapgen.js`, `src/state/appState.js`, `Generador CATAN V6.html`, `src/i18n/i18n.js`):**
  - Eliminada la tarjeta separada `Nav. + M&B` del selector `EXPANSIÓN / MODO`, dejando únicamente las 4 cajas principales (`Catán Básico`, `Navegantes`, `Mercaderes & Bárbaros`, `Exploradores & Piratas`) con migración automática de preferencias guardadas.
  - Integradas las combinaciones con M&B bajo `⛵ Navegantes` (`Solo Navegantes | + Ríos | + Caravanas | + At. Bárbaro | + Mercaderes`, preservando el escenario actual al cambiar de módulo) y añadido puente directo `⛵ + Navegantes ↗` dentro de `🏰 Mercaderes & Bárbaros`.
  - Estilizado `#subGroupSeg` con `.subgroup-seg` (cuadrícula de 2 columnas acorde al tema pergamino/madera y soporte `high-contrast`).
- **Pruebas automatizadas (`tests/determinism.test.js`, `tests/columns.test.js`, `tests/edit.test.js`, `tests/browser.e2e.js`):**
  - Cobertura ampliada a **76 plantillas / 79 huellas deterministas `v60`**, verificación de 0 dobleces en los 188 tableros con río probados, selftest `76×5`, reglas/columnas y E2E en Chrome real (escritorio + móvil).

## [2026-12-09] - V6.1: Fairness Score, Armado en Mesa, Alto Contraste, Pulido UX y Motor `v59`
- **A Través del Desierto 5–6j (`desierto6`), puertos y variantes (`src/templates/seafarers.js`, `src/engine/ports.js`, `src/config/constants.js`, `src/ui/mapgen.js`, `src/ui/stats.js`, `Generador CATAN V6.html`):**
  - **Aleatorización completa en *A Través del Desierto 5–6j* (`desierto6`):** liberada la casilla `.P` de la fila inferior al pool de regiones inexploradas (`22` espacios: `17` tierra + `5` mar, conservando exactamente los `20` hexágonos de mar totales) y reubicado el barco pirata sobre el marco sur (`pirateOnFrame: 'S_RIGHT'`), consistente con `desierto3`/`desierto4` y los otros 13 escenarios con pirata en marco (14 en total). Sube `GENERATOR_VERSION` de `'58'` → **`'59'`** (con auto-versionado dinámico en `scripts/build.js` → `catan-pwa-v6-59-<hash>`).
  - **Clarificación de mezcla de tipos de puertos:** `Mezclar tipos de puertos (2:1 / 3:1)` ahora se muestra exclusivamente en escenarios de Navegantes con posiciones oficiales y tipos fijos de reglamento (`assignOfficialPorts`), permitiendo alternar entre diagrama oficial exacto (`OFF`) y tipos barajados (`ON`); en modo aleatorio o escenarios sin tipos fijos (`desierto6`, `Un Nuevo Mundo`) los tipos siempre se barajan para evitar agrupar puertos `3:1`.
  - **Retirada de *Ladrón Amigable* (`optFriendlyRobber`):** eliminada de los paneles del generador y registro de partidas por no afectar tablero, preparación física ni meta de PV; se reserva su bit 10 en `SHARE_OPT_BITS` y la lectura en historial para mantener 100 % compatibilidad con semillas y partidas guardadas.
- **Transparencia de equilibrio y balance por recurso (`src/engine/solver.js`, `src/config/constants.js`, `src/ui/mapgen.js`, `src/renderer/svg.js`):**
  - Nuevo `computeBoardFairness(board)`: calcula un **Fairness Score `0–100`** (`Óptimo / Bueno / Desigual`), desglose de **pips totales por recurso** (`🌲 🧱 🐑 🌾 ⛰️`) con avisos visuales de escasez/abundancia en `#statsBox` y hoja de impresión (`@media print`), y detecta los **Top 4 vértices** más productivos para resaltarlos con halo en la capa `P` (*Pips Intersecciones*).
  - Nueva opción avanzada **`Equilibrar pips por recurso`** (`optResourcePipBalance` / `resourcePipBalance`), empaquetada en el **bit 17** de `encodeShareSeed`/`decodeShareSeed` para preservar al **100 % la compatibilidad y las 46 huellas deterministas `v58`** de todas las semillas anteriores.
- **UX de armado físico en mesa (`src/renderer/svg.js`, `src/ui/mapgen.js`, `Generador CATAN V6.html`):**
  - **Rotación del tablero (`↻ Rotar`, atajo `R`):** rota en pasos de `60°` alrededor del centro del mapa contra-rotando `-deg` cada etiqueta, ficha numérica, puerto, caladero y vértice para que todos los números (`6`/`9`) permanezcan siempre derechos y legibles.
  - **Modo Armado por Pasos (`🧩 Armar`):** guía interactiva en 4 pasos (*1. Marco y mar → 2. Terrenos → 3. Fichas y ladrón → 4. Puertos y caladeros*) con resaltado opcional **fila por fila** en los pasos 2 y 3 usando las capas `<g id="layer-*">` existentes.
  - **Pantalla siempre encendida (`☀️ Pantalla`):** integración con `navigator.wakeLock` (con re-adquisición al volver a la pestaña y aviso elegante si no hay soporte).
- **Accesibilidad / Modo Alto Contraste y Daltonismo (`src/renderer/svg.js`, `src/ui/mapgen.js`, `src/ui/stats.js`, `Generador CATAN V6.html`, `src/main.js`):**
  - Nuevo toggle persistido **`◐ Contraste`** (`catan_high_contrast`, atajo `C`) en cabecera: aplica paleta segura **Okabe-Ito** (`#D55E00` / `#F0E442` / `#0072B2`) con trazos diferenciados en el mapa de calor, píldoras oscuras tras los textos de terreno y mayor contraste en controles y badges.
  - Añadidas **siglas de color** (`Ro`/`Rd`, `Az`/`Bl`, etc.) en el historial, las gráficas de color y la Matriz Jugador × Color en Estadísticas.
- **Pulido integral de Jugadores, Registro de Partidas, Historial y Estadísticas (A–H):**
  - **Preservación de borrador y captura ágil (`src/ui/stats.js`, `src/config/constants.js`):** agregar/quitar jugadores o alternar variantes ya no borra los datos capturados en la tabla; selector `#ngBoard` agrupado por `<optgroup>` de expansión; variantes incompatibles filtradas en tiempo real (con auto-activación de *Bota Vieja* en *Pescadores*); nuevo modo **`⚡ Rápida / 📊 Detallada`**; `+ Jugador rápido` inline sin salir del formulario; auto-selección de inputs numéricos al enfocar; `Dev Totales` y `Puntos` en solo lectura + nueva columna **`± Extra`** (`extraVp`) para bonos/penalizaciones de escenario; y ganador exclusivo con auto-actualización dinámica + aviso suave si se intenta guardar sin ganador.
  - **Historial y Revancha (`src/ui/stats.js`):** nueva barra de filtros (Grupo, Expansión y buscador por jugador/tablero/semilla), insignia de **Grupo** (`👥`) en cada tarjeta y botón **`🔁 Revancha`** para precargar los mismos jugadores, tablero y variantes en una nueva partida.
  - **Estadísticas, Jugadores y Respaldo (`src/ui/stats.js`, `src/main.js`, `src/storage/persistence.js`):** ocultamiento automático de columnas de variantes con total `0` (`Entre Amigos`, `Capitán`, `Bota Vieja`); nuevas columnas `🧭 PV Misiones` y `🏅 Bonos` en Exploradores y Piratas; opción `∅ Sin color` en *Jugadores*, soporte `Enter`, prevención de duplicados, resumen `partidas · victorias` en cada tarjeta y aviso contextual al borrar jugadores con historial; pestaña inicial inteligente (`Estadísticas` / `Registrar Partida` / `Jugadores`) y contador pasivo en `💾 Respaldo (N)`.
- **Pulido de interfaz y eliminación de redundancias en panel de reglas (V6.1.1):**
  - **Puertos unificados sin controles fantasma (`Generador CATAN V6.html`, `src/ui/mapgen.js`, `src/config/constants.js`):** movido `Mezclar tipos de puertos (2:1 / 3:1)` junto a `⚓ Ubicación de Puertos`, retirado de `RESTRICTION_PRESETS` (cambiar de preset ya no sobrescribe tu preferencia de puertos) y oculto automáticamente en escenarios con marco impreso (`Base`/`M&B`) o sin puertos (`E&P`).
  - **Variantes de mesa sin regenerar mapa (`src/ui/mapgen.js`):** activar *Entre Amigos*, *Capitán de Puerto*, *Ladrón Amigable*, *Cartas de Evento*, *Catán para Dos* o *Los Ayudantes* actualiza al instante la meta de PV, la semilla y las notas sin borrar el tablero actual ni tus ediciones manuales.
  - **Selector de jugadores y escenarios limpio (`src/ui/mapgen.js`, `src/i18n/i18n.js`):** ocultado `Escenario / Variante` en Catán Básico (solo 1 plantilla), eliminados botones de conteo deshabilitados y mostrada la etiqueta exacta **`3–4 jugadores`** donde corresponde.
  - **Restricciones avanzadas agrupadas y panel más compacto (`Generador CATAN V6.html`, `src/ui/boardEditor.js`):** switches agrupados en *Adyacencia (Reglas del mapa)* vs. *Equilibrio (Puntuación)* con contador activo en *Personalizado*, `#modulesDetails` colapsado por defecto con resumen vivo, `↶`/`↷` visibles solo al editar (o con historial) y toolbar compactada en móvil (`<=640px`).
- **Guía de compatibilidad 5.ª vs. 6.ª Edición (`Generador CATAN V6.html`, `src/i18n/i18n.js`, `README.md`):**
  - Nuevo desplegable bilingüe `ℹ️ Compatibilidad 5.ª vs. 6.ª Edición` en el panel lateral y sección dedicada en `README.md`.

## [2026-12-09] - Soporte Multiidioma (ES / EN) y Auto-versionado de Caché PWA (V6 / v58)
- **Internacionalización completa ES / EN con 0 dependencias (`src/i18n/i18n.js`, `src/state/appState.js`, `Generador CATAN V6.html`, `src/main.js`):**
  - Nuevo selector `ES | EN` en la cabecera con detección automática del idioma del navegador y persistencia local (`catan_lang` en IndexedDB + `localStorage`).
  - Traducidos en vivo sin regenerar el tablero: toda la interfaz estática (`data-i18n*`), los 43 escenarios oficiales de 6.ª edición (nombres, notas de reglas y pilas boca abajo), Los 10 Ayudantes de Catán, el renderizado SVG (terrenos, pirata, pistas de misión, tooltips y `aria-label`), el editor manual, el generador, la leyenda, la hoja imprimible, jugadores, grupos, registro de partidas, historial, estadísticas/gráficas y respaldos JSON.
  - **Compatibilidad 100 % intacta:** las semillas `v58` siguen siendo bit-a-bit deterministas en ambos idiomas y `game.expansion` conserva sus claves internas canónicas (traduciéndose únicamente al mostrar).
- **Actualización automática de PWA en móvil (`scripts/build.js`, `sw.js`):**
  - `scripts/build.js` ahora genera automáticamente un hash SHA-256 del bundle + HTML y actualiza `CACHE_NAME = 'catan-pwa-v6-58-<hash>'` en `sw.js` (y lo valida en `--check`), garantizando que cada publicación en GitHub Pages dispare la actualización en segundo plano del Service Worker y purgue cachés anteriores.
- **Pruebas automatizadas (`tests/edit.test.js`, `tests/browser.e2e.js`, `tests/columns.test.js`):**
  - Verificadas las 43 traducciones de plantillas, el render SVG en inglés, el determinismo idéntico `es` vs `en`, el hash automático en `sw.js` y el cambio `ES ↔ EN` en vivo en Chrome real (escritorio y móvil 390 px, 0 desbordamiento y 0 errores).

## [2026-12-05] - Etapa 1: PWA Instalable Offline, Fuentes Locales, IndexedDB y GitHub Pages (V6 / v58)
- **App Web Progresiva (PWA) lista para GitHub Pages (`index.html`, `manifest.json`, `sw.js`, `icons/`, `.nojekyll`):**
  - Creados iconos propios vectoriales y rasterizados (`icons/icon.svg`, `icon-maskable.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`), `manifest.json` (`display: standalone`, rutas relativas `./`) y metadatos iOS/Android.
  - Añadido Service Worker `sw.js` con precaché offline completo (HTML, bundle, manifest, iconos y fuentes), estrategia *Network-First* con respaldo offline inmediato para código y *Cache-First* para fuentes/iconos, más limpieza automática de cachés anteriores.
  - Nuevo botón `📲 Instalar App` en cabecera (`initPwaSupport` en `src/main.js`, visible solo cuando el navegador ofrece instalación) y solicitud silenciosa de `navigator.storage.persist()`.
  - `scripts/build.js` sincroniza y verifica automáticamente `index.html` a partir de `Generador CATAN V6.html`, e incrusta las fuentes `.woff2` en base64 al generar `dist/Generador_CATAN_Movil_TodoEnUno.html`.
- **100 % offline real con fuentes locales (`fonts/`, `Generador CATAN V6.html`):**
  - Empaquetadas localmente las 4 fuentes variables `.woff2` de `Fraunces` e `Inter` (`latin` y `latin-ext`, 254 KB) eliminando por completo las peticiones externas a `fonts.googleapis.com`.
- **Persistencia duradera en IndexedDB (`src/storage/persistence.js`):**
  - `loadKey` / `saveKey` usan ahora **IndexedDB** (`catan_board_gen_db`, store `kv`) como almacenamiento primario con espejo y migración automática transparente desde `localStorage` (conservando 100 % de los datos previos).
- **Pruebas automatizadas (`tests/edit.test.js`, `tests/browser.e2e.js`):**
  - Verificados `manifest.json`, `sw.js` activo en Chrome real, Cache Storage precacheado, 0 peticiones a Google Fonts, fuentes/iconos servidos y persistencia real en IndexedDB.

## [2026-12-05] - Filtros y Profundidad en Estadísticas + Roadmap de Producto/App (V6 / v58)
- **Barra de filtros combinables en Estadísticas (`src/ui/stats.js`, `src/state/appState.js`, `Generador CATAN V6.html`):**
  - Añadidos filtros persistentes en sesión por **Grupo** (incluyendo `(Sin grupo)`), **Expansión** y **Rango de fechas** (`Desde` / `Hasta`), con contador `Mostrando X de Y partidas` y botón `✕ Limpiar`. Todas las tarjetas KPI, gráficas SVG, matriz, cara a cara y tabla se recalculan dinámicamente con `filterGamesForStats`.
  - **Columnas dinámicas en la tabla de Estadísticas (`getVisibleStatsColumns`):** al filtrar por **Navegantes** (o cuando las partidas filtradas no incluyen Ciudades y Caballeros) se ocultan automáticamente las 5 columnas de CyC (`🏛️ Metróp.`, `🛡️ Camp.`, `💼 Com.`, `📜 Impr.`, `📜 Const.`); igualmente, en vistas puras de CyC o Exploradores y Piratas se ocultan las columnas irrelevantes y el ordenamiento activo hace fallback seguro si su columna se oculta.
- **Matriz Jugador × Color (`computePlayerColorMatrix`, `buildPlayerColorMatrixHtml`):**
  - Nueva tabla cruzada que muestra `victorias/partidas` y `%` de cada jugador con cada color de ficha jugado (resaltando celdas con ≥50 % de victorias y tooltip con promedio de PV).
- **Comparador Cara a Cara / Head-to-Head (`computeHeadToHead`, `buildHeadToHeadHtml`):**
  - Permite elegir dos jugadores y ver exclusivamente las partidas donde coincidieron: balance visual de duelos (barra SVG), victorias directas de partida, PV promedio juntos y `% Meta PV` juntos.
- **Documento de roadmap (`ROADMAP.md`):**
  - Creado [ROADMAP.md](ROADMAP.md) con el análisis de evolución de producto y la hoja de ruta técnica hacia PWA / Capacitor / App nativa, ya actualizado con esta entrega marcada como completada.
- **Pruebas automatizadas (`tests/edit.test.js`, `tests/browser.e2e.js`):**
  - Añadidas pruebas unitarias y E2E en Chrome real para filtros por grupo/expansión/fechas, Matriz Jugador × Color y Cara a Cara.

## [2026-12-05] - Colores de Ficha por Partida y Estadísticas Globales por Color (V6 / v58 · Schema v3)
- **Desvinculación flexible del color por partida (Opción B) (`src/config/constants.js`, `src/storage/persistence.js`, `src/ui/stats.js`, `Generador CATAN V6.html`):**
  - Añadido catálogo `CATAN_PIECE_COLORS` (Rojo, Azul, Blanco, Naranja, Verde, Café, Morado y Negro) y `getPieceColorMeta`.
  - En **Jugadores**, el color pasa a ser **Color habitual (opcional)** usado solo como sugerencia al registrar una partida nueva; en **Registrar Partida**, nueva columna **🎨 Color** con prellenado sin colisiones y filtrado dinámico exclusivo (una vez elegido un color por un jugador, desaparece automáticamente de los selectores de los demás y reaparece al liberarlo).
  - Subido `SCHEMA_VERSION` a `3`: las partidas anteriores conservan `pieceColor: null` (*Sin color*) para no sesgar las estadísticas, y pueden editarse en cualquier momento con ✏️.
- **Nuevas estadísticas e historial por color (`src/ui/stats.js`):**
  - **Historial:** cada entrada de jugador muestra una píldora con el color exacto de fichas usado en esa partida.
  - **Estadísticas:** 2 nuevas gráficas SVG globales (**🎨 Victorias por Color de Ficha** y **🎨 Uso y Rendimiento por Color**, indicando también quién juega más cada color) y nueva columna **🎨 Color fav.** en la tabla de jugadores (con tooltip de *color talismán*).
- **Pruebas automatizadas (`tests/columns.test.js`, `tests/edit.test.js`, `tests/browser.e2e.js`):**
  - Verificados migración `pieceColor: null`, normalización hex → id, `computeColorStats`, `favoriteColor`/`bestColor`, prellenado en Registrar Partida y renderizado de las 5 gráficas SVG en Chrome real.

## [2026-12-05] - Bloque D: Gráficas SVG en Estadísticas, Exportación SVG y Vista de Impresión / PDF (V6 / v58)
- **Gráficas SVG nativas en Estadísticas (`src/ui/stats.js`, `Generador CATAN V6.html`):**
  - Añadida tira de 4 indicadores KPI (partidas totales, líder en victorias, % meta promedio y modo favorito) y 3 gráficas vectoriales 100 % offline sin librerías externas (`buildStatsChartsHtml`):
    - **🏆 Tasa de Victoria** (barras horizontales con color por jugador y relación `victorias/partidas`).
    - **🎯 Rendimiento Promedio** (`% Meta PV` con línea de referencia en `100%` y promedio de PV).
    - **📈 Evolución de % Meta PV** (gráfica de líneas de las últimas 15 partidas con marcadores de victoria y tooltips nativos).
- **Exportación SVG vectorial y hoja imprimible (`src/ui/mapgen.js`, `Generador CATAN V6.html`):**
  - Nueva barra compacta de 3 acciones (`⤓ PNG`, `⤓ SVG`, `🖨️ Imprimir`): `buildStandaloneBoardSvg` genera un `.svg` autónomo con `xmlns`, fondo marino y zoom/pan restablecido a `1x`.
  - Nueva hoja `@media print` (`#printSheetHeader` + tablero completo centrado sin zoom + leyenda + `#printSheetFooter` con meta de PV, semilla, reglas del escenario, pilas boca abajo y variantes activas), ocultando barras y controles para imprimir o guardar como PDF en una sola página.
- **Pruebas automatizadas (`tests/edit.test.js`, `tests/browser.e2e.js`):**
  - Añadidas pruebas unitarias y E2E en navegador real para las 3 gráficas SVG, la exportación SVG y la emulación `@media print`.

## [2026-12-05] - Bloque E: Limpieza CSS, Navegación de Hexágonos con Teclado y Pruebas E2E en Navegador Real (V6 / v58)
- **Navegación accesible por teclado en hexágonos SVG (`src/renderer/svg.js`, `src/ui/boardEditor.js`, `src/state/appState.js`, `Generador CATAN V6.html`):**
  - Implementado patrón WAI-ARIA *roving tabindex* (`tabindex="0"` en el hexágono activo, `tabindex="-1"` en los demás), `role="button"` y `aria-label` descriptivo (terreno, número, ladrón y coordenadas axiales) en todos los hexágonos de tierra y mar, con halo dorado `:focus-visible`.
  - Añadida navegación espacial con teclas de dirección (`ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown` vía `findDirectionalHex`), apertura del modal/tooltip con `Enter`/`Espacio`, preservación del foco al re-renderizar y restauración del foco al hexágono editado al cerrar el modal con `Esc` o `✕`.
- **Limpieza de estilos en línea y pulido móvil (`Generador CATAN V6.html`, `src/ui/mapgen.js`, `src/ui/stats.js`, `src/renderer/svg.js`):**
  - Migrados los estilos estáticos `style="..."` del HTML y los templates JS (insignias de variantes, banners de edición, encabezados de `<details>`, subetiquetas del modal y tooltips) a clases CSS reutilizables, dejando únicamente estados dinámicos de visibilidad y colores de datos.
  - Corregido el ajuste responsivo de `.toolbar-group` (`flex-wrap: wrap`) y `.tb-btn` (`white-space: nowrap`) para que los botones de la barra superior no se aplasten en pantallas móviles de 390 px.
- **Corrección detectada por E2E real (`src/ui/boardEditor.js`):**
  - Al pulsar un botón de terreno o número dentro de `#editModal`, la regeneración de `innerHTML` desconectaba el botón del DOM antes de que el clic llegara a `document`, cerrando el modal como si fuera un clic externo. Corregido deteniendo la propagación dentro de `#editModal` y verificando `document.contains(e.target)`.
- **Pruebas E2E en navegador real sin dependencias (`tests/browser.e2e.js`, `tests/run_all.js`, `tests/edit.test.js`):**
  - Nueva suite E2E sobre Chromium/Chrome/Edge headless vía CDP (Node nativo, 0 dependencias npm) que verifica `Generador CATAN V6.html` en escritorio (`1440×900`) y móvil (`390×844`): render SVG, cambio de escenario (`oceania3`), navegación con teclado, edición manual + deshacer + `Esc`, capas `H`/`P`, flujo de registro de jugadores/partidas y cero errores de consola ni desbordamientos horizontales.

## [2026-12-05] - Corrección de Conteo Exacto de Piezas del Marco (6.ª Ed.) y Alineación de Oceanía 3j (v58)
- **Piezas físicas exactas en los marcos de Navegantes y Exploradores y Piratas (`src/engine/geometry.js`):**
  - Reemplazadas las fracciones aproximadas de `computeBoardFrame` por el recorrido exacto en aristas sobre el perímetro horario del tablero (`addSeamsByEdgeLengths`), reflejando las piezas reales de cartón de los reglamentos 6.ª ed. (`CN3083`, `CN3084`, `CN3085`, `CN3086`):
    - **Navegantes:** `35 hex` → **10 piezas** (antes 12), `42 hex` → **10 piezas** (antes 14), `49 hex` → **12 piezas** (antes 14), `56 hex` → **12 piezas** (antes 16), `63 hex` → **14 piezas** (antes 16).
    - **Exploradores y Piratas:** `51 hex` → **10 piezas** (antes 12), `58/65 hex` → **12 piezas** (antes 14), `72 hex` → **13 piezas**, `79/88/97 hex` → **16 piezas**, manteniendo intactas las piezas de 3 hexágonos donde van las pistas de misión (`Guaridas Piratas`, `Peces` y `Especias`).
  - Ninguna unión de rompecabezas atraviesa ya los puertos exteriores ni las pistas de misión.
- **Corrección de *Oceanía (3 jugadores)* (`src/templates/seafarers.js`):**
  - Corregido el desplazamiento de 1 columna a la izquierda en las filas 5 y 6 de `oceania3` (`'M M . F F .'` → `'. M M . F F'` y `'M . F F .'` → `'. M . F F'`), alineando tanto la isla suroeste como la diagonal continua de niebla con el diagrama oficial (`CN3083` pág. 8).
  - Reubicados los 3 puertos oficiales inferiores de `oceania3` para acompañar esas dos filas (`wood` de `(5,0) NW` → `(4,1) SW`, `generic` de `(6,0) W` → `(6,1) W` y `brick` de `(5,1) SE` → `(5,2) SE`), eliminando el empalme de puertos en la bahía izquierda (los 8 puertos quedan ahora con separación completa).
  - Verificadas también `oceania4` (9 puertos) y `oceania6` (11 puertos) contra `CN3083` pág. 9 y `CN3084` pág. 6.
- **Versionado, renombrado a V6 y pruebas automatizadas (`src/config/constants.js`, `Generador CATAN V6.html`, `main_monolith_v6.js`, `tests/determinism.test.js`):**
  - Renombrados los archivos principales a `Generador CATAN V6.html` y `main_monolith_v6.js` (y `appVersion: '6'` en respaldos JSON), actualizando `scripts/build.js`, pruebas y documentación.
  - Subida `GENERATOR_VERSION` a `'58'` al cambiar el layout de `oceania3`, actualizadas las 46 huellas deterministas (43 plantillas) y añadidas verificaciones estrictas de conteo exacto de piezas del marco y de regresión para `oceania3`.

## [2026-12-05] - Bloque C: Accesibilidad, Historial de Mapas Recientes, Atajos y Panel Ordenado (v57)
- **Accesibilidad básica (`Generador CATAN V5.1.html`, `src/ui/boardEditor.js`, `src/ui/mapgen.js`, `src/ui/stats.js`):**
  - Foco automático al abrir el modal de edición (`tabindex="-1"`, enfoca el botón activo del terreno y devuelve el foco a `#btnToggleEdit` al cerrar con `Esc` o `✕`).
  - Roles ARIA semánticos (`role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`, `role="tabpanel"`) sincronizados en `#topTabs` y `#statsSubnav`.
  - Estilos `:focus-visible` dorados en botones, controles, switches y desplegables `<summary>`.
- **Atajos de teclado completos (`src/ui/mapgen.js`, `Generador CATAN V5.1.html`):**
  - Añadidos `G` (nuevo mapa), `H` (mapa de calor), `P` (pips en intersecciones), `E` (modo edición), `+`/`-`/`0` (zoom y restablecer vista), respetando campos de texto y pestaña activa; mostrados en tooltips y pie de página.
- **Historial de mapas recientes y enlace compartible (`src/state/appState.js`, `src/ui/mapgen.js`, `src/main.js`, `Generador CATAN V5.1.html`):**
  - Nuevo desplegable **🕘 Mapas recientes** (`catan_recent_maps` en `localStorage`, últimos 12 mapas sin duplicados, clic para restaurar escenario + opciones + semilla y botón `Limpiar historial`).
  - Nuevo botón `🔗` junto a `📋` para copiar el enlace directo (`#seed=...`) con escenario y opciones (con aviso si el mapa fue editado a mano).
- **Panel lateral y cuadro de estadísticas más limpios (`Generador CATAN V5.1.html`, `src/ui/mapgen.js`):**
  - Agrupación plegable **🎛️ Módulos y Puertos** con etiquetas de estado en vivo en los `<summary>` de Módulos, Variantes (`N activas`) y Restricciones (`Oficial / Equilibrado / Caótico / Personalizado`).
  - `#statsBox` separado en **Resumen** (siempre visible) y desplegable **📜 Preparación y notas del escenario** (pilas boca abajo, notas de variantes y guía de Los 10 Ayudantes).
- **Pruebas unitarias (`tests/edit.test.js`):** ampliadas para cubrir historial reciente (deduplicación y tope 12), separación Resumen/Preparación y manejo de foco del modal.

## [2026-12-05] - Refactorización Modular del Motor y Editor (v57 — sin cambios en semillas)
- **División de `src/engine/solver.js` (1,594 → ~880 líneas):**
  - Extraído `src/engine/ports.js` (~530 líneas: puertos oficiales, piezas físicas impresas del marco y patrones aleatorios).
  - Extraído `src/engine/fisheries.js` (~215 líneas: colocación de caladeros en muescas "V").
  - Movidas `shuffle`, `poolFromCounts` y `poolFromSequence` a `src/config/constants.js` para mantener un grafo de dependencias acíclico.
- **Lógica de ladrón movida al motor (`src/engine/solver.js`, `src/ui/mapgen.js`):**
  - `computeRobberHexId` pasa de `ui/mapgen.js` al motor (`solver.js`) y `generateBoard` ya devuelve `robberHexId`, `templateId` y `opts` calculados directamente, cubiertos por pruebas unitarias en `tests/edit.test.js`.
- **Extracción de `src/ui/boardEditor.js` desde `src/renderer/svg.js` (1,199 → ~795 líneas):**
  - `svg.js` queda enfocado en renderizado SVG puro, pan/zoom, pellizco, tooltips y capas; toda la edición manual (modal filtrado, historial Deshacer/Rehacer, modo Intercambiar y atajos `Esc`/`Ctrl+Z`/`Ctrl+Y`) vive ahora en `src/ui/boardEditor.js`.
- **Bundler y normalización de repositorio (`scripts/build.js`, `.gitattributes`, `README.md`):**
  - `MODULE_ORDER` actualizado a 18 módulos en orden topológico estricto; añadido `.gitattributes` con `* text=auto eol=lf` para evitar avisos CRLF/LF en Windows.
  - Verificadas las 46/46 huellas deterministas `v57` (43/43 plantillas) sin ninguna alteración de salida.

## [2026-12-05] - Bloque B: Edición Manual Inteligente, Validación en Vivo, Deshacer/Rehacer y Correcciones Navegantes (v57)
- **Validación de reglas y recálculo en vivo tras editar (`src/engine/solver.js`, `src/renderer/svg.js`, `src/ui/mapgen.js`):**
  - Nuevo `evaluateBoardRules(board)`: recalcula `pipScore` (equilibrio de intersecciones) y valida todas las reglas activas tras cada cambio manual (`6/8` adyacentes, recursos iguales juntos, números iguales juntos, `2/12` adyacentes, mismo número en igual recurso y `6/8` en Río Aurífero).
  - Los hexágonos con infracciones se marcan con un borde rojo discontinuo en el SVG, detallan la regla infringida en el tooltip al pasar el cursor/tocar y muestran insignias de alerta en el resumen (`#statsBox`).
- **Historial Deshacer / Rehacer (`src/state/appState.js`, `src/renderer/svg.js`, `Generador CATAN V5.1.html`):**
  - Pila ligera de hasta 40 instantáneas por tablero con botones `↶` / `↷` en `.board-toolbar` y atajos `Ctrl+Z` / `Ctrl+Y` (`Ctrl+Shift+Z`).
  - Al deshacer todas las ediciones hasta el mapa original, se retira automáticamente la insignia `✏️ Editado` y las alertas.
- **Modal de edición mejorado (`src/renderer/svg.js`, `Generador CATAN V5.1.html`):**
  - Terrenos filtrados por escenario actual (`getTemplateTerrains`) con botón desplegable `Mostrar todos los terrenos (18)`.
  - Resaltado visual `.active` para el terreno y ficha actuales, coordenadas axiales `(q, r)` en el título, limpieza automática de ficha al cambiar a un terreno sin número (`desierto`, `mar`, `lago`, `niebla`, etc.), cierre con `Esc` o clic fuera, y posicionamiento lateral en escritorio (esquina superior derecha) / hoja inferior en móvil para no tapar el hexágono editado.
- **Modo Intercambiar con barra de instrucciones y cancelación (`src/renderer/svg.js`, `Generador CATAN V5.1.html`):**
  - Nueva barra `#swapBanner` indicando el hexágono origen y botón `Cancelar (Esc)` (también cancelable volviendo a tocar el mismo hexágono o saliendo de edición). El intercambio mueve también al ladrón si estaba en uno de los hexágonos y es completamente reversible con Deshacer/Rehacer.
- **Insignia `✏️ Editado` y aviso al copiar semilla (`src/ui/mapgen.js`, `src/storage/persistence.js`, `Generador CATAN V5.1.html`):**
  - Muestra la insignia `✏️ Editado` junto al campo de semilla (`#editedSeedTag`) y en `#statsBox`, avisa al copiar la semilla que regenera el mapa base sin ediciones manuales, y conserva `edited: true` en `makeBoardSnapshot`.
- **Correcciones en escenarios de Navegantes (`src/templates/seafarers.js`):**
  - *Las Seis Islas (5–6 jugadores)* (`seisIslas`): retirada la restricción `noLowOnWoodSheep: true` (heredada por error de *Las Cuatro Islas* 3–4j; en el reglamento 6.ª ed. de 5–6j p. 5 los Pastos llevan `12`, `3` y `2` y con 7 Bosques + 7 Pastos limitados a 6 números hacía matemáticamente imposible activar `Sin números iguales en el mismo recurso`, disparando >19 s de cálculo y múltiples infracciones por fallback).
  - *Telas para Catán (3–4 jugadores)* (`telasCatan4`): desplazado el desierto izquierdo de axial `(1, 3)` (`r=3, c=2`) una casilla a la izquierda hacia axial `(0, 3)` (`r=3, c=1`) junto con su aldea de tela `[10, 9]`, restaurando la simetría exacta del reglamento 6.ª ed. p. 14–15.
- **Bump de versión y pruebas automatizadas (`src/config/constants.js`, `tests/determinism.test.js`, `tests/edit.test.js`, `tests/run_all.js`):**
  - `GENERATOR_VERSION` sube de `'56'` a `'57'` por las correcciones en `seisIslas` y `telasCatan4`, y las huellas deterministas en `tests/determinism.test.js` se amplían para cubrir **las 43 plantillas** (46 casos totales, exigiendo cobertura completa en cada ejecución).
  - Nueva suite de pruebas unitarias (`tests/edit.test.js`) para validación de reglas, recálculo de pips, Deshacer/Rehacer, filtrado de terrenos, renderizado SVG de infracciones y regresiones de `seisIslas`/`telasCatan4`.

## [2026-12-05] - Marcos Físicos de Tablero (6.ª Ed.), Puertos Impresos en Base/M&B y Barco Pirata (v56)
- **Puertos impresos inseparables en las piezas físicas del marco de Catán Básico, 5–6j y M&B (`src/templates/base.js`, `src/templates/traders_barbarians.js`, `src/engine/geometry.js`, `src/engine/solver.js`, `src/ui/mapgen.js`):**
  - Modeladas las piezas físicas reales del reglamento 6.ª ed.: las **6 piezas base** (`B1`: `3:1 + Oveja`, `B2`: `3:1`, `B3`: `3:1 + Arcilla`, `B4`: `Madera`, `B5`: `3:1 + Trigo`, `B6`: `Mineral`), las **4 extensiones 5–6j** (`2 en blanco`, `Oveja 2:1`, `3:1`) y las **2 extensiones sin puerto de M&B 5–6j** (`CN3081`, `CN3082`, `CN3090`).
  - Nuevo `assignPrintedFramePorts`: en **📜 Marco oficial** coloca las piezas en el orden fijo del reglamento; en **🎲 Barajar piezas** aplica el montaje variable oficial barajando las piezas físicas completas sin separar nunca los puertos impresos de cada pieza y garantizando 0 vértices compartidos.
  - `buildHexes` ahora registra `_rc: [r, c]` y `computeBoardFrame` alinea las 6 / 10 / 12 uniones tipo rompecabezas exactamente a los límites entre piezas para que ninguna unión corte un puerto.
  - En `assignFisheries`, añadida pasada de respaldo que permite compartir vértice exterior (nunca aristas ni vértice interior `V`) cuando faltan caladeros, garantizando los 6/6 caladeros en `pescadores4` y los 8/8 en `pescadores6` tanto en marco fijo como con piezas barajadas (`CN3090 p. 5`).
- **Marcos físicos renderizados en las 43 plantillas (`src/engine/geometry.js`, `src/renderer/svg.js`):**
  - Nueva capa `<g id="layer-frame">` generada geométricamente por `computeBoardFrame` con uniones de piezas tipo rompecabezas, sombra exterior y textura marina:
    - **Catán Básico y M&B 3–4j (19 hex):** hexágono de 6 piezas con costa arenosa y espuma impresas alrededor del recorte interior.
    - **Extensión 5–6j y M&B 1–4 5–6j (30 hex):** 10 piezas (6 base + 4 extensiones diagonales de 1 hex) con costa arenosa.
    - **M&B Escenario 5 5–6j (37 hex):** 12 piezas (6 base + 4 ext. 5–6j + 2 ext. norte/sur de M&B) con costa arenosa.
    - **Navegantes 1–9 (35–63 hex):** marco azul marino volteado en octágono truncado con costados verticales Oeste/Este (fiel a los reglamentos 6.ª ed.).
    - **Exploradores y Piratas 1–5 (51–97 hex):** marco azul hexagonal alargado con pistas de misión integradas en los tramos del marco (`🏴‍☠️ Guaridas Piratas`, `🐟 Peces para Catán` y `🌶️ Especias para Catán`).
- **Corrección del barco pirata sobre el marco (`src/templates/seafarers.js`, `src/engine/geometry.js`, `src/renderer/svg.js`):**
  - Reubicado el barco pirata sobre el marco exterior (`pirateOnFrame`) en los 13 escenarios de Navegantes donde el reglamento oficial 6.ª ed. lo coloca en el marco (*Rumbo a Nuevas Orillas* 3j/4j/5–6j, *Las Cuatro/Seis Islas* 3j/4j/5–6j, *Oceanía* 3j/4j/5–6j, *A Través del Desierto* 3j/4j y *Un Nuevo Mundo* 3–4j/5–6j).
  - En *Rumbo a Nuevas Orillas* 3j (`(4,5)`) y 4j (`(4,6)`), la casilla que antes estaba fijada como agua `.P` vuelve a integrarse al arco `islote` (`water: 4`), recuperando la aleatorización completa de todo el arco exterior sin alterar los conteos oficiales.
- **Bump de versión y pruebas (`src/config/constants.js`, `tests/determinism.test.js`):**
  - `GENERATOR_VERSION` `'54'` → `'56'`, nuevas huellas deterministas y verificación automática de marcos, puertos impresos Base/M&B y posición del pirata en las 43 plantillas.

## [2026-12-05] - Bloque A: Semillas Autocontenidas (v54), Snapshots Seguros, Preferencias y Acceso Móvil
- **Versión del motor y pruebas de huella (`src/config/constants.js`, `tests/determinism.test.js`):**
  - `GENERATOR_VERSION` sube de `'53'` a `'54'` para reflejar los cambios previos en puertos oficiales/patrones, caladeros en "V" y variabilidad de islotes.
  - Nueva prueba de huella determinista (`tests/determinism.test.js`) integrada en `tests/run_all.js`: verifica hashes SHA-256 de 11 escenarios/modos clave contra `GENERATOR_VERSION`, la codificación/decodificación de semillas y la compatibilidad de snapshots.
- **Semillas autocontenidas + soporte `#hash` (`src/config/constants.js`, `src/ui/mapgen.js`, `src/main.js`):**
  - `encodeShareSeed` / `decodeShareSeed` empaquetan semilla base + `templateId` + opciones (14 switches + modo de puertos + modo de pescadores) en un código compacto (`CATAN-54-XXXX:escenario:flags`), manteniendo 100 % compatibilidad con semillas antiguas (`CATAN-53-XXXX`), semillas personalizadas y enlaces `#seed=...` / `#t=...&o=...&s=...`.
  - El campo `#seedInput` también carga al pulsar `Enter`.
- **Corrección de restauración de snapshots (`src/ui/mapgen.js`, `src/storage/persistence.js`):**
  - `restoreBoardSnapshot` ahora restaura `portPlacementMode` (`renderPortPlacementSeg()`) y preserva los terrenos, números y posición del ladrón exactos de snapshots de versiones anteriores (p. ej. v53 → v54) cuando la geometría coincide, mostrando aviso solo por posibles diferencias de puertos/caladeros.
- **UX móvil, preferencias y errores visibles (`Generador CATAN V5.1.html`, `src/ui/mapgen.js`, `src/main.js`):**
  - Nuevo botón `🎲 Nuevo` (`#btnGenerateTop`) en `.board-toolbar` para regenerar sin bajar al final del panel en móvil.
  - Persistencia automática de preferencias del generador en `localStorage` (`catan_gen_prefs`: expansión, escenario, jugadores, módulos, puertos y restricciones).
  - Errores de generación ahora se muestran además en un aviso flotante (`showToast`) y en `#boardErrorBanner` sobre el tablero.
- **Organización del repositorio (`scripts/`, `tests/`, `.gitignore`, `README.md`):**
  - Separación de `scripts/build.js` (ahora con `--standalone` → `dist/Generador_CATAN_Movil_TodoEnUno.html`) y `tests/` (`run_all.js`, `determinism.test.js`, `selftest.js`, `columns.test.js`); retirados `legacy/`, `audit_pase1.py` y `audit_pase2.js`.

## [2026-12-05] - Variabilidad de Formas de Islotes e Islas en Navegantes
- **Arcos y regiones inexploradas variables (`src/templates/seafarers.js`):**
  - *1. Rumbo a Nuevas Orillas (3j, 4j, 5–6j)*: recuperada la mezcla de `water` en el arco/flancos de `islote` (`water: 3 / 3 / 2`), manteniendo el canal de mar de 1 hexágono, los puertos oficiales, los caladeros en "V" y los conteos exactos de 6.ª edición.
  - *4. A Través del Desierto (3j, 4j, 5–6j)*: recuperada la mezcla de `water` en `islote` (`water: 2 / 2 / 4`) para variar dinámicamente tanto las áreas tras el desierto como los islotes exteriores, conservando fijos la isla principal, el cinturón de desiertos y los puertos oficiales.
  - *2. Las Cuatro / Seis Islas (3j, 4j, 5–6j)*: ampliadas las variantes de formas de islas independientes de 3 a 6 (3j), 7 (4j) y 8 (5–6j), manteniendo siempre la Variante 0 oficial con sus puertos oficiales.
- **Resumen del tablero (`src/ui/mapgen.js`):** el contador de islotes y regiones inexploradas filtra ahora las casillas de mar para reflejar exactamente los grupos de tierra generados en cada semilla.

## [2026-12-05] - Puertos Oficiales en Navegantes, Randomización por Patrones y Variabilidad en Caladeros
- **Ubicación oficial de puertos en los 9 escenarios de Navegantes 6.ª ed. (`src/templates/seafarers.js`, `src/engine/solver.js`):**
  - Se transcribieron y verificaron contra los PDFs oficiales de 6.ª ed. (3–4j y 5–6j) las 184 posiciones exactas de puertos (`officialPorts`) para los 20 escenarios de Navegantes 1–8 (*Rumbo a Nuevas Orillas*, *Las 4/6 Islas*, *Oceanía*, *A Través del Desierto*, *El Pueblo Perdido*, *Telas para Catán*, *Las Islas Piratas* y *Las Maravillas Catanas*), junto con el ajuste visual `badgeDist` para pares en un mismo hex de mar (p. ej. *Oceanía* 3j).
  - Nuevo selector **⚓ Ubicación de Puertos** (`📜 Oficial` vs `🎲 Aleatorios (Patrones)`) en `Generador CATAN V5.1.html` y `src/ui/mapgen.js`, separado del interruptor `Mezclar tipos de puertos (2:1 / 3:1)` (`optRandomPorts`).
- **Randomización de puertos guiada por patrones oficiales (`src/engine/solver.js`):**
  - Al usar `🎲 Aleatorios (Patrones)`, el generador aplica los patrones medidos en los reglamentos oficiales: separación mínima estricta ≥1 arista libre (0 vértices compartidos), reparto proporcional por isla con mínimo garantizado (`per_island` en *Las Islas*, *Oceanía*, *Telas*, *Pueblo Perdido*), prioridad de marco exterior (`outer_frame` / `preferOuterFrame` en *Islas Piratas*, *Telas*, *Pueblo Perdido* y *Oceanía*) y rotación/espaciado aleatorio controlado por semilla (1–3 aristas típicas).
- **Mayor variabilidad de caladeros en áreas remotas (`src/engine/solver.js`):**
  - `assignFisheries` ahora usa el PRNG (`rng`) para variar la rotación inicial, dirección, reparto por islotes remotos y cuota variable de caladeros remotos en escenarios como *A Través del Desierto* (pasando de muescas siempre fijas a 19–20/20 combinaciones únicas en 20 semillas, manteniendo 100 % muescas "V" de 2 hexágonos y 0 déficits de puertos).

## [2026-12-05] - Correcciones de Mapa, Caladeros en "V", Puertos y Columna Sticky
- **Caladeros de pesca estrictamente en muescas "V" de 2 hexágonos (`src/engine/solver.js`, `src/renderer/svg.js`):**
  - Se eliminó la colocación en puntas convexas de 1 solo hexágono (físicamente imposible en el juego de mesa); cada caladero ahora ocupa una muesca costera real en "V" entre 2 hexágonos adyacentes, con sus 3 vértices (`outerP1`, `V`, `outerP2`) y 2 aristas exclusivas frente a otros caladeros y sin solapamiento con tierra ni puertos.
  - Coordinación puertos + caladeros en `generateBoard` (reserva muescas "V" respetando todos los puertos sin déficit y cae a puertos-primero en costas muy ajustadas como `desierto6`), verificado al 100% en 340 tableros (34 escenarios × 2 modos × 5 semillas: 0 déficits, 0 puntas de 1 hex, 0 choques).
  - Distancia visual de la ficha ajustada a `44 px` desde `V` para quedar bien centrada en el mar frente a la "V", y atenuación/resaltado interactivo desde `🐟 Caladero de pesca` en la leyenda.
- **Puertos y geometría (`src/engine/solver.js`, `src/templates/seafarers.js`, `src/ui/mapgen.js`):**
  - `assignPorts` ahora construye el contorno con toda la tierra/desierto/niebla antes de filtrar regiones (elimina puertos ocultos sobre desiertos en *A Través del Desierto*) y los puertos `3:1`/`2:1` se resaltan desde la leyenda.
  - Recorrida a la izquierda la fila central (`r=3`) de *El Pueblo Perdido* 3–4j (`puebloPerdido4`).
  - Indicadores oficiales de 6.ª ed. (pág. 12) para Ciudades y Caballeros + Navegantes (`✅ Recomendado` en *Rumbo a Nuevas Orillas* y *A Través del Desierto*; `⚠ No recomendado` en *Oceanía* y *Las Islas*).
- **UX de Registro de Partidas y Estadísticas (`Generador CATAN V5.1.html`):** columna `JUGADOR` fija a la izquierda (`position: sticky; left: 0`) al desplazar tablas horizontalmente.

## [2026-12-04] - UX Bloque 1 (Experiencia Móvil, Zoom Centrado, Presets y Textos 6.ª Ed.)
### Móvil y Navegación (`Generador CATAN V5.1.html`, `src/renderer/svg.js`)
- **Tablero primero en móvil (`<=900px`):** `.board-col` se muestra arriba (`order: 1`) antes del panel de controles, con altura adaptable (`min(460px, 56vh)` en móvil y `min(620px, 68vh)` en escritorio) y `touch-action: none` para arrastrar y pellizcar el mapa sin pelear con el scroll.
- **Tablero fijo en escritorio (`>900px`):** `.board-col` usa `position: sticky; top: 16px;` para ver el mapa en vivo mientras cambias opciones en el panel lateral.
- **Zoom ampliado (`0.65x` a `2.5x`) y centrado en cursor/pellizco:** la rueda del ratón, el pellizco de 2 dedos y los botones `🔍+`/`🔍-` hacen zoom anclados al cursor, al punto medio táctil o al centro del visor usando `getScreenCTM().inverse()`, y el arrastre sigue al dedo/ratón 1:1 en unidades SVG.
- **Tooltip táctil:** toque largo (`320 ms`) o toque simple (fuera de modo edición) sobre cualquier hexágono muestra sus datos (terreno, ficha, pips, ladrón y coordenadas) con ajuste automático para no salirse de pantalla.

### Panel Compacto, Presets y Semilla (`src/ui/mapgen.js`, `src/config/constants.js`)
- **Presets rápidos (`RESTRICTION_PRESETS`):** botones **Oficial / Equilibrado / Caótico** sincronizados con los 7 switches, que ahora viven dentro del desplegable **`⚙️ Restricciones avanzadas`**.
- **Copiar semilla (`#btnCopySeed`):** botón `📋` junto al campo de semilla con copia al portapapeles (y fallback local para `file://`).
- **Mini-expansión Entre Amigos (`#optEntreAmigos`):** añadida al desplegable de Variantes y Mini-expansiones con suma automática de `+1 PV` a la meta, recordatorio en el resumen, guardado en snapshots y sincronización directa con `#ngOptEntreAmigos` al registrar partida.
- **Textos actualizados:** `<title>`, encabezado, footer, placeholders (`CATAN-53-XXXX`) y mayor contraste en `.toggle-row .hint` reflejan las 5 expansiones y 43 plantillas oficiales de 6.ª ed.

## [2026-12-04] - Fase 5 (Variantes de Mercaderes y Bárbaros + Los Ayudantes de Catán — 100% 6.ª Ed.)
### Respaldo previo
- Se creó respaldo completo antes de la Fase 5 en `catan-backups/catan-v5.3-pre-fase5-2026-12-04.zip`.

### Panel de Variantes M&B y Mini-expansión *Los Ayudantes de Catán*
- Nuevo bloque desplegable **`🧩 Variantes M&B y Ayudantes`** en `Generador CATAN V5.1.html` con filtrado automático por compatibilidad de escenario y número de jugadores (`renderVariantsModule` en `src/ui/mapgen.js`):
  - **⚓ Capitán de Puerto (*Harbors of Catan*):** suma `+1 PV` directamente a la meta mostrada en el generador (`🎯 Meta: X PV`), oculto en Exploradores y Piratas.
  - **🤝 Ladrón Amigable (*The Friendly Robber*):** oculto en escenarios sin ladrón (Islas Piratas y Exploradores y Piratas).
  - **🃏 Cartas de Evento (M&B):** muestra recordatorio de preparación del mazo de 37 cartas (y uso de dado rojo + dado de eventos si Ciudades y Caballeros está activo).
  - **👥 Catán para Dos (M&B):** disponible en tableros de 3–4j (fuera de E&P, que tiene variante de 2j propia), con recordatorio de 20 fichas de comercio y 2 poblados neutrales.
  - **🧑‍🤝‍🧑 Los Ayudantes de Catán (*Helpers of Catan*, CN3115):** catálogo oficial de los 10 ayudantes (`HELPERS_OF_CATAN` en `src/config/constants.js` — 6 iniciales `A1–A6` + 4 en expositor) con guía rápida desplegable en el resumen del mapa y aviso de revisión para Candamir/Vincent en C&K o E&P.
- **Snapshots y Registro de Partidas (`src/ui/stats.js`, `src/storage/persistence.js`):**
  - Las 5 variantes se guardan y restauran en `OPT_CHECKBOXES` / snapshots del mapa y se sincronizan automáticamente al pulsar *Registrar partida con este mapa*.
  - El formulario de nueva partida y el historial ahora registran y muestran insignias para `Ladrón Amigable`, `Cartas de Evento`, `Catán para Dos` y `Ayudantes de Catán`, además del formato dedicado de `asent. port.` / `PV mis.` / `bonos` en el historial de Exploradores y Piratas.
- **Corrección detectada en auditoría de estado:** Se corrigieron referencias directas a `players`/`groups`/`games`/`lastBackup` en `src/storage/persistence.js` y `renderHistoryView` (`src/ui/stats.js`) para usar consistentemente `appState.*`.

## [2026-12-04] - Fase 4 (Exploradores y Piratas 6.ª Ed. 2025 — 5 Escenarios, 2–6 Jugadores)
### Respaldo previo
- Se creó respaldo completo antes de añadir la expansión en `catan-backups/catan-v5.3-pre-fase4-2026-12-04.zip`.

### Nuevo Módulo `src/templates/explorers_pirates.js` (9 plantillas exactas, 43 en total)
- **Escenario 1 — ¡Tierra a la Vista! (`epLandHo4`):** Marco oficial 6.ª ed. de **51 hex** (15 isla inicial + 8 Loro + 8 Ganso + 19 mar + 1 mar de marco), meta **8 PV** (2–4 jugadores con variante de 2j).
- **Escenario 2 — Guaridas Piratas (`epPirateLairs4/6`):** **58 / 79 hex** (11/14 Loro y Ganso), misión Guaridas Piratas, meta **12 PV**.
- **Escenario 3 — Peces para Catán (`epFish4/6`):** **58 / 88 hex** (11/16 Loro y Ganso) + **Consejo de Catán**, misiones Guaridas + Peces, meta **15 PV**.
- **Escenario 4 — Especias para Catán (`epSpices4/6`):** **65 / 88 hex** (13/16 Loro y Ganso) + **Consejo de Catán**, misiones Peces + Especias, meta **15 PV**.
- **Escenario 5 — Exploradores y Piratas (`epFull4/6`):** Campaña completa de **72 / 97 hex** (16/20 Loro y Ganso) + **Consejo de Catán**, las 3 misiones activas simultáneamente, meta **17 PV**.
- Todos los escenarios incluyen la **isla inicial oficial** (pasto fijo `6` en el extremo oeste + 14/21 terrenos aleatorizados con CSP y balance de pips por recurso sobre las 15/22 fichas numéricas fijas), sin ladrón, sin pirata inicial y sin puertos clásicos (`comercio 3:1`), además del desglose completo de pilas boca abajo (`🦜 Loro` y `🪿 Ganso`) en `statsBox`.

### Motor, SVG y Registro de Partidas
- **Geometría y Solver (`geometry.js`, `solver.js`):** Nuevos códigos `P` (`fogParrot`), `G` (`fogGoose`) y `C` (`council`), soporte para `fixedNumbers` por coordenada `(r,c)` y balanceo de varianza de pips entre tipos de recurso cuando las fichas numéricas son fijas.
- **Render SVG (`svg.js`):** Borde verde oficial (`#22C55E`) en losetas Loro, borde naranja (`#F97316`) en losetas Ganso, hexágono del **Consejo de Catán** (`🏛️`) con sus 2 anclajes (`⚓`) norte/sur, y marcadores verdes en los vértices de la costa oriental de la isla inicial (`epStartingCoast`) para colocar los Asentamientos Portuarios iniciales.
- **UI y Registro de Partidas (`mapgen.js`, `stats.js`, `constants.js`):** Nueva pestaña `🧭 Exploradores & Piratas`, etiqueta `2–4 jugadores`, ocultamiento automático de Pescadores y Ciudades y Caballeros (incompatibles por diseño), y reglas de puntuación propias en el registro (`⚓ Asent. Portuarios` de 2 PV, `🧭 PV Misiones`, `🏅 Bonos Misión` +1 PV, sin Cartas de Desarrollo ni Gran Ruta/Ejército).
- **Pruebas:** `scripts/test_v5.js` ampliado para cubrir E&P; `scripts/run_selftest_node.js` verificado al 100% sobre las **43 plantillas**.

## [2026-12-04] - Fase 3 (Modularización en ES Modules, Bundler Local y Capas SVG)
### Respaldo previo
- Se creó respaldo completo antes de modularizar en `catan-backups/catan-v5.3-pre-fase3-2026-12-04.zip`.

### Arquitectura Modular (`src/`) y Bundler sin Dependencias (`scripts/build.js`)
- Se dividió `main_monolith_v5.1.js` (4,641 líneas) en **14 módulos ES nativos** organizados por responsabilidad:
  - `src/config/constants.js` (reglas de expansión, metadatos, colores, PRNG y familias)
  - `src/state/appState.js` (estado compartido de UI y sesión, sin variables globales sueltas)
  - `src/engine/geometry.js` y `src/engine/solver.js` (geometría hexagonal, motor CSP, puertos, caladeros, validación y cálculo de PV meta)
  - `src/templates/{base,seafarers,traders_barbarians,normalize,index}.js` (plantillas separadas por expansión + registro unificado `BOARD_TEMPLATES`)
  - `src/renderer/svg.js` (renderizado SVG e interactividad pan/zoom/edición)
  - `src/storage/persistence.js` (almacenamiento `localStorage`, migraciones y respaldos JSON)
  - `src/ui/{mapgen,stats}.js` y `src/main.js` (interfaces y punto de entrada)
- Nuevo compilador **`scripts/build.js`** (cero dependencias, soporta `--check`): genera `main_monolith_v5.1.js` preservando ejecución 100% offline por `file://` y compatibilidad íntegra con `Generador CATAN V5.1.html`, `scripts/run_selftest_node.js` y `scripts/test_v5.js`.
- **Paridad determinista 100% preservada:** `GENERATOR_VERSION` se mantiene en `'53'` con identidad exacta bit a bit en todas las semillas de las 34 plantillas.

### Capas Semánticas SVG (`src/renderer/svg.js`)
- El SVG generado ahora agrupa todos los elementos en 9 capas semánticas dentro de `<g id="viewportGroup">`: `layer-water`, `layer-ports`, `layer-fisheries`, `layer-hexes`, `layer-bridges`, `layer-heatmap`, `layer-scenario`, `layer-pirate` y `layer-pips`.
- Activar/desactivar **Mapa de Calor** y **Pips en intersecciones** ahora alterna directamente `style.display` de `#layer-heatmap` y `#layer-pips` en 0 ms sin re-renderizar todo el SVG.

## [2026-12-04] - Fase 2 (Marcos oficiales 6.ª Ed. y Navegantes 1–9 exactos)
### Respaldo previo
- Se creó respaldo completo antes de tocar la geometría y el motor en `catan-backups/catan-v5.2-pre-fase2-2026-12-04.zip`.

### Motor de Geometría Unificado y Reglas CSP de Navegantes
- **`buildSeafarersGridMap`:** Nuevo constructor unificado basado en la fórmula oficial `[w, w+1, w+2, w+1, w+2, w+1, w]` que genera exactamente los 5 tamaños oficiales múltiplos de 7 (**35, 42, 49, 56 y 63 hexágonos**), reemplazando las listas manuales axiales (y reduciendo ~375 líneas en `main_monolith_v5.1.js`).
- **Nuevas restricciones CSP en `assignNumbersRegionOnce`:**
  - `noLowOnWoodSheep`: impide colocar `2, 3, 11, 12` en bosques y pastos (*Las Cuatro / Seis Islas*, 6.ª ed. p. 7).
  - `forbidMidHexIds`: impide `5, 6, 8, 9` en los 3 hexágonos bordeados en azul del este (*El Pueblo Perdido 3–4j*, 6.ª ed. p. 13).
  - `noRedAdjacentToDesert`: impide `6` y `8` en hexágonos adyacentes al desierto (*Las Maravillas Catanas*, 6.ª ed. p. 18).
  - `allowRedOnGold` por región: mantiene prohibición de `6/8` en oro en todos los escenarios estándar y permite las fichas oficiales de islotes en *Las Maravillas Catanas*.
- **`normalizeTemplate` transparente:** Ahora emite `console.warn` si alguna plantilla llegara a necesitar ajuste automático (actualmente 0 advertencias).

### Plantillas Exactas de Navegantes 1–9 (0 `approximate`, 0 `dataWarning` en todo el proyecto)
- **Escenarios 1–4 corregidos a marcos exactos:** `rumboNuevasOrillas3/4/6` (**35 / 42 / 56**), `tresIslas` / `cuatroIslas` / `seisIslas` (**35 / 35 / 56**, con variantes oficiales), `oceania3/4/6` (**42 / 42 / 56** + resumen de pila boca abajo `fogStackNote` en `statsBox`), `desierto3/4/6` (**35 / 42 / 63**).
- **Escenarios 5–9 reescritos con siluetas oficiales exactas:**
  - `puebloPerdido4/6` (**49 / 63**): isla principal + 12 islotes sin número, puertos capturables en los islotes, borde azul en los 3 hexágonos restringidos y marcadores SVG de recompensas (`🏆 1 PV` / `🃏 Dev`).
  - `telasCatan4/6` (**42 / 56**): 2 islas grandes + 4/6 islotes centrales con **8/12 aldeas de tela (`🧵`)** renderizadas con sus números oficiales.
  - `islasPiratas4/6` (**49 / 63**): isla natal este + archipiélago pirata oeste + desiertos/hexes sin número, con **ruta circular de la flota pirata** y **fortalezas (`🏴‍☠️`)** en SVG.
  - `maravillas4/6` (**49 / 63**): isla principal + islotes + desiertos orientales + marcadores de sitios de maravilla (`🧱`, `🌉`, `🗼`).
  - `unNuevoMundo4/6` (**42 / 63**): marco completo oficial de 42 y 63 hexágonos con conteos exactos de 6.ª ed.
- **Render SVG:** Corrección para hexágonos de terreno sin número (`num === null/undefined`) evitando renderizar tokens vacíos, más leyendas dinámicas para las nuevas capas.
- **Bump de versión de semillas:** `GENERATOR_VERSION` `'52'` → `'53'`.

## [2026-12-03] - Fase 1 (Alineación a 6.ª Edición 2025 y eliminación de `dataWarning`)
### Navegantes (6.ª ed.) y Registro de Partidas
- **Metas de PV actualizadas a 6.ª edición:** `rumboNuevasOrillas3/4` (13 → **14 PV**), `tresIslas` / `cuatroIslas` (12 → **13 PV**), `puebloPerdido6` (14 → **13 PV**).
- **Reglas de Islas Foráneas (`getForeignIslandVp`):** 2 PV en Escenarios 1, 2 y 4; **1 PV** en *Las Maravillas Catanas* y *Un Nuevo Mundo*; omitida en *Oceanía*, *Pueblo Perdido*, *Telas* e *Islas Piratas*.
- **Piezas especiales:** `noPirate: true` en `maravillas4/6` y `noRobber: true` en `islasPiratas4/6`.
- **Claridad en C&K:** Etiqueta `Ciudades (sin metrópoli)` en la tabla de registro de partidas cuando Ciudades y Caballeros está activo.

### Mercaderes y Bárbaros (0 `dataWarning`, 0 `approximate` en los 5 escenarios)
- **`riosCatan4`:** 2 losetas fijas de río (`[3,8,13,17]` y `[5,10,15]`), renderizado de cauces azules y sitios de puente en SVG, ficha doble apilada **`2/12`** (18 fichas en 17 hexes, 2 pips) y ladrón iniciando en un pantano.
- **`riosCatan6`:** 3 losetas fijas de río (4-hex, 3-hex y 3-hex sin pantano), **2 pantanos y 0 desiertos** → 28 hexágonos numerables con las 28 fichas completas (elimina `dataWarning`).
- **`caravanas4/6`:** Oasis / Abrevaderos corregidos a posiciones exactas (`9` en 3–4j; `8` y `21` en 5–6j) y ladrón fuera del tablero (`robberOffBoard: true`).
- **`ataqueBarbaros4/6`:** Separación oficial en 2 zonas (`coastal` e `inner` con prioridad interna en el solver), posiciones exactas de Castillos/Desiertos (`2, 16` en 3–4j; `11, 12, 17, 18` en 5–6j), fichas exactas (17 en 3–4j sin un `11`; 26 en 5–6j sin un `2` ni un `12`) y números costeros reglamentarios únicos (`2–12` en 3–4j; `2–12` + doble `5` y doble `9` en 5–6j).
- **`mercaderesBarbaros4`:** Recursos corregidos (`wood: 4, wheat: 3`) y destinos en triángulo equilátero (`2: quarry, 7: castle, 18: glassworks`).
- **`mercaderesBarbaros6`:** Silueta ampliada oficial de **37 hexágonos (`[4,5,6,7,6,5,4]`)** con 1 Castillo central (`18`), 3 Canteras, 3 Fábricas de Vidrio, 2 Desiertos y 28 fichas completas incluyendo `2` y `12`.

### Módulo Ciudades y Caballeros en el Generador y Motor
- Nuevo toggle **`optCitiesAndKnights`** en el generador (oculto en escenarios incompatibles `ataquebarbaros`/`mercaderes`): retira Ladrón y Pirata del tablero inicial (regla 6.ª ed. de pista bárbara), ajusta la meta de PV (+2 PV en Navegantes), muestra advertencia en `oceania`/`islas`, sincroniza el registro desde semilla y guarda/restaura en snapshots.
- **Motor:** Validación de adyacencia numérica entre regiones (`priorNumbers` en `assignNumbersRegionOnce`), cálculo correcto de hexágonos numerables con terrenos fijos productores y prioridad de regiones en `generateBoard`.
- **Bump de versión de semillas:** `GENERATOR_VERSION` `'51'` → `'52'`.

## [2026-11-10] - V5.1: Correcciones de auditoría
### Fixes
- expEl ReferenceError en registrar partida desde semilla.
- Escapado de seed y IDs en statsBox y atributos DOM.
- TDZ en validateTemplates.
- Orden de computeRobberHexId + fishermenMode.
- validateTemplates deja de suprimir por dataWarning.
- Validación de numberCounts en generateBoard.
- ngOptPortCaptain default false.
- Snapshot valida GENERATOR_VERSION.
### Infraestructura
- V5 declarada fuente canónica; v4.5/ y build_v5.py archivados en legacy/.
- Repositorio Git inicializado.

## [2026-10-20] - V5.0: Filtrado dinámico de escenarios, corrección de tabla de partidas y contador de caballeros

### Modificaciones en main_monolith_v5.js y Generador CATAN V5.html

1. **Filtrado dinámico de Escenarios y Reglas según el Tablero seleccionado (`getAvailableExpansions`)**
   - **Por qué:** Al registrar una partida, el selector de reglas/escenarios mostraba todas las expansiones sin importar el mapa elegido. Si se elegía un mapa marítimo como *Las Seis Islas* o cualquier escenario de Navegantes, permitía seleccionar erróneamente *Catán Estándar*, lo que causaba inconsistencias en las reglas y los puntos de victoria meta.
   - **Solución:** Se implementó `getAvailableExpansions(boardId)` y `syncExpansionOptions(boardId, preferredValue)`. Al cambiar el tablero en `#ngBoard`, las opciones de `#ngExpansion` se filtran dinámicamente:
     - Mapas de Navegantes (ej. Las Seis Islas, Rumbo a Nuevas Orillas, etc.) $\rightarrow$ Únicamente *Navegantes*, *Ciudades y Caballeros + Navegantes* y *Personalizado*.
     - Mapas de Mercaderes & Bárbaros $\rightarrow$ *Mercaderes y Bárbaros*, *Catán Estándar*, *Ciudades y Caballeros* y *Personalizado*.
     - Mapas Clásicos $\rightarrow$ *Catán Estándar*, *Ciudades y Caballeros*, *Mercaderes y Bárbaros* y *Personalizado*.
     - Sin especificar $\rightarrow$ Todas las opciones disponibles.

2. **Solución integral al desfase de columnas en la tabla de estadísticas de partidas**
   - **Por qué:** Los campos opcionales (*Miniexpansión Entre amigos*, *Bota Vieja* y *Capitán de Puerto*) ocultaban su encabezado `<th>` aplicando `style="display: none;"` en el `thead`, pero sus celdas `<td>` en el `tbody` permanecían activas en el DOM. Esto causaba un desajuste de 1 a 3 columnas: los encabezados quedaban desplazados respecto a los datos (haciendo que columnas numéricas cayeran bajo encabezados de checkboxes y viceversa), y las últimas celdas (*Gran Ruta*, *Gran Ejército*, *Capitán*, *Puntos Totales*, *% Meta*, *Ganador*) se vieran totalmente desfasadas.
   - **Solución:** Se migraron las tres columnas condicionales al sistema de filtrado declarativo `when:` de `COLUMNS`. Ahora, al activar o desactivar cualquiera de estas reglas, se regenera la tabla de manera sincronizada, garantizando que el número de `<th>` coincida exactamente 1:1 con los `<td>`. Además, se agregó alineación centrada tanto a `<th>` como a `<td>` en todas las columnas de casillas de verificación.

3. **Corrección de Registro de Caballeros (Contador numérico) y Gran Ruta**
   - **Por qué:** El usuario notó que el registro de caballeros se comportaba como una simple casilla de marcar/desmarcar debido al desfase visual de las columnas de la tabla.
   - **Solución:** Se confirmó y estilizó la columna `⚔️ Caballeros` como un contador numérico explícito (`input type="number"` con valor mínimo 0 y límite según número de jugadores). El Gran Ejército de Caballería (2 PV) se calcula y marca automáticamente para el jugador con más caballeros (mínimo 3), y se asegura que la *Gran Ruta* permanezca como casilla marcable/desmarcable con su valor de 2 puntos de victoria.

---

## [2026-10-05] - V4.5: Corrección de puertos faltantes en Navegantes + Pescadores

### Modificaciones en main_monolith.js

1. **Relajación progresiva por puerto en `assignPorts`**
   - **Por qué:** Cuando las cuatro restricciones simultáneas (vértice compartido, arista bloqueada por caladero, `tooClose` a 38px y hexágono de agua ya usado por otro puerto) no dejaban ninguna arista válida, el puerto se descartaba silenciosamente y `poolIdx` no avanzaba. Resultado: se perdía el último tipo del pool barajado (2:1 madera en 5–6j, 3:1 genérico en 4j).
   - **Solución:** Se refactorizó la búsqueda a un helper `findEdgeForPort(baseIdx, relaxLevel, ...)` y se introdujo un bucle de reintento por puerto con tres niveles crecientes de relajación:
     - `lvl 1`: omite la exclusividad de `usedWaterHexIds` (dos puertos pueden mirar al mismo hexágono de agua).
     - `lvl 2`: además baja el umbral de `tooClose` de 38px a 30px.
     - `lvl 3`: además omite por completo la comprobación `tooClose`.
     La exclusión por **vértice compartido** (`usedVertices`) y las **aristas bloqueadas por caladeros** (`blockedEdgeKeys`) se respetan en todos los niveles: son garantías geométricas y de reglamento, no estéticas.

2. **Selección de rotación por `(puertos colocados, −relaxLevel)`**
   - **Por qué:** Antes se elegía la primera rotación que colocase más puertos y se rompía el bucle. Con la relajación, dos rotaciones pueden colocar la misma cantidad pero con distinto coste estético.
   - **Solución:** El bucle de rotaciones ahora compara tuplas y solo corta cuando coloca todos los puertos **con relajación 0**.

3. **Metadato `_relaxLevel` expuesto en el array de puertos**
   - **Por qué:** Permite que la UI informe al usuario si se relajó alguna restricción estética para no perder puertos.
   - **Solución:** `tryAssignPorts` devuelve el array de puertos con la propiedad `_relaxLevel` (entero 0–3). `assignPorts` la propaga.

4. **Aviso en `doGenerate`**
   - **Por qué:** Transparencia: el usuario debe saber cuándo un puerto se colocó con separación reducida.
   - **Solución:** Se añade un badge `⚠ Puertos con separación reducida` cuando `board.ports._relaxLevel > 0`.

### Bump de versión

- `GENERATOR_VERSION`: `'44'` → `'45'`
- Título e interfaz del HTML: V4.4 → V4.5
- Motivo: la relajación progresiva cambia la salida para una misma semilla en escenarios con caladeros activos. Las semillas V4.4 no reproducirán el mismo mapa en V4.5.

### Verificación

- Combinaciones Navegantes + Pescadores (`fishermenMode: 'full'`) verificadas:
  - `rumboNuevasOrillas4` → 9/9 puertos.
  - `rumboNuevasOrillas6` → 11/11 puertos.
  - `cuatroIslas` → 9/9 puertos.
- Ningún par de puertos comparte vértice (comprobación estricta mantenida).
- El selftest existente (`?selftest`) sigue pasando; se recomienda ampliar con la columna `avg_relax` para monitorizar cuántos escenarios requieren relajación.


## [2026-10-05] - V4.4: Corrección de superposición y pérdida de puertos

### Modificaciones en main_monolith.js

1. **Bloqueo por vértice compartido en assignPorts**
   - **Por qué:** Dos puertos podían compartir el mismo vértice físico cuando sus aristas eran contiguas. El chequeo de distancia comparaba midpoints (43.3px, por encima del umbral de 42), pero los puertos se dibujan desplazados 34px hacia afuera, y sus posiciones finales podían quedar a ~9px entre sí. Con radio de 16px, se superponían por completo.
   - **Solución:** Se añadió un Set `usedVertices` que impide que dos puertos compartan cualquiera de sus dos vértices. Es una garantía geométrica, no probabilística.

2. **Comparación por posición dibujada en lugar de midpoint**
   - **Por qué:** El chequeo `tooClose` comparaba `p.x, p.y` que son los midpoints de las aristas, no la posición final del puerto. Ajustando el umbral a 38px y comparando posiciones desplazadas se alinea con la representación visual.
   - **Solución:** Se calcula `drawX = mx + (dirX/len)*34` para cada candidato y se compara contra la posición dibujada de los puertos ya colocados.

3. **Fallback explícito cuando no hay arista válida**
   - **Por qué:** Si el bucle de offsets agotaba candidatos, `bestIdx` quedaba igual a `baseIdx` y el código pusheaba el puerto sobre una arista bloqueada o contigua a otro puerto. Visualmente el puerto "desaparecía" (se solapaba con otro) o quedaba en zona inválida.
   - **Solución:** Ahora `bestIdx` arranca en `null` y si tras el bucle sigue null, se hace `continue` sin pushear. Se separó `poolIdx` de `i` para que un puerto fallido no consuma una entrada del pool.

4. **Reporte de puertos faltantes en la UI**
   - **Por qué:** El fallback silencioso hacía que el usuario viera mapas con menos puertos de los esperados sin saberlo.
   - **Solución:** Si `board.ports.length < expectedPorts`, aparece un badge "⚠ N/M puertos" en el statsBox.

5. **Chequeo de déficit de puertos en el selftest**
   - **Por qué:** Necesitamos detectar automáticamente qué plantillas tienen problemas de geometría que impiden colocar todos los puertos.
   - **Solución:** Columna `port_deficit` en la tabla de resultados de `?selftest`.

### Bump de versión

- `GENERATOR_VERSION`: `'42'` → `'44'`
- Título e interfaz: V4.3 → V4.4
- Motivo: los cambios en assignPorts alteran el resultado para una misma semilla. Las semillas V4.3 no reproducirán el mismo mapa en V4.4, y eso está bien: la corrección es prioritaria.

## [2026-10-05] - Integración del módulo Pescadores en Navegantes y validación V4.3

### Modificaciones en main_monolith.js

1. **Reordenamiento de `generateBoard` (Caladeros antes que Puertos)**
   - **Por qué:** Al jugar escenarios de Navegantes (como "Rumbo a Nuevas Orillas") junto con el módulo de Pescadores, los puertos se generaban antes que los caladeros. Al ocupar tantas costas, bloqueaban los vértices válidos para los caladeros, impidiendo colocar la cantidad correcta de caladeros exigida por las reglas.
   - **Solución:** Se invirtió el orden de generación. Ahora se asignan los lagos, luego los caladeros (reservando sus bordes a través de un `Set` `fisheryBlockedEdges`), y finalmente se generan los puertos respetando los bordes ya ocupados. Esto garantiza que haya suficiente espacio para ambas entidades.

2. **Confinamiento de caladeros a la isla principal**
   - **Por qué:** En escenarios de islas separadas (como "Rumbo a Nuevas Orillas" o "Cuatro Islas"), los caladeros se generaban de forma aleatoria en islotes remotos, violando las reglas oficiales.
   - **Solución:** Se introdujo la propiedad `FisheryAllowedIds` en los templates. Al igual que con los puertos, esto permite restringir la ubicación de los caladeros exclusivamente a las regiones definidas (usualmente la región principal).

3. **Lógica de `lakeTouchesWater` agnóstica de familias**
   - **Por qué:** La validación de que un lago no tocara el mar solo se ejecutaba si la familia del escenario era estrictamente "pescadores", haciendo que el módulo fallara o colocara lagos mal en escenarios mixtos con Navegantes.
   - **Solución:** Se generalizó el check. Ahora, `lakeTouchesWater` se activa globalmente si la variable `fishermenMode` es verdadera (es decir, el módulo está activo), independientemente del escenario base.

4. **Prevención de colisiones Vértices-Puertos (`blockedEdgeKeys`)**
   - **Por qué:** El generador de caladeros usaba un mapa rudimentario para evitar los puertos, y el generador de puertos solo miraba colisiones de costas simples, lo que a veces terminaba en caladeros dibujados sobre puentes de puertos.
   - **Solución:** Se implementó `blockedEdgeKeys`, enviando desde la asignación de caladeros un registro estricto de cada vértice costero que ocupa el caladero hacia `assignPorts`. Así, la lógica de puertos descarta por completo los vértices ya empleados.

## [2026-10-05] - Fase 1: Quick Wins (Bugs y Estabilidad)

### Modificaciones en `main_monolith.js`

1. **Corrección de distancia en `assignFisheries` (Puertos vs Caladeros)**
   - **Por qué:** Antes, para evitar que los caladeros se colocaran sobre puertos existentes, se utilizaba una fórmula de distancia euclidiana (`Math.hypot < 5`). Esto era frágil y propenso a fallos visuales y lógicos.
   - **Solución:** Se reemplazó la lógica de distancia por una verificación de vértices exactos (`edgeKey`), asegurando matemáticamente que un caladero nunca comparta el mismo borde con un puerto.

2. **Solución a mutaciones en `normalizeTemplate`**
   - **Por qué:** La función `normalizeTemplate` modificaba directamente los objetos dentro de `BOARD_TEMPLATES`. Si un template pasaba por ahí más de una vez, los arrays se acumulaban o se corrompían.
   - **Solución:** Se añadió una clonación profunda (`JSON.parse(JSON.stringify(original))`) antes de aplicar la normalización, protegiendo las plantillas originales de cualquier alteración tóxica y estabilizando la generación de múltiples tableros en una misma sesión.

3. **Corrección de la coexistencia del Ladrón y Pescadores (`computeRobberHexId`)**
   - **Por qué:** El generador desactivaba al Ladrón (desierto) si existía cualquier caladero en el tablero, incluso si solo se estaban usando "lagos" (lakes_only) como añadido de expansión sin quitar el desierto.
   - **Solución:** Se ajustó la regla para que el ladrón solo sea removido si el template especifica explícitamente `autoFishermen === 'full'` y existen caladeros.

4. **Corrección de Restauración de Estado (`restoreBoardSnapshot`)**
   - **Por qué:** Al cargar una partida previa (snapshot), el código buscaba `snap.template`, lo cual daba `undefined` e impedía cargar las reglas de los pescadores correctamente porque la propiedad guardada era `templateId`.
   - **Solución:** Se cambió `snap.template` a `snap.templateId`, restaurando completamente el comportamiento al retroceder o cargar estados guardados.

5. **Aviso de diseño en "El Pueblo Perdido" (`puebloPerdido4`)**
   - **Por qué:** La plantilla 5 (El Pueblo Perdido para 4 jugadores) reutiliza la silueta de "Rumbo a Nuevas Orillas" (`frameCellsFrom: 'rumboNuevasOrillas4'`), pero reglamentariamente tiene una silueta de 49 celdas y no coincide. 
   - **Solución:** Se añadió la propiedad `dataWarning: 'Diseño aproximado (no coincide la silueta)'` para ser transparentes en la UI con los usuarios.

### Verificación en `Generador CATAN V4.3.html`

1. **Validación de UI (`fishermenModuleContainer`)**
   - **Por qué:** El reporte externo indicaba que faltaba un contenedor en el HTML para poder ocultar el panel de pescadores, pero al revisar el archivo actual se confirmó que la etiqueta `<div id="fishermenModuleContainer">` ya existe en la versión V4.3, por lo que no se requirieron cambios adicionales.

### Ajuste en Escenario 1: Los Pescadores de Catán

- **Por qué:** Al seleccionar el escenario 1 de Mercaderes y Bárbaros (Los Pescadores de Catán), el generador mostraba un mapa normal sin lagos ni caladeros, ya que la UI de la expansión requería ser activada manualmente y esto causaba confusión. Además, el módulo en sí debía ocultarse ya que el escenario completo se trata de la expansión.
- **Solución:** Se refactorizó la lógica en main_monolith.js (`renderFishermenSeg` y `renderExpansionSeg`) para delegar el control de visualización y estado. Ahora, al seleccionar explícitamente el escenario pescadores, se fuerza internamente el modo de pescadores a 'full' (Lagos y Caladeros) y se oculta el panel de selección, garantizando la correcta generación automática del escenario.

### Correcciones en Generación de Escenario 1 (Pescadores de Catán)

- **Por qué:** 
  1. En 4 jugadores, el lago casi nunca se generaba en el hexágono central.
  2. En 5/6 jugadores, los lagos siempre se generaban en los mismos lugares.
  3. No todos los caladeros se generaban (solo 3 en lugar de 6 u 8) debido a la estricta restricción de ubicación con los puertos.
- **Solución:** 
  - Se modificó la plantilla pescadores4 estableciendo `fixedHexes: { 9: 'desert' }` para que el lago siempre aparezca en el centro (hex 9).
  - Se modificó la plantilla pescadores6 quitando el `fixedHexes` y agregando 2 desiertos en `resourceCounts` para que los dos lagos se ubiquen de manera aleatoria cada vez que se genere el tablero.
  - En la función `assignFisheries`, se eliminó la restricción que limitaba los caladeros solo a los vértices de intersección entre dos hexágonos terrestres costeros, permitiendo su ubicación en todos los vértices costeros (concordante con las reglas oficiales donde se ubican en todo el borde). También se redujo la distancia de separación entre caladeros (`nearFishery`) de 55 a 45 para garantizar espacio suficiente sin traslapar la lógica.

### Optimización de Algoritmo de Generación y MRV

- **Por qué:** 
  1. Los usuarios reportaron que "ha dejado de funcionar la restricción de recursos iguales adyacentes" y que los mapas "tardan más en cargar".
  2. La causa raíz era que el algoritmo MRV de Backtracking usaba un ordenamiento puramente estático (`order.sort`). Cuando se enfrentaba a configuraciones difíciles (especialmente en 6 jugadores), caía en los mismos caminos sin salida durante los 100 reinicios de 5000 iteraciones (500k pasos inútiles), para finalmente rendirse y generar un tablero con las restricciones relajadas (recursos iguales adyacentes).
- **Solución:** 
  - Se introdujo aleatoriedad controlada (`rng() - 0.5`) dentro de la ordenación inicial para desempatar hexágonos con la misma cantidad de vecinos tanto en `assignResourcesRegionOnce` como en `assignNumbersRegionOnce`. 
  - Al explorar distintos órdenes de variables en cada reinicio, el algoritmo evita estancarse en "trampas tempranas" del árbol de decisiones. Esto resuelve la demora (tiempos de carga lentos) y asegura que casi siempre logre ubicar los recursos respetando la regla `noSameAdjacent` en menos intentos, sin tener que recurrir a relajar la regla.

## [2026-10-05] - Verificación final y recuperación de opciones

### Modificaciones en main_monolith.js

1. **Recuperación de la opción de puertos aleatorios**
   - **Por qué:** La UI permitía marcar la casilla de 'Puertos aleatorios', pero la lógica de generación (`assignPorts`) no leía esta configuración de opts ni barajaba el pool de recursos del puerto, provocando que los puertos siempre tuvieran el mismo orden fijo de distribución según las claves del objeto, incluso si el usuario quería aleatoriedad.
   - **Solución:** Se añadió la captura del valor de `optRandomPorts` en la función `getOpts` y se ajustó la firma de `assignPorts` para aceptar el objeto opts. Dentro de `assignPorts`, ahora el array base solo se mezcla (`shuffle(pool)`) si `opts.randomPorts !== false`, devolviendo la aleatoriedad total u orden preestablecido de manera correcta y esperada.

2. **Migración final de dataWarning a `approximate: true` para escenarios de expansión**
   - **Por qué:** Faltaba aplicar la bandera de aproximación en los escenarios de 'Mercaderes y Bárbaros' y en la variante de 'Las Seis Islas' y 'Oceanía 3', lo que provocaba que el motor MRV lanzara una excepción (`free !== eff`) deteniendo la generación por pequeñas variaciones (como la limpieza de duplicados o conteos incompletos).
   - **Solución:** Se completó el reemplazo de dataWarning por `approximate: true` en todas estas plantillas, permitiendo que el motor ignore advertencias no críticas sobre número de casillas de tierra.

3. **Refactorización de la variable acumulada isRelaxed**
   - **Por qué:** La variable isRelaxed estaba declarada fuera del bucle de intentos de balanceo (`maxPipAttempts`), lo que causaba que, si un intento de generación era 'relajado' (por agotamiento de restricciones), se marcara todo el resultado final como relajado, a pesar de que un intento posterior fuera perfecto (no relajado).
   - **Solución:** Se movió la evaluación de isRelaxed (ahora localRelaxed) al interior del bucle de cada intento de asignación (`pipAttempts`). De esta manera, cada intento mantiene su propia variable independiente de restricción relajada y la guarda en el objeto `best`, reportando la verdad del intento que finalmente se escoge.

4. **Independencia de las banderas `approximate` y `dataWarning`**
   - **Por qué:** El validador silenciaba errores de conteo de hexágonos cuando la bandera `approximate: true` estaba activa. Ambas banderas cumplen propósitos distintos: `approximate` indica que la silueta no es oficial, mientras que `dataWarning` indica que el conteo de recursos no cuadra (sobran o faltan fichas numeradas/terrenos).
   - **Solución:** Se separaron ambas validaciones, obligando al validador a reportar inconsistencias de conteo sin importar el estado de `approximate`. Además, se dejaron registrados explícitamente en el código 4 escenarios mediante `dataWarning` que presentan discrepancias para futuras revisiones con el reglamento oficial:
     - `riosCatan6`: 25 hexágonos numerables vs 28 números declarados.
     - `ataqueBarbaros4`: 17 numerables vs 18 declarados.
     - `ataqueBarbaros6`: 26 numerables vs 28 declarados.
     - `mercaderesBarbaros6`: 25 numerables vs 28 declarados.


## [2026-10-05] - Mantenimiento y limpieza (Cleanups)

### Modificaciones en main_monolith.js

1. **Corrección de renderizado en caladeros (`assignFisheries`)**
   - **Bug:** Al procesar un subconjunto de caladeros, se usaba el índice local (`bestIdx`) como referencia directa sobre el array global original (`validSpots`) en vez de sobre el array filtrado actual (`candidatePool`), ocasionando que las líneas de las fichas de puerto dibujadas fallaran visualmente o apuntaran a posiciones espurias (Pescadores de Catán).
   - **Solución:** Se corrigió el mapeo apuntando explícitamente a `candidatePool[bestIdx]` asegurando que todo caladero en configuración de 2 hexágonos ancle sus 3 cuerdas directas a las esquinas externas respectivas.

2. **Forzado correcto de Variante en Pruebas (`buildFixedArcIslands`)**
   - **Bug:** El sistema de test (`validateTemplates`) iteraba las variantes estructurales de un mapa inyectando `selectedVariant = i`, pero `buildFixedArcIslands` ignoraba esto seleccionando pseudoaleatoriamente mediante `Math.floor(rng() * ...)`. Como resultado, se probaban repetidamente las mismas variantes y se omitían otras.
   - **Solución:** Se incluyó un condicional para respetar `template.selectedVariant` si este existe. En caso contrario, retiene el comportamiento aleatorio nativo.

3. **Inferencia global de Badge `approximate`**
   - **Bug:** La interfaz de advertencias ('Diseño aproximado, no es el mapa oficial') funcionaba evaluando sobre un listado incrustado de familias (`approxFamilies`), pero recientemente varios mapas (ej. Oceanía, Seis Islas) integraron la bandera `approximate: true` en sus atributos sin mostrar esta advertencia.
   - **Solución:** Se eliminó la evaluación por listado duro. Ahora la advertencia salta de forma universal verificando directamente el estado boleano en el objeto: `if (board.template.approximate)`.

4. **Limpieza de firma en `assignPorts` y ternarios estáticos**
   - **Problema:** Había un uso estático innecesario `true ? assignPorts(...) : []` que ensuciaba la lógica en la ejecución principal, sumado a un uso arcaico de `arguments[5]` para capturar opciones sin estar declaradas formalmente.
   - **Solución:** Se removió el condicional ternario vacío. La firma de la función `assignPorts` ahora declara explícitamente sus parámetros de opciones y generador con valores default (`rng = Math.random, opts = {}`), brindando un mejor soporte IDE y orden de lectura sin depender de variables ocultas.
