# Desarrollo de «Malos tiempos para la brujería» (`malos-tiempos-para-la-brujeria`)

Guía para quien trabaje en este paquete (Claude o Codex). No se instala en Foundry: el ZIP de la release no lo lleva.
Plan y decisiones D1–D10: `malos tiempos/03-coordinacion/PLAN.md`. Tareas: `03-coordinacion/tareas/`.

## Estructura

```
malos-tiempos-para-la-brujeria/
├── module.json               manifiesto (V13 13.351, CoC7 8.15, sin requires)
├── styles/malos-tiempos.css  solo clases .mtb-* (mtb-page, mtb-adaptado)
├── assets/                   imágenes en webp: escenas/, retratos/, tokens/, handouts/ (F8)
├── src/packs/<compendio>/    FUENTE editable: un documento de primer nivel por archivo
├── packs/<compendio>/        GENERADO por tools/packs.mjs (LevelDB): no editar a mano
└── tools/packs.mjs           build: src → packs; unpack: packs → src
```

| Compendio | Tipo | Contenido | Tarea | Quién (orientativo) |
|---|---|---|---|---|
| `aventura` | Adventure | la aventura completa para importar | T13 | Claude |
| `diario-guardian` | JournalEntry | texto del Guardián | T07 | Codex o Claude |
| `ayudas` | JournalEntry | **un journal por ayuda** (D10) | T10 | Codex o Claude |
| `actores` | Actor | PNJ y criaturas (sin PJ) | T08 | Claude |
| `objetos` | Item | tomos, hechizos, armas, objetos | T09 | Claude o Codex |
| `tablas` | RollTable | encuentros, sesión espiritista | T09 | Claude o Codex |
| `escenas` | Scene | mapas calibrados a 5 pies por casilla | T11 | Claude |

Todos los compendios son solo para el Guardián (`GAMEMASTER: OWNER`, el resto `NONE`). Carpeta de compendios «Malos tiempos para la brujería», color `#4a3b6b` (morado; distinto de los de otros proyectos).

## Identidad de los documentos

Cada documento de primer nivel lleva:

```json
"flags": {"malos-tiempos-source": {"module": "malos-tiempos-para-la-brujeria", "key": "mtb:<tipo>:<nombre>"}}
```

- **Clave:** `mtb:<tipo>:<nombre>`, en minúsculas ASCII, cifras y guiones (p. ej. `mtb:npc:capwell`). Los tipos son los del inventario de T02.
- **Id:** los 16 primeros caracteres hex de `sha1(clave)`. Lista publicada: `02-staging/A02-ids/ids.json`, generada con `build_ids.py` a partir de `claves-base.txt` y del inventario de T02. **No se inventan ids**: si falta uno, se pide en ESTADO.
- **Archivo fuente:** la clave con los caracteres no alfanuméricos cambiados por `_` (`mtb_npc_capwell.json`).
- `build` comprueba la bandera, que la clave sea única, que el nombre de archivo y el id cuadren con la clave, y los enlaces `Compendium.malos-tiempos-para-la-brujeria…` a documentos que no existen, también a incrustados (`…JournalEntry.<id>.JournalEntryPage.<id>`) y con ids cortos.
- Antes de escribir nada, `build` comprueba los enlaces y que no haya dos filas con la misma clave (p. ej. dos páginas hermanas con el mismo `_id`). Escribe los compendios en carpetas temporales y solo los sustituye cuando todo ha ido bien: si falla, los compendios anteriores quedan intactos (REV-F1-09 y REV-F1-10).
- **Carpetas del compendio:** `src/packs/<compendio>/_folders.json` (lista de documentos Folder), filas `!folders!<id>`. `unpack` las extrae y `build` las vuelve a escribir (REV-F1-11).
- **Tokens no vinculados:** el `delta` (ActorDelta) de un token va en su propia fila `!scenes.tokens.delta!<escena>.<token>.<delta>`, y sus objetos y efectos en `scenes.tokens.delta.items` y `.effects`, como en la CLI oficial de Foundry. En la fila del token queda su id (REV-F1-12). Pendiente de comprobar en Foundry con una escena real.
- Los documentos incrustados (páginas, resultados de tabla, objetos de un actor, muros…) llevan su propio id de 16 caracteres; si tienen clave en el inventario, la misma regla.
- **Copias de premium (D3):** `flags.malos-tiempos-source.equivalentOf` = UUID del documento de `cha-coc-fvtt-en-keeperitems` / `cha-coc-fvtt-en-starterset` (lista en `03-coordinacion/CONVERSION-7E.md`). Es solo informativo: no hay dependencia.
- `_stats`: si el documento no lo trae, `build` pone `coreVersion 13.351`, `systemId CoC7`, `systemVersion 8.15`.

### Journals

