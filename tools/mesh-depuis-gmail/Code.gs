/**
 * Copies Gmail threads labeled "Mesh" into the body of the matching Mesh Contacts
 * page. One toggle per thread, under a heading "Échanges email".
 *
 * Own Apps Script project ("Mesh depuis Gmail"). Do not paste this file into
 * "Envois Gmail depuis Notion": that integration cannot read Mesh Contacts.
 *
 * The script never creates a contact, never sends mail, and never removes
 * blocks when the label is taken off. NOTION_TOKEN lives in Script Properties.
 *
 * DRY_RUN defaults to on: nothing is written until the property is false.
 */
var MESH_DATA_SOURCE_ID = '17751168-2fc3-8141-bba9-000b1c9494c4';
var NOTION_VERSION = '2025-09-03';
var SECTION_TITLE = 'Échanges email';
var TIME_ZONE = 'Europe/Zurich';
var TEXT_LIMIT = 2000;
var MAX_MESSAGE_CHARS = 100000;
var MAX_THREADS_PER_RUN = 25;
var DEFAULT_OWN_ADDRESS = 'ulrich.fischer@memoways.com';
var THREAD_MARKER_PREFIX = 'Repère du fil : ';
var MESSAGE_MARKER_PREFIX = 'Repère du message : ';
var GMAIL_LINK_TEXT = 'Ouvrir dans Gmail';

/** Run once. Checks the database, then runs every 5 minutes. Writes nothing while DRY_RUN is on. */
function installMeshSync() {
  notion_('post', '/data_sources/' + MESH_DATA_SOURCE_ID + '/query', { page_size: 1 });
  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    if (trigger.getHandlerFunction() === 'syncMeshThreads') ScriptApp.deleteTrigger(trigger);
  });
  ScriptApp.newTrigger('syncMeshThreads').timeBased().everyMinutes(5).create();
  console.log('Mesh depuis Gmail installé. Mode essai : ' +
    (dryRunEnabled_() ? 'oui, rien ne sera écrit.' : 'non, les fils seront écrits.'));
  syncMeshThreads();
}

/** Periodic entry point. Respects the DRY_RUN script property (default: trial, no writes). */
function syncMeshThreads() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(0)) return;
  try {
    var result = syncMeshThreads_({ dryRun: dryRunEnabled_() });
    if (result.failures.length) {
      throw new Error('Mesh : ' + result.failures.length + ' fil(s) en échec, voir le journal');
    }
  } finally {
    lock.releaseLock();
  }
}

/** Always a trial: reads Gmail and Notion, writes nothing, logs what would be written. */
function previewMeshThreads() {
  var result = syncMeshThreads_({ dryRun: true });
  if (result.failures.length) {
    throw new Error('Mesh : ' + result.failures.length + ' fil(s) en échec, voir le journal');
  }
  return result;
}

function syncMeshThreads_(options) {
  var dryRun = !options || options.dryRun !== false;
  var lines = [];
  var failures = [];
  var bundle = labeledThreads_(dryRun);
  lines.push('Fils lus : ' + bundle.threads.length + '.');
  if (!bundle.threads.length) lines.push('Aucun fil avec l’étiquette ' + gmailLabel_() + '.');

  var ownSet = collectOwnAddresses_();
  var cache = {};
  sortThreadsByLatest_(dedupeThreads_(bundle.threads)).forEach(function (gmailThread) {
    try {
      copyGmailThread_(gmailThread, ownSet, dryRun, cache, lines, failures);
    } catch (error) {
      failures.push(gmailThread.getId());
      lines.push('Fil ' + gmailThread.getId() + ' en échec : ' + clip_(error.message, 300));
    }
  });

  if (dryRun) lines.unshift("Mode essai : rien n'est écrit dans Notion.");
  console.log(lines.join('\n'));
  return { dryRun: dryRun, lines: lines, failures: failures };
}

function dryRunEnabled_() {
  var value = PropertiesService.getScriptProperties().getProperty('DRY_RUN');
  if (value === null || value === undefined || String(value).trim() === '') return true;
  var normalized = String(value).trim().toLowerCase();
  return normalized !== 'false' && normalized !== 'non' && normalized !== '0';
}

function gmailLabel_() {
  var label = PropertiesService.getScriptProperties().getProperty('GMAIL_LABEL') || 'Mesh';
  label = String(label).trim();
  return label || 'Mesh';
}

