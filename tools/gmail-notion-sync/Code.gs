/**
 * Two jobs on the Notion database "Envois Gmail" (all initiatives):
 * - sendQueuedEmails: sends, from the account running this script, the rows that the
 *   Notion button queued (status "À expédier"). No Notion footer is added.
 * - syncSentEmails: marks as sent the rows written by hand through the prefilled
 *   Gmail link, once the message appears in the "Sent" folder.
 *
 * For syncSentEmails, a row matches when a sent message has the same recipient and the exact subject
 * of the row's template, and was sent after the row was created.
 *
 * The Notion token lives in Script Properties (NOTION_TOKEN), never in this file.
 */
var DATA_SOURCE_ID = '43051168-2fc3-818d-98a8-000b45be5569';
var NOTION_VERSION = '2025-09-03';
var SENDER_NAME = 'Ulrich Fischer';

var STATUS_QUEUED = 'À expédier';
var STATUS_SENDING = 'Envoi en cours';
var STATUS_SENT = 'Envoyé';
var STATUS_ERROR = 'Erreur';

/**
 * Sends each queued row once. The row leaves the queue before the message is sent,
 * so a failure never leads to a second send: it stays "Envoi en cours" or "Erreur".
 */
function sendQueuedEmails() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(0)) return;
  try {
    var rows = queryRows_({ property: 'Statut', select: { equals: STATUS_QUEUED } });
    var sent = 0;
    rows.forEach(function (row) {
      var recipient = textOf_(row.properties['Email']).trim();
      var subject = textOf_(row.properties['Objet à envoyer']).trim();
      var body = textOf_(row.properties['Message à envoyer']).trim();
      var problem = problemWith_(recipient, subject, body);
      if (problem) {
        console.log('Row ' + row.id + ' not sent: ' + problem);
        setStatus_(row, STATUS_ERROR);
        return;
      }

      setStatus_(row, STATUS_SENDING);
      try {
        GmailApp.sendEmail(recipient, subject, body, { name: SENDER_NAME });
      } catch (error) {
        console.log('Row ' + row.id + ' not sent: Gmail refused the message');
        setStatus_(row, STATUS_ERROR);
        return;
      }
      setStatus_(row, STATUS_SENT, new Date());
      sent += 1;
    });
    if (rows.length) console.log('Queued: ' + rows.length + ', sent: ' + sent);
  } finally {
    lock.releaseLock();
  }
}

/** One recipient only, and no template marker left in the text. */
function problemWith_(recipient, subject, body) {
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(recipient)) return 'invalid recipient';
  if (!subject) return 'missing subject';
  if (!body) return 'missing message';
  if (/«(prénom|mot)»/.test(subject + body)) return 'template marker left';
  return '';
}

function setStatus_(row, status, sentAt) {
  var properties = { 'Statut': { select: { name: status } } };
  if (sentAt) properties['Envoyé le'] = { date: { start: sentAt.toISOString() } };
  notion_('patch', '/pages/' + row.id, { properties: properties });
}

function syncSentEmails() {
  var updated = 0;
  var rows = fetchPendingRows_();
  console.log('Pending rows: ' + rows.length);
  rows.forEach(function (row) {
    var recipient = recipientOf_(row);
    var subject = textOf_(row.properties['Objet modèle']);
    // Log why a row is skipped, without writing names or addresses in the log.
    if (!recipient || !subject) {
      console.log('Row ' + row.id + ' skipped, missing: ' +
        (recipient ? '' : 'recipient ') + (subject ? '' : 'subject'));
      return;
    }

    var sentAt = findSentDate_(recipient, subject, new Date(row.created_time));
    if (!sentAt) {
      console.log('Row ' + row.id + ': no matching sent message');
      return;
    }

    notion_('patch', '/pages/' + row.id, {
      properties: {
        'Statut': { select: { name: 'Envoyé' } },
        'Envoyé le': { date: { start: sentAt.toISOString() } },
      },
    });
    updated += 1;
  });
  console.log('Rows marked as sent: ' + updated);
}

/** Run once: replaces previous triggers (sending every minute, tracking every 5). */
function install() {
  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    var handler = trigger.getHandlerFunction();
    if (handler === 'syncSentEmails' || handler === 'sendQueuedEmails') ScriptApp.deleteTrigger(trigger);
  });
  ScriptApp.newTrigger('sendQueuedEmails').timeBased().everyMinutes(1).create();
  ScriptApp.newTrigger('syncSentEmails').timeBased().everyMinutes(5).create();
  sendQueuedEmails();
  syncSentEmails();
}

function fetchPendingRows_() {
  // New rows often have no status yet: treat them as waiting too.
  return queryRows_({ or: [
    { property: 'Statut', select: { equals: 'À envoyer' } },
    { property: 'Statut', select: { is_empty: true } },
  ] });
}

function queryRows_(filter) {
  var rows = [];
  var cursor = null;
  do {
    var body = { filter: filter, page_size: 100 };
    if (cursor) body.start_cursor = cursor;
    var page = notion_('post', '/data_sources/' + DATA_SOURCE_ID + '/query', body);
    rows = rows.concat(page.results);
    cursor = page.has_more ? page.next_cursor : null;
  } while (cursor);
  return rows;
}

/** Same rule as the Gmail formula: the row's Email overrides the contact's. */
function recipientOf_(row) {
  var override = row.properties['Email'] && row.properties['Email'].email;
  return String(override || textOf_(row.properties['Email contact'])).trim().toLowerCase();
}

/** Flattens an email, text or rollup property into a plain string. */
function textOf_(property) {
  if (!property) return '';
  if (property.type === 'email') return property.email || '';
  if (property.type === 'rich_text' || property.type === 'title') {
    return property[property.type].map(function (part) { return part.plain_text; }).join('');
  }
  if (property.type === 'rollup') {
    var items = property.rollup.array || [];
    return items.length ? textOf_(items[0]) : '';
  }
  return '';
}

function findSentDate_(recipient, subject, createdAt) {
  var query = 'in:sent to:' + recipient + ' after:' + Math.floor(createdAt.getTime() / 1000);
  var threads = GmailApp.search(query, 0, 20);
  var earliest = null;
  threads.forEach(function (thread) {
    thread.getMessages().forEach(function (message) {
      if (message.isDraft()) return;
      if (message.getSubject().trim() !== subject.trim()) return;
      if (message.getTo().toLowerCase().indexOf(recipient) === -1) return;
      var date = message.getDate();
      if (date < createdAt) return;
      if (!earliest || date < earliest) earliest = date;
    });
  });
  return earliest;
}

function notion_(method, path, body) {
  var token = PropertiesService.getScriptProperties().getProperty('NOTION_TOKEN');
  if (!token) throw new Error('Missing script property NOTION_TOKEN');
  var response = UrlFetchApp.fetch('https://api.notion.com/v1' + path, {
    method: method,
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + token, 'Notion-Version': NOTION_VERSION },
    payload: JSON.stringify(body),
    muteHttpExceptions: true,
  });
  var status = response.getResponseCode();
  if (status >= 300) throw new Error('Notion ' + status + ' on ' + path + ': ' + response.getContentText());
  return JSON.parse(response.getContentText());
}
