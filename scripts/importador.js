// Malos tiempos para la brujería · importador «Preparar Malos tiempos» (calcado de los de Edgerunners, API V13).
// Importa el Adventure del compendio por partes y SOLO crea lo que falta: un documento cuenta como ya importado si en el
// mundo hay uno con el mismo id, con la misma clave del módulo (flags.malos-tiempos-source.key) o que procede del mismo
// documento de compendio. Nunca actualiza ni reescribe lo que ya está en el mundo (REV-F5-06): las referencias de lo nuevo a
// copias existentes con otro id se traducen en memoria antes de crearlo (REV-F5-07).
const ID = 'malos-tiempos-para-la-brujeria', SOURCE = 'malos-tiempos-source', PACK = `${ID}.aventura`;
const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

// Una parte por tipo de contenido del Adventure. Las carpetas se importan con la parte de su tipo.
const PARTS = [
  { id: 'journal', doc: 'JournalEntry', label: 'Diario del Guardián y ayudas de juego', hint: 'Los capítulos de la aventura, las ayudas para los jugadores y los apéndices.' },
  { id: 'actors', doc: 'Actor', label: 'PNJ y criaturas', hint: 'Fichas de CoC7 con sus habilidades, armas, hechizos y tokens.' },
  { id: 'items', doc: 'Item', label: 'Tomos, hechizos y objetos', hint: 'Los Mitos, los hechizos y el equipo que aparece en la aventura.' },
  { id: 'tables', doc: 'RollTable', label: 'Tablas', hint: 'El tiempo en Brewster, los encuentros y la sesión de espiritismo.' },
  { id: 'scenes', doc: 'Scene', label: 'Escenas y mapas', hint: 'Mapas y escenas de ambientación, en la barra de navegación sin activar.' }
];
let importing = false;

async function adventure() {
  const pack = game.packs.get(PACK);
  const [index] = await pack.getIndex();
  return index ? pack.getDocument(index._id) : null;
}

// Documento del mundo que ya corresponde a un documento del Adventure (o undefined).
function findImported(collection, data) {
  const key = data.flags?.[SOURCE]?.key;
  return collection.get(data._id) ?? collection.find((d) => (key && d.flags?.[SOURCE]?.module === ID && d.flags[SOURCE].key === key)
    || [d._stats?.compendiumSource, d.flags?.core?.sourceId].some((u) => typeof u === 'string' && u.startsWith(`Compendium.${ID}.`) && u.endsWith(`.${data._id}`)));
}

export async function getImportStatus() {
  if (!game.user.isGM) throw Error('Solo el Guardián puede preparar la aventura.');
  const adv = await adventure();
  if (!adv) throw Error('No se encuentra la aventura en el compendio del módulo.');
  const parts = {};
  for (const p of PARTS) {
    const collection = game.collections.get(p.doc), docs = adv[p.id].contents ?? [...adv[p.id]];
    const total = docs.length, existing = docs.filter((d) => findImported(collection, d)).length, missing = total - existing;
    const complete = missing === 0, partial = existing > 0 && !complete;
    parts[p.id] = { total, existing, missing, complete, partial,
      statusLabel: `${complete ? 'Completo' : partial ? 'Parcial' : 'Sin importar'} · ${existing}/${total} documentos${missing ? ` · ${missing === 1 ? 'falta 1' : `faltan ${missing}`}` : ''}` };
  }
  return parts;
}

const FIELDS = [['folders', 'Folder'], ...PARTS.map((p) => [p.id, p.doc])];

// REV-F5-07 y REV-F6-01: correspondencia entre los ids del Adventure y lo que hay en el mundo. map: ids que ya están en el
// mundo con otro id (documentos reconocidos por clave o procedencia y sus páginas, emparejadas por id, clave del módulo o
// nombre). disponibles: ids que tendrán destino tras importar (presentes, reconocidos o que se van a crear). Las páginas
// de un diario reconocido se comprueban siempre, aunque el diario conserve su id: una página borrada no cuenta.
function correspondencias(source, toCreate) {
  const map = new Map(), disponibles = new Set();
  for (const [field, doc] of FIELDS) {
    const collection = game.collections.get(doc);
    for (const d of source[field]) {
      const paginas = doc === 'JournalEntry' ? d.pages ?? [] : [];
      const w = findImported(collection, d);
      if (!w) {
        if (toCreate[doc]?.includes(d)) [d._id, ...paginas.map((p) => p._id)].forEach((x) => disponibles.add(x));
        continue;
      }
      disponibles.add(d._id);
      if (w.id !== d._id) map.set(d._id, w.id);
      for (const p of paginas) {
        const key = p.flags?.[SOURCE]?.key;
        const wp = w.pages.get(p._id) ?? w.pages.find((x) => (key && x.flags?.[SOURCE]?.key === key) || x.name === p.name);
        if (!wp) continue;
        disponibles.add(p._id);
        if (wp.id !== p._id) map.set(p._id, wp.id);
      }
    }
  }
  return { map, disponibles };
}

