# Investigación: juegos 2D con IA, diciembre de 2026

Consultado el 24 de diciembre de 2026. Precios y políticas cambian: verifica antes de pagar o publicar.

Cada dato indica su respaldo: **[oficial]** leído en la fuente original, **[tercero]** visto en prensa, blogs o foros, **[criterio]** conclusión de Claude.

## Motores

- Phaser 4.3.0 salió el 10 de diciembre de 2026. Licencia MIT. **[oficial]** [npm](https://www.npmjs.com/package/phaser)
- Phaser 4.0 salió el 10 de abril de 2026 con el render WebGL rehecho. **[oficial]** [Versiones](https://phaser.io/download/stable)
- Phaser publica skills para Claude Code y otros agentes, verificadas contra la 4.3.0. También vienen dentro del paquete de npm. **[oficial]** [Repositorio](https://github.com/phaserjs/phaser/tree/v4.3.0/skills)
- Una exportación web vacía de Godot pesa unos 9 MB. **[tercero]** [Comparativa](https://app.cinevva.com/guides/web-game-engines-comparison)
- Hay reportes de fallos de Godot en navegadores de iPhone, varios de versiones anteriores. No se confirmó si persisten en las más nuevas. **[tercero]** [Foro 1](https://forum.godotengine.org/t/webgl-context-loss-and-app-crash-in-godot-4-3-exported-web-on-ios-browsers/81024), [Foro 2](https://forum.godotengine.org/t/html5-export-doesnt-work-on-ios-15-8/142529)
- PixiJS solo dibuja: física, escenas y sonido corren por cuenta de uno. **[tercero]** [Comparativa](https://appscale.blog/en/blog/phaser-vs-pixijs-2d-web-game-framework-comparison-2026)

No se encontró una comparación seria de qué motor funciona mejor con agentes de IA. Preferir proyectos de solo texto y con documentación para agentes es **[criterio]**.

## Arte

- PixelLab ofrece un MCP oficial con personajes, animaciones, tiles de plataformas y fondos. Los tiles laterales son de 16 o 32 px. **[oficial]** [MCP](https://www.pixellab.ai/mcp), [documentación](https://api.pixellab.ai/mcp/docs)
- Sus términos dicen que el usuario es dueño de lo que genera, con uso comercial permitido. Prohíben entrenar modelos con ello. **[oficial]** [Términos](https://www.pixellab.ai/termsofservice)
- Precio del plan inicial: cerca de 12 USD al mes. Su página no mostró los precios. **[tercero]**
- Mantener igual al personaje entre cuadros sigue siendo lo difícil. Las guías recomiendan revisar una animación antes de generar más. **[tercero]** [Guía](https://dreamina.capcut.com/ai-image/best-ai-game-sprite-generators)
- Kenney *Pixel Platformer* es CC0, con tiles de 18 × 18. **[tercero, a partir de su ficha]** [Kenney](https://kenney.nl/assets/pixel-platformer)

## Sonido y música

- ElevenLabs: el plan gratis es para uso personal. Starter cuesta 6 USD al mes e incluye uso comercial. **[oficial]** [Precios](https://elevenlabs.io/pricing)
- Suno: el plan gratis no incluye descargas ni derechos comerciales. Pro cuesta 10 USD al mes, y los derechos se conservan al cancelar. **[oficial]** [Ayuda](https://help.suno.com/en/articles/2416769), [precios](https://suno.com/pricing)
- ACE-Step 1.5: código con licencia MIT, música instrumental y ejecución local. Tiene un modo para 6 GB o menos. No se confirmó su rendimiento en una GTX 1660, si hace bucles perfectos ni la licencia de los pesos. **[oficial]** [Repositorio](https://github.com/ace-step/ACE-Step-1.5)
- ZzFX 1.4.0 genera efectos por código. Licencia MIT. **[oficial]** [npm](https://www.npmjs.com/package/zzfx)

No se confirmó si un juego gratuito y público cuenta como uso "no comercial" en ElevenLabs o Suno. Se asume que no.

## Publicar un juego hecho con IA

- itch.io pide etiquetar el uso de IA generativa. Puede sacar de sus listados las páginas producidas en masa con mínima intervención humana. **[oficial]** [Guías de calidad](https://itch.io/docs/creators/quality-guidelines)
- Tiene categorías separadas para gráficos, audio, texto y código. **[oficial]** [Listado](https://itch.io/games/ai-assisted)
- A comienzos de noviembre de 2026 anunció que borró "un par de terabytes" de contenido masivo de IA y amplió los filtros para ocultar juegos con IA. **[tercero]** [PC Gamer](https://www.pcgamer.com/software/ai/just-deleted-a-couple-terabytes-of-ai-slop-itch-io-pushes-back-against-the-flood-of-ai-on-its-storefront), [Dexerto](https://www.dexerto.com/gaming/indie-game-platform-itch-io-says-it-deleted-a-couple-terabytes-of-ai-slop-3424393/)
- No se confirmó si ese filtro viene activado por defecto.
- Steam enfoca su declaración en lo que el jugador consume, no en herramientas internas. **[tercero]** [PC Gamer](https://www.pcgamer.com/software/ai/steam-updates-ai-disclosure-form-to-specify-that-its-focused-on-ai-generated-content-that-is-consumed-by-players-not-efficiency-tools-used-behind-the-scenes/)

Consecuencia para este proyecto **[criterio]**: itch.io no puede ser el único canal. El enlace directo por redes y WhatsApp pesa más, y ayuda que el juego tenga una idea propia y arte coherente.

## Controles táctiles

La evidencia son opiniones de desarrolladores, no estudios. Coinciden en que los botones virtuales fallan porque no se sienten al tacto, y en que los controles deben diseñarse para táctil desde el principio. **[tercero]** [Mikey Shorts](https://gamedeveloper.com/design/mikey-shorts-a-case-study-of-optimizing-controls-for-mobile-platformers)

## Juegos con ideas cercanas

- [Rewind & Repeat](https://imk-terrible.itch.io/rewind-repeat): tu yo pasado repite la partida mientras el presente busca otra meta. Es lo más parecido que se encontró.
- [RE-TAPED](https://store.steampowered.com/app/4192480/RE-TAPED/): rompecabezas de grabar y repetir acciones.

En esa búsqueda, que fue corta, no apareció uno que una la repetición con decisiones morales y una sombra como consecuencia.
