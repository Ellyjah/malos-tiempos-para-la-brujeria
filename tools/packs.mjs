// Malos tiempos para la brujería (T04, Claude Code, 2026-12-03). Adaptado de tools/packs.mjs de Aventuras 2070.
// Fuente editable → compendios de Foundry V13 (LevelDB).
//
//   node tools/packs.mjs build [--strict]          compila src/packs/* en packs/*
//   node tools/packs.mjs unpack <compendio> [dir]  vuelca packs/<compendio> (o el LevelDB de dir) a src/packs/<compendio>
//
// Fuente: src/packs/<compendio>/<archivo>.json, un documento de primer nivel por archivo, con sus documentos
// incrustados anidados (páginas, resultados, objetos, efectos, muros…), como los da toObject() en Foundry.
// Cada documento lleva flags["malos-tiempos-source"] = {module, key, …}: la clave (mtb:<tipo>:<nombre>) es su identidad
// y su id es sha1(clave)[0:16], publicado en 02-staging/A02-ids/ids.json.
// Requiere classic-level 2.0.0 (está en project_developement/node_modules).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {ClassicLevel} from 'classic-level';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const MODULE = 'malos-tiempos-para-la-brujeria', SOURCE = 'malos-tiempos-source';
export const PACKS = {
  aventura: 'Adventure', 'diario-guardian': 'JournalEntry', ayudas: 'JournalEntry',
  actores: 'Actor', objetos: 'Item', tablas: 'RollTable', escenas: 'Scene'
};
const COLLECTION = {Adventure: 'adventures', JournalEntry: 'journal', Actor: 'actors', Item: 'items', RollTable: 'tables', Scene: 'scenes'};
// Colecciones incrustadas que Foundry V13 guarda como filas propias en LevelDB.
// El Adventure no tiene ninguna: guarda sus documentos dentro de su propia fila (comprobado en el Starter Set premium).
const TREE = {
  adventures: {},
  journal: {pages: {}, categories: {}},
  actors: {items: {effects: {}}, effects: {}},
  items: {effects: {}},
  tables: {results: {}},
  scenes: {drawings: {}, tokens: {delta: {items: {}, effects: {}}}, lights: {}, notes: {}, sounds: {}, regions: {behaviors: {}}, templates: {}, tiles: {}, walls: {}}
};
// Documentos incrustados únicos (no colecciones): en la fila del padre queda su id (o null), como en la CLI oficial.
const SINGLE = new Set(['delta']);
// Nombre de documento de cada campo incrustado, para construir los UUID de los documentos incrustados.
const EMBEDDED = {
  pages: 'JournalEntryPage', categories: 'JournalEntryCategory', items: 'Item', effects: 'ActiveEffect', results: 'TableResult',
  drawings: 'Drawing', tokens: 'Token', delta: 'ActorDelta', lights: 'AmbientLight', notes: 'Note', sounds: 'AmbientSound',
  regions: 'Region', behaviors: 'RegionBehavior', templates: 'MeasuredTemplate', tiles: 'Tile', walls: 'Wall'
};
const FOLDERS = '_folders.json';
const STATS = {coreVersion: '13.351', systemId: 'CoC7', systemVersion: '8.15'};
const ID = /^[A-Za-z0-9]{16}$/;
const KEY = /^mtb:[a-z0-9-]+:[a-z0-9-]+(:[a-z0-9-]+)*$/;

export const fixedId = key => crypto.createHash('sha1').update(key).digest('hex').slice(0, 16);
export const fileFor = key => key.replace(/[^A-Za-z0-9-]+/g, '_') + '.json';
export const uuidOf = (pack, id) => `Compendium.${MODULE}.${pack}.${PACKS[pack]}.${id}`;

