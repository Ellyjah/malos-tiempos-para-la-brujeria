# Malos tiempos para la brujería

Módulo de Foundry VTT **V13** para **La llamada de Cthulhu 7ª edición** (sistema CoC7 9.2). Contiene la aventura de Álex de la Iglesia publicada en *RPG Magazine* nº 61. Se escribió para la 6ª edición y aquí se ha adaptado a la 7ª con el *Manual del Guardián* de Edge.

> **Estado: aventura completa.** Diario del Guardián, ayudas de juego, PNJ y criaturas, tomos, hechizos y objetos, tablas y escenas con muros y luces.

## La aventura

Octubre de 1928. Richard Sommersby es un anciano de Boston y no consigue alquilar su mansión del pueblo de Brewster: ningún inquilino aguanta en ella más de una semana. Ofrece 500 dólares a los investigadores si averiguan qué ocurre y limpian la casa de fuerzas maléficas. El último inquilino fue el doctor Charles Gedney, expulsado de la Universidad de Miskatonic en 1915 por unas profanaciones que atribuyó al opio.

Ese mismo año, un temblor de tierra dejó al descubierto la habitación secreta de Elizabeth Rice, quemada por bruja en 1692. Allí apareció su diario. Con él, Gedney prepara la invocación de Nyarlathotep para que le haga inmortal, y el ritual será la noche del lunes 22 de octubre, en una cueva bajo su casa. Pero no tiene los conocimientos necesarios… Los investigadores tienen tres días para descubrir qué esconden la casa, el ayuntamiento, la iglesia y los vecinos de Brewster.

Es una aventura para **tres o cuatro jugadores** sin demasiada experiencia (y sin demasiada moral), con el humor negro característico de su autor.

## Qué incluye

| Contenido | Cantidad |
|---|---|
| **Diario del Guardián** | 6 journals. Cinco llevan el texto de la aventura (23 páginas: guía, Brewster y sus vecinos, la casa Gedney, Elizabeth Rice y los tres días). El sexto es «Mapas y escenas» (19 páginas de imagen). |
| **Ayudas de juego** | 12 journals con estilo de recorte, para compartirlos de uno en uno: seis recortes de prensa, «Rice aparece en sueños», el papel del coche, el cartel de Miriam, la etiqueta de la urna, la hoja arrancada del diario y el registro de la familia Rice. |
| **PNJ y criaturas** | 42 actores (36 PNJ y 6 criaturas) con estadísticas de 7ª, retrato y token. |
| **Objetos** | 40: 10 hechizos, 9 tomos, 9 armas y 12 objetos. |
| **Tablas** | 3 tablas aleatorias: encuentros fortuitos, sesión espiritista y clima. |
| **Escenas** | 19, repartidas en dos carpetas. Hay 10 mapas: la casa Gedney en tres plantas, la cueva, la cueva de la invocación, el ayuntamiento en dos plantas, la iglesia, la comarca y el pueblo. Los 8 mapas tácticos llevan muros, puertas y ventanas (294 segmentos) y 71 luces. Las otras 9 son escenas de ambientación. |
| **Imágenes** | 121 ilustraciones: 19 fondos de escena, 6 mapas rotulados para el Guardián, 42 retratos, 42 tokens, 5 ayudas de juego y 7 objetos. Además hay 19 miniaturas de escena. |
| **Asistente de importación** | Una ventana propia que importa la aventura por partes, sin duplicar contenido y sin sobrescribir los cambios del Guardián (ver abajo). |

Más detalles de la adaptación:

- **Mapas con la leyenda en su sitio.** Los enlaces a escenas de los diarios abren la imagen del mapa, no la configuración de la escena. En el pueblo, la casa Gedney y el ayuntamiento, la imagen lleva las letras o números de la leyenda sobre cada lugar.
- **Conversión a 7ª.** Las características, habilidades, armas, hechizos y tomos están convertidos con las reglas del *Manual del Guardián*. Las decisiones de conversión aparecen en cuadros «Conversión a 7ª».
- **Consejos y material externo.** Cuadros «Consejo para el Guardián» y «Material externo» indican cuándo la aventura remite a otros suplementos.
- **Contenido adaptado.** Los pasajes que no se reproducen van sustituidos por recuadros «Texto adaptado», que citan la página del original.
- **Fichas listas para jugar.** Los actores se guardan con la hoja bloqueada y con las armas que les da la aventura. Las tiradas, pérdidas de Cordura y habilidades del texto son enlaces de CoC7 que se pueden pulsar.

## Instalación

En Foundry, *Instalar módulo* → *URL del manifiesto*:

```
https://github.com/Ellyjah/malos-tiempos-para-la-brujeria/releases/latest/download/module.json
```

No depende de ningún otro módulo. Si están activos los módulos premium de Chaosium (*Keeper Items* y *Starter Set*), las criaturas, los tomos y los hechizos copiados indican cuál es su equivalente.

## Compendios (solo para el Guardián)

| Compendio | Contenido |
|---|---|
| Malos tiempos para la brujería (Adventure) | toda la aventura; se importa con el asistente (ver abajo) |
| 01 · Diario del Guardián | el texto de la aventura, adaptado a 7ª, y «Mapas y escenas» |
| 02 · Ayudas de juego | una por journal, para compartirlas de una en una |
| 03 · PNJ y criaturas | |
| 04 · Tomos, hechizos y objetos | |
| 05 · Tablas | encuentros, sesión espiritista y clima |
| 06 · Escenas y mapas | |

Desarrollo: [DESARROLLO.md](https://github.com/Ellyjah/malos-tiempos-para-la-brujeria/blob/main/DESARROLLO.md) (en el repositorio; no va en el ZIP).

## Importar la aventura

Al cargar el mundo, el Guardián ve la ventana «Preparar Malos tiempos para la brujería». También se abre desde la configuración del módulo o con el botón «Preparar Malos tiempos» de la pestaña Ajustes. Marca las partes que quieras y pulsa «Importar selección»: solo se crea lo que falta en el mundo, sin duplicar nada y sin modificar lo que ya está, así que tus cambios se conservan.

Por eso mismo, el asistente no pone al día lo que ya importaste de una versión anterior: los journals, fichas y escenas que ya estén en el mundo se quedan como estaban, con sus enlaces de entonces, y solo se añade lo nuevo (por ejemplo, «Mapas y escenas»). Para tener la versión nueva de algo, borra del mundo ese documento (o todo el contenido del módulo) y vuelve a importar.

Foundry también ofrece su importación propia: abrir el compendio *Adventure* y pulsar «Importar aventura». Esa vía **sobrescribe** con la versión del módulo los documentos que ya estén en el mundo (avisa antes). Úsala solo en un mundo sin cambios en la aventura.