- `<article class="mtb-page">` con un `<h2>` que hace de título, y `title.show = false`.
- Recuadro de **texto adaptado** (D5): `<aside class="mtb-adaptado" data-original="<página impresa>">…</aside>`. El CSS le da un fondo ligeramente distinto y el rótulo «Texto adaptado». Cada recuadro se anota en `02-staging/A07-journals/ADAPTACIONES.md`.
- Enlaces: `@UUID[Compendium.malos-tiempos-para-la-brujeria.<compendio>.<Tipo>.<id>]{texto}`.

### Adventure

Foundry V13 guarda el Adventure en **una sola fila** (`!adventures!<id>`), con sus actores, journals, objetos, escenas, tablas y carpetas dentro, sin filas incrustadas. Se ha comprobado en el pack `en-books` del Starter Set premium. Mientras los demás compendios no tengan contenido, `aventura` queda vacío. Al montar el Adventure, en T13, se ampliará `tools/packs.mjs` para generarlo desde los otros compendios con la clave `mtb:adventure:malos-tiempos-para-la-brujeria` (id `9571fbc9754b748e`), de modo que nunca se edite a mano.

## Flujo de trabajo

1. Editar `src/packs/…`. Codex entrega en `02-staging/<ID>/` y Claude lo integra.
2. `node tools/packs.mjs build --strict`. Requiere `classic-level` 2.0.0, que se resuelve desde `project_developement/node_modules`.
3. Para traer cambios hechos en Foundry: `node tools/packs.mjs unpack <compendio> [dir]`.
4. Ids nuevos: añadirlos al inventario (o a `claves-base.txt`) y ejecutar `python -I -X utf8 02-staging/A02-ids/build_ids.py`.

## Pruebas

- Compilador: fixture de un journal con página y enlace. Pasa `build --strict`, el viaje de ida y vuelta con `unpack` deja el documento idéntico, y `--strict` falla con un enlace roto o con un id que no sale de la clave. Ver `03-coordinacion/PRUEBAS.md`.
- Banco: no hay. Se prueba en la V13 de la Raspberry, mundo `malos-tiempos-para-la-brujeria`, y solo se escribe allí con el mundo cerrado comprobado en el mismo comando (`/v13/api/status` con `"active":false`).

## Versiones y publicación

- 0.x mientras se construye; 1.0.0 al cerrar con la auditoría (T14).
- Al cambiar de versión: `module.json` (`version` y `download`) y `CHANGELOG.md`; después, `build`.
- Repo **público** `Ellyjah/malos-tiempos-para-la-brujeria` (D1): antes de cada push se repasan el árbol y el diff. No se suben los PDF, el staging ni nada de `03-coordinacion`.
- Cada copia (al cerrar una fase o tras un cambio significativo) lleva commit, etiqueta `vX.Y.Z` y **release nueva** con el ZIP y el `module.json`. El ZIP sale del árbol git de la etiqueta, con la carpeta `malos-tiempos-para-la-brujeria/` como raíz, y no lleva `src/`, `tools/` ni este archivo.
- Tres copias (PLAN A.9): GitHub, `malos tiempos/releases/` (ZIP con SHA-256) y Raspberry (`Data/modules/`).

## Bitácora

### 2026-12-03 — Esqueleto del módulo (0.1.0) — Claude
- `module.json`, CSS, `.gitignore`, siete compendios vacíos, `tools/packs.mjs` adaptado de Aventuras 2070:
  - prefijo de clave `mtb:`;
  - comprobación del id frente a la clave;
  - soporte de Adventure (fila única), RollTable (`results`) y categorías de journal (V13);
  - `_stats` por defecto;
  - sin catálogo de importación ni carpetas por aventura.
- `02-staging/A02-ids/` con `build_ids.py`, `claves-base.txt` e `ids.json` (1 clave).

### 2026-12-04 — Correcciones de REV-F1 en el compilador — Claude
- `tools/packs.mjs`: filas repetidas, enlaces a incrustados e ids cortos, escritura en temporales, carpetas y `ActorDelta` (REV-F1-09 a REV-F1-12). Probado sobre una copia; ver `03-coordinacion/PRUEBAS.md`.
- `README.md`: enlace a este documento por URL del repositorio (REV-F1-13).
- `ids.json` tiene ahora 206 claves (inventario corregido tras REV-F1 y journals de T06).

## Cómo retomar

1. Leer este documento, `module.json` y `03-coordinacion/ESTADO.md`.
2. `node tools/packs.mjs build --strict` tiene que pasar.
3. Siguiente paso: lo que diga el director. Estado de las tareas en `03-coordinacion/tareas/README.md`.
4. Avisos: no escribir en la Raspberry con el mundo abierto; no cambiar claves publicadas; no subir nada de fuera del paquete al repo público.
