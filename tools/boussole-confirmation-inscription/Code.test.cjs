// Local test of the registration confirmations: simulated Gmail and Notion, no network, no real message.
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');

const rt = (t) => ({ type: 'rich_text', rich_text: t ? [{ plain_text: t }] : [] });
const TEMPLATE = {
  Objet: rt('Votre inscription à l’atelier du «jour» est enregistrée'),
  Corps: rt('Bonjour «prénom»,\n\nAtelier :\n«atelier»\n\nQuand : «date»\nOù : «lieu»\nAdresse : «adresse»\n\n«infos»\n\nÀ bientôt'),
};
const atelier = (extra = {}) => ({
  Titre: { type: 'title', title: [{ plain_text: 'Cinéma — 11 janvier' }] },
  Statut: { select: { name: 'Publié' } },
  Date: { date: { start: '2027-01-11T18:00:00.000Z', end: '2027-01-11T21:00:00.000Z' } },
  Lieu: rt('Maison des Arts du Grütli'),
  Adresse: rt('16, rue du Général Dufour'),
  'Infos pratiques': rt('Gratuit.\nAucun matériel.'),
  ...extra,
});
const row = (id, extra = {}) => ({
  id,
  properties: {
    Email: { type: 'email', email: 'a@example.com' },
    'Prénom': rt('Ada'),
    Atelier: { relation: [{ id: 'atelier-1' }] },
    ...extra,
  },
});

function load({ rows = [], page = atelier(), template = TEMPLATE, failSend = false, failSentPatch = false, failQuery = false, since = '2026-12-10T12:00:00.000Z' } = {}) {
  const sent = [], patches = [], queries = [], triggers = [], logs = [];
  const store = { NOTION_TOKEN: 't', ...(since ? { CONFIRMATIONS_SINCE: since } : {}) };
  const reply = (code, data) => ({ getResponseCode: () => code, getContentText: () => JSON.stringify(data) });
  const lock = { tryLock: () => true, releaseLock() {} };
  const context = {
    console: { log: (line) => logs.push(line) },
    LockService: { getScriptLock: () => lock },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => store[k] ?? null, setProperty: (k, v) => { store[k] = v; } }) },
    ScriptApp: {
      getProjectTriggers: () => [],
      deleteTrigger() {},
      newTrigger: (name) => ({ timeBased: () => ({ everyMinutes: (n) => ({ create: () => triggers.push([name, n]) }) }) }),
    },
    GmailApp: { sendEmail: (...args) => { if (failSend) throw new Error('refused'); sent.push(args); } },
    Utilities: {
      formatDate: (date, timeZone) => {
        const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date).map((p) => [p.type, p.value]));
        return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
      },
    },
    UrlFetchApp: {
      fetch: (url, options) => {
        const apiPath = url.replace('https://api.notion.com/v1', '');
        if (options.method === 'get') {
          return reply(200, { properties: apiPath.includes('43251168') ? template : page });
        }
        const body = JSON.parse(options.payload);
        if (options.method === 'patch') {
          const state = body.properties.Confirmation.select.name;
          if (failSentPatch && state === 'Envoyée') return reply(500, {});
          patches.push([apiPath.replace('/pages/', ''), state, Boolean(body.properties['Confirmation envoyée le'])]);
          return reply(200, {});
        }
        queries.push([apiPath, body]);
        if (failQuery) return reply(404, {});
        return reply(200, { results: apiPath.includes('793208d0') ? rows : [], has_more: false });
      },
    },
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'Code.gs'), 'utf8'), context);
  return { context, sent, patches, queries, triggers, store, logs };
}

function run(options) {
  const world = load(options);
  try { world.context.sendRegistrationConfirmations(); } catch (error) { world.error = error; }
  return world;
}

// One complete message, marked before it leaves, with Geneva time.
let world = run({ rows: [row('1')] });
assert.strictEqual(world.sent.length, 1);
const [recipient, subject, body, options] = world.sent[0];
assert.strictEqual(recipient, 'a@example.com');
assert.strictEqual(subject, 'Votre inscription à l’atelier du 11 janvier 2027 est enregistrée');
const [text, links] = body.split('\n\nAjouter à mon agenda\n');
assert.strictEqual(text, 'Bonjour Ada,\n\nAtelier :\nCinéma — 11 janvier\n\nQuand : lundi 11 janvier 2027, de 19h00 à 22h00\nOù : Maison des Arts du Grütli\nAdresse : 16, rue du Général Dufour\n\nGratuit.\nAucun matériel.\n\nÀ bientôt');
assert.strictEqual(options.name, 'Ulrich Fischer');

