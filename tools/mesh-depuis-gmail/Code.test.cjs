const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const path = require('path');

const source = fs.readFileSync(path.join(__dirname, 'Code.gs'), 'utf8');
assert(!source.includes("notion_('delete'"));
assert(!source.includes('sendEmail'));
assert(!source.includes('createLabel'));
assert(!source.includes('ntn_'));
assert(!source.includes('secret_'));
assert(source.includes('17751168-2fc3-8141-bba9-000b1c9494c4'));

function here(value) {
  return JSON.parse(JSON.stringify(value));
}

function load(extra) {
  const ctx = Object.assign({ console: { log() {} } }, extra || {});
  vm.createContext(ctx);
  vm.runInContext(source, ctx);
  return ctx;
}

function properties(initial) {
  const data = Object.assign({}, initial);
  return {
    data,
    getProperty(key) { return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null; },
    setProperty(key, value) { data[key] = String(value); },
  };
}

function message(fields) {
  return {
    getId: () => fields.id,
    getDate: () => fields.date,
    getFrom: () => fields.from || '',
    getTo: () => fields.to || '',
    getCc: () => fields.cc || '',
    getReplyTo: () => fields.replyTo || '',
    getSubject: () => fields.subject || '',
    getPlainBody: () => {
      if (fields.throwBody) throw new Error('illisible');
      return fields.plain || '';
    },
    getAttachments: () => (fields.attachments || []).map((name) => ({ getName: () => name })),
    isDraft: () => !!fields.draft,
  };
}

function gmailThread(id, messages) {
  return { getId: () => id, getMessages: () => messages };
}

const ULRICH = 'Ulrich Fischer <ulrich.fischer@memoways.com>';
const ADA = 'Ada Lovelace <ada@example.com>';
const BEA = 'Bea <bea@example.com>';

function plain(block) {
  const data = block[block.type] || {};
  return (data.rich_text || []).map((part) => part.plain_text || (part.text && part.text.content) || '').join('');
}

function eachContent(blocks, visit) {
  (blocks || []).forEach((block) => {
    const data = block[block.type] || {};
    (data.rich_text || []).forEach((part) => visit(part.text.content, block));
    if (data.children) eachContent(data.children, visit);
  });
}

function notionStore(directory) {
  let seq = 0;
  const children = {};
  const calls = [];
  function nextId() { seq += 1; return 'id-' + seq; }
  function save(block) {
    const id = nextId();
    const type = block.type;
    const data = block[type] || {};
    const stored = {
      id,
      type,
      [type]: {
        rich_text: (data.rich_text || []).map((part) => ({
          type: 'text',
          plain_text: part.text.content,
          text: { content: part.text.content, link: part.text.link || null },
        })),
      },
    };
    children[id] = [];
    (data.children || []).forEach((child) => children[id].push(save(child)));
    return stored;
  }
  function find(id) {
    const lists = Object.keys(children).map((key) => children[key]);
    for (const list of lists) {
      const found = list.find((block) => block.id === id);
      if (found) return found;
    }
    return null;
  }
  Object.keys(directory).forEach((email) => {
    (directory[email].rows || []).forEach((row) => {
      if (!children[row.id]) children[row.id] = [];
    });
  });
  return {
    children,
    calls,
    handle(url, options) {
      const body = options.payload ? JSON.parse(options.payload) : null;
      calls.push({ method: options.method, url, body });
      if (url.includes('/data_sources/') && url.endsWith('/query')) {
        if (!body || !body.filter) return { results: [], has_more: false };
        const email = body.filter.or[0].email.equals;
        const found = directory[email] || { rows: [] };
        return { results: found.rows || [], has_more: !!found.hasMore };
      }
      const child = url.match(/\/blocks\/([^/?]+)\/children/);
      if (child && options.method === 'get') {
        return { results: children[decodeURIComponent(child[1])] || [], has_more: false };
      }
      if (child && options.method === 'patch') {
        const parent = decodeURIComponent(child[1]);
        if (!children[parent]) children[parent] = [];
        const created = (body.children || []).map(save);
        if (body.after) {
          const index = children[parent].findIndex((block) => block.id === body.after);
          const at = index === -1 ? children[parent].length : index + 1;
          children[parent].splice(at, 0, ...created);
        } else {
          children[parent].push(...created);
        }
        return { results: created, has_more: false };
      }
      const block = url.match(/\/blocks\/([^/?]+)$/);
      if (block && options.method === 'patch' && body && body.toggle) {
        const stored = find(decodeURIComponent(block[1]));
        if (!stored) throw new Error('missing block ' + block[1]);
        stored.toggle.rich_text = body.toggle.rich_text.map((part) => ({
          plain_text: part.text.content,
          text: part.text,
        }));
        assert.strictEqual(body.toggle.children, undefined);
        return stored;
      }
      throw new Error('unexpected ' + options.method + ' ' + url);
    },
  };
}

