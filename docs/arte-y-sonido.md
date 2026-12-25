# Arte y sonido

## Estrategia

Presupuesto actual: **0 USD al mes**.

| Etapa | Arte | Sonido |
| --- | --- | --- |
| Fase 1, prototipo | Rectángulos de colores | Sin sonido o efectos por código |
| Fase 2, nivel pulido | Paquete CC0 | Efectos por código y música CC0 |
| Fase 3, primera versión | CC0 más piezas propias para rey, ídolo, sombra y las 5 personas con nombre | Se evalúa generar música |

La IA se usa solo en lo que hace único al juego. Un paquete coherente se ve mejor que muchas piezas generadas que no combinan entre sí.

## Dirección visual

- Pixel art con cuadrícula de 16 px. Personajes de unos 16 × 24 px.
- Paleta limitada, definida antes de producir la primera pieza y guardada en `public/assets/palette.png`.
- El brief usa naranja y rojo para el mundo cálido, y morado oscuro para el fondo. Se conserva esa intención, no los sprites.
- **El color comunica**: el ídolo es dorado con contorno claro, para no perderse entre los naranjas. La sombra es casi negra con **borde turquesa claro**, un color que nada más usa: con borde morado podría perderse contra el fondo.
- **Cada persona con nombre tiene un rasgo de color fijo**: sombrero rojo, cinta roja, canasta amarilla, bufanda azul y farol azul.
- La diferencia entre herido, curado y muerto se entiende por la forma, no solo por el color.

## Las dos miradas

La silueta sale de **la misma animación** que la persona, oscurecida y con piezas encima: ojos brillantes, puntas, una sombra más grande. Así el comportamiento coincide y no hay que dibujar todo dos veces.

- El rasgo de color se insinúa en la silueta. Quien vuelve a jugar puede reconocer a Tomás.
- Las posturas de los inocentes (retroceder, temblar, soltar algo) son lo más importante y casi nunca vienen en paquetes gratuitos. Se presupuestan aparte.
- Las dos versiones de la música comparten melodía: heroica para el rey, íntima para el ídolo.
- Las viñetas son imágenes fijas con movimiento de cámara. No se usa video.

## Los sprites del brief no se usan

El PDF muestra personajes y tiles sin autor ni licencia identificables, y los créditos de esa página parecen de relleno. Si Juan Camilo recuerda de qué paquete salieron, se revisa la licencia y se reconsidera.

## Fuentes gratuitas

- **Kenney** (`kenney.nl`): licencia CC0. *Pixel Platformer* usa tiles de **18 × 18**, no de 16. *Pixel Line Platformer* sí es de 16 × 16.
- **OpenGameArt**: la licencia varía por paquete. Se revisa una por una.

La cuadrícula definitiva se confirma en la Fase 2, cuando se elija el paquete. Por eso el tamaño de tile es una constante y no un número suelto.

## Lo que Claude puede hacer sin herramientas externas

- Efectos de sonido por código con ZzFX (MIT): salto, golpe, curación, moneda.
- Sprites sencillos definidos como matriz de píxeles, partículas, luces y transiciones.
- Limpiar y organizar imágenes con scripts: recortar, unificar paleta, armar hojas de sprites.

Lo que no hace bien por sí solo es una animación de personaje fluida y expresiva. Para eso se usa un paquete, una herramienta especializada o trabajo manual.

## Si más adelante hay presupuesto

| Necesidad | Opción | Nota |
| --- | --- | --- |
| Personajes, animaciones y tiles | PixelLab | Tiene MCP oficial para Claude Code. Sus términos dan la propiedad de lo generado y permiten uso comercial |
| Efectos de sonido | ElevenLabs Starter | El plan gratis es solo para uso personal |
| Música | Suno Pro | El plan gratis no incluye descargas ni derechos comerciales |
| Música sin costo | ACE-Step 1.5 local | Licencia MIT. En 6 GB de VRAM debería correr con el modelo 2B turbo, pero falta probarlo en la GTX 1660 |

Lo más económico es juntar la lista completa de piezas y pagar un solo mes.

Antes de pagar, revisa precios y términos: los de `docs/investigacion-2026-12.md` son de diciembre de 2026.

## Registro obligatorio

Cada archivo externo o generado se anota en `docs/creditos-assets.md`. La skill `agregar-asset` tiene el procedimiento.

itch.io pide declarar el uso de IA generativa por tipo: gráficos, sonido, texto y código. Este juego declara **código** desde el inicio, y las demás categorías según lo que diga el registro.
