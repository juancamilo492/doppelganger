# Doppelgänger

Plataformas 2D en pixel art para navegador, pensado primero para celular y también jugable en PC. Juegas un nivel corto como un rey que ve amenazas donde hay personas. Luego lo recorres como ídolo guardián, ves la verdad e intentas reparar el daño. Lo que quede sin reparar vuelve como una sombra que copia tus movimientos.

Proyecto personal y gratuito de Juan Camilo. No se comercializa.

## Antes de trabajar

1. Lee `docs/roadmap.md`: dice en qué bloque vamos, qué sigue y qué decisiones están pendientes.
2. Lee solo el documento que toque la tarea:

| Tarea | Documento |
| --- | --- |
| Historia, personas, mecánicas, controles, balance, niveles | `docs/diseno.md` |
| Código, estructura, rendimiento, pruebas | `docs/arquitectura.md` |
| Sprites, tiles, sonido, música, licencias | `docs/arte-y-sonido.md` |
| Prueba A con personas | `docs/prueba-a.md` |
| Por qué se eligió algo | `docs/decisiones.md` |
| Herramientas de IA, precios, fuentes | `docs/investigacion-2026-12.md` |

`docs/referencia/brief-original.pdf` es el brief universitario. Es inspiración: si contradice a `docs/diseno.md`, manda `docs/diseno.md`. Solo existe en el PC de Juan Camilo: está fuera de Git porque trae sprites sin licencia conocida.

## Cómo trabajamos

- Un bloque del roadmap por conversación. Si piden algo de un bloque posterior, avísalo antes de empezar.
- Al empezar un bloque, muestra un plan corto y espera el visto bueno antes de programar.
- Pide permiso antes de crear cuentas, publicar, subir código a un servicio externo o gastar dinero.
- Las pruebas con personas las hace Juan Camilo. No marques una como hecha sin su resultado.

## Skills

- `disenar-nivel`: crear o modificar niveles.
- `agregar-asset`: meter cualquier imagen, sonido o fuente al proyecto.
- Skills oficiales de Phaser 4.3.0: carga `phaser4-core` antes de escribir código de Phaser. Hay 13 copiadas en `.claude/skills/`; las demás están en `node_modules/phaser/skills/`. No se editan: si se actualiza Phaser, se vuelven a copiar.

## Stack

Phaser 4.3, TypeScript, Vite, Vitest y Playwright. Las versiones son exactas en `package.json`.

## Comandos

| Comando | Para qué |
| --- | --- |
| `npm install` | Instalar dependencias |
| `npx playwright install chromium` | Descargar el navegador de pruebas. Una vez por PC y al actualizar Playwright |
| `npm run dev` | Jugar en local, con recarga automática |
| `npm run dev -- --host` | Lo mismo, y abrirlo desde el celular en la misma red wifi |
| `npm test` | Pruebas de lógica (Vitest) |
| `npm run test:e2e` | Pruebas en navegador (Playwright): PC, celular y versión compilada |
| `npm run typecheck` | Revisar tipos |
| `npm run build` | Revisar tipos y compilar en `dist/` |
| `npm run check` | Tipos, compilación y todas las pruebas. Córrelo antes de proponer un commit |

Cada subida a `main` corre las pruebas y publica en GitHub Pages si pasan (`.github/workflows/publish.yml`).

## Reglas

- **Phaser 4, no 3.** Mucho material en internet es de Phaser 3 y su API cambió. Ante la duda, revisa la skill o los tipos instalados, no la memoria.
- **La apariencia puede engañar, el comportamiento no.** Un inocente nunca actúa como peligro, ni al revés. Es la regla central del diseño.
- **La lógica no depende de Phaser.** Deuda, estado de las personas, grabaciones y lectura de niveles van en `src/core/`, sin importar Phaser y con pruebas.
- **Los números de balance viven en un solo archivo**, `src/config/balance.ts`. Nada de valores sueltos en las escenas.
- **Todo se prueba con táctil.** Una mecánica que solo funciona con teclado no está terminada.
- **Ningún asset entra sin registro de licencia** en `docs/creditos-assets.md`. Los sprites del brief no se usan: no se conoce su autor ni su licencia.
- **Primero divertido, luego bonito.** No se produce arte final antes de aprobar la Fase 1.
- Los textos del juego van en español y en un solo archivo, para poder traducirlos.
- Código, nombres de archivos y variables en inglés. Documentos y comentarios en español.

## Al terminar una tarea

- Actualiza `docs/roadmap.md`: marca lo hecho y ajusta "Estado actual".
- Si se tomó una decisión de diseño o técnica, agrégala a `docs/decisiones.md`.
- Si cambió una mecánica, corrige `docs/diseno.md` en el mismo cambio.
- Di qué se comprobó y qué no, y propón el commit. Al cerrar un bloque, recuerda abrir otra conversación.
