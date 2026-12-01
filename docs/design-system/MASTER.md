# Velkor — Sistema de diseño (MASTER)

Fuente de verdad visual del sitio. Generado con UI/UX Pro Max (`--design-system`, patrón *Trust & Authority + Conversion*, estilo *Minimalism & Swiss*, dials variance 3 · motion 2 · density 4) y adaptado a la marca existente (oscuro + dorado, Inter).
Wireframe de referencia: [`WIREFRAME.html`](./WIREFRAME.html).

## Principios
1. **Una sola voz tipográfica**: Inter para todo. Monospace solo para valores técnicos literales.
2. **El acento es para actuar**: dorado solo en CTA principal y una palabra destacada del H1. Nada de acentos azul/verde/naranja en títulos.
3. **Una sola retícula**: mismo contenedor y mismo margen izquierdo en todas las páginas.
4. **Legible primero**: texto ≥ 12 px, contraste ≥ 4.5:1, objetivos táctiles ≥ 44 px.
5. **Calma**: movimiento sutil (fade 8–12 px, 300 ms), sin bucles infinitos, respeta `prefers-reduced-motion`.

## Tipografía (Inter 400/500/600/700)
| Token | Móvil | Escritorio | Peso | Uso |
|---|---|---|---|---|
| `display` (H1) | 36/42 | 56/62 | 600 | Un H1 por página |
| `h2` | 28/34 | 40/46 | 600 | Título de sección |
| `h3` | 20/28 | 22/30 | 600 | Tarjetas, pasos |
| `lead` | 18/28 | 20/32 | 400 | Párrafo bajo H1/H2 |
| `body` | 16/26 | 16/26 | 400 | Texto general |
| `small` | 14/22 | 14/22 | 400–500 | Metadatos, ayudas |
| `eyebrow` | 12/16 | 12/16 | 600, MAYÚSC., tracking .08em | Etiqueta sobre títulos |
| `mono` | 13/20 | 13/20 | 500 JetBrains Mono | **Solo**: VLAN 20, 10.0.0.0/24, comandos, IDs |

**Prohibido**: pesos 800/900, letra < 12 px, monospace en etiquetas, chips, fechas, navegación, tablas de casos o párrafos.

## Color (modo oscuro por defecto)
| Token | Valor | Uso |
|---|---|---|
| `bg` | `#0A1019` | Fondo |
| `surface` | `#0F1722` | Tarjetas, formularios |
| `surface-2` | `#141D2A` | Hover, bloques destacados |
| `border` | `rgba(196,211,229,.12)` | Bordes 1 px |
| `text` | `#F5F7FB` | Títulos y texto principal |
| `text-muted` | `#A3ACB9` | Secundario (≈7.5:1 sobre `bg`) |
| `text-subtle` | `#8E96A3` | Metadatos (≥ 4.5:1); nunca más oscuro |
| `accent` | `#E7B768` | CTA principal y palabra destacada del H1 |
| `signal` | `#5CC8E0` | Foco de teclado, selección, progreso de lectura, marcadores HUD, enlaces en texto |
| `accent-ink` | `#1A1206` | Texto sobre botón dorado |
| `success / warning / danger` | `#4FB286 / #E0A23A / #E5484D` | Solo estados (✓ ⚠ ✗), con icono + texto |
Los colores de servicio (azul, verde, cian) solo como tinte de icono de 20–24 px.

## Espaciado y retícula
- Escala 4 px: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128.
- Contenedor único: contenido de hasta 1280 px (`max-w-[84rem]` con `px-4 sm:px-8`, o `.page-container` dentro de `px-4 sm:px-8`). Borde izquierdo idéntico en encabezado, títulos y pie: 16 px (móvil) · 32 px (tablet) · 80 px (1440). El ancho de lectura se limita con `--page-measure`, sin centrar el bloque.
- Secciones: 64 px vertical en móvil, 96 px en escritorio. Separación título→contenido: 32/48 px.
- Retícula: 4 columnas (móvil) · 8 (tablet) · 12 (escritorio), gutter 16/24/32.
- Breakpoints de prueba: 375 · 768 · 1024 · 1440.

