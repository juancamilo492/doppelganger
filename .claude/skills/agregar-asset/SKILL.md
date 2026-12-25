---
name: agregar-asset
description: Incorporar imágenes, tiles, sprites, animaciones, efectos de sonido, música o fuentes a Doppelgänger, ya sean descargados, comprados o generados con IA. Úsala antes de copiar cualquier archivo a public/assets, y para revisar licencias o preparar la declaración de IA de itch.io.
---

# Agregar un asset

Lee `docs/arte-y-sonido.md` para la dirección visual y el presupuesto vigente.

## 1. Licencia primero

Busca la licencia en la página original o en el archivo que trae el paquete. No la supongas por el sitio donde está publicado.

| Licencia | ¿Se usa? |
| --- | --- |
| CC0 | Sí |
| CC BY | Sí, con crédito visible en el juego |
| CC BY-SA, GPL | Pregunta antes: obligan a compartir de cierta forma |
| CC BY-NC, "uso personal" | No |
| Sin licencia clara | No |
| Generado con IA | Solo si el plan usado permite publicarlo. Anota herramienta y plan |

Pide permiso a Juan Camilo antes de descargar, indicando archivo, origen y tamaño, y antes de cualquier gasto.

## 2. Preparar el archivo

- Imágenes: PNG con transparencia, a tamaño original. El juego hace el escalado.
- Que respete la cuadrícula y la paleta definidas. Si no coincide, ajústalo antes de integrarlo.
- Animaciones: una hoja por personaje, cuadros del mismo tamaño y los pies en la misma línea.
- Efectos: cortos y sin silencio al inicio. Música: que el bucle no se note.
- Formatos de audio: incluye uno que funcione en Safari, como MP3 o M4A.
- Nombres en inglés, minúscula y con guiones: `king-run.png`.

Ubicación: `public/assets/sprites`, `tiles`, `sfx`, `music` o `fonts`.

Si el asset salió de una IA, revisa una sola animación completa antes de generar las demás: tamaño, colores y rasgos deben mantenerse entre cuadros.

## 3. Registrar

Agrega la fila en `docs/creditos-assets.md` **en el mismo cambio** que el archivo. La columna de IA dice `no` o el nombre de la herramienta. Si la licencia pide crédito, agrégalo también a los créditos del juego.

## 4. Comprobar

Míralo o escúchalo dentro del juego, en tamaño de celular. Si solo se revisó el archivo suelto, dilo.