function flatten(collection, doc, parents, tree, rows) {
  if (!ID.test(doc._id ?? '')) throw Error(`Id no válido en ${collection}: ${doc._id} (${doc.name ?? ''})`);
  const row = {...doc};
  if (!parents.length) row._stats = {...STATS, ...(doc._stats ?? {})};
  for (const [field, sub] of Object.entries(tree)) {
    if (SINGLE.has(field)) {
      const child = doc[field];
      if (child && !ID.test(child._id ?? '')) throw Error(`${collection}.${field} sin _id válido en ${doc._id} (${doc.name ?? ''})`);
      row[field] = child ? child._id : null;
      if (child) flatten(`${collection}.${field}`, child, [...parents, doc._id], sub, rows);
      continue;
    }
    const children = doc[field] ?? [];
    row[field] = children.map(child => child._id);
    for (const child of children) flatten(`${collection}.${field}`, child, [...parents, doc._id], sub, rows);
  }
  rows.push([`!${collection}!${[...parents, doc._id].join('.')}`, row]);
}

function nest(map, collection, ids, tree) {
  const row = map.get(`!${collection}!${ids.join('.')}`);
  if (!row) throw Error(`Falta la fila !${collection}!${ids.join('.')}`);
  const doc = structuredClone(row);
  for (const [field, sub] of Object.entries(tree)) {
    if (SINGLE.has(field)) doc[field] = doc[field] ? nest(map, `${collection}.${field}`, [...ids, doc[field]], sub) : null;
    else doc[field] = (doc[field] ?? []).map(id => nest(map, `${collection}.${field}`, [...ids, id], sub));
  }
  return doc;
}

// UUID de un documento y de todos sus incrustados (para comprobar los enlaces propios).
function uuids(base, doc, tree, out) {
  out.set(base, doc.name);
  for (const [field, sub] of Object.entries(tree)) {
    const children = SINGLE.has(field) ? (doc[field] ? [doc[field]] : []) : (doc[field] ?? []);
    for (const child of children) uuids(`${base}.${EMBEDDED[field]}.${child._id}`, child, sub, out);
  }
}

// Lee un compendio LevelDB sobre una copia temporal (abrirlo modifica sus archivos de registro).
export async function readPack(dir, documentName) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mtb-'));
  fs.cpSync(dir, tmp, {recursive: true});
  const db = new ClassicLevel(tmp, {valueEncoding: 'json'});
  const map = new Map();
  try { for await (const [k, v] of db.iterator()) map.set(k, v); } finally { await db.close(); fs.rmSync(tmp, {recursive: true, force: true}); }
  const collection = COLLECTION[documentName], prefix = `!${collection}!`;
  const docs = [...map.keys()].filter(k => k.startsWith(prefix)).map(k => nest(map, collection, [k.slice(prefix.length)], TREE[collection]));
  const folders = [...map.entries()].filter(([k]) => k.startsWith('!folders!')).map(([, v]) => v);
  return {docs, folders};
}

// Filas LevelDB de un compendio. Falla antes de escribir nada si dos filas tienen la misma clave (la segunda borraría la primera).
function packRows(pack, documentName, docs, folders) {
  const rows = [];
  const collection = COLLECTION[documentName];
  for (const doc of docs) flatten(collection, doc, [], TREE[collection], rows);
  for (const folder of folders) {
    if (!ID.test(folder._id ?? '')) throw Error(`${pack}/${FOLDERS}: id de carpeta no válido: ${folder._id} (${folder.name ?? ''})`);
    rows.push([`!folders!${folder._id}`, folder]);
  }
  const seen = new Set();
  for (const [key] of rows) {
    if (seen.has(key)) {
      const [, col, ids] = key.split('!');
      throw Error(`${pack}: fila repetida ${key} (colección ${col}; padre ${ids.split('.').slice(0, -1).join('.') || '—'})`);
    }
    seen.add(key);
  }
  return rows;
}

async function writePack(dir, rows) {
  fs.rmSync(dir, {recursive: true, force: true});
  const db = new ClassicLevel(dir, {valueEncoding: 'json'});
  await db.batch(rows.map(([key, value]) => ({type: 'put', key, value})));
  await db.compactRange('!', '~');
  await db.close();
  return rows.length;
}

const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));
export const writeJson = (file, data) => { fs.mkdirSync(path.dirname(file), {recursive: true}); fs.writeFileSync(file, JSON.stringify(data, null, 1) + '\n'); };

