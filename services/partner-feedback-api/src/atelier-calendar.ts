/**
 * Fichier iCalendar (RFC 5545) d’un atelier publié, pour « Apple / Outlook ». Construit uniquement avec les champs
 * publics de l’atelier. Les horaires sont écrits en UTC : l’agenda les affiche à l’heure locale, été comme hiver.
 */
import { normalizeId, type AtelierPublic } from "./ateliers.js";

const UID_DOMAIN = "boussole-culture-recherche.memoways.com";

const escapeText = (value: string) =>
  value.replace(/\\/g, "\\\\").replace(/\r\n|\r|\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");

/** Lignes de 75 octets au plus, sans couper un caractère. */
function fold(line: string): string {
  const parts = [""];
  let size = 0;
  for (const character of line) {
    const bytes = Buffer.byteLength(character);
    if (size + bytes > 75) {
      parts.push(" ");
      size = 1;
    }
    parts[parts.length - 1] += character;
    size += bytes;
  }
  return parts.join("\r\n");
}

const utcStamp = (value: Date) => value.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const dayStamp = (day: string) => day.slice(0, 10).replaceAll("-", "");
const nextDay = (day: string) => new Date(Date.parse(`${day.slice(0, 10)}T00:00:00Z`) + 86_400_000).toISOString();

function dateLines(atelier: AtelierPublic): string[] {
  const { dateDebut, dateFin, avecHoraires } = atelier;
  // Date sans heure : journée entière, la fin d’un VEVENT étant exclusive.
  if (!avecHoraires) return [`DTSTART;VALUE=DATE:${dayStamp(dateDebut)}`, `DTEND;VALUE=DATE:${dayStamp(nextDay(dateFin ?? dateDebut))}`];
  const start = `DTSTART:${utcStamp(new Date(dateDebut))}`;
  return dateFin && dateFin.includes("T") ? [start, `DTEND:${utcStamp(new Date(dateFin))}`] : [start];
}

export function buildAtelierCalendar(atelier: AtelierPublic, now: Date = new Date()): string {
  const location = [atelier.lieu, atelier.adresse].filter(Boolean).join(", ");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Memoways//Boussole Numerique Culture//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${normalizeId(atelier.id)}@${UID_DOMAIN}`,
    `DTSTAMP:${utcStamp(now)}`,
    ...dateLines(atelier),
    `SUMMARY:${escapeText(atelier.titre)}`,
    ...(location ? [`LOCATION:${escapeText(location)}`] : []),
    ...(atelier.infosPratiques ? [`DESCRIPTION:${escapeText(atelier.infosPratiques)}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.map(fold).join("\r\n")}\r\n`;
}

/** Nom de fichier sûr pour l’en-tête HTTP (le slug vient d’une saisie libre dans Notion). */
export const calendarFileName = (atelier: AtelierPublic) =>
  `${atelier.slug.replace(/[^A-Za-z0-9-]+/g, "-").replace(/^-+|-+$/g, "") || "atelier"}.ics`;