// REV-F6-02: solo se traducen ids en posiciones de referencia: UUID del mundo (no los de compendio) y campos que guardan
// un id (carpeta, diario y página de escenas y notas, actor de los tokens, documento de los resultados de tabla).
const UUID = /(Compendium\.[\w-]+\.[\w-]+\.)?\b(JournalEntry|Actor|Item|RollTable|Scene|Folder)\.([A-Za-z0-9]{16})(\.JournalEntryPage\.([A-Za-z0-9]{16}))?/g;
const CAMPO = /("(?:folder|journal|journalEntryPage|entryId|pageId|documentId|actorId)":")([A-Za-z0-9]{16})"/g;
function referencias(txt, f) {
  txt = txt.replace(UUID, (m, comp, tipo, id, sub, pid) => comp ? m : `${tipo}.${f(id)}${sub ? `.JournalEntryPage.${f(pid)}` : ''}`);
  return txt.replace(CAMPO, (m, campo, id) => `${campo}${f(id)}"`);
}

export async function importAdventure({ parts = PARTS.map((p) => p.id) } = {}) {
  if (!game.user.isGM) throw Error('Solo el Guardián puede preparar la aventura.');
  if (importing) throw Error('Hay una importación en curso.');
  parts = [...new Set(parts)];
  if (!parts.length || parts.some((id) => !PARTS.some((p) => p.id === id))) throw Error('Selecciona al menos una parte válida.');
  importing = true;
  try {
    const adv = await adventure();
    if (!adv) throw Error('No se encuentra la aventura en el compendio del módulo.');
    const docTypes = new Set(PARTS.filter((p) => parts.includes(p.id)).map((p) => p.doc));
    const source = adv.toObject(), toCreate = {}, preserved = {};
    let documentCount = 0;
    // Carpetas primero (los documentos las referencian), luego el contenido; cada lista sin lo que ya está en el mundo.
    // REV-F5-06: nunca se actualiza ni se reescribe nada del mundo; solo se crean documentos nuevos.
    for (const [field, doc] of FIELDS.filter(([f, d]) => f === 'folders' || docTypes.has(d))) {
      const collection = game.collections.get(doc);
      let list = source[field];
      if (field === 'folders') list = list.filter((f) => docTypes.has(f.type));
      const create = list.filter((d) => !findImported(collection, d));
      if (list.length - create.length) preserved[doc] = list.length - create.length;
      if (doc === 'Scene') for (const s of create) { s.active = false; s.navigation = true; }
      if (create.length) { toCreate[doc] = create; documentCount += create.length; }
    }

    // Referencias de lo nuevo: a la copia del mundo si tiene otro id; las que apuntan a algo que ni está ni se crea se cuentan.
    const { map, disponibles } = correspondencias(source, toCreate);
    const todos = new Set();
    for (const [field, doc] of FIELDS) for (const d of source[field]) {
      todos.add(d._id);
      if (doc === 'JournalEntry') for (const p of d.pages ?? []) todos.add(p._id);
    }
    const sinDestino = new Set();
    for (const [doc, list] of Object.entries(toCreate)) {
      toCreate[doc] = list.map((d) => JSON.parse(referencias(JSON.stringify(d), (id) => {
        if (todos.has(id) && !disponibles.has(id) && id !== d._id) sinDestino.add(id);
        return map.get(id) ?? id;
      })));
    }

    const created = documentCount ? (await adv.importContent({ toCreate, toUpdate: {}, documentCount })).created : {};
    await ui.sidebar.render();
    return { created: Object.fromEntries(Object.entries(created).map(([k, v]) => [k, v.length])), preserved, remapped: map.size, unresolved: sinDestino.size };
  } finally { importing = false; }
}

const NOMBRES = { Folder: 'carpetas', JournalEntry: 'journals', Actor: 'actores', Item: 'objetos', RollTable: 'tablas', Scene: 'escenas' };
const resumen = (o) => Object.entries(o).map(([k, v]) => `${v} ${NOMBRES[k] ?? k}`).join(', ') || 'nada';

export class Preparacion extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: 'mtb-preparacion', tag: 'form', classes: ['mtb-prep'],
    window: { title: 'Preparar Malos tiempos para la brujería', icon: 'fas fa-book-skull', resizable: true },
    position: { width: 540, height: 'auto' },
    form: { handler: Preparacion.#onSubmit, closeOnSubmit: false, submitOnChange: false },
    actions: { all: Preparacion.#all, none: Preparacion.#none, later: Preparacion.#later }
  };
  static PARTS = { form: { template: `modules/${ID}/templates/preparacion.hbs` } };

  async _prepareContext() {
    const status = await getImportStatus();
    return { parts: PARTS.map((p) => ({ ...p, ...status[p.id], checked: !status[p.id].complete })), showOnStart: game.settings.get(ID, 'showOnStart') };
  }
  static #all() { this.element.querySelectorAll('input[name^="parts."]').forEach((i) => { i.checked = true; }); }
  static #none() { this.element.querySelectorAll('input[name^="parts."]').forEach((i) => { i.checked = false; }); }
  static async #later() {
    if (this.element.querySelector('input[name="hideOnStart"]')?.checked) await game.settings.set(ID, 'showOnStart', false);
    this.close();
  }
  static async #onSubmit(_event, form, formData) {
    const data = formData.object, parts = PARTS.map((p) => p.id).filter((id) => data[`parts.${id}`]);
    if (!parts.length) { ui.notifications.warn('Marca al menos una parte para importar.'); return; }
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true; button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Importando…';
    try {
      const r = await importAdventure({ parts });
      await game.settings.set(ID, 'showOnStart', false);
      ui.notifications.info(`Malos tiempos: creados ${resumen(r.created)}; ya estaban ${resumen(r.preserved)}.`);
      if (r.unresolved) ui.notifications.warn(`Malos tiempos: ${r.unresolved} referencias de lo importado apuntan a partes que aún no están en el mundo. Importa el resto para que funcionen.`, { permanent: true });
      this.close();
    } catch (e) {
      ui.notifications.error(e.message); console.error(ID, e);
      button.disabled = false; button.innerHTML = '<i class="fas fa-file-import"></i> Importar selección';
    }
  }
}

