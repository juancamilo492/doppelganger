# Arquitectura

Este documento describe lo construido hasta el bloque 1b y lo planeado. En la lista de carpetas, lo que falta lleva el bloque que lo crea. Si el código termina siendo distinto, corrige este documento.

## Stack

| Pieza | Elección | Para qué |
| --- | --- | --- |
| Motor | Phaser 4.3 | Render, física, táctil, sonido, escenas |
| Lenguaje | TypeScript en modo `strict` | Detectar errores antes de ejecutar |
| Empaquetado | Vite | Servidor local y compilación |
| Pruebas de lógica | Vitest | Probar `src/core/` sin abrir el juego |
| Pruebas en navegador | Playwright | Abrir el juego, simular entradas y tomar capturas |

Las versiones exactas quedan fijas en `package.json`. Phaser se actualiza a propósito, no de paso. Phaser 4.3.0, Vite 8.4.6, TypeScript 7.1.2, Vitest 5.1.2 y Playwright 1.66.1 se comprobaron juntas el 25 de diciembre de 2026, sin `skipLibCheck`.

La plantilla oficial `phaserjs/template-vite-ts` sirve de referencia, pero al 24 de diciembre de 2026 trae Phaser 4.0.0, Vite 6 y TypeScript 5.7. Se parte de cero con versiones actuales.

## Carpetas

```text
src/
  main.ts            Arranque y configuración de Phaser
  levels.ts          Reúne los archivos de levels/ y escoge el que se pide
  config/
    balance.ts       Todos los números ajustables
    texts.ts         Todos los textos visibles
  core/              Lógica pura. No importa Phaser
    steps.ts         El tiempo, contado en pasos de la física
    actions.ts       Acciones y botones con varias fuentes
    touch.ts         Palanca y zonas de los botones táctiles
    jump.ts          Salto, coyote time y jump buffer
    strike.ts        Un botón que hiere, desvía o mata
    attack.ts        Ataque anunciado y su desvío, para cualquier atacante
    health.ts        Corazones e invulnerabilidad
    person.ts        De pie, caída o muerta, en este intento
    boxes.ts         Rectángulos y alcance del golpe
    recording.ts     Grabar y leer recorridos
    level.ts         Leer y validar niveles
    healing.ts       Relojes, curación e interponerse
    flight.ts        Vuelo del ídolo y flechas del borde
    debt.ts          (1c) Deuda y sombra que corresponde
    people.ts        (1c) Qué le pasó a cada persona con nombre
  entities/          Rey, personas y muñeco de práctica. (1c) Atacante, serpiente y sombra
  views/             Cómo se dibuja cada cosa, con las dos miradas
  input/             Convierte táctil, teclado y mouse en acciones. (2b) Mando
  scenes/            Rey, ídolo y pausa. (1c) Fogata. (2b) Menú y viñetas
levels/              Niveles en texto (.txt)
public/assets/       Imágenes, sonido y fuentes
tests/
  core/              Vitest
  e2e/               Playwright
```

## Las cinco ideas que sostienen el código

### 1. Una sola grabación sirve para todo

El fantasma del rey, la sombra, el nivel final y los enlaces para compartir son lo mismo: una lista de estados del rey en el tiempo.

- Se guardan **posiciones y eventos** (posición, animación, dirección, golpes), no teclas. Repetir teclas exige que la física dé siempre lo mismo; repetir posiciones no.
- Se graba en cada paso de la física, no en cada cuadro dibujado. Phaser avisa con el evento `WORLD_STEP` de Arcade Physics. Así un celular a 60 Hz y uno a 120 Hz graban igual. Toda la lógica del nivel corre en ese mismo paso, no en `update`.
- La posición se lee del **cuerpo físico**. Phaser mueve el dibujo después de `WORLD_STEP`, así que leerla del dibujo la dejaría atrasada.
- Las vistas dibujan a partir de un estado grabado (`ActorFrame`) y de nada más. El juego y la repetición usan la misma vista.
- A quién se hirió o mató, y cuándo, también queda como evento. La fase del ídolo lo lee de ahí.
- Las personas también se graban. En la fase del ídolo no se vuelve a simular su comportamiento: se repite, y los eventos de curación cambian el resultado.
- El fantasma lee la grabación al doble de velocidad. Los relojes de los heridos corren en tiempo real.
- Solo se conserva el intento que llegó a la fogata. La grabación del nivel 1 se guarda siempre: la usa el final.
- La sombra lee la grabación en curso, unos segundos atrás.

### 2. Los niveles son texto

Cada nivel es un archivo que se lee a simple vista:

```text
..............................
...........C..................
..........===.................
.K.....c...........s.......F..
#############...##############
```

La leyenda y las reglas están en la skill `disenar-nivel`. Ventajas: Claude puede crearlos y corregirlos, los cambios se ven en Git y una prueba puede validarlos. Phaser arma el mapa desde un arreglo 2D.

Si más adelante hace falta decoración detallada, se evalúa Tiled, que Phaser también carga.

### 3. Una persona, dos apariencias

Cada persona es **una sola entidad** con un comportamiento. La mirada solo cambia cómo se dibuja y vive en `views/`. Así es imposible que la silueta actúe distinto a la persona, que es la regla central del diseño.

