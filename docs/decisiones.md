# Decisiones

Registro de lo que se decidió y por qué. Lo nuevo va arriba. Una decisión que cambia no se borra: se marca como reemplazada.

## 2026-12-25. Cómo funciona la fase del ídolo en el bloque 1b

**Decidió:** Juan Camilo aprobó el plan propuesto por Claude.

- **El fantasma espera al jugador**, máximo 4 segundos. El ídolo vuela a 200 px/s y el fantasma corre a 192. En una simulación del bosque, con un rey que corre sin parar, tardar 2 segundos en empezar ya impedía curar al cazador.
- **Curar a tiempo salva del golpe mortal.** Interponerse queda para cuando el golpe llega a mitad de la curación. Costo: matar despacio se puede reparar sin gastar la protección.
- **El cierre es una frase según lo peor que pasó**, sin conteo, porque el juego no muestra puntaje. La fogata con puestos la reemplaza en el 1c.
- **El bosque no cambia** y sigue con una sola persona. Varios heridos se prueban en la sala de práctica: si el rey corre, un ídolo casi perfecto salva a dos de tres.

Detalles que definió Claude al programar, y que Juan Camilo puede cambiar:

- La curación debe terminar antes que el reloj. Si el reloj se detuviera al curar, en la sala de práctica se salvarían los tres y no habría que escoger.
- Los empates favorecen al jugador, y alejarse cancela la curación.
- El alcance para curar es de 40 px. Con 28, poner el dedo sobre la cabeza del herido dejaba al ídolo por fuera.
- La leña que cada cazador lleva a la espalda parece púas en la mirada del rey. El gorro rojo se reserva para Tomás.

## 2026-12-25. Cómo se comporta el rey en el bloque 1a

**Decidió:** Juan Camilo aprobó el plan propuesto por Claude.

- **Matar exige un toque nuevo.** Si bastara con no soltar el golpe que hirió, se podría matar sin querer.
- **El desvío se prueba con un muñeco fijo** en una sala aparte (`?nivel=practica`), sin adelantar el atacante real. En el 1c se quita el muñeco y se conserva su lógica, `core/attack.ts`.
- **El mando pasa al bloque 2b**, con los menús. Las entradas ya son acciones, así que no cambia al rey. Juan Camilo tiene uno de PS5 para probarlo.
- **`01-bosque.txt` es un borrador del nivel 1**, no un nivel desechable: el 1b lo usa en la prueba A.
- **Los 3 corazones entran en el 1a**, porque sin ellos fallar un desvío no tendría consecuencia.

Detalles que definió Claude al programar, y que Juan Camilo puede cambiar: hay un solo intento de desvío por ataque, las personas de pie son sólidas y la repetición se puede saltar después de 1 segundo.

## 2026-12-25. GitHub Pages para publicar

**Decidió:** Juan Camilo, por recomendación de Claude.

- Código, pruebas y publicación quedan en un solo lugar, con una cuenta que ya existe.
- Cloudflare Pages tiene vistas previas por rama, pero su documentación ya recomienda empezar los sitios nuevos en Workers.
- El límite sugerido es de 100 GB al mes: unas 20.000 primeras cargas con la meta de 5 MB.

**Costo:** en el plan gratis el repositorio debe ser público, así que la historia y el final en `docs/` se pueden leer. El brief original queda fuera de Git por sus sprites sin licencia conocida, y los commits usan el correo `noreply` de GitHub.

**Se revisa si** hace falta código privado. La compilación son archivos estáticos con rutas relativas y se puede mudar sin cambiar el juego.

## 2026-12-25. Diseño revisado tras la crítica de cinco revisores

**Decidió:** Juan Camilo aprobó la versión propuesta por Claude.

Cinco subagentes criticaron el juego por separado, con una ficha de reglas sin argumentos a favor. Los cinco coincidieron en lo esencial. Todos usan el mismo modelo, así que coincidir **no reemplaza** la prueba con personas.

| Problema | Cambio |
| --- | --- |
| El rey se confunde, pero el jugador no | Las dos miradas |
| La sorpresa funciona una vez | Cada nivel cambia la pregunta: no saber, dudar, decidir sabiendo |
| El rey no busca nada | Sale a cazar lo que hiere a su gente, que es su sombra |
| Curar era casi imposible de fallar | Fantasma al doble de velocidad y 2,5 s por herido |
| Se mataba por accidente | Matar exige mantener oprimido |
| Quien jugaba en paz perdía ídolo y sombra | Ambos aparecen siempre |
| Las víctimas se olvidaban | Cinco personas con nombre y memoria |
| 12 niveles eran muchos | Seis |

Otros cambios: solo cuenta el daño a personas, hay un solo final variable en vez de tres, sale el murciélago y los cofres guardan recuerdos.

**Descartado:** jugar el final como un súbdito y mostrar tres finales con nombre.

## 2026-12-25. Cada nivel cambia cuatro cosas

**Decidió:** Juan Camilo, a partir de una propuesta de Claude.

Para no repetirse, cada nivel tiene pregunta, recorrido, obstáculo y papel del ídolo propios. Trigo, oscuridad, puertas y faroles son mecánicas nuevas que hay que programar. El prototipo solo usa trigo y oscuridad; los vagones quedan como opcionales.

## 2026-12-25. Detalles que definió Claude al escribir

**Decidió:** Claude, para cerrar vacíos. Juan Camilo puede cambiarlos.

- La sombra existe desde antes del viaje. Así la historia funciona también para quien no hiere a nadie.
- El ídolo puede interponerse una vez por nivel. Con un límite, salvar no vuelve gratis matar.
- La furia se llama "gloria" y suena a triunfo: el rey se cree un héroe.
- A Inés, que es una niña, no se le puede hacer daño.
- El borde de la sombra pasa de morado a turquesa claro, para que se vea en el celular.
- Los nombres de las personas son provisionales.

## 2026-12-24. Phaser 4 y no Godot

**Decidió:** Claude lo recomendó. Juan Camilo puede objetarlo antes de la Fase 0.

- El objetivo es abrir un enlace y jugar en el celular. Phaser es nativo del navegador; Godot exporta a él, con una descarga inicial mayor y reportes de fallos en Safari de iPhone en sus foros.
- Todo el proyecto es texto, así que Claude puede leerlo, cambiarlo y probarlo completo.
- Phaser publica skills oficiales para agentes, verificadas contra la versión 4.3.0.

**Costo:** no hay editor visual. Si la meta pasa a ser una app de tienda o consola, Godot vuelve a ser una opción fuerte.

## 2026-12-24. Concepto: la sombra te persigue

**Decidió:** Juan Camilo.

*Ampliada el 2026-12-25 con las dos miradas.*

Mantiene al rey, al ídolo y las consecuencias del brief, pero las vuelve visibles. Se descartaron controlar a los dos personajes a la vez, por dificultad, y el brief pulido, por ser menos llamativo.

## 2026-12-24. Controles con pocos botones, en horizontal

**Decidió:** Juan Camilo.

Mover, saltar y golpear. Se descartó que el rey corra solo porque quita exploración y apura la decisión de golpear o no.

## 2026-12-24. Arte: base libre y IA puntual

**Decidió:** Juan Camilo.

Paquetes CC0 para empezar; IA solo para lo único del juego: rey, ídolo, sombra y personas con nombre. Evita problemas de licencia y reduce el rechazo hacia los juegos hechos con IA.

## 2026-12-24. Sin gasto mensual por ahora

**Decidió:** Juan Camilo.

Se revisa al llegar a la Fase 3, cuando exista la lista completa de piezas.
