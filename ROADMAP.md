# Roadmap de Producto y Evolución a App — Generador de Mapas de Catán (V6)

Documento de referencia con el análisis de próximos pasos para evolucionar el proyecto de herramienta web offline a producto completo y aplicación instalable / nativa.

---

## Estado Actual (Base V6 / Motor `v58` · Schema `v3`)

- **Motor y plantillas:** 43 plantillas exactas de 6.ª edición (Catán Básico, Navegantes 1–9, Ciudades y Caballeros, Mercaderes y Bárbaros 1–5 + variantes, Exploradores y Piratas 1–5 y Los Ayudantes de Catán), marcos físicos exactos y 46 huellas deterministas.
- **Edición e interacción:** Render SVG por capas, pan/zoom centrado, edición manual inteligente con validación en vivo, Deshacer/Rehacer (40 pasos), navegación accesible por teclado en hexágonos (`Tab`, flechas, `Enter`/`Esc`), semillas compartibles `#seed=...`, historial reciente (12 mapas), exportación PNG/SVG e impresión/PDF (`@media print`).
- **Registro y estadísticas:** Jugadores con color habitual opcional, color de fichas exclusivo por partida, historial con instantáneas de mapa, **filtros combinables (Grupo, Expansión y rango de fechas)**, gráficas SVG nativas (KPIs, victorias, rendimiento, estadísticas globales por color y evolución), **Matriz Jugador × Color**, **Cara a cara (Head-to-Head)**, respaldos JSON y 6 suites de pruebas automatizadas (incluyendo E2E en navegador real).

---

## 1. Mejoras de Producto (Valor Directo en Mesa)

### 1.1 Filtros y Profundidad en Estadísticas ✅ *(Completado — 2026-12-05)*
- [x] **Barra de filtros combinables:** filtrar KPIs, gráficas y tabla por **Grupo**, **Expansión** y **Rango de fechas** (`Desde` / `Hasta`), con indicador de partidas filtradas y botón de limpieza rápida.
- [x] **Matriz Jugador × Color:** tabla cruzada que muestra victorias/partidas y rendimiento de cada jugador con cada color de ficha.
- [x] **Cara a cara (Head-to-Head):** comparativa directa entre dos jugadores en las partidas que jugaron juntos (duelos ganados, victorias de partida, promedio de PV y `% Meta PV`).

### 1.2 Asistente de Mesa durante la Partida
- [ ] **Sorteo de orden de turno y colocación inicial (serpiente 1→N→1):** usando los jugadores y colores ya elegidos.
- [ ] **Lanzador de dados / Mazo de Cartas de Evento (M&B) + registro de tiradas:** gráfica de distribución real de dados vs. probabilidad esperada (`2–12`).
- [ ] **Temporizador opcional por turno** (ideal para partidas de 5–6 jugadores).

### 1.3 Compartir sin Fricción e Internacionalización
- [x] **Soporte multiidioma (`es` / `en`)** ✅ *(Completado — 2026-12-09)*: selector `ES | EN` en cabecera con autodetección del navegador, diccionario `src/i18n/i18n.js` (0 dependencias) traduciendo UI, SVG, editor, las 43 plantillas de 6.ª ed., Los 10 Ayudantes, estadísticas y respaldos sin alterar semillas `v58` ni claves internas de partidas; más auto-versionado SHA-256 de caché en `sw.js`.
- [ ] **Código QR** para el enlace `#seed=...` (escaneo instantáneo en la mesa).
- [ ] **Tarjeta PNG de resultado de partida** (podio, colores, PV y miniatura del mapa lista para WhatsApp/Telegram).

### 1.4 Sincronización Multi-dispositivo (Cuentas Local-First)
- [ ] **Sincronización opcional con cuenta (Firebase Auth + Firestore, plan Spark gratuito):** permite usar la app 100 % offline sin cuenta como hoy, o iniciar sesión con Google/correo para sincronizar jugadores, grupos y partidas entre PC y celular automáticamente (fusionando registros locales existentes sin duplicados).

---

## 2. Ruta Técnica para Convertir el Proyecto en App

La base actual en Vanilla JS + SVG (~480 KB, 0 dependencias) permite crecer por etapas sin reescribir el proyecto desde cero.

| Etapa | Tecnología | Costo y esfuerzo | Beneficios principales | Consideraciones / Límites |
| :--- | :--- | :--- | :--- | :--- |
| **Etapa 1: PWA Instalable** ✅ *(Completada — 2026-12-05)* | GitHub Pages + `manifest.json` + `sw.js` + iconos propios + fuentes locales + IndexedDB | **\$0** · Completada | Se instala en pantalla de inicio en Android e iOS con ícono propio, pantalla completa, **100 % offline** (sin Google Fonts), persistencia en IndexedDB y actualizaciones automáticas vía GitHub Pages. | No aparece en Play Store/App Store; en iOS se instala mediante *Compartir → Añadir a pantalla de inicio*. |
| **Etapa 2: App Híbrida en Tiendas** | **Capacitor** envolviendo el HTML/CSS/JS actual | **\$25** Google Play (pago único) · **\$99/año** Apple Developer (+ Mac para compilar iOS) | Reutiliza ~95 % del código actual, suma almacenamiento nativo persistente (`SQLite`/Preferences), menú *Compartir* nativo y distribución por APK / tiendas. | Requiere mantenimiento de firma/builds y revisión de tiendas. |
| **Etapa 3: App con Nube / Cuentas** *(opcional, si escala)* | Capacitor (o Flutter) + **Supabase / Firebase** | Capa gratuita inicial; escala por uso | Sincronización multi-dispositivo del grupo, ligas/temporadas compartidas y respaldos automáticos en la nube. | Introduce autenticación, privacidad y mantenimiento de backend. |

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
4. **Sincronización con cuenta (PC ↔ móvil, Local-First con Firebase)** *(siguiente paso recomendado)*: acceso opcional con Google para mantener jugadores, grupos y partidas sincronizados en todos tus dispositivos sin perder el modo offline.
5. **Asistente de Mesa + Tarjeta compartible / QR**: orden de turno, tiradas de dados/eventos y exportación de resultado.
6. **Empaquetado Capacitor (Android APK/AAB primero)** si se decide publicar en tiendas.
