# Análisis visual y de spam — 28 nov 2026

Checkpoint de análisis (sin cambios de código). Base: código de la rama `claude/velkor-visual-analysis-improvement-t37ptl` (igual a `main` en `a54bad8`), compilado y servido localmente en modo producción con contenido de respaldo (sin Strapi). **velkor.com.mx no fue accesible desde el entorno de análisis**: lo visual en vivo no se verificó directamente.

## Medido

| Métrica (home) | Escritorio 1440px | Móvil (iPhone 13) |
|---|---|---|
| Imágenes `<img>` | 0 | 0 |
| Fotografías en `public/` | 0 (solo SVG de marca y OG) | — |
| Animaciones activas | 176 (152 infinitas) | 1 |
| Altura de página | 4 727 px | ~6 980 px |

`globals.css`: 6 666 líneas, 60 `@keyframes`, 33 usos de `blur`/`backdrop-filter`/`mix-blend`. Tres motores de animación: CSS, framer-motion, anime.js (+ Lenis para scroll).

## Causas del parpadeo (confirmadas en código)

1. `components/AnimeMotion.tsx` (`AnimeGridReveal`): el HTML del servidor llega visible; tras hidratar, `useEffect` pone `opacity:0 + blur + clip-path` y luego anima a visible → **visible → oculto → visible**.
2. `CinematicScroll.tsx` cambia `html[data-scroll-state]` entre `moving`/`settled` a cada scroll; `globals.css:4015` cambia el fondo de `.home-section` con ese estado → repintado de secciones completas al hacer scroll.
3. 152 animaciones infinitas simultáneas en escritorio (atmósfera, rutas, nodos, glows) + animación de `filter: blur`.

## Causas probables del spam

1. `contacto@velkor.com.mx` como `mailto:` en todas las páginas (footer y contacto): lo recolectan bots y escriben directo. Turnstile no protege esto.
2. Strapi `apps/api/src/api/lead/routes/lead.js`: `create: { auth: false }` → cualquiera puede crear leads directo en Strapi saltándose todas las defensas de la web. (No se verificó si hay webhooks de Strapi que envíen correo.)
3. Turnstile depende de `NEXT_PUBLIC_TURNSTILE_SITE_KEY`/`TURNSTILE_SECRET_KEY`; si no están en Railway, el captcha se omite (`bypassed: not-configured`). Estado en producción sin confirmar.
4. `/api/contacto` acepta `form-data` y el chequeo de tiempo (`_elapsedMs`) solo aplica si el bot lo envía; si lo omite, pasa.
5. El puntaje de spam solo detecta enlaces/términos de marketing; no detecta mensajes genéricos en inglés tipo "please send info / price".
6. Rate limits en memoria por instancia (se pierden al reiniciar).

Para distinguir 1 vs 2–5: los correos del formulario llegan con asunto `Nuevo contacto Velkor · <empresa>`; si el spam no trae ese asunto, llega directo al buzón.

## Estado (28 nov 2026)

Confirmado en producción: `/contacto` no carga Turnstile y `/api/health` reporta 3 variables recomendadas faltantes → el captcha estaba apagado. El spam llega con asunto `Nuevo contacto Velkor · …` (pasa por el formulario).

- [x] Anti-spam (`b2281d7`, `d2f7d46`): token firmado de un solo uso (`/api/form-token`, edad mínima 3–8 s), solo JSON, tiempo obligatorio, detector de plantillas de bots ("quería saber su precio"), mensajes de venta en inglés y nombres tipo `RobertBup`; correo ya no aparece en el HTML; corrección: el correo del remitente contaba como enlace. Probado: bots descartados en silencio, usuario real pasa (local, sin Strapi/Resend).
- [x] Diseño (`45589b9`): fotos Unsplash (ver `docs/PHOTO_CREDITS.md`), portada con foto, servicios con foto e íconos Lucide, banda de confianza, banners en servicios y Nosotros, contraste AA para texto gris.
- [x] Parpadeo: entradas sin clip-path ni ocultar tras hidratar, portada visible sin JS, fondo sin escrituras por scroll/mouse, animaciones infinitas 106 → 5. CPU en el mismo recorrido de scroll: 8 326 ms → 517 ms.

## Pendiente (requiere paneles del usuario)

- [ ] Cloudflare → Turnstile: crear widget para `velkor.com.mx` y `www.velkor.com.mx`.
- [ ] Railway (servicio web): `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `TURNSTILE_FAIL_OPEN=false`, `FORM_SIGNING_SECRET` (valor largo aleatorio); redeploy (la clave pública se incrusta al compilar).
- [ ] Railway: `STRAPI_WRITE_TOKEN` (token Strapi con permiso create en Lead) en web y luego `LEADS_REQUIRE_AUTH=true` en Strapi.
- [ ] Integrar la rama a `main` (despliegue automático) y validar en vivo.
- [ ] Revisar textos "MICROSOFT CERTIFIED", "AXIS ACSR CERTIFIED", "ESPECIALISTAS FORTINET" en páginas de servicio: confirmar que son ciertos.
- [ ] Sustituir fotos de banco por fotos propias cuando existan.

## Plan original

- [ ] Spam A: quitar `mailto` plano (correo ofuscado/construido en cliente o solo formulario + WhatsApp).
- [ ] Spam B: cerrar `create` público de leads en Strapi; la web ya escribe con token.
- [ ] Spam C: exigir `_elapsedMs` y JSON; token firmado de formulario (HMAC con timestamp) emitido al renderizar; filtro de idioma/patrones genéricos; Turnstile obligatorio en producción (fail-closed si falta la clave).
- [ ] Visual 1: eliminar el ocultar-tras-hidratar (reveal solo con CSS `@starting-style`/clase previa a pintar, o sin reveal).
- [ ] Visual 2: quitar fondos dependientes de `data-scroll-state`; reducir animaciones infinitas a 1–2 elementos del hero; sin `blur` animado.
- [ ] Visual 3: fotografía real (equipo, racks, instalaciones CCTV, sitios de clientes) — requiere material del cliente o banco de imágenes con licencia.
- [ ] Visual 4: set de íconos consistente (p. ej. Lucide) para servicios, problemas y pasos.
- [ ] Visual 5: logos de clientes/certificaciones (Fortinet, Microsoft), testimonios con nombre/foto, rostros del equipo en Nosotros.
- [ ] Visual 6: acortar home en móvil (~7 000 px) y subir contraste del texto gris secundario.