function harness(options) {
  const logs = [];
  const store = notionStore(options.directory || {});
  const searches = [];
  const props = properties(options.properties || { NOTION_TOKEN: 'token', DRY_RUN: 'false' });
  const threads = options.threads || [];
  const ctx = load({
    console: { log(line) { logs.push(String(line)); } },
    PropertiesService: { getScriptProperties: () => props },
    UrlFetchApp: {
      fetch(url, init) {
        const response = store.handle(url, init);
        return { getResponseCode: () => 200, getContentText: () => JSON.stringify(response) };
      },
    },
    GmailApp: {
      search(query, start, max) {
        searches.push({ query, start, max });
        return threads.slice(start, start + max);
      },
      getAliases: () => options.aliases || [],
    },
    Session: { getEffectiveUser: () => ({ getEmail: () => options.account || '' }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
  });
  return { ctx, store, logs, searches, props };
}

function treeText(store, id) {
  return (store.children[id] || []).map((block) => {
    const nested = treeText(store, block.id);
    return plain(block) + (nested ? '\n' + nested : '');
  }).join('\n');
}

function patches(store) {
  return store.calls.filter((call) => call.method === 'patch');
}

const pure = load();
const own = pure.ownAddressSet_([]);
assert.deepStrictEqual(here(pure.extractEmails_('Ada <Ada@Example.com>, Ada <ada@example.com>, Bea <bea@example.org>')),
  ['ada@example.com', 'bea@example.org']);
assert.strictEqual(own['ulrich.fischer@memoways.com'], true);
assert.deepStrictEqual(here(pure.externalAddresses_([
  { from: 'Ulrich.Fischer@Memoways.com', to: ADA, cc: '', replyTo: '' },
  { from: ADA, to: ULRICH, cc: BEA, replyTo: 'Liste <liste@example.com>' },
], own)), ['ada@example.com', 'bea@example.com', 'liste@example.com']);
assert.strictEqual(pure.directionOf_('ulrich.fischer@memoways.com', own), 'envoyé');
assert.strictEqual(pure.directionOf_('ada@example.com', own), 'reçu');

const resolved = pure.resolveAddresses_(['ada@example.com', 'ada.alt@example.com', 'bea@example.com', 'nope@example.com'], (email) => {
  if (email === 'ada@example.com' || email === 'ada.alt@example.com') return { ids: ['page-ada'] };
  if (email === 'bea@example.com') return { ids: ['page-b', 'page-c'] };
  if (email === 'more@example.com') return { ids: ['page-z'], ambiguous: true };
  return { ids: [] };
});
assert.deepStrictEqual(here(resolved.targets), [{ email: 'ada@example.com', pageId: 'page-ada' }]);
assert.strictEqual(resolved.skipped[0].reason, 'plusieurs fiches');
assert.deepStrictEqual(here(resolved.skipped[0].pageIds), ['page-b', 'page-c']);
assert.strictEqual(resolved.skipped[1].reason, 'absente');
assert.strictEqual(pure.resolveAddresses_(['more@example.com'], () => ({ ids: ['page-z'], ambiguous: true })).skipped[0].reason, 'plusieurs fiches');

const older = new Date('2026-12-16T08:00:00Z');
const middle = new Date('2026-12-16T23:30:00Z');
const newer = new Date('2026-12-17T09:00:00Z');
assert.strictEqual(pure.zurichStamp_(middle, true), '17 décembre 2026 à 00:30');
assert.strictEqual(pure.zurichStamp_(new Date('2026-07-16T22:30:00Z'), false), '17 juillet 2026');
const titled = [
  { id: 'm1', date: older, from: ADA, to: ULRICH, subject: 'Re: Bonjour', plain: 'Un' },
  { id: 'm2', date: newer, from: ULRICH, to: 'ada@example.com', subject: 'Fwd: Re: Bonjour', plain: 'Deux' },
];
assert.strictEqual(pure.threadTitle_(titled, own), '17 décembre 2026 · envoyé · Bonjour · 2 messages');
assert.deepStrictEqual(here(pure.selectNewMessages_(titled, ['m2']).map((item) => item.id)), ['m1']);
assert.deepStrictEqual(here(pure.selectNewMessages_(titled, ['m1', 'm2'])), []);
assert.strictEqual(pure.anchorBlockId_({
  messageMarkers: [{ id: 'm2', iso: newer.toISOString(), blockId: 'marker-m2' }],
  linkBlockId: 'link',
  threadMarkerBlockId: 'thread',
}, { date: older }), 'link');
assert.strictEqual(pure.anchorBlockId_({
  messageMarkers: [
    { id: 'm1', iso: older.toISOString(), blockId: 'marker-m1' },
    { id: 'm2', iso: newer.toISOString(), blockId: 'marker-m2' },
  ],
}, { date: newer }), 'marker-m2');

assert.deepStrictEqual(here(pure.splitText_('a'.repeat(2000))), ['a'.repeat(2000)]);
const splitHard = pure.splitText_('a'.repeat(2001));
assert.deepStrictEqual(here(splitHard.map((part) => part.length)), [2000, 1]);
assert.ok(splitHard.every((part) => part.length <= 2000));
assert.deepStrictEqual(here(pure.splitText_('a'.repeat(1500) + '\n' + 'b'.repeat(1500))), ['a'.repeat(1500), 'b'.repeat(1500)]);
const earlyBreak = pure.splitText_('a'.repeat(10) + '\n' + 'b'.repeat(3000));
assert.strictEqual(earlyBreak[0].length, 2000);
assert.ok(earlyBreak.every((part) => part.length <= 2000));

const quoted = [
  'Bonjour Ada,',
  '',
  'Merci pour le message.',
  '',
  '-- ',
  'Ulrich Fischer',
  '',
  'Le lun. 16 déc. 2026 à 10:00, Ada <ada@example.com> a écrit :',
  '> Bonjour Ulrich',
].join('\n');
const parts = pure.splitMessageParts_(quoted);
assert.strictEqual(parts.body, 'Bonjour Ada,\n\nMerci pour le message.');
assert.strictEqual(parts.signature, 'Ulrich Fischer');
assert.ok(parts.quote.startsWith('Le lun. 16 déc. 2026'));
assert.ok(parts.quote.includes('> Bonjour Ulrich'));
const english = pure.splitMessageParts_('Réponse\n\nOn Mon, Dec 16, 2026 at 10:00 AM Ada wrote:\nancien');
assert.strictEqual(english.body, 'Réponse');
assert.ok(english.quote.startsWith('On Mon'));
const trailed = pure.splitMessageParts_('Bonjour\n\n> ligne citée');
assert.strictEqual(trailed.body, 'Bonjour');
assert.strictEqual(trailed.quote, '> ligne citée');
assert.strictEqual(pure.splitMessageParts_('Une ligne -- pas une signature').signature, '');

const longBody = 'Mot '.repeat(1200);
const built = pure.buildMessageBlocks_({
  id: 'm-long',
  date: newer,
  from: ADA,
  to: ULRICH,
  cc: '',
  subject: 'Dossier',
  plain: longBody + '\n\n-- \nSignature longue\n\nLe 1 janvier 2026, Ada a écrit :\n' + ('citation '.repeat(400)),
  attachments: ['contrat.pdf', 'plan.png'],
}, own);
const contents = [];
eachContent(built, (content, block) => {
  assert.ok(content.length <= 2000, 'bloc de ' + content.length);
  contents.push(content + '|' + block.type);
});
assert.ok(contents.some((line) => line.startsWith('Repère du message : m-long')));
assert.ok(contents.some((line) => line.includes('Pièces jointes : contrat.pdf, plan.png')));
assert.ok(!contents.join('\n').includes('BYTES'));
const citation = built.find((block) => block.type === 'toggle' && block.toggle.rich_text[0].text.content === 'Citation');
const signature = built.find((block) => block.type === 'toggle' && block.toggle.rich_text[0].text.content === 'Signature');
assert.ok(citation && signature);
assert.ok(citation.toggle.children[0].paragraph.rich_text[0].text.content.includes('a écrit'));
assert.strictEqual(signature.toggle.children[0].paragraph.rich_text[0].text.content, 'Signature longue');
assert.strictEqual(pure.gmailLabelQuery_('Mesh'), 'Mesh');
assert.strictEqual(pure.gmailLabelQuery_('Suivi Mesh'), '"Suivi Mesh"');

const withProps = load({
  PropertiesService: { getScriptProperties: () => properties({ OWN_ADDRESSES: 'Autre@Example.com', GMAIL_LABEL: 'Suivi Mesh' }) },
  GmailApp: { getAliases: () => ['alias@example.com'] },
  Session: { getEffectiveUser: () => ({ getEmail: () => 'me@example.com' }) },
});
const collected = withProps.collectOwnAddresses_();
['ulrich.fischer@memoways.com', 'autre@example.com', 'alias@example.com', 'me@example.com'].forEach((email) => {
  assert.strictEqual(collected[email], true, email);
});
assert.strictEqual(withProps.gmailQuery_(), 'label:"Suivi Mesh" -in:trash -in:spam');
const dryProps = load({ PropertiesService: { getScriptProperties: () => properties({}) } });
assert.strictEqual(dryProps.dryRunEnabled_(), true);
['false', 'non', '0', 'FALSE'].forEach((value) => {
  const ctx = load({ PropertiesService: { getScriptProperties: () => properties({ DRY_RUN: value }) } });
  assert.strictEqual(ctx.dryRunEnabled_(), false, value);
});

function adaMessage(fields) {
  return message(Object.assign({
    from: ADA,
    to: ULRICH,
    subject: 'Re: Bonjour',
    date: newer,
    plain: 'MESSAGE-INITIAL SECRET-PHRASE-XY',
  }, fields));
}

function runCase(options) {
  const env = harness(options);
  const result = options.preview
    ? env.ctx.previewMeshThreads()
    : env.ctx.syncMeshThreads_(options.inner || { dryRun: options.dryRun === true });
  return Object.assign(env, { result });
}

const first = runCase({
  directory: { 'ada@example.com': { rows: [{ id: 'page-ada' }] } },
  threads: [gmailThread('thread-1', [adaMessage({ id: 'm1', attachments: ['contrat.pdf'] })])],
});
assert.strictEqual(first.result.dryRun, false);
assert.strictEqual(first.result.lines[0], 'Fils lus : 1.');
assert.ok(!first.result.lines.join('\n').includes('SECRET-PHRASE-XY'));
assert.ok(first.logs.join('\n').includes('SECRET-PHRASE-XY') === false);
assert.strictEqual(first.searches[0].query, 'label:Mesh -in:trash -in:spam');
const query = first.store.calls.find((call) => call.url.endsWith('/query'));
assert.ok(query.url.includes('/data_sources/17751168-2fc3-8141-bba9-000b1c9494c4/query'));
assert.deepStrictEqual(query.body.filter, {
  or: [
    { property: 'Primary Email', email: { equals: 'ada@example.com' } },
    { property: 'Secondary Email', email: { equals: 'ada@example.com' } },
  ],
});
assert.ok(!first.store.calls.some((call) => call.url.includes('/pages')));
assert.ok(first.result.lines.some((line) => line.includes('section créée') && line.includes('nouveau volet') && line.includes('17 décembre 2026') && line.includes('reçu') && line.includes('Bonjour')));
const page = first.store.children['page-ada'];
assert.strictEqual(page[0].type, 'heading_2');
assert.strictEqual(plain(page[0]), 'Échanges email');
assert.strictEqual(page[1].type, 'toggle');
const toggleText = treeText(first.store, page[1].id);
assert.ok(toggleText.includes('Repère du fil : thread-1'));
assert.ok(toggleText.includes('Ouvrir dans Gmail'));
assert.ok(toggleText.includes('Repère du message : m1 · '));
assert.ok(toggleText.includes('contrat.pdf'));
assert.ok(toggleText.includes('SECRET-PHRASE-XY'));
assert.ok(!toggleText.includes('BYTES'));
const link = first.store.children[page[1].id].find((block) => plain(block) === 'Ouvrir dans Gmail');
assert.strictEqual(link.paragraph.rich_text[0].text.link.url, 'https://mail.google.com/mail/u/0/#all/thread-1');

const written = patches(first.store).length;
const again = first.ctx.syncMeshThreads_({ dryRun: false });
assert.strictEqual(patches(first.store).length, written);
assert.ok(again.lines.some((line) => line.includes('fil déjà copié')));
assert.strictEqual(treeText(first.store, page[1].id).split('SECRET-PHRASE-XY').length, 2);

first.ctx.GmailApp.search = (query, start, max) => {
  first.searches.push({ query, start, max });
  return [gmailThread('thread-1', [
    adaMessage({ id: 'm0', date: older, plain: 'MESSAGE-ANCIEN' }),
    adaMessage({ id: 'm1', date: middle, plain: 'MESSAGE-INITIAL SECRET-PHRASE-XY' }),
    message({ id: 'm2', date: newer, from: ULRICH, to: 'ada@example.com', subject: 'Re: Bonjour', plain: 'MESSAGE-REPONSE' }),
  ])];
};
const replied = first.ctx.syncMeshThreads_({ dryRun: false });
assert.ok(replied.lines.some((line) => line.includes('2 messages ajoutés')));
const added = patches(first.store).slice(written);
const addedJson = JSON.stringify(added);
assert.ok(addedJson.includes('MESSAGE-ANCIEN'));
assert.ok(addedJson.includes('MESSAGE-REPONSE'));
assert.ok(!addedJson.includes('SECRET-PHRASE-XY'));
const ordered = treeText(first.store, page[1].id);
assert.ok(ordered.indexOf('MESSAGE-ANCIEN') < ordered.indexOf('SECRET-PHRASE-XY'));
assert.ok(ordered.indexOf('SECRET-PHRASE-XY') < ordered.indexOf('MESSAGE-REPONSE'));
assert.ok(ordered.indexOf('Repère du message : m0') < ordered.indexOf('Repère du message : m1'));
assert.ok(ordered.indexOf('Repère du message : m1') < ordered.indexOf('Repère du message : m2'));
assert.ok(plain(page[1]).includes('envoyé'));
assert.ok(plain(page[1]).includes('3 messages'));
const third = first.ctx.syncMeshThreads_({ dryRun: false });
assert.ok(third.lines.some((line) => line.includes('fil déjà copié')));
assert.strictEqual(ordered.split('MESSAGE-REPONSE').length, treeText(first.store, page[1].id).split('MESSAGE-REPONSE').length);

const preserved = harness({
  directory: { 'ada@example.com': { rows: [{ id: 'page-ada' }] } },
  threads: [gmailThread('thread-9', [adaMessage({ id: 'm9', plain: 'Nouveau fil' })])],
});
preserved.store.children['page-ada'].push({
  id: 'note-1',
  type: 'paragraph',
  paragraph: { rich_text: [{ plain_text: 'Note personnelle', text: { content: 'Note personnelle' } }] },
}, {
  id: 'heading-existing',
  type: 'heading_2',
  heading_2: { rich_text: [{ plain_text: 'Échanges email', text: { content: 'Échanges email' } }] },
});
preserved.ctx.syncMeshThreads_({ dryRun: false });
assert.strictEqual(preserved.store.children['page-ada'][0].id, 'note-1');
assert.strictEqual(plain(preserved.store.children['page-ada'][1]), 'Échanges email');
assert.strictEqual(preserved.store.children['page-ada'].filter((block) => plain(block) === 'Échanges email').length, 1);
assert.ok(!preserved.store.calls.some((call) => call.url.includes('note-1') && call.method === 'patch'));
const secondPass = preserved.ctx.syncMeshThreads_({ dryRun: false });
assert.ok(secondPass.lines.some((line) => line.includes('fil déjà copié')));
assert.ok(!secondPass.lines.some((line) => line.includes('section créée')));
assert.ok(preserved.logs.join('\n').includes('nouveau volet'));
assert.ok(!preserved.store.calls.some((call) => call.method === 'delete'));

const ambiguous = runCase({
  directory: { 'ada@example.com': { rows: [{ id: 'page-a' }, { id: 'page-b' }] } },
  threads: [gmailThread('thread-a', [adaMessage({ id: 'ma' })])],
});
assert.strictEqual(patches(ambiguous.store).length, 0);
assert.ok(ambiguous.result.lines.some((line) => line.includes('ada@example.com sur plusieurs fiches (page-a, page-b)')));

const incomplete = runCase({
  directory: { 'ada@example.com': { rows: [{ id: 'page-a' }], hasMore: true } },
  threads: [gmailThread('thread-a', [adaMessage({ id: 'ma' })])],
});
assert.strictEqual(patches(incomplete.store).length, 0);
assert.ok(incomplete.result.lines.some((line) => line.includes('plusieurs fiches')));

const absent = runCase({
  directory: {},
  threads: [gmailThread('thread-z', [adaMessage({ id: 'mz', plain: 'ne pas écrire' })])],
});
assert.strictEqual(patches(absent.store).length, 0);
assert.ok(absent.result.lines.some((line) => line.includes('ada@example.com absente de Mesh')));
assert.ok(!JSON.stringify(absent.store.children).includes('ne pas écrire'));

const mixed = runCase({
  directory: { 'ada@example.com': { rows: [{ id: 'page-ada' }] } },
  threads: [gmailThread('thread-m', [adaMessage({ id: 'mm', cc: BEA, plain: 'pour Ada' })])],
});
assert.strictEqual(patches(mixed.store).length, 1);
assert.ok(mixed.result.lines.some((line) => line.includes('bea@example.com absente de Mesh')));
assert.ok(treeText(mixed.store, 'page-ada').includes('pour Ada'));

const both = runCase({
  directory: {
    'ada@example.com': { rows: [{ id: 'page-ada' }] },
    'bea@example.com': { rows: [{ id: 'page-bea' }] },
  },
  threads: [gmailThread('thread-both', [adaMessage({ id: 'mb', cc: BEA, plain: 'aux deux' })])],
});
assert.ok(treeText(both.store, 'page-ada').includes('Repère du fil : thread-both'));
assert.ok(treeText(both.store, 'page-bea').includes('Repère du fil : thread-both'));
assert.ok(treeText(both.store, 'page-ada').includes('aux deux'));
assert.ok(treeText(both.store, 'page-bea').includes('aux deux'));

const samePage = runCase({
  directory: {
    'ada@example.com': { rows: [{ id: 'page-ada' }] },
    'ada.alt@example.com': { rows: [{ id: 'page-ada' }] },
  },
  threads: [gmailThread('thread-same', [adaMessage({ id: 'ms', cc: 'Ada <ada.alt@example.com>', plain: 'une fiche' })])],
});
assert.strictEqual(patches(samePage.store).length, 1);
assert.strictEqual((samePage.store.children['page-ada'] || []).filter((block) => block.type === 'toggle').length, 1);

const trial = harness({
  properties: { NOTION_TOKEN: 'token', DRY_RUN: 'false' },
  directory: { 'ada@example.com': { rows: [{ id: 'page-ada' }] } },
  threads: [gmailThread('thread-trial', [adaMessage({ id: 'mt', plain: 'essai seulement' })])],
});
const preview = trial.ctx.previewMeshThreads();
assert.strictEqual(preview.dryRun, true);
assert.strictEqual(preview.lines[0], "Mode essai : rien n'est écrit dans Notion.");
assert.ok(preview.lines.some((line) => line.includes('section à créer') && line.includes('à écrire')));
assert.strictEqual(patches(trial.store).length, 0);
assert.ok(!JSON.stringify(trial.store.children['page-ada']).includes('essai seulement'));
assert.strictEqual(trial.props.data.MESH_SEARCH_OFFSET, undefined);
const live = trial.ctx.syncMeshThreads();
assert.ok(live === undefined);
assert.ok(patches(trial.store).length >= 1);
assert.ok(treeText(trial.store, 'page-ada').includes('essai seulement'));

const locked = harness({
  directory: { 'ada@example.com': { rows: [{ id: 'page-ada' }] } },
  threads: [gmailThread('thread-lock', [adaMessage({ id: 'ml' })])],
});
locked.ctx.LockService = { getScriptLock: () => ({ tryLock: () => false, releaseLock() { throw new Error('pas de verrou'); } }) };
locked.ctx.syncMeshThreads();
assert.strictEqual(locked.searches.length, 0);

const labeledOff = harness({
  directory: { 'ada@example.com': { rows: [{ id: 'page-ada' }] } },
  threads: [],
});
labeledOff.store.children['page-ada'].push({
  id: 'keep',
  type: 'paragraph',
  paragraph: { rich_text: [{ plain_text: 'historique déjà écrit', text: { content: 'historique déjà écrit' } }] },
});
const before = JSON.stringify(labeledOff.store.children);
labeledOff.ctx.syncMeshThreads_({ dryRun: false });
assert.strictEqual(JSON.stringify(labeledOff.store.children), before);
assert.strictEqual(patches(labeledOff.store).length, 0);

const drafts = runCase({
  directory: { 'ada@example.com': { rows: [{ id: 'page-ada' }] } },
  threads: [gmailThread('thread-d', [
    adaMessage({ id: 'draft', draft: true, plain: 'BROUILLON' }),
    adaMessage({ id: 'sent', plain: 'PARTI' }),
  ])],
});
assert.ok(treeText(drafts.store, 'page-ada').includes('PARTI'));
assert.ok(!treeText(drafts.store, 'page-ada').includes('BROUILLON'));
assert.ok(!treeText(drafts.store, 'page-ada').includes('Repère du message : draft'));

const unreadable = harness({
  directory: { 'ada@example.com': { rows: [{ id: 'page-ada' }] } },
  threads: [gmailThread('thread-u', [
    adaMessage({ id: 'bad', throwBody: true, plain: 'CACHE' }),
    adaMessage({ id: 'good', plain: 'LISIBLE' }),
  ])],
});
unreadable.ctx.syncMeshThreads_({ dryRun: false });
assert.ok(treeText(unreadable.store, 'page-ada').includes('LISIBLE'));
assert.ok(!treeText(unreadable.store, 'page-ada').includes('Repère du message : bad'));
unreadable.ctx.GmailApp.search = () => [gmailThread('thread-u', [
  adaMessage({ id: 'bad', plain: 'ENFIN-LISIBLE' }),
  adaMessage({ id: 'good', plain: 'LISIBLE' }),
])];
unreadable.ctx.syncMeshThreads_({ dryRun: false });
const unreadText = treeText(unreadable.store, 'page-ada');
assert.ok(unreadText.includes('ENFIN-LISIBLE'));
assert.strictEqual(unreadText.split('LISIBLE').length - 1, 2);

const internal = runCase({
  threads: [gmailThread('thread-i', [message({ id: 'mi', from: ULRICH, to: ULRICH, subject: 'Note', plain: 'moi' })])],
});
assert.strictEqual(patches(internal.store).length, 0);
assert.ok(internal.result.lines.some((line) => line.includes('aucun participant externe')));

const twoThreads = runCase({
  directory: { 'ada@example.com': { rows: [{ id: 'page-ada' }] } },
  threads: [
    gmailThread('thread-new', [adaMessage({ id: 'new', date: newer, subject: 'Récent', plain: 'FIL-RECENT' })]),
    gmailThread('thread-old', [adaMessage({ id: 'old', date: older, subject: 'Ancien', plain: 'FIL-ANCIEN' })]),
  ],
});
const headings = twoThreads.store.children['page-ada'].filter((block) => block.type === 'heading_2');
assert.strictEqual(headings.length, 1);
const toggles = twoThreads.store.children['page-ada'].filter((block) => block.type === 'toggle');
assert.strictEqual(toggles.length, 2);
assert.ok(plain(toggles[0]).includes('Récent'));
assert.ok(plain(toggles[1]).includes('Ancien'));
assert.strictEqual(twoThreads.result.lines.filter((line) => line.includes('section créée')).length, 1);

const rotated = harness({
  threads: Array.from({ length: 30 }, (_, index) => gmailThread('t' + index, [])),
});
rotated.ctx.syncMeshThreads_({ dryRun: false });
assert.deepStrictEqual(rotated.searches.map((call) => call.start), [0]);
assert.strictEqual(rotated.props.data.MESH_SEARCH_OFFSET, '25');
rotated.ctx.syncMeshThreads_({ dryRun: false });
assert.deepStrictEqual(rotated.searches.slice(1).map((call) => [call.start, call.max]), [[25, 25], [0, 5]]);
assert.strictEqual(rotated.props.data.MESH_SEARCH_OFFSET, '0');
assert.strictEqual(patches(rotated.store).length, 0);

const hugeCtx = load();
const huge = hugeCtx.readThread_(gmailThread('huge', [message({
  id: 'mh',
  date: newer,
  from: ADA,
  to: ULRICH,
  subject: 'Long',
  plain: 'A'.repeat(hugeCtx.MAX_MESSAGE_CHARS + 80),
})]));
assert.ok(huge.messages[0].plain.endsWith('(texte tronqué)'));
assert.ok(huge.messages[0].plain.length < hugeCtx.MAX_MESSAGE_CHARS + 80);
eachContent(hugeCtx.buildMessageBlocks_(huge.messages[0], own), (content) => {
  assert.ok(content.length <= 2000);
});

const paged = load({
  PropertiesService: { getScriptProperties: () => properties({ NOTION_TOKEN: 'token' }) },
  UrlFetchApp: {
    fetch(url) {
      if (url.includes('start_cursor')) {
        return { getResponseCode: () => 200, getContentText: () => JSON.stringify({ results: [{ id: 'second' }], has_more: false }) };
      }
      return {
        getResponseCode: () => 200,
        getContentText: () => JSON.stringify({ results: [{ id: 'first' }], has_more: true, next_cursor: 'cursor-2' }),
      };
    },
  },
});
assert.deepStrictEqual(here(paged.listChildren_('page').map((block) => block.id)), ['first', 'second']);

const many = load({
  PropertiesService: { getScriptProperties: () => properties({ NOTION_TOKEN: 'token' }) },
  UrlFetchApp: {
    fetch(url, init) {
      const response = chunkStore.handle(url, init);
      return { getResponseCode: () => 200, getContentText: () => JSON.stringify(response) };
    },
  },
});
const chunkStore = notionStore({});
many.UrlFetchApp = {
  fetch(url, init) {
    return { getResponseCode: () => 200, getContentText: () => JSON.stringify(chunkStore.handle(url, init)) };
  },
};
const lots = [];
for (let i = 0; i < 105; i += 1) lots.push(many.paragraph_('ligne ' + i));
many.createThreadToggle_('page-lot', '', 'Titre', lots);
const lotToggle = chunkStore.children['page-lot'].find((block) => block.type === 'toggle');
assert.strictEqual(chunkStore.children[lotToggle.id].length, 105);

function scriptApp(names) {
  const triggers = names.map((name) => ({ getHandlerFunction: () => name }));
  const deleted = [];
  const created = [];
  return {
    deleted,
    created,
    api: {
      getProjectTriggers: () => triggers.slice(),
      deleteTrigger(trigger) { deleted.push(trigger.getHandlerFunction()); },
      newTrigger(name) {
        return { timeBased: () => ({ everyMinutes: (minutes) => ({ create: () => { created.push({ name, minutes }); } }) }) };
      },
    },
  };
}

const installed = scriptApp(['syncMeshThreads', 'sendQueuedEmails']);
const installEnv = harness({ properties: { NOTION_TOKEN: 'token' }, threads: [] });
installEnv.ctx.ScriptApp = installed.api;
installEnv.ctx.installMeshSync();
assert.deepStrictEqual(installed.deleted, ['syncMeshThreads']);
assert.deepStrictEqual(installed.created, [{ name: 'syncMeshThreads', minutes: 5 }]);
assert.strictEqual(patches(installEnv.store).length, 0);

const refused = scriptApp([]);
let refusedFetches = 0;
const refusedCtx = load({
  PropertiesService: { getScriptProperties: () => properties({ NOTION_TOKEN: 'token' }) },
  ScriptApp: refused.api,
  UrlFetchApp: {
    fetch() {
      refusedFetches += 1;
      return { getResponseCode: () => 403, getContentText: () => 'interdit' };
    },
  },
});
assert.throws(() => refusedCtx.installMeshSync(), /Notion 403/);
assert.strictEqual(refused.created.length, 0);
assert.strictEqual(refusedFetches, 1);

const missing = load({
  PropertiesService: { getScriptProperties: () => properties({}) },
  GmailApp: { search: () => [gmailThread('thread-x', [adaMessage({ id: 'mx' })])], getAliases: () => [] },
  LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
});
assert.throws(() => missing.previewMeshThreads(), /fil\(s\) en échec/);

console.log('all mesh cases pass');
