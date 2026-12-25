---
name: disenar-nivel
description: Crear, modificar o revisar niveles de Doppelgänger en formato de texto (levels/*.txt). Úsala cuando pidan un nivel nuevo, cambiar la dificultad, agregar personas, peligros o cofres, o revisar si un nivel se puede completar.
---

# Diseñar un nivel

Antes de empezar, lee en `docs/diseno.md` "Las dos miradas", "Los seis niveles", "Ciclo de un nivel", "La sombra" y "Personas". Si existe `src/config/balance.ts`, sus números mandan sobre los de este archivo.

## Formato

Un archivo `levels/NN-nombre.txt`, por ejemplo `levels/02-campos-secos.txt`. Las líneas iniciales con `;` son datos del nivel; el resto es el mapa. Todas las filas del mapa tienen el mismo ancho.

| Símbolo | Significado |
| --- | --- |
| `.` | Vacío |
| `#` | Suelo o pared |
| `=` | Plataforma que se atraviesa desde abajo |
| `K` | Inicio del rey (exactamente uno) |
| `F` | Fogata, la meta (exactamente una) |
| `c` | Cazador |
| `a` | Aldeano |
| `g` | Guardia |
| `m` | Minero |
| `s` | Serpiente |
| `t` | Trigo alto: oculta a quien esté dentro, pero se mueve |
| `C` | Cofre con un recuerdo |
| `1` a `9` | Persona con nombre, declarada en los datos |
| `p` | Muñeco de práctica. Solo en `00-practica.txt`, hasta el bloque 1c |

Por ahora `src/core/level.ts` lee `.`, `#`, `=`, `K`, `F`, `c` y `p`, y rechaza los demás con un error. Cada símbolo se agrega al construir su mecánica. Los datos `nombre` y `pregunta` son obligatorios.

El dato opcional `; luz: oscura` deja el nivel a oscuras, salvo donde haya un farol. Puertas, faroles y vagones aún no tienen símbolo: se definen al construirlos.

Un símbolo nuevo se agrega aquí, en `src/core/level.ts` y en sus pruebas, en el mismo cambio.

```text
; nombre: Bosque
; pregunta: ninguna, el jugador ataca y luego descubre a quién
; 1: tomas, saluda con la mano en alto
; recuerdo: Un caballo de madera, a medio tallar.
..............................
...........C..................
..........===.................
.K.....1...........s.......F..
#############...##############
```

El ejemplo muestra el formato y está recortado: no es un nivel terminado.

## Estructura

Antes del mapa, escribe:

- **La frase que lo distingue.** Debe servir solo para este nivel. Si no sale, el nivel sobra o se une con otro.
- **Sus cuatro cambios** frente a los demás: pregunta, recorrido, obstáculo y papel del ídolo.
- **Sus cuatro momentos:** presentar sin castigo, practicar con presión, dar un giro mezclando algo conocido y decidir antes de la fogata. El nivel 1 solo presenta y decide; el 6 no introduce nada.

Un nivel introduce **un** obstáculo nuevo. Compara su intensidad con la del nivel anterior y el siguiente: no deben sentirse iguales.

## Límites

- Alto: 17 filas, que es lo que cabe en pantalla. Los niveles verticales (aldea y mina) pueden llegar a 34, y la cámara sube y baja.
- Ancho: entre 100 y 200 columnas. El nivel 1 puede ser más corto: dura unos 20 segundos.
- Correr en línea recta toma 1 segundo cada 6 columnas. Lo demás, hasta 30 a 60 segundos, sale de saltos, desvíos y retornos.
- Huecos obligatorios: máximo 3 casillas. El salto llega a unas 4, y se deja margen por los controles táctiles.
- Subidas obligatorias: máximo 3 casillas.
- Las rutas opcionales, como la de un cofre, pueden exigir el salto completo.

## Reglas de diseño

1. **Una pregunta por nivel.** Escríbela en `pregunta`. Si no cabe en una frase, son dos niveles.
2. **La apariencia puede engañar, el comportamiento no.** Todo inocente retrocede, tiembla o suelta algo. Todo peligro avanza y prepara el golpe a la vista. Da espacio para verlo: al menos 8 casillas despejadas antes del encuentro. El trigo y la oscuridad pueden esconder a alguien, pero nadie ataca desde ahí: primero sale a la vista.
3. **Mezcla.** Desde el nivel 2 debe haber peligros reales. Si todos son inocentes, la respuesta es obvia.
4. **Siempre se puede terminar sin herir a nadie.** Es más difícil o más largo, nunca imposible.
5. **Golpear siempre tienta.** Cada persona ocupa un lugar donde quitarla del camino facilita algo.
6. **Piensa en el ídolo.** Desde el nivel 2, pon 3 personas o más y agrupa algunas: así hay que escoger a quién salvar. Con una o dos se salvan todas.
7. **Piensa en la sombra.** Desde el nivel 2, incluye al menos un retorno que obligue a cruzar tu propio rastro. Ese retorno siempre deja cómo evitarla: otra altura o espacio para saltarla.
8. **Sin esperas obligatorias** de más de 1 segundo: con la sombra a 2 segundos, se sentiría injusto.
9. **Cada persona está haciendo algo.** Anota qué, porque es lo que verá el ídolo.
10. **Nada de saltos a ciegas.** El lugar de caída se ve antes de saltar.

## Revisión

Recorre el mapa de inicio a fin y confirma:

- [ ] La frase del nivel no sirve para ningún otro, y se distinguen sus cuatro momentos.
- [ ] Hay un solo `K` y un solo `F`, y las filas tienen el mismo ancho.
- [ ] Personas, cofres y fogata tienen suelo o plataforma debajo.
- [ ] Hay ruta pacífica dentro de los límites de salto.
- [ ] No hay esperas obligatorias, y cada retorno deja cómo esquivar la sombra.
- [ ] Cada número del mapa está declarado, y esa persona corresponde al nivel según `docs/diseno.md`.
- [ ] Inés queda fuera del alcance del rey.
- [ ] Si ya existe el proyecto, pasan las pruebas de niveles.

Al entregar, di qué pregunta plantea el nivel, cuál es la ruta pacífica, dónde está la tentación y a quién costará salvar. Aclara si se jugó de verdad o solo se revisó en el texto.