export function openPreparation() { if (game.user.isGM) return new Preparacion().render({ force: true }); }

// Una vez por versión del módulo: corrige en lo ya importado los campos de correcciones.json ([antes, después]) que sigan con
// el texto de antes, así no se pisa lo que haya editado el Guardián. Objetos del mundo y de los actores (también los de los
// investigadores), copias en las fichas («<actor>/<id>»), tokens de los actores, ayudas y escenas.
async function corregirMundo() {
  const C = await (await fetch(`modules/${ID}/scripts/correcciones.json`)).json();
  const key = (d) => d?.flags?.[SOURCE]?.key;
  const fix = (d, k) => {
    const u = {};
    for (const [p, [a, b]] of Object.entries(C[k] ?? {})) if (foundry.utils.getProperty(d, p) === a) u[p] = b;
    return Object.keys(u).length ? d.update(u) : null;
  };
  for (const d of [...game.items, ...game.journal, ...game.scenes]) await fix(d, key(d));
  for (const a of game.actors) {
    await fix(a, key(a));
    for (const i of a.items) await fix(i, key(i) ?? `${key(a)}/${i.id}`);
  }
  for (const s of game.scenes) for (const t of s.tokens) {
    const [a, b] = C[key(game.actors.get(t.actorId))]?.['prototypeToken.name'] ?? [];
    if (a && t.name === a) await t.update({ name: b });
  }
}

Hooks.once('init', () => {
  game.settings.register(ID, 'showOnStart', { name: 'Mostrar el importador al iniciar', hint: 'Abre al Guardián la ventana «Preparar Malos tiempos para la brujería» al cargar el mundo. Se desmarca al importar o al pedir que no vuelva a mostrarse, y se vuelve a marcar si se desactiva el módulo.', scope: 'world', config: true, type: Boolean, default: true });
  game.settings.register(ID, 'corregido', { scope: 'world', config: false, type: String, default: '' });
  game.settings.registerMenu(ID, 'preparacion', { name: 'Preparar Malos tiempos para la brujería', label: 'Abrir el importador', hint: 'Elige qué partes de la aventura importar al mundo. Solo crea lo que falta.', icon: 'fas fa-book-skull', type: Preparacion, restricted: true });
});

Hooks.once('ready', async () => {
  game.modules.get(ID).api = Object.freeze({ openPreparation, importAdventure, getImportStatus, parts: PARTS.map((p) => p.id) });
  if (!game.user.isGM || game.user !== game.users.activeGM) return;
  const version = game.modules.get(ID).version;
  if (game.settings.get(ID, 'corregido') !== version) {
    await corregirMundo();
    await game.settings.set(ID, 'corregido', version);
  }
  if (game.settings.get(ID, 'showOnStart')) openPreparation();
});

Hooks.on('renderSettings', (_app, html) => {
  if (!game.user.isGM) return;
  const root = html instanceof HTMLElement ? html : html[0];
  if (!root || root.querySelector('[data-mtb-preparar]')) return;
  const button = document.createElement('button');
  button.type = 'button'; button.dataset.mtbPreparar = 'true';
  button.innerHTML = '<i class="fas fa-book-skull"></i> Preparar Malos tiempos';
  button.addEventListener('click', openPreparation);
  root.querySelector('section.settings')?.append(button);
});

// Si el Guardián desactiva el módulo, la ventana vuelve a ofrecerse al reactivarlo.
Hooks.on('updateSetting', (setting) => {
  if (setting.key !== 'core.moduleConfiguration' || game.user !== game.users.activeGM) return;
  if (game.settings.get('core', 'moduleConfiguration')?.[ID] === false) game.settings.set(ID, 'showOnStart', true);
});
