/**
 * Boussole Numérique Culture only: sends one confirmation e-mail for each new workshop registration,
 * from the account running this script. One script for every Boussole workshop: title, date, place and
 * practical information are read from the workshop's Notion page.
 *
 * Runs in its own Apps Script project, apart from the generic sender (tools/gmail-notion-sync).
 * The Notion token lives in Script Properties (NOTION_TOKEN), never in this file.
 */
var INSCRIPTIONS_DATA_SOURCE_ID = '793208d0-7dc2-4946-b5e4-5b0a98bf8b59';
var ATELIERS_DATA_SOURCE_ID = '070a5d73-0636-4c77-b3bc-8ba2ac05cd6c';
var TEMPLATE_PAGE_ID = '43251168-2fc3-81a2-aa82-eed16f7e6724';
var NOTION_VERSION = '2025-09-03';
var SENDER_NAME = 'Ulrich Fischer';
var API_URL = 'https://api.boussole-culture-recherche.memoways.com';

var CONFIRMATION_SENDING = 'Envoi en cours';
var CONFIRMATION_SENT = 'Envoyée';
var CONFIRMATION_ERROR = 'Erreur';
var CONFIRMATION_SINCE_KEY = 'CONFIRMATIONS_SINCE';
var TIME_ZONE = 'Europe/Zurich';
var TEMPLATE_MARKERS = ['prénom', 'atelier', 'jour', 'date', 'lieu', 'adresse', 'infos'];
var FRENCH_DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
var FRENCH_MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août',
  'septembre', 'octobre', 'novembre', 'décembre'];

/**
 * Run once to switch confirmations on. Registrations created before the first run get nothing.
 * It stops before creating the trigger if a database or the template is not reachable.
 */
function installConfirmations() {
  var properties = PropertiesService.getScriptProperties();
  var since = properties.getProperty(CONFIRMATION_SINCE_KEY) ||
    new Date(Math.floor(Date.now() / 60000) * 60000).toISOString(); // Notion rounds creation times to the minute.

  pendingRegistrations_(since);
  notion_('post', '/data_sources/' + ATELIERS_DATA_SOURCE_ID + '/query', { page_size: 1 });
  readTemplate_();
  properties.setProperty(CONFIRMATION_SINCE_KEY, since);

  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    if (trigger.getHandlerFunction() === 'sendRegistrationConfirmations') ScriptApp.deleteTrigger(trigger);
  });
  ScriptApp.newTrigger('sendRegistrationConfirmations').timeBased().everyMinutes(1).create();
  console.log('Confirmations on, for registrations created since ' + since);
}

function sendRegistrationConfirmations() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(0)) return;
  try {
    var since = PropertiesService.getScriptProperties().getProperty(CONFIRMATION_SINCE_KEY);
    if (!since) return;
    var failed = confirmRegistrations_(since);
    // Makes the run fail, so that Google reports it; the other rows have been handled.
    if (failed) throw new Error('Confirmations: ' + failed + ' row(s) failed, see the log');
  } finally {
    lock.releaseLock();
  }
}

function confirmRegistrations_(since) {
  var rows = pendingRegistrations_(since);
  if (!rows.length) return 0;

  var template = readTemplate_();
  var ateliers = {};
  var sent = 0;
  var failed = 0;
  rows.forEach(function (row) {
    try {
      var atelierId = row.properties['Atelier'].relation[0].id;
      if (!ateliers[atelierId]) ateliers[atelierId] = notionGet_('/pages/' + atelierId);
      if (confirmOne_(row, ateliers[atelierId], template)) sent += 1;
    } catch (error) {
      console.log('Row ' + row.id + ' failed: ' + error.message);
      failed += 1;
    }
  });
  console.log('Registrations: ' + rows.length + ', confirmations sent: ' + sent);
  return failed;
}

/** Marked "Envoi en cours" before the message leaves, so a failure never leads to a second send. */
function confirmOne_(row, atelier, template) {
  var recipient = textOf_(row.properties['Email']).trim();
  var message = confirmationMessage_(template, atelier, textOf_(row.properties['Prénom']), row.properties['Atelier'].relation[0].id);
  var problem = message ? problemWith_(recipient, message.subject, message.body) : 'workshop not published or without date';
  if (problem) {
    console.log('Row ' + row.id + ' not sent: ' + problem);
    setConfirmation_(row, CONFIRMATION_ERROR);
    return false;
  }

  setConfirmation_(row, CONFIRMATION_SENDING);
  try {
    GmailApp.sendEmail(recipient, message.subject, message.body, { name: SENDER_NAME, htmlBody: message.html });
  } catch (error) {
    console.log('Row ' + row.id + ' not sent: Gmail refused the message');
    setConfirmation_(row, CONFIRMATION_ERROR);
    return false;
  }
  setConfirmation_(row, CONFIRMATION_SENT, new Date());
  return true;
}