## Componentes
| Componente | Especificación |
|---|---|
| Botón primario | 48 px alto, radio 10, fondo `accent`, texto `accent-ink` 600 16 px. Hover +6% luz, foco anillo 2 px `accent`. |
| Botón secundario | 48 px, borde `border`, texto `text`. |
| Tarjeta | `surface`, borde 1 px, radio 16, padding 24 (móvil 20). Icono 24 px + h3 + body. |
| Eyebrow | Inter 12 px 600 mayúsculas `text-subtle`; opcional línea de 24 px a la izquierda. |
| Chip / tag | Inter 13 px 500, alto 28, padding 0 12, `surface-2`. Nunca mono. |
| Header | 72 px (móvil 64). Logo · nav (7 enlaces) · toggle tema (icono 44 px con `aria-label`) · CTA. Sin píldoras "Activo"/"LIGHT". |
| Menú móvil | Lista de 1 columna, filas de 56 px, CTA a ancho completo al final. |
| CTA fijo móvil | Barra inferior 64 px + safe-area; un solo botón "Escribir por WhatsApp". Se oculta sobre el formulario. |
| Pie | 4 columnas → acordeón/lista en móvil; enlaces con alto táctil 44 px. |
| Formulario | Etiqueta visible 14 px 500 sobre campo, campo 48 px, error bajo el campo, Turnstile en español antes del botón. |
| Foto hero | Escritorio: columna derecha 5:6, radio 20. Móvil: **a sangre** (100 vw), 4:3, sujeto centrado. |

## Interacción técnica
| Elemento | Especificación |
|---|---|
| Foco | `outline: 2px solid var(--signal)`, offset 3 px, en todo elemento enfocable. Campos: borde `signal` + anillo 45%. |
| Selección | Fondo `signal` 28 %, texto blanco. |
| Scrollbar | 10 px, pista `#070b12`, pulgar `#24344a` con 3 px de aire; hover en `signal`. Firefox: `scrollbar-width: thin`. |
| Cursores | `pointer` solo en elementos accionables; `text` en campos; `not-allowed` en deshabilitados. Nunca se reemplaza el cursor del sistema. |
| Marco HUD | `TechPointer`: un único elemento fijo que dibuja esquinas de 12 px y un foco de luz de 220 px bajo el puntero sobre tarjetas. Solo `hover:hover` + `pointer:fine`; desactivado con reduced-motion. |
| Progreso | Barra de 2 px en `signal` arriba de la ventana (CSS `animation-timeline: scroll()`; sin JS). |
| Eyebrow | Cuadro de 6 px en `signal` con halo de 3 px antes del texto. |
| Botones | Primario: barrido de luz una sola vez al hover + elevación 1 px. Secundario: borde `signal` al hover. |
| Enlaces en texto | Color `signal`, subrayado de 1 px que crece en 220 ms. |
| Movimiento | Sin bucles infinitos nuevos; todo efecto respeta `prefers-reduced-motion`. |
| Pintura | Prohibido `filter: blur`, `mix-blend-mode` o `backdrop-filter` en capas de pantalla completa o paneles grandes (solo el encabezado fijo usa blur). Usar fondos semiopacos. |

## Mensajes y textos
- Nunca exponer identificadores internos (`mobile-sticky`, `adaptive-cta`) en textos al cliente (p. ej. WhatsApp).
- Marcas: "Especialistas Fortinet / Microsoft / Axis". No afirmar certificaciones concretas.
- Fotos de banco: etiquetas neutras ("Cómo trabajamos"), nunca "nuestro equipo".

## Checklist antes de publicar
- [ ] Texto ≥ 12 px y contraste ≥ 4.5:1 (auditoría automática)
- [ ] Monospace solo en valores técnicos
- [ ] H1 peso 600 y mismo margen izquierdo en todas las páginas
- [ ] Objetivos táctiles ≥ 44 px en móvil
- [ ] Sin desborde horizontal en 375 px
- [ ] `prefers-reduced-motion` respetado
