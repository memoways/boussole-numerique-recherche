# État — confirmation d’inscription aux ateliers — 10 décembre 2026

**En service depuis le 10 décembre 2026 dans son propre projet Apps Script. Essai réel réussi.**

## Choix

Ulrich a approuvé l’envoi par le script Google « Envois Gmail », depuis son Gmail. Le [plan du 8 décembre](./PLAN_CONFIRMATION_INSCRIPTION_ATELIERS_2026-12-08.md) a été revu :

- **Dreamlit** : se déclenche depuis PostgreSQL ; les inscriptions ne sont que dans Notion. Il faudrait une copie des données, une migration et un redéploiement.
- **Plunk** : `/v1/send` crée ou met à jour un contact ([documentation](https://docs.useplunk.com/api-reference/public-api/sendEmail)) ; les inscrits se mêleraient aux contacts newsletter.
- **Automatisation Notion** : ajoute « Envoyé via Notion Automations ».

Ulrich a ensuite demandé de séparer les usages : l’envoi générique et la confirmation Boussole sont deux scripts, chacun dans son projet Apps Script.

Écarts avec le plan : déclencheur toutes les minutes, fiche marquée avant le départ (plus de contrôle du dossier « Envoyés »), repères `«jour»` et `«infos»` ajoutés.

## Livré

- `tools/boussole-confirmation-inscription/` et ses tests, ajoutés à `pnpm verify`. Fonctionnement et mise en service : [mode d’emploi](../tools/boussole-confirmation-inscription/README.md).
- Notion : propriétés `Confirmation` et `Confirmation envoyée le` sur les inscriptions ; modèle « Confirmation d’inscription — ateliers Boussole ».
- Site : la confirmation est annoncée sous le champ d’adresse et dans le message de succès, sans délai promis. L’API ne change pas.
- Contrôles : `pnpm verify` ; fenêtre d’inscription vue sur ordinateur et mobile avec une API simulée.

## Mise en service et essai

Les deux bases sont connectées à l’intégration. Une première version, réunie avec l’envoi générique, a été retirée ; l’ancien projet ne contient plus que l’envoi, le nouveau que la confirmation.

Essai avec l’accord d’Ulrich : une inscription « Ulrich TEST » à l’atelier du 11 janvier, à son adresse. La fiche est passée à `Envoyée` et le message reçu a l’objet, la date, le lieu, l’adresse et les infos attendus, accents compris. La fiche est ensuite passée à `Annulé`, ce qui libère la place.

## Boutons agenda (même jour)

- Route publique `GET /api/ateliers/:id/calendrier.ics` : champs publics de l’atelier, horaires en UTC, aucune donnée d’inscrit.
- Script : mail HTML avec version texte, lien Google Agenda et lien `.ics` sous le texte du modèle Notion.
- Vérifié par tests (été, hiver, journée entière, échappement) et par un aperçu, sans envoi.
- API déployée et fichier `.ics` vérifié en ligne. Script mis à jour à la main par Ulrich.
- Essai réel avec l’accord d’Ulrich : une seconde inscription « Ulrich TEST » à l’atelier du 11 janvier, à son adresse, faite par l’API publique. Un seul mail, parti à la minute suivante, fiche passée à `Envoyée`. Liens lus dans le mail : Google Agenda de 19h00 à 22h00 (`Europe/Zurich`), `.ics` de 18:00 à 21:00 UTC, même titre et même lieu. Ulrich a ouvert les deux boutons et confirmé titre, horaire et lieu. Fiche passée à `Annulé` ; l’atelier affiche de nouveau 15 places.

## Limites

- Une inscription antérieure à la mise en service ne reçoit rien automatiquement.
- L’envoi générique, remis dans son projet, n’a pas été revérifié par un envoi réel. Depuis le 16 décembre 2026, son code n’est plus dans ce dépôt (dépôt privé `memoways/memoways-automations`).
