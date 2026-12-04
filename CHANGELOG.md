# Cambios

## 0.1.1 — 2026-12-04

- Compilador `tools/packs.mjs`, corregido tras la auditoría REV-F1:
  - rechaza dos filas con la misma clave;
  - comprueba los enlaces propios completos, también a páginas y otros documentos incrustados, y los ids cortos;
  - valida todo antes de escribir y escribe en carpetas temporales, de modo que un fallo deja intactos los compendios anteriores;
  - conserva las carpetas de los compendios (`_folders.json`) y el `delta` de los tokens no vinculados.
- `README.md` enlaza la guía de desarrollo por la URL del repositorio, porque la guía no va en el ZIP.
- Compendios todavía vacíos.

## 0.1.0 — 2026-12-03

- Esqueleto del módulo (T04): `module.json` para V13 y CoC7 8.15 sin dependencias, siete compendios vacíos solo para el Guardián (aventura, diario del Guardián, ayudas, PNJ y criaturas, objetos, tablas y escenas) en una carpeta de compendios propia, estilos `mtb-page` y `mtb-adaptado`, y compilador `tools/packs.mjs` (fuente JSON → LevelDB).
