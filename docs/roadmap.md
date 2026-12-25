# Roadmap

## Estado actual

- **Fase:** 1. La Fase 0 terminó el 25 de diciembre de 2026.
- **Bloque 1a:** terminado. Juan Camilo lo probó en un celular Vivo con Chrome: mueve y salta con dos dedos a la vez, el desvío se siente justo y los botones casi no tapan el camino.
- **Bloque 1b:** programado y probado en PC y en celular simulado. **Falta** que Juan Camilo lo juegue en su celular y haga la prueba A, con la guía de `docs/prueba-a.md`.
- **Sigue:** la prueba A. El bloque 1c no empieza sin su resultado.
- **Sin comprobar:** Safari en iPhone y una pantalla de 120 Hz. Tampoco se ha comparado `pixelArt` con `smoothPixelArt`: con rectángulos no dice mucho, y se hace cuando haya sprites.

Para jugar: https://juancamilo492.github.io/doppelganger/ abre el bosque. La sala de práctica está en `?nivel=practica`, y sirve para probar varios heridos a la vez.

Cada fase termina con algo que se puede jugar o comprobar. No se empieza una sin cerrar la anterior.

## Bloques de trabajo

Cada bloque se hace en **una conversación nueva**, en este orden. No van en paralelo: cada uno usa el código del anterior.

| Bloque | Qué incluye | Se cierra cuando |
| --- | --- | --- |
| 0 | Toda la Fase 0 | El rectángulo se mueve en el celular |
| 1a | Rey, controles y grabación | Se completa un nivel y su recorrido se repite igual |
| 1b | Fase del ídolo y dos miradas | Se hizo la prueba A |
| 1c | Sombra, personas, trigo, oscuridad y fogata | Se hicieron las pruebas A, B y C |
| 2a | Arte y sonido del nivel 1 | El nivel se ve y suena como el final |
| 2b | Menús, viñetas, mando y rendimiento | Se cumple la meta de rendimiento |
| 3a, 3b, 3c | Un mundo cada uno: bosque y campos, aldea, mina | Se juega completo |
| 3d | Final, créditos y publicación | Alguien ajeno al proyecto lo completa |

Si un bloque se alarga, se parte en dos y se anota aquí.

## Decisiones pendientes

| Decisión | Cuándo | Quién |
| --- | --- | --- |
| Paquete CC0, cuadrícula y paleta | Bloque 2a | Juan Camilo, con opciones a la vista |
| Presupuesto para arte y música | Al empezar la Fase 3 | Juan Camilo |
| Detalles del nivel 6 y del final | Bloque 3d, según el prototipo | Los dos |
| Nombres de las personas y título del juego | Antes de publicar | Juan Camilo |

## Fase 0. Preparar el proyecto

- [x] Iniciar Git, con `.gitignore`
- [x] Crear el proyecto con Vite, TypeScript y Phaser 4.3
- [x] Copiar a `.claude/skills/` las skills útiles de `node_modules/phaser/skills/`: `phaser4-core`, `game-setup-and-config`, `scale-and-responsive`, `scenes`, `loading-assets`, `physics-arcade`, `tilemaps`, `input-keyboard-mouse-touch`, `animations`, `audio-and-sound`, `cameras`, `particles`, `tweens`
- [x] Configurar Vitest y Playwright
- [x] Elegir dónde publicar y dejarlo automático: GitHub Pages
- [x] Agregar los comandos a `CLAUDE.md`

**Termina cuando:** un rectángulo se mueve en el celular de Juan Camilo desde un enlace público.

## Fase 1. ¿Es interesante?

Todo con rectángulos de colores: rojos en la mirada del rey, con cara y rasgos en la del ídolo.

Tres niveles de prueba, uno por cada momento del diseño:

| Prueba | Basado en | Qué comprueba |
| --- | --- | --- |
| A | Nivel 1, bosque | La sorpresa, en menos de 90 segundos |
| B | Nivel 2, campos | La duda: leer pistas entre el trigo, con la sombra detrás |
| C | Nivel 5, mina | Decidir sabiendo, a oscuras y con el ídolo como luz. Incluye a Inés, para ver si reconocen a Tomás |

Construir en este orden:

- [x] Rey: mover, saltar, herir, matar manteniendo oprimido y desviar
- [x] Controles táctiles y de teclado, con pausa automática
- [x] Grabación del recorrido
- [x] Fase del ídolo: fantasma al doble de velocidad, relojes, curación e interponerse
- [x] Las dos miradas
- [ ] **Prueba A con 2 o 3 personas, antes de seguir**
- [ ] Sombra, deuda y gloria
- [ ] Un atacante real, para que haya algo que distinguir. Usa `core/attack.ts` y reemplaza al muñeco de práctica
- [ ] Trigo alto y oscuridad, en su versión más simple
- [ ] Tomás e Inés, con sus cuatro estados
- [ ] Fogata, con puestos vacíos
- [ ] Crear la skill `probar-juego`, con los pasos ya comprobados
- [ ] Pruebas A, B y C con 3 a 5 personas, en su celular y sin explicarles nada

**Termina cuando** la mayoría de quienes prueban:

- reacciona al descubrir a quién golpeó, y no lo siente como trampa,
- en la prueba B se detiene a leer a las personas en vez de golpear a todas o evitar a todas, y
- quiere volver a jugar un nivel para hacerlo mejor.

Si falla lo segundo, se cambia cómo evolucionan las dos miradas antes de seguir. Es la fase más barata para hacerlo.

## Fase 2. Un nivel terminado

El nivel 1, tal como quedará.

- [ ] Elegir paquete CC0, cuadrícula y paleta definitivas
- [ ] Las dos miradas con arte: siluetas y personas
- [ ] Viñetas de inicio, fogata y frase del ídolo
- [ ] Entorno que reacciona: pájaros y gente ocupada
- [ ] Sonido y las dos versiones de la melodía
- [ ] Menú con la sombra que imita, pausa y opciones de volumen
- [ ] Mando. Juan Camilo tiene uno de PS5 para probarlo
- [ ] Rendimiento medido en un Android de gama media y en un iPhone

**Termina cuando:** ese nivel se ve y se siente como el juego final.

## Fase 3. Primera versión

- [ ] Los 6 niveles, un mundo a la vez: bosque y campos, aldea, mina
- [ ] Puertas y faroles que reaccionan, para la aldea
- [ ] Definir en detalle el nivel 6 y el final
- [ ] Las 5 personas con nombre y todos sus estados
- [ ] Rumores, recuerdos y órdenes del rey
- [ ] Arte propio para rey, ídolo, sombra y personas con nombre
- [ ] Guardado, créditos y tarjeta "Tu reinado"
- [ ] Publicación en itch.io con la declaración de IA, y enlace directo
- [ ] Si alcanza el tiempo: los vagones de la mina y la canción infantil

**Termina cuando:** alguien que no conoce el proyecto lo completa y puede contar de qué se trata.

## Después

- Compartir un recorrido por enlace para que otra persona juegue como ídolo
- Medir cuántas personas terminan cada nivel, sin datos personales
- Traducción al inglés
- Versión para Android con Capacitor