/** Complete rows only: a row typed by hand waits until its consent box, workshop and address are set. */
function pendingRegistrations_(since) {
  var filter = { and: [
    { property: 'Statut', select: { equals: 'Inscrit' } },
    { property: 'Consentement', checkbox: { equals: true } },
    { property: 'Confirmation', select: { is_empty: true } },
    { property: 'Email', email: { is_not_empty: true } },
    { property: 'Atelier', relation: { is_not_empty: true } },
    { timestamp: 'created_time', created_time: { on_or_after: since } },
  ] };
  var rows = [];
  var cursor = null;
  do {
    var body = { filter: filter, page_size: 100 };
    if (cursor) body.start_cursor = cursor;
    var page = notion_('post', '/data_sources/' + INSCRIPTIONS_DATA_SOURCE_ID + '/query', body);
    rows = rows.concat(page.results);
    cursor = page.has_more ? page.next_cursor : null;
  } while (cursor);
  return rows;
}

/** A broken template stops the run before any row is touched: the registrations stay pending. */
function readTemplate_() {
  var properties = notionGet_('/pages/' + TEMPLATE_PAGE_ID).properties;
  var template = { subject: textOf_(properties['Objet']).trim(), body: textOf_(properties['Corps']).trim() };
  if (!template.subject || !template.body) throw new Error('Confirmation template without subject or body');
  var unknown = (template.subject + template.body).match(/«[^»\s]+»/g) || [];
  unknown = unknown.filter(function (marker) { return TEMPLATE_MARKERS.indexOf(marker.slice(1, -1)) === -1; });
  if (unknown.length) throw new Error('Unknown marker in the confirmation template: ' + unknown.join(', '));
  return template;
}

/** Returns null when the workshop cannot be confirmed (cancelled, draft, no date). */
function confirmationMessage_(template, atelier, firstName, atelierId) {
  var properties = atelier.properties;
  var status = properties['Statut'] && properties['Statut'].select && properties['Statut'].select.name;
  var date = properties['Date'] && properties['Date'].date;
  var title = textOf_(properties['Titre']).trim();
  if ((status !== 'Publié' && status !== 'Complet') || !date || !date.start || !title) return null;

  var start = localDateTime_(date.start);
  var values = {
    'prénom': safeFirstName_(firstName),
    'atelier': title,
    'jour': frenchDay_(start, false),
    'date': frenchWhen_(start, date.end ? localDateTime_(date.end) : null),
    'lieu': textOf_(properties['Lieu']).trim(),
    'adresse': textOf_(properties['Adresse']).trim(),
    'infos': textOf_(properties['Infos pratiques']).trim(),
  };
  var body = fill_(template.body, values);
  var google = googleCalendarUrl_(title, start, date.end ? localDateTime_(date.end) : null,
    [values['lieu'], values['adresse']].filter(Boolean).join(', '), values['infos']);
  var file = API_URL + '/api/ateliers/' + encodeURIComponent(atelierId) + '/calendrier.ics';
  return {
    subject: fill_(template.subject, values),
    body: body + '\n\nAjouter à mon agenda\nGoogle Agenda : ' + google + '\nApple / Outlook : ' + file,
    html: htmlBody_(body, google, file),
  };
}

/** Prefilled event, in Geneva time. A day without time is an all-day event, with an exclusive end. */
function googleCalendarUrl_(title, start, end, location, details) {
  var two = function (number) { return (number < 10 ? '0' : '') + number; };
  var day = function (date, offset) {
    return new Date(Date.UTC(date.year, date.month - 1, date.day + offset)).toISOString().slice(0, 10).replace(/-/g, '');
  };
  var moment = function (date) { return day(date, 0) + 'T' + date.time.replace('h', '') + '00'; };
  var dates = start.time
    ? moment(start) + '/' + moment(end && end.time ? end : start)
    : day(start, 0) + '/' + day(end || start, 1);
  var query = { action: 'TEMPLATE', text: title, dates: dates, ctz: TIME_ZONE, location: location, details: details };
  return 'https://calendar.google.com/calendar/render?' + Object.keys(query)
    .filter(function (key) { return query[key]; })
    .map(function (key) { return key + '=' + encodeURIComponent(query[key]); })
    .join('&');
}