async function build(strict) {
  const keys = new Map(), built = new Map(), report = {};
  const all = [], folders = {};
  for (const pack of Object.keys(PACKS)) {
    const dir = path.join(ROOT, 'src', 'packs', pack);
    const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json') && f !== FOLDERS).sort() : [];
    for (const file of files) all.push([pack, file, readJson(path.join(dir, file))]);
    folders[pack] = fs.existsSync(path.join(dir, FOLDERS)) ? readJson(path.join(dir, FOLDERS)) : [];
  }
  for (const [pack, file, doc] of all) {
    const mark = doc.flags?.[SOURCE];
    if (mark?.module !== MODULE || !KEY.test(mark.key ?? '')) throw Error(`${pack}/${file}: falta flags.${SOURCE} con module y key (mtb:<tipo>:<nombre>)`);
    if (keys.has(mark.key)) throw Error(`Clave repetida ${mark.key}: ${keys.get(mark.key)} y ${pack}/${file}`);
    if (fileFor(mark.key) !== file) throw Error(`${pack}/${file}: el archivo debe llamarse ${fileFor(mark.key)}`);
    if (doc._id !== fixedId(mark.key)) throw Error(`${pack}/${file}: el id debe ser ${fixedId(mark.key)} (sha1 de la clave; ver ids.json)`);
    keys.set(mark.key, `${pack}/${file}`);
    uuids(uuidOf(pack, doc._id), doc, TREE[COLLECTION[PACKS[pack]]], built);
  }
  // Enlaces a documentos de este módulo (también a incrustados) que no existen: ids inventados, cortos o aún no construidos.
  const missing = new Set();
  const re = new RegExp(`Compendium\\.${MODULE}\\.[A-Za-z0-9.-]+`, 'g');
  for (const [pack, file, doc] of all) for (const m of JSON.stringify(doc).matchAll(re)) {
    const uuid = m[0].replace(/\.+$/, '');
    if (!built.has(uuid)) missing.add(`${pack}/${file} → ${uuid}`);
  }
  if (missing.size) {
    console.warn(`Enlaces a documentos que no existen todavía (${missing.size}):\n  ` + [...missing].join('\n  '));
    if (strict) process.exit(1);
  }
  // Se validan todas las filas antes de escribir; se escribe en carpetas temporales y solo al final se sustituyen los compendios.
  const rows = {};
  for (const pack of Object.keys(PACKS)) {
    const docs = all.filter(([p]) => p === pack).map(([, , doc]) => doc);
    rows[pack] = packRows(pack, PACKS[pack], docs, folders[pack]);
    report[pack] = {documents: docs.length, folders: folders[pack].length, rows: rows[pack].length};
  }
  const tmp = pack => path.join(ROOT, 'packs', `.${pack}.tmp`);
  for (const pack of Object.keys(PACKS)) await writePack(tmp(pack), rows[pack]);
  for (const pack of Object.keys(PACKS)) {
    const dir = path.join(ROOT, 'packs', pack);
    fs.rmSync(dir, {recursive: true, force: true});
    fs.renameSync(tmp(pack), dir);
  }
  console.log(JSON.stringify(report));
}

async function unpack(pack, dir) {
  if (!PACKS[pack]) throw Error('Compendio desconocido: ' + pack);
  const {docs, folders} = await readPack(dir ?? path.join(ROOT, 'packs', pack), PACKS[pack]);
  for (const doc of docs) writeJson(path.join(ROOT, 'src', 'packs', pack, fileFor(doc.flags[SOURCE].key)), doc);
  if (folders.length) writeJson(path.join(ROOT, 'src', 'packs', pack, FOLDERS), folders);
  console.log(`${pack}: ${docs.length} documentos, ${folders.length} carpetas`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, ...args] = process.argv.slice(2);
  const run = cmd === 'build' ? build(args.includes('--strict')) : cmd === 'unpack' ? unpack(args[0], args[1]) : Promise.reject(Error('Uso: node tools/packs.mjs build [--strict] | unpack <compendio> [dir]'));
  run.catch(e => { console.error(e.message); process.exit(1); });
}
