# Cambios

## 1.0.1 — 2026-12-10

- **Sin pistas para los jugadores.** Nada de lo que pueden llegar a ver revela lo que sus personajes aún no saben; esa información pasa a la nota del Guardián, que solo ve el Guardián.
  - Objetos: nombres sin el propietario ni la identidad que se descubre jugando (por ejemplo, «Urna de cobre sellada», «Diario encuadernado en piel» sin autor, «Cuchillo con mango de bronce retorcido», «Retrato de una mujer (1873)»), y descripciones visibles sin ubicaciones ocultas, dueños ni deducciones.
  - Armas: quién las lleva pasa a la nota del Guardián, también en las copias de las fichas.
  - Tokens de tres criaturas con nombre neutro («Fantasma», «Monstruo», «Mujer resucitada»), porque sale en el chat.
  - Ayuda «Aparición en sueños» (antes «Rice aparece en sueños»); la escena de la invocación se llama «La cueva» en la navegación.
- **Corrección automática del mundo:** al cargar el mundo tras actualizar el módulo, el Guardián aplica una vez estos cambios a lo ya importado (objetos, copias en las fichas y en los investigadores, tokens, ayudas y escenas). Solo cambia los campos que conservan el texto anterior, así que las ediciones propias se respetan.

## 1.0.0 — 2026-12-05

- Sistema objetivo CoC7 **9.2**. `module.json` declara la compatibilidad 9.2 y `flags.coc7Model: "9.0"`, para que CoC7 no incluya los compendios de este módulo en su migración. El aviso general de CoC7 aún puede aparecer por el mundo o por otros módulos. Los documentos sin `_stats` se graban con `systemVersion 9.2`.
- Diario del Guardián: 6 journals. Cinco llevan el texto de la aventura (23 páginas) y el sexto es «Mapas y escenas» (19 páginas de imagen). «Los vecinos de Brewster» y «Domingo 21 de octubre de 1928» llevan la edición del director: el texto original de la revista, sin los recuadros de adaptación, con las erratas corregidas. Sin contenido repetido: los encuentros fortuitos y los resultados de la sesión espiritista están solo en sus tablas, y el fracaso del ritual solo en «Lunes».
- PNJ y criaturas: 42 actores con retrato (`assets/retratos/`).
- Armas en las fichas de Carol Tripplet-Smith, Sandy Chase y la familia Watts, las que les da la aventura, con la habilidad en su valor base.
- Objetos: 10 hechizos, 9 tomos, 9 armas y 12 objetos. Los costes fijos de COR seguidos de una nota (Contactar con un perro de Tíndalos, Expulsar al horrendo cazador) van en su campo, y la nota en «Otros». Tablas: encuentros fortuitos, sesión espiritista y clima.
- Estilos de los cuadros «Material externo», «Consejo para el Guardián» y «Conversión a 7ª».
- La tabla de la sesión espiritista da el resultado completo de cada caso.
- Registro de la familia Rice: sin la atribución de la sentencia a los tribunales de Salem, que la aventura no da.
- Ayudas de juego: 12 journals (los seis recortes de prensa, «Rice aparece en sueños», el papel del coche, el cartel de Miriam, la etiqueta de la urna, la hoja arrancada y el registro de los Rice), con estilo de recorte.
- Escenas: 10 mapas (casa Gedney, cueva, ayuntamiento, iglesia, comarca y pueblo), calibrados a 5 pies por casilla sin cuadrícula visible, y 9 escenas de ambientación.
- Los actores se guardan con la hoja bloqueada: en CoC7 9.2, la hoja de PNJ desbloqueada deja vacío el desplegable de habilidad de las armas.
- Ayuntamiento: mapas nuevos de las dos plantas según el plano de la revista, con la habitación secreta tapiada.
- Escenas en dos carpetas con orden manual, «Mapas» e «Imágenes de ambientación», en el orden más probable de visita.
- Muros, puertas y ventanas en los 8 mapas tácticos (294 segmentos).
- Luces en los 8 mapas tácticos (71):
  - casa: rendijas de los tablones, ventanas libres y quinqués apagados;
  - ayuntamiento e iglesia: quinqués y velas que se encienden de noche, cuando se apaga la luz global;
  - cueva: velas tenues junto al altar;
  - cueva de la invocación: además, resplandor rojo del río y tinte rojizo.
- Todas las escenas aparecen en la barra de navegación, en el orden más probable de uso, con fondo negro.
- Journal «Mapas y escenas»: una página de imagen por escena. Los enlaces a escenas de los diarios abren esa imagen en lugar de la configuración de la escena. Los mapas del pueblo (A–J), de la casa Gedney (1–11, cocina, trastero y armario) y del ayuntamiento (1–7) llevan los rótulos de la leyenda en su sitio, y el pie de la imagen la reproduce; el fondo de las escenas no cambia.
- Iconos para todos los objetos sin imagen propia y para los ataques naturales de los actores, de la biblioteca de iconos de Foundry y con un solo estilo, escogidos por su parecido: cartuchos, droga, revista, armas de fuego y hechizos revisados. La biblioteca no tiene revólveres ni escopetas modernas, así que las armas de fuego usan las pistolas y armas largas más parecidas.
- Tokens circulares para los 42 actores (`assets/tokens/`), recortados de su retrato: la cara completa y centrada, con margen; en los grupos, todas las caras. En la familia Watts las cabezas de los hijos tocan el borde del retrato, así que el aro les corta parte del pelo.
- Compendio *Adventure* «Malos tiempos para la brujería», con todo el contenido en carpetas propias y los enlaces apuntando a los documentos importados. Se importa con el asistente (abajo). La importación propia de Foundry desde el compendio también funciona, pero sobrescribe lo que ya esté en el mundo.
- Importador «Preparar Malos tiempos para la brujería», en morado: se abre al Guardián al cargar el mundo y también desde la configuración del módulo o un botón en Ajustes. Importa por partes (diario y ayudas, PNJ y criaturas, objetos, tablas, escenas), dice cuántos documentos hay ya en el mundo y cuántos faltan, y solo crea lo que falta. Reconoce como ya importado lo que tiene el mismo id, la misma clave del módulo o procede del mismo documento de compendio, y nunca modifica lo que ya está en el mundo. Si una copia existente tiene otro id, las referencias de lo nuevo (carpetas, enlaces, tablas) se dirigen a ella antes de crearlo, y avisa si quedan referencias a partes aún sin importar. La ventana se puede redimensionar y desplazar, y los botones de importar quedan siempre a la vista, también en pantallas pequeñas. API en `game.modules.get("malos-tiempos-para-la-brujeria").api`.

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
