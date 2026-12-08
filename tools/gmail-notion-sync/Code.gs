/**
 * Marks rows of the Notion database "Envois Gmail" (all initiatives) as sent once
 * the matching message appears in the "Sent" folder of the account running this script.
 *
 * A row matches when a sent message has the same recipient and the exact subject
 * of the row's template, and was sent after the row was created.
 *
 * The Notion token lives in Script Properties (NOTION_TOKEN), never in this file.
 */
var DATA_SOURCE_ID = '43051168-2fc3-818d-98a8-000b45be5569';
var NOTION_VERSION = '2025-09-03';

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

/** Run once: replaces any previous trigger with a run every 5 minutes. */
function install() {
  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    if (trigger.getHandlerFunction() === 'syncSentEmails') ScriptApp.deleteTrigger(trigger);
  });
  ScriptApp.newTrigger('syncSentEmails').timeBased().everyMinutes(5).create();
  syncSentEmails();
}

function fetchPendingRows_() {
  var rows = [];
  var cursor = null;
  do {
    // New rows often have no status yet: treat them as waiting too.
    var body = {
      filter: { or: [
        { property: 'Statut', select: { equals: 'À envoyer' } },
        { property: 'Statut', select: { is_empty: true } },
      ] },
      page_size: 100,
    };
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
