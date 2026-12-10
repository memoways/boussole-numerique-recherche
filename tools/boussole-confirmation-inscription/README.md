# Confirmation d’inscription aux ateliers Boussole

Propre à la Boussole Numérique Culture. Un script Google Apps Script, **dans son propre projet**, envoie toutes les minutes un e-mail à chaque nouvelle inscription faite sur le site, depuis le compte Google où il est installé. Il est indépendant de l’[envoi générique depuis « Envois Gmail »](../gmail-notion-sync/README.md) : modifier l’un ne touche pas l’autre.

Un seul script pour tous les ateliers Boussole : rien à faire pour un nouvel atelier publié.

| Élément Notion | Rôle |
|---|---|
| « Inscriptions ateliers Boussole » | Fiches `Statut = Inscrit`, consentement coché, atelier et e-mail remplis, `Confirmation` vide, créées après la mise en service. |
| « Ateliers Boussole » | Titre, date (heure de Genève), lieu, adresse, infos pratiques. |
| Modèle [« Confirmation d’inscription — ateliers Boussole »](https://app.notion.com/p/432511682fc381a2aa82eed16f7e6724) | Objet et texte. Repères : `«prénom»`, `«atelier»`, `«jour»`, `«date»`, `«lieu»`, `«adresse»`, `«infos»`. Une ligne dont le repère est vide est retirée. |
| `Confirmation` et `Confirmation envoyée le` | `Envoi en cours`, `Envoyée` ou `Erreur`, puis la date. |

Une fiche est marquée avant le départ : elle ne reçoit jamais deux messages. `Erreur` : adresse non valide, atelier non publié ou sans date, refus de Gmail. Pour renvoyer, vider `Confirmation` (après avoir vérifié les messages envoyés si elle est restée sur `Envoi en cours`). Une fiche saisie à la main reçoit aussi la confirmation : cocher `Consentement` en dernier. Le prénom est omis s’il ressemble à une adresse web ou dépasse 40 caractères. Un repère inconnu dans le modèle bloque tout envoi sans toucher aux fiches.

## Boutons agenda

Sous le texte du modèle, le script ajoute « Google Agenda » (événement prérempli, heure de Genève) et « Apple / Outlook » (fichier `.ics` servi par l’API : `GET /api/ateliers/:id/calendrier.ics`). La version texte du mail donne les deux liens. Le lien `.ics` répond « introuvable » pour un atelier brouillon, annulé ou passé. Un agenda déjà rempli ne suit pas un changement de date.

Pour mettre le script à jour : déployer l’API d’abord, vérifier le lien `.ics`, puis remplacer tout `Code.gs` dans le projet Apps Script et enregistrer. Le déclencheur et la propriété `NOTION_TOKEN` restent en place.

## Mise en service

1. Connecter à l’intégration « Envois Gmail » les bases « Inscriptions ateliers Boussole » et « Ateliers Boussole » (pas les contacts). Le modèle est dans « Modèles d’email », déjà connectée.
2. Sur <https://script.google.com>, avec le compte qui envoie, créer un **nouveau** projet, remplacer tout `Code.gs` par celui de ce dossier et enregistrer. Depuis ce dossier : `LANG=en_US.UTF-8 pbcopy < Code.gs` (sans UTF-8, les accents s’abîment).
3. Dans les paramètres du projet, ajouter la propriété du script `NOTION_TOKEN` (jeton de l’intégration « Envois Gmail »). Le jeton ne va ni dans le code, ni dans le dépôt, ni dans une conversation.
4. Exécuter `installConfirmations` et accepter l’autorisation Google. Le journal indique la date à partir de laquelle les inscriptions sont confirmées. La fonction s’arrête avant d’activer quoi que ce soit si une base ou le modèle est inaccessible.

Deux projets ne doivent jamais confirmer en même temps : ils pourraient écrire deux fois à la même personne.

Pour arrêter : onglet Déclencheurs, supprimer `sendRegistrationConfirmations`.

## Test local

`node tools/boussole-confirmation-inscription/Code.test.cjs` (ou `pnpm test:gmail`, inclus dans `pnpm verify`), avec Gmail et Notion simulés.