`views/PersonViews.ts` tiene las dos: `SilhouetteView` para el rey y `PersonView` para el ídolo. Reciben el mismo `ActorFrame`, así que tiemblan y caen igual. `views/gaze.ts` cambia los colores del lugar.

Por ahora la mirada solo depende de la fase. Más adelante recibirá también el nivel y el daño total, y se aplicará a los cofres.

### 4. Las personas con nombre tienen memoria

`core/people.ts` guarda uno de cuatro estados por persona: intacta, curada, herida o muerta. Los niveles, los rumores y la fogata preguntan ahí. Es distinto de la deuda, que se calcula de cero en cada nivel.

### 5. Las entradas son acciones

Las entidades no saben de teclas ni de dedos. `input/` entrega `moveX`, `jump`, `strike`, `strikeHeld` e `idolTarget`, vengan de donde vengan. Agregar un control nuevo no toca las mecánicas.

## Puntos técnicos ya revisados

Encontrados en el código de Phaser 4.3.0 durante el bloque 1a:

- **`blocked` se limpia una vez por cuadro**, no por paso. Si un cuadro trae dos pasos, el rey seguiría "en el suelo" al despegar. Por eso `King` también mira la velocidad.
- **La cámara y el dedo**: si la cámara siguiera al ídolo todo el tiempo, el punto bajo el dedo se alejaría a la misma velocidad y nunca llegaría. Por eso hay una zona central (`setDeadzone`) donde la cámara no se mueve.
- **Plataformas que se atraviesan**: si los pies quedan dentro de la casilla al empezar a caer, Phaser sube el cuerpo de un tirón. `LevelScene.canLand` exige venir por encima.
- **Perder el foco no detiene la escena**; ocultar la página sí. La pausa escucha los dos avisos.

Tomados de las skills oficiales:

- **Táctil con dos dedos**: Phaser trae un solo puntero táctil activo. Se usa `input.activePointers: 3`: dos para mover y saltar, y uno más para golpear sin soltar el salto.
- **Pantalla**: `Phaser.Scale.EXPAND` conserva visible la vista base de 480 × 270 y crece hacia un lado para llenar la pantalla. La interfaz se reubica con el evento `RESIZE`.
- **Pixel art**: con escalas no enteras, los píxeles pueden verse desiguales. En la Fase 1 se compara `pixelArt` contra `smoothPixelArt` en un celular real.
- **iPhone**: el navegador no permite pantalla completa. El diseño debe verse bien con la barra del navegador visible.
- **Orientación**: bloquearla puede fallar. Se muestra un aviso de "gira el celular" cuando está vertical.
- **Audio**: el navegador lo bloquea hasta que el usuario toca la pantalla. Phaser lo desbloquea solo; la música arranca desde el menú.
- **Física**: usa paso fijo por defecto. En pantallas de más de 60 Hz el movimiento puede verse a saltos, así que se revisa en un celular de 120 Hz.

## Metas de rendimiento

- 60 cuadros por segundo en un Android de gama media.
- Primera carga menor a 5 MB.
- De morir a volver a jugar: menos de medio segundo.

## Pruebas

- **Vitest**: toda función de `src/core/`, y que cada archivo de `levels/` cumpla las reglas. Incluye los casos difíciles: morir después de herir, curar justo antes del golpe mortal e interponerse dos veces.
- **Playwright**: que el juego abra sin errores en consola, en tamaño de PC y de celular, y que se pueda terminar el nivel 1.
- **A mano, en celular real**: comodidad, ritmo y diversión. Ninguna prueba automática reemplaza esto.

En desarrollo, el juego expone su estado en `window.__game` para que Playwright lo consulte, porque el contenido de un canvas no se puede leer como una página normal. No va en la versión publicada, y una prueba lo comprueba.

Las pruebas que exigen puntería usan `perform` (`tests/e2e/support.ts`), que cuenta en pasos de la física. Esperar desde Playwright llega tarde si el equipo está cargado, y falla sin motivo.

Las del ídolo usan `guideIdol`, que acompaña al fantasma y va hacia cada herido. Playwright no graba la pantalla: en un canvas cuesta tanto que el juego corría en cámara lenta y las pruebas tardaban el doble.

Playwright corre en Chromium. Simula un celular Android, pero no reemplaza a Safari de iPhone, que se revisa a mano.

## Guardado

`localStorage`: nivel alcanzado, estado de las personas, daño total, deuda del último nivel, grabación del nivel 1 y opciones. Sin cuentas ni servidor. El formato lleva número de versión para no romper partidas viejas.

## Publicación

El resultado son archivos estáticos.

- **Pruebas y enlace directo**: GitHub Pages, desde un repositorio público. `.github/workflows/publish.yml` prueba cada subida a `main` y publica solo si pasa.
- **Rutas**: la compilación usa rutas relativas (`base: './'` en `vite.config.ts`), para que sirva en una subcarpeta de GitHub Pages y en itch.io. Los assets se cargan sin `/` inicial.
- **Comunidad**: itch.io, con la declaración de IA correspondiente.
- **Tiendas**: fuera de la primera versión. Capacitor permitiría empaquetarlo para Android después sin rehacer el juego.