function gmailLabelQuery_(label) {
  var clean = String(label || 'Mesh').trim() || 'Mesh';
  if (/^[A-Za-z0-9_-]+$/.test(clean)) return clean;
  return '"' + clean.replace(/"/g, '') + '"';
}

function gmailQuery_() {
  return 'label:' + gmailLabelQuery_(gmailLabel_()) + ' -in:trash -in:spam';
}

/**
 * Live runs walk the labeled threads in windows of 25 and always recheck the
 * five most recent, so a thread just labeled is not stuck behind the window.
 * A trial always looks at the newest 25 and does not move the window.
 */
function labeledThreads_(dryRun) {
  var query = gmailQuery_();
  if (dryRun) return { threads: GmailApp.search(query, 0, MAX_THREADS_PER_RUN), query: query, offset: 0 };

  var properties = PropertiesService.getScriptProperties();
  var offset = Number(properties.getProperty('MESH_SEARCH_OFFSET') || '0');
  if (!isFinite(offset) || offset < 0) offset = 0;
  var threads = GmailApp.search(query, offset, MAX_THREADS_PER_RUN);
  var next = threads.length < MAX_THREADS_PER_RUN ? 0 : offset + threads.length;
  properties.setProperty('MESH_SEARCH_OFFSET', String(next));
  if (offset > 0) {
    var seen = {};
    threads.forEach(function (thread) { seen[thread.getId()] = true; });
    var prefix = [];
    GmailApp.search(query, 0, 5).forEach(function (thread) {
      if (!seen[thread.getId()]) prefix.push(thread);
    });
    threads = prefix.concat(threads);
  }
  return { threads: threads, query: query, offset: offset };
}

function sortThreadsByLatest_(threads) {
  return threads.slice().sort(function (a, b) { return latestMillis_(a) - latestMillis_(b); });
}

function latestMillis_(gmailThread) {
  var latest = 0;
  try {
    gmailThread.getMessages().forEach(function (message) {
      try { if (message.isDraft()) return; } catch (error) { /* keep the message */ }
      var date = message.getDate && message.getDate();
      var millis = date && date.getTime ? date.getTime() : 0;
      if (millis > latest) latest = millis;
    });
  } catch (error) { return 0; }
  return latest;
}

function dedupeThreads_(threads) {
  var seen = {};
  var out = [];
  threads.forEach(function (thread) {
    var id = thread.getId();
    if (seen[id]) return;
    seen[id] = true;
    out.push(thread);
  });
  return out;
}

function collectOwnAddresses_() {
  var list = [DEFAULT_OWN_ADDRESS];
  var extra = PropertiesService.getScriptProperties().getProperty('OWN_ADDRESSES') || '';
  String(extra).split(/[,;\s]+/).forEach(function (part) {
    if (part) list.push(part);
  });
  try {
    if (typeof Session !== 'undefined' && Session.getEffectiveUser) {
      list.push(Session.getEffectiveUser().getEmail());
    }
  } catch (error) { /* the account address stays the default */ }
  try {
    if (typeof GmailApp !== 'undefined' && GmailApp.getAliases) {
      GmailApp.getAliases().forEach(function (alias) { list.push(alias); });
    }
  } catch (error) { /* aliases are optional */ }
  return ownAddressSet_(list);
}

function ownAddressSet_(list) {
  var set = {};
  set[DEFAULT_OWN_ADDRESS] = true;
  (list || []).forEach(function (value) {
    extractEmails_(value).forEach(function (email) { set[email] = true; });
  });
  return set;
}

function copyGmailThread_(gmailThread, ownSet, dryRun, cache, lines, failures) {
  var thread = readThread_(gmailThread);
  var subject = subjectOf_(thread.messages);
  if (!thread.messages.length) {
    lines.push('Fil ' + thread.id + ' : aucun message, rien écrit.');
    return;
  }

  var addresses = externalAddresses_(thread.messages, ownSet);
  if (!addresses.length) {
    lines.push('Fil ' + thread.id + ' « ' + subject + ' » : aucun participant externe, rien écrit.');
    return;
  }

  var resolved = resolveAddresses_(addresses, findContactPages_);
  resolved.skipped.forEach(function (skip) {
    lines.push('Fil ' + thread.id + ' « ' + subject + ' » : ' + skipText_(skip) + '.');
  });
  if (!resolved.targets.length) return;

  var title = threadTitle_(thread.messages, ownSet);
  resolved.targets.forEach(function (target) {
    try {
      applyThreadToPage_(thread, ownSet, target, title, subject, dryRun, cache, lines);
    } catch (error) {
      failures.push(thread.id);
      lines.push('Fil ' + thread.id + ' « ' + subject + ' » : échec sur la fiche ' + target.pageId + ' : ' + clip_(error.message, 300));
    }
  });
}

function skipText_(skip) {
  if (skip.reason === 'absente') return skip.email + ' absente de Mesh, rien écrit pour cette adresse';
  var ids = (skip.pageIds || []).join(', ');
  return skip.email + ' sur plusieurs fiches (' + ids + '), rien écrit pour cette adresse';
}

function applyThreadToPage_(thread, ownSet, target, title, subject, dryRun, cache, lines) {
  if (!cache[target.pageId]) cache[target.pageId] = readPageIndex_(target.pageId);
  var index = cache[target.pageId];
  var existing = index.threads[thread.id];
  var prefix = 'Fil ' + thread.id + ' « ' + subject + ' » : fiche ' + target.pageId + ' (' + target.email + ')';

  if (!existing) {
    var children = buildThreadChildren_(thread, ownSet);
    var createSection = !index.heading;
    if (!dryRun) {
      var created = createThreadToggle_(target.pageId, index.heading && index.heading.id, title, children);
      if (!index.heading) index.heading = { id: created.headingId };
      index.threads[thread.id] = rememberedThread_(thread, title, created.toggleId);
    } else {
      if (!index.heading) index.heading = { id: 'essai-section-' + target.pageId };
      index.threads[thread.id] = rememberedThread_(thread, title, 'essai-volet-' + thread.id);
    }
    var countLabel = thread.messages.length + ' message' + (thread.messages.length > 1 ? 's' : '');
    lines.push(prefix + ' : ' + (createSection ? (dryRun ? 'section à créer, ' : 'section créée, ') : '') +
      'nouveau volet « ' + title + ' », ' + countLabel + (dryRun ? ' à écrire' : '') + '.');
    return;
  }

  var fresh = selectNewMessages_(thread.messages, existing.messageIds);
  var titleChanged = existing.title !== title;
  if (!fresh.length && !titleChanged) {
    lines.push(prefix + ' : fil déjà copié.');
    return;
  }
  if (fresh.length) {
    writeNewMessages_(existing, fresh, ownSet, dryRun);
    var added = fresh.length + ' message' + (fresh.length > 1 ? 's' : '');
    lines.push(prefix + ' : ' + added + (dryRun ? ' à ajouter' : ' ajouté' + (fresh.length > 1 ? 's' : '')) +
      ' au volet « ' + title + ' ».');
  }
  if (titleChanged) {
    if (!dryRun) updateToggleTitle_(existing.toggleId, title);
    existing.title = title;
    if (!fresh.length) {
      lines.push(prefix + ' : ' + (dryRun ? 'titre du volet à modifier' : 'titre du volet mis à jour') + ', « ' + title + ' ».');
    }
  }
}

function rememberedThread_(thread, title, toggleId) {
  return {
    toggleId: toggleId,
    title: title,
    linkBlockId: '',
    threadMarkerBlockId: '',
    messageIds: thread.messages.map(function (message) { return message.id; }),
    messageMarkers: thread.messages.map(function (message) {
      return { id: message.id, iso: message.date.toISOString(), blockId: '' };
    })
  };
}

function writeNewMessages_(existing, messages, ownSet, dryRun) {
  messages.forEach(function (message) {
    var blocks = buildMessageBlocks_(message, ownSet);
    var after = anchorBlockId_(existing, message);
    var markerId = '';
    if (!dryRun) markerId = appendChildren_(existing.toggleId, blocks, after);
    existing.messageMarkers.push({ id: message.id, iso: message.date.toISOString(), blockId: markerId });
    existing.messageIds.push(message.id);
  });
}

function findContactPages_(email) {
  var response = notion_('post', '/data_sources/' + MESH_DATA_SOURCE_ID + '/query', {
    filter: {
      or: [
        { property: 'Primary Email', email: { equals: email } },
        { property: 'Secondary Email', email: { equals: email } }
      ]
    },
    page_size: 5
  });
  var ids = [];
  (response.results || []).forEach(function (row) {
    if (row && row.id && ids.indexOf(row.id) === -1) ids.push(row.id);
  });
  return { ids: ids, ambiguous: !!response.has_more };
}

function resolveAddresses_(addresses, finder) {
  var targets = [];
  var skipped = [];
  var seenPages = {};
  (addresses || []).forEach(function (email) {
    var found = finder(email) || { ids: [] };
    var ids = unique_(found.ids || []);
    if (found.ambiguous || ids.length > 1) {
      skipped.push({ email: email, reason: 'plusieurs fiches', pageIds: ids });
      return;
    }
    if (!ids.length) {
      skipped.push({ email: email, reason: 'absente', pageIds: [] });
      return;
    }
    if (seenPages[ids[0]]) return;
    seenPages[ids[0]] = true;
    targets.push({ email: email, pageId: ids[0] });
  });
  return { targets: targets, skipped: skipped };
}

function readThread_(gmailThread) {
  var messages = [];
  gmailThread.getMessages().forEach(function (message) {
    var draft = false;
    try { draft = !!message.isDraft(); } catch (error) { draft = false; }
    if (draft) return;

    var plain = '';
    try {
      plain = message.getPlainBody() || '';
    } catch (error) {
      console.log('Message ' + message.getId() + ' illisible, nouvel essai plus tard.');
      return;
    }
    if (plain.length > MAX_MESSAGE_CHARS) {
      plain = plain.substring(0, MAX_MESSAGE_CHARS) + '\n\n(texte tronqué)';
    }

    var date = dateOf_(message.getDate());
    var attachments = [];
    try {
      (message.getAttachments() || []).forEach(function (attachment) {
        var name = attachment.getName();
        if (name) attachments.push(name);
      });
    } catch (error) { attachments = []; }

    messages.push({
      id: message.getId(),
      date: date,
      from: message.getFrom() || '',
      to: message.getTo() || '',
      cc: (message.getCc && message.getCc()) || '',
      replyTo: (message.getReplyTo && message.getReplyTo()) || '',
      subject: message.getSubject() || '',
      plain: plain,
      attachments: attachments
    });
  });
  messages.sort(function (a, b) { return a.date - b.date; });
  return { id: gmailThread.getId(), messages: messages };
}

function extractEmails_(value) {
  var found = [];
  var re = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/ig;
  var match;
  var text = String(value || '');
  while ((match = re.exec(text))) {
    var email = match[0].toLowerCase();
    if (found.indexOf(email) === -1) found.push(email);
  }
  return found;
}

function externalAddresses_(messages, ownSet) {
  var found = [];
  (messages || []).forEach(function (message) {
    extractEmails_([message.from, message.to, message.cc, message.replyTo].join(' ')).forEach(function (email) {
      if (ownSet[email] || found.indexOf(email) !== -1) return;
      found.push(email);
    });
  });
  return found;
}

function unique_(items) {
  var seen = {};
  var out = [];
  (items || []).forEach(function (item) {
    if (seen[item]) return;
    seen[item] = true;
    out.push(item);
  });
  return out;
}

/** Accepts a Date from this runtime or from a caller that crossed a sandbox boundary. */
function dateOf_(value) {
  if (value && typeof value.getTime === 'function' && !isNaN(value.getTime())) return new Date(value.getTime());
  var parsed = new Date(value);
  if (!isNaN(parsed.getTime())) return parsed;
  return new Date(0);
}

function directionOf_(email, ownSet) {
  return ownSet[String(email || '').toLowerCase()] ? 'envoyé' : 'reçu';
}

function cleanSubject_(subject) {
  var text = String(subject || '').replace(/\s+/g, ' ').trim();
  var previous = '';
  var guard = 0;
  while (text && text !== previous && guard < 6) {
    previous = text;
    text = text.replace(/^(re|tr|fwd|fw)\s*:\s*/i, '').trim();
    guard += 1;
  }
  return text || '(sans objet)';
}

function subjectOf_(messages) {
  var i;
  for (i = 0; i < (messages || []).length; i++) {
    if (!messages[i].subject) continue;
    var clean = cleanSubject_(messages[i].subject);
    if (clean !== '(sans objet)') return clean;
  }
  return '(sans objet)';
}

function threadTitle_(messages, ownSet) {
  var latest = messages[messages.length - 1];
  var from = extractEmails_(latest.from)[0] || '';
  var count = messages.length;
  var title = zurichStamp_(latest.date, false) + ' · ' + directionOf_(from, ownSet) + ' · ' +
    subjectOf_(messages) + ' · ' + count + ' message' + (count > 1 ? 's' : '');
  return cap_(title, TEXT_LIMIT);
}

function zurichStamp_(date, withTime) {
  if (typeof Intl === 'undefined' || !Intl.DateTimeFormat) {
    throw new Error('Runtime V8 requis pour le fuseau ' + TIME_ZONE);
  }
  var value = dateOf_(date);
  var options = {
    timeZone: TIME_ZONE,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hourCycle: 'h23'
  };
  if (withTime) {
    options.hour = '2-digit';
    options.minute = '2-digit';
  }
  var parts = {};
  new Intl.DateTimeFormat('fr-FR', options).formatToParts(value).forEach(function (part) {
    if (part.type !== 'literal') parts[part.type] = part.value;
  });
  var stamp = parts.day + ' ' + parts.month + ' ' + parts.year;
  if (withTime) stamp += ' à ' + parts.hour + ':' + parts.minute;
  return stamp;
}

function selectNewMessages_(messages, existingIds) {
  var known = {};
  (existingIds || []).forEach(function (id) { known[id] = true; });
  return (messages || []).filter(function (message) {
    return message && message.id && !known[message.id];
  }).sort(function (a, b) { return a.date - b.date; });
}

function anchorBlockId_(parsed, message) {
  var iso = message.date.toISOString();
  var anchor = '';
  var anchorIso = '';
  (parsed.messageMarkers || []).forEach(function (marker) {
    if (!marker.blockId) return;
    if (marker.iso <= iso && (!anchor || marker.iso >= anchorIso)) {
      anchor = marker.blockId;
      anchorIso = marker.iso;
    }
  });
  if (anchor) return anchor;
  return parsed.linkBlockId || parsed.threadMarkerBlockId || '';
}

function splitText_(text, limit) {
  var max = limit || TEXT_LIMIT;
  var rest = String(text || '').replace(/\u0000/g, '').replace(/\r\n/g, '\n');
  if (!rest) return [];
  var parts = [];
  while (rest.length > max) {
    var cut = rest.lastIndexOf('\n', max);
    if (cut < Math.floor(max * 0.5)) cut = rest.lastIndexOf(' ', max);
    if (cut < Math.floor(max * 0.5)) cut = max;
    parts.push(rest.substring(0, cut));
    rest = rest.substring(cut);
    if (rest.charAt(0) === '\n' || rest.charAt(0) === ' ') rest = rest.substring(1);
  }
  if (rest.length) parts.push(rest);
  return parts;
}

function isQuoteHeader_(line) {
  var trimmed = String(line || '').trim();
  if (/^On .+ wrote:\s*$/i.test(trimmed)) return true;
  if (/^Le .+ a écrit\s*:\s*$/i.test(trimmed)) return true;
  return false;
}

function splitMessageParts_(plain) {
  var text = String(plain || '').replace(/\u0000/g, '').replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  if (!text) return { body: '', quote: '', signature: '' };
  var lines = text.split('\n');
  var quoteAt = -1;
  var i;
  for (i = 0; i < lines.length; i++) {
    if (isQuoteHeader_(lines[i])) { quoteAt = i; break; }
  }
  var head;
  var quote;
  if (quoteAt !== -1) {
    head = lines.slice(0, quoteAt);
    quote = lines.slice(quoteAt).join('\n').trim();
  } else {
    var tail = lines.length;
    while (tail > 0 && /^>\s?/.test(lines[tail - 1])) tail -= 1;
    if (tail < lines.length) {
      head = lines.slice(0, tail);
      quote = lines.slice(tail).join('\n').trim();
    } else {
      head = lines;
      quote = '';
    }
  }
  var signatureAt = -1;
  for (i = 0; i < head.length; i++) {
    if (head[i] === '--' || head[i] === '-- ') signatureAt = i;
  }
  var bodyLines = signatureAt === -1 ? head : head.slice(0, signatureAt);
  var signature = signatureAt === -1 ? '' : head.slice(signatureAt + 1).join('\n').trim();
  return { body: bodyLines.join('\n').trim(), quote: quote, signature: signature };
}

function threadMarkerLine_(threadId) {
  return THREAD_MARKER_PREFIX + threadId;
}

function messageMarkerLine_(messageId, iso) {
  return MESSAGE_MARKER_PREFIX + messageId + ' · ' + iso;
}

function parseThreadMarker_(text) {
  var match = new RegExp('^' + escapeRegExp_(THREAD_MARKER_PREFIX) + '(\\S+)').exec(String(text || '').trim());
  return match ? match[1] : '';
}

function parseMessageMarker_(text) {
  var match = new RegExp('^' + escapeRegExp_(MESSAGE_MARKER_PREFIX) + '(\\S+) · (\\S+)').exec(String(text || '').trim());
  if (!match) return null;
  return { id: match[1], iso: match[2] };
}

function escapeRegExp_(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function gmailPermalink_(threadId) {
  return 'https://mail.google.com/mail/u/0/#all/' + threadId;
}

function cleanHeader_(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

function cap_(text, max) {
  var value = String(text || '');
  if (value.length <= max) return value;
  return value.substring(0, max - 1) + '…';
}

function clip_(text, max) {
  var value = String(text || '');
  if (value.length <= max) return value;
  return value.substring(0, max);
}

function paragraph_(text) {
  return {
    type: 'paragraph',
    paragraph: { rich_text: [{ type: 'text', text: { content: text } }] }
  };
}

function paragraphs_(text) {
  return splitText_(text, TEXT_LIMIT).filter(function (part) { return part.length > 0; }).map(paragraph_);
}

function linkParagraph_(url) {
  return {
    type: 'paragraph',
    paragraph: {
      rich_text: [{ type: 'text', text: { content: GMAIL_LINK_TEXT, link: { url: url } } }]
    }
  };
}

function toggleBlock_(title, children) {
  var block = {
    type: 'toggle',
    toggle: { rich_text: [{ type: 'text', text: { content: cap_(title, TEXT_LIMIT) } }] }
  };
  if (children && children.length) block.toggle.children = children;
  return block;
}

function headingBlock_() {
  return {
    type: 'heading_2',
    heading_2: { rich_text: [{ type: 'text', text: { content: SECTION_TITLE } }] }
  };
}

function buildMessageBlocks_(message, ownSet) {
  var fromEmail = extractEmails_(message.from)[0] || '';
  var sens = directionOf_(fromEmail, ownSet);
  var header = zurichStamp_(message.date, true) + ' · ' + sens + ' · De : ' + (cleanHeader_(message.from) || '(inconnu)');
  var to = cleanHeader_(message.to);
  if (to) header += ' · À : ' + to;
  var cc = cleanHeader_(message.cc);
  if (cc) header += ' · Cc : ' + cc;

  var parts = splitMessageParts_(message.plain);
  var blocks = paragraphs_(header);
  if (parts.body) blocks = blocks.concat(paragraphs_(parts.body));
  else if (!parts.quote && !parts.signature) blocks.push(paragraph_('(message sans texte)'));
  if (parts.quote) blocks.push(toggleBlock_('Citation', paragraphs_(parts.quote)));
  if (parts.signature) blocks.push(toggleBlock_('Signature', paragraphs_(parts.signature)));
  if (message.attachments && message.attachments.length) {
    blocks = blocks.concat(paragraphs_('Pièces jointes : ' + message.attachments.join(', ')));
  }
  blocks.push(paragraph_(messageMarkerLine_(message.id, message.date.toISOString())));
  return blocks;
}

function buildThreadChildren_(thread, ownSet) {
  var children = [
    paragraph_(threadMarkerLine_(thread.id)),
    linkParagraph_(gmailPermalink_(thread.id))
  ];
  thread.messages.forEach(function (message) {
    children = children.concat(buildMessageBlocks_(message, ownSet));
  });
  return children;
}

function plainFromBlock_(block) {
  if (!block) return '';
  var data = block[block.type] || {};
  var rich = data.rich_text || [];
  return rich.map(function (part) {
    return part.plain_text || (part.text && part.text.content) || '';
  }).join('');
}

function isMailHeading_(block) {
  if (!block) return false;
  if (block.type !== 'heading_1' && block.type !== 'heading_2' && block.type !== 'heading_3') return false;
  return plainFromBlock_(block).trim() === SECTION_TITLE;
}

function readPageIndex_(pageId) {
  var blocks = listChildren_(pageId);
  var heading = null;
  var threads = {};
  var i;
  for (i = 0; i < blocks.length; i++) {
    if (!heading && isMailHeading_(blocks[i])) heading = blocks[i];
  }
  blocks.forEach(function (block) {
    if (block.type !== 'toggle') return;
    var children = listChildren_(block.id);
    var parsed = parseThreadChildren_(children);
    if (!parsed.threadId) return;
    parsed.toggleId = block.id;
    parsed.title = plainFromBlock_(block);
    threads[parsed.threadId] = parsed;
  });
  return { heading: heading, threads: threads };
}

function parseThreadChildren_(children) {
  var threadId = '';
  var linkBlockId = '';
  var threadMarkerBlockId = '';
  var messageMarkers = [];
  (children || []).forEach(function (child) {
    var text = plainFromBlock_(child);
    var marker = parseThreadMarker_(text);
    if (marker && !threadId) {
      threadId = marker;
      threadMarkerBlockId = child.id;
    }
    if (text.trim() === GMAIL_LINK_TEXT) linkBlockId = child.id;
    var message = parseMessageMarker_(text);
    if (message) messageMarkers.push({ id: message.id, iso: message.iso, blockId: child.id });
  });
  return {
    threadId: threadId,
    linkBlockId: linkBlockId,
    threadMarkerBlockId: threadMarkerBlockId,
    messageMarkers: messageMarkers,
    messageIds: messageMarkers.map(function (marker) { return marker.id; })
  };
}

function listChildren_(blockId) {
  var blocks = [];
  var cursor = '';
  var guard = 0;
  do {
    var path = '/blocks/' + blockId + '/children?page_size=100';
    if (cursor) path += '&start_cursor=' + encodeURIComponent(cursor);
    var page = notion_('get', path, null);
    blocks = blocks.concat(page.results || []);
    cursor = page.has_more ? (page.next_cursor || '') : '';
    guard += 1;
  } while (cursor && guard < 50);
  return blocks;
}

function createThreadToggle_(pageId, headingId, title, children) {
  var first = children.slice(0, 100);
  var rest = children.slice(100);
  var siblings = [];
  if (!headingId) siblings.push(headingBlock_());
  siblings.push(toggleBlock_(title, first));
  var body = { children: siblings };
  if (headingId) body.after = headingId;
  var response = notion_('patch', '/blocks/' + pageId + '/children', body);
  var createdHeading = null;
  var createdToggle = null;
  (response.results || []).forEach(function (block) {
    if (block.type === 'heading_1' || block.type === 'heading_2' || block.type === 'heading_3') createdHeading = block;
    if (block.type === 'toggle') createdToggle = block;
  });
  if (!createdToggle || !createdToggle.id) throw new Error('Notion n’a pas renvoyé le volet');
  if (rest.length) appendChildren_(createdToggle.id, rest, '');
  return { headingId: (createdHeading && createdHeading.id) || headingId, toggleId: createdToggle.id };
}

function appendChildren_(parentId, blocks, afterId) {
  var lastId = '';
  var chunks = chunk_(blocks, 100);
  var i;
  for (i = 0; i < chunks.length; i++) {
    var body = { children: chunks[i] };
    var after = i === 0 ? afterId : lastId;
    if (after) body.after = after;
    var response = notion_('patch', '/blocks/' + parentId + '/children', body);
    var results = response.results || [];
    if (results.length) lastId = results[results.length - 1].id;
  }
  return lastId;
}

function updateToggleTitle_(blockId, title) {
  notion_('patch', '/blocks/' + blockId, {
    toggle: { rich_text: [{ type: 'text', text: { content: cap_(title, TEXT_LIMIT) } }] }
  });
}

function chunk_(items, size) {
  var out = [];
  var i;
  for (i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

function notion_(method, path, body) {
  var token = PropertiesService.getScriptProperties().getProperty('NOTION_TOKEN');
  if (!token) throw new Error('Missing script property NOTION_TOKEN');
  var options = {
    method: method,
    headers: { Authorization: 'Bearer ' + token, 'Notion-Version': NOTION_VERSION },
    muteHttpExceptions: true
  };
  if (body !== undefined && body !== null) {
    options.contentType = 'application/json';
    options.payload = JSON.stringify(body);
  }
  var response = UrlFetchApp.fetch('https://api.notion.com/v1' + path, options);
  var status = response.getResponseCode();
  var text = response.getContentText() || '';
  if (status >= 300) throw new Error('Notion ' + status + ' on ' + path + ': ' + text.substring(0, 500));
  if (!text) return {};
  return JSON.parse(text);
}