// Calendar links: Geneva time in Google, the workshop file on the API, both in text and in HTML.
const [google, file] = links.split('\n').map((line) => line.slice(line.indexOf('https://')));
const query = new URL(google).searchParams;
assert.strictEqual(query.get('dates'), '20270111T190000/20270111T220000');
assert.strictEqual(query.get('ctz'), 'Europe/Zurich');
assert.strictEqual(query.get('text'), 'Cinéma — 11 janvier');
assert.strictEqual(query.get('location'), 'Maison des Arts du Grütli, 16, rue du Général Dufour');
assert.strictEqual(query.get('details'), 'Gratuit.\nAucun matériel.');
assert.strictEqual(file, 'https://api.boussole-culture-recherche.memoways.com/api/ateliers/atelier-1/calendrier.ics');
assert(options.htmlBody.includes(`href="${google.replace(/&/g, '&amp;')}"`) && options.htmlBody.includes(`href="${file}"`));
assert(options.htmlBody.includes('Bonjour Ada,<br><br>Atelier :') && options.htmlBody.includes('>Google Agenda</a>'));
// What the workshop page contains never becomes markup.
const hostile = run({ rows: [row('1')], page: atelier({ Lieu: rt('<b>"A&B"</b>') }) }).sent[0][3].htmlBody;
assert(hostile.includes('&lt;b&gt;&quot;A&amp;B&quot;&lt;/b&gt;') && !hostile.includes('<b>'));
assert.deepStrictEqual(world.patches, [['1', 'Envoi en cours', false], ['1', 'Envoyée', true]]);
const filter = JSON.stringify(world.queries[0][1].filter);
for (const part of ['Inscrit', '"Consentement"', '"Confirmation"', '2026-12-10T12:00:00.000Z']) assert(filter.includes(part), part);

// Empty or link-like first name, and empty workshop fields.
for (const name of ['', 'voir http://x.example', 'evil.com, vite', 'a'.repeat(41)]) {
  world = run({ rows: [row('1', { 'Prénom': rt(name) })], page: atelier({ Lieu: rt(''), 'Infos pratiques': rt('') }) });
  const text = world.sent[0][2];
  assert(text.startsWith('Bonjour,\n'), name);
  assert(!text.includes('Où :') && !text.includes('\n\n\n') && !text.includes('«'), name);
}
assert(run({ rows: [row('1', { 'Prénom': rt('J.-P.') })] }).sent[0][2].startsWith('Bonjour J.-P.,'));

// Date alone, and first day of a month.
world = run({ rows: [row('1')], page: atelier({ Date: { date: { start: '2027-02-01' } } }) });
assert(world.sent[0][2].includes('Quand : lundi 1er février 2027\n'));
assert(world.sent[0][2].includes('dates=20270201%2F20270202&'));

// Nothing leaves: bad address, cancelled workshop.
for (const options of [
  { rows: [row('1', { Email: { type: 'email', email: 'a@example.com, b@example.com' } })] },
  { rows: [row('1')], page: atelier({ Statut: { select: { name: 'Annulé' } } }) },
]) {
  world = run(options);
  assert.strictEqual(world.sent.length, 0);
  assert.deepStrictEqual(world.patches, [['1', 'Erreur', false]]);
}

// Gmail refuses: marked "Erreur". Notion fails after the send: stays "Envoi en cours", never resent.
assert.deepStrictEqual(run({ rows: [row('1')], failSend: true }).patches.map((p) => p[1]), ['Envoi en cours', 'Erreur']);
world = run({ rows: [row('1'), row('2')], failSentPatch: true });
assert.strictEqual(world.sent.length, 2);
assert.deepStrictEqual(world.patches.map((p) => p[1]), ['Envoi en cours', 'Envoi en cours']);
assert(world.error);

// A broken template touches no row.
world = run({ rows: [row('1')], template: { Objet: rt('Objet'), Corps: rt('Bonjour «prenom»') } });
assert(world.error && world.sent.length === 0 && world.patches.length === 0);

// Off until installed.
world = run({ rows: [row('1')], since: null });
assert(world.sent.length === 0 && world.queries.length === 0);

// Installing sends nothing, keeps the first start date, and stops if a database is out of reach.
world = load({ since: null });
world.context.installConfirmations();
assert.deepStrictEqual(world.triggers, [['sendRegistrationConfirmations', 1]]);
assert(world.store.CONFIRMATIONS_SINCE.endsWith(':00.000Z'));
assert.strictEqual(world.sent.length, 0);
world = load({});
world.context.installConfirmations();
assert.strictEqual(world.store.CONFIRMATIONS_SINCE, '2026-12-10T12:00:00.000Z');
world = load({ since: null, failQuery: true });
assert.throws(() => world.context.installConfirmations());
assert(world.triggers.length === 0 && !world.store.CONFIRMATIONS_SINCE);

// The log never names a person.
assert(!run({ rows: [row('1')], failSend: true }).logs.join(' ').match(/Ada|example\.com/));

console.log('all confirmation cases pass');