/** The text of the template, escaped, then the two calendar buttons. */
function htmlBody_(body, google, file) {
  var escape = function (text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };
  var button = function (url, label) {
    return '<a href="' + escape(url) + '" style="display:inline-block;margin:0 8px 8px 0;padding:10px 16px;' +
      'background:#262845;color:#ffffff;text-decoration:none;border-radius:2px;font-weight:bold">' + label + '</a>';
  };
  return '<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.5">' +
    '<div>' + escape(body).replace(/\n/g, '<br>') + '</div>' +
    '<p style="margin:24px 0 8px">Ajouter à mon agenda :</p>' +
    '<div>' + button(google, 'Google Agenda') + button(file, 'Apple / Outlook') + '</div></div>';
}

/** Line by line: an empty first name leaves "Bonjour,", any other empty value removes its line. */
function fill_(text, values) {
  return text.split('\n').map(function (line) {
    if (!values['prénom']) line = line.replace(/ ?«prénom»/g, '');
    var empty = false;
    var filled = line.replace(/«([^»\s]+)»/g, function (marker, name) {
      if (!values[name]) empty = true;
      return values[name] || '';
    });
    return empty ? null : filled;
  }).filter(function (line) { return line !== null; }).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/** Anyone can type an address on the form: a first name that looks like a link is left out. */
function safeFirstName_(value) {
  var name = String(value || '').trim();
  var suspicious = name.length > 40 || /[\n«»<>@\/]|www\.|[\w-]\.[a-z]{2,}/i.test(name);
  return suspicious ? '' : name;
}

/** Notion date ("2027-01-11", or with time and offset) → Geneva calendar date and time. */
function localDateTime_(value) {
  var local = /T.*(Z|[+-]\d{2}:?\d{2})$/.test(value)
    ? Utilities.formatDate(new Date(value), TIME_ZONE, "yyyy-MM-dd'T'HH:mm")
    : value;
  var match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(local);
  return {
    year: Number(match[1]), month: Number(match[2]), day: Number(match[3]),
    time: match[4] ? match[4] + 'h' + match[5] : '',
  };
}

function frenchDay_(date, withWeekday) {
  var text = (date.day === 1 ? '1er' : String(date.day)) + ' ' + FRENCH_MONTHS[date.month - 1] + ' ' + date.year;
  if (!withWeekday) return text;
  return FRENCH_DAYS[new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay()] + ' ' + text;
}

/** "lundi 11 janvier 2027, de 19h00 à 22h00". */
function frenchWhen_(start, end) {
  var startDay = frenchDay_(start, true);
  var sameDay = !end || frenchDay_(end, true) === startDay;
  if (sameDay) {
    if (!start.time) return startDay;
    return end && end.time ? startDay + ', de ' + start.time + ' à ' + end.time : startDay + ' à ' + start.time;
  }
  return 'du ' + startDay + (start.time ? ' à ' + start.time : '') +
    ' au ' + frenchDay_(end, true) + (end.time ? ' à ' + end.time : '');
}

function setConfirmation_(row, state, sentAt) {
  var properties = { 'Confirmation': { select: { name: state } } };
  if (sentAt) properties['Confirmation envoyée le'] = { date: { start: sentAt.toISOString() } };
  notion_('patch', '/pages/' + row.id, { properties: properties });
}

/** One recipient only. */
function problemWith_(recipient, subject, body) {
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(recipient)) return 'invalid recipient';
  return subject && body ? '' : 'missing subject or message';
}

/** Flattens an email, text or title property into a plain string. */
function textOf_(property) {
  if (!property) return '';
  if (property.type === 'email') return property.email || '';
  var parts = property.rich_text || property.title || [];
  return parts.map(function (part) { return part.plain_text; }).join('');
}

function notion_(method, path, body) {
  return notionFetch_(path, { method: method, contentType: 'application/json', payload: JSON.stringify(body) });
}

function notionGet_(path) {
  return notionFetch_(path, { method: 'get' });
}

/** The error carries no response body: Notion messages can quote what a person typed. */
function notionFetch_(path, options) {
  var token = PropertiesService.getScriptProperties().getProperty('NOTION_TOKEN');
  if (!token) throw new Error('Missing script property NOTION_TOKEN');
  options.headers = { Authorization: 'Bearer ' + token, 'Notion-Version': NOTION_VERSION };
  options.muteHttpExceptions = true;
  var response = UrlFetchApp.fetch('https://api.notion.com/v1' + path, options);
  var status = response.getResponseCode();
  if (status >= 300) throw new Error('Notion ' + status + ' on ' + path);
  return JSON.parse(response.getContentText());
}
