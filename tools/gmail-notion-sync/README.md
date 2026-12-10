# Envoyer et suivre les emails de la base « Envois Gmail »

Commun à toutes les initiatives (Boussole, Memoways, Gamiways, etc.). Un script Google Apps Script, installé dans le compte Google qui envoie, fait deux choses (la [confirmation des inscriptions](#confirmation-des-inscriptions-aux-ateliers) est dans un fichier à part) :

- **envoyer** (toutes les minutes) les fiches que le bouton Notion a mises en file (`Statut = À expédier`), sans la mention « Envoyé via Notion Automations » que le bouton d’envoi de Notion ajoutait ;
- **suivre** (toutes les 5 minutes) les messages écrits à la main avec le lien Gmail prérempli, et passer la fiche à « Envoyé ».

## Envoi par bouton

| Élément Notion | Rôle |
|---|---|
| Formule `Message final` | Texte du modèle avec le prénom et le mot personnel ; visible dans la fiche avant l’envoi. |
| Bouton « Envoyer email » | Fige `Objet à envoyer` (= `Objet modèle`) et `Message à envoyer` (= `Message final`), puis `Statut = À expédier`. |
| Script | Envoie à `Email`, puis `Statut = Envoyé` et `Envoyé le`. |

Formule `Message final` :

```text
replaceAll(replaceAll(replaceAll(prop("Corps modèle"), "«prénom»", if(empty(prop("Prénom")), format(prop("Prénom contact")), prop("Prénom"))), "«mot»", prop("Mot personnel")), "\n{3,}", "\n\n")
```

Dans l’action « Modifier cette page » du bouton, l’objet s’écrit `Cette page.Objet modèle.first()` et le message `Cette page.Message final`.

Statuts : `À expédier` (en file), `Envoi en cours`, `Envoyé`, `Erreur`. Une fiche quitte la file avant l’envoi : elle ne part jamais deux fois. `Erreur` signifie adresse non valide (une seule par fiche), objet ou message vide, repère « prénom » ou « mot » resté, ou refus de Gmail. Une fiche bloquée sur `Envoi en cours` : vérifier les messages envoyés avant de la remettre en file.

## Suivi des envois écrits à la main

Une fiche (statut « À envoyer » ou vide) est marquée quand un message envoyé a le même destinataire, exactement l’objet du modèle (**ne pas le modifier dans Gmail**) et une date postérieure à la création de la fiche.

## Installation ou mise à jour

1. Première fois seulement : créer une intégration interne Notion « Envois Gmail » (lecture et mise à jour du contenu), la connecter à la base « Envois Gmail » (et à « Modèles d’email » si l’objet arrive vide), mais pas à la base des contacts.
2. Sur <https://script.google.com>, avec le compte qui envoie, ouvrir le projet, remplacer tout le contenu du fichier unique `Code.gs` par `Code.gs` **suivi de** `Confirmations.gs`, puis enregistrer. Depuis ce dossier : `cat Code.gs Confirmations.gs | LANG=en_US.UTF-8 pbcopy`. Coller `Confirmations.gs` seul effacerait l’envoi. Sans UTF-8, les accents s’abîment et Notion refuse le statut « √Ä exp√©dier ».
3. Première fois seulement : ajouter la propriété du script `NOTION_TOKEN`. Le jeton ne va ni dans le code, ni dans le dépôt, ni dans une conversation.
4. Choisir la fonction `install`, Exécuter, et accepter l’autorisation Google : le script peut désormais **envoyer** des messages depuis ce compte.

Le nom affiché de l’expéditeur est `SENDER_NAME`. Le script envoie depuis le compte où il est installé, quel que soit « Expéditeur modèle ».

## Confirmation des inscriptions aux ateliers

`Confirmations.gs`, ajouté à la suite de `Code.gs` dans le projet Apps Script, envoie toutes les minutes un message à chaque nouvelle inscription faite sur le site.

| Élément | Rôle |
|---|---|
| « Inscriptions ateliers Boussole » | Fiches `Statut = Inscrit`, consentement coché, atelier et e-mail remplis, `Confirmation` vide, créées après la mise en service. |
| « Ateliers Boussole » | Titre, date (heure de Genève), lieu, adresse, infos pratiques. Rien à faire pour un nouvel atelier publié. |
| Modèle [« Confirmation d’inscription — ateliers Boussole »](https://app.notion.com/p/432511682fc381a2aa82eed16f7e6724) | Objet et texte. Repères : `«prénom»`, `«atelier»`, `«jour»`, `«date»`, `«lieu»`, `«adresse»`, `«infos»`. Une ligne dont le repère est vide est retirée. |
| `Confirmation` et `Confirmation envoyée le` | `Envoi en cours`, `Envoyée` ou `Erreur`, puis la date. |

Une fiche est marquée avant le départ : elle ne reçoit jamais deux messages. `Erreur` : adresse non valide, atelier non publié ou sans date, refus de Gmail. Pour renvoyer, vider `Confirmation` (après avoir vérifié les messages envoyés si elle est restée sur `Envoi en cours`). Une fiche saisie à la main reçoit aussi la confirmation : cocher `Consentement` en dernier. Le prénom est omis s’il ressemble à une adresse web ou dépasse 40 caractères. Un repère inconnu dans le modèle bloque tout envoi sans toucher aux fiches.

### Mise en service

1. Connecter à l’intégration « Envois Gmail » les bases « Inscriptions ateliers Boussole » et « Ateliers Boussole » (pas les contacts).
2. Mettre à jour le code comme à l’étape 2 de l’[installation](#installation-ou-mise-à-jour) (les deux fichiers à la suite), enregistrer.
3. Exécuter `installConfirmations`. Le journal indique la date à partir de laquelle les inscriptions sont confirmées. La fonction s’arrête avant d’activer quoi que ce soit si une base ou le modèle est inaccessible.

Pour arrêter : supprimer le déclencheur `sendRegistrationConfirmations`. Autre initiative : un modèle et une entrée dans `CONFIRMATIONS`, avec les mêmes noms de propriétés.

## Arrêter et dépanner

Pour arrêter : onglet Déclencheurs, supprimer `sendQueuedEmails` et `syncSentEmails` ; supprimer l’intégration Notion révoque le jeton. L’onglet Exécutions donne la raison de chaque fiche non envoyée ou ignorée, sans nom ni adresse.

## Test local

`pnpm test:gmail` (inclus dans `pnpm verify`) vérifie les envois et les confirmations avec des services simulés, sans réseau ni message réel.
