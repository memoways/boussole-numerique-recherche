# Envoyer et suivre les emails de la base « Envois Gmail »

Commun à toutes les initiatives (Boussole, Memoways, Gamiways, etc.). Un script Google Apps Script, installé dans le compte Google qui envoie, fait deux choses :

- **envoyer** (toutes les minutes) les fiches que le bouton Notion a mises en file (`Statut = À expédier`), sans la mention « Envoyé via Notion Automations » que le bouton d’envoi de Notion ajoutait ;
- **suivre** (toutes les 5 minutes) les messages écrits à la main avec le lien Gmail prérempli, et passer la fiche à « Envoyé ».

La confirmation automatique des inscriptions aux ateliers Boussole est un [script à part](../boussole-confirmation-inscription/README.md), dans son propre projet Apps Script. Ne pas la coller ici. La copie des fils étiquetés « Mesh » dans le corps des fiches Mesh Contacts est aussi un [script à part](../mesh-depuis-gmail/README.md) : l’intégration « Envois Gmail » n’a pas accès à cette base.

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
2. Sur <https://script.google.com>, avec le compte qui envoie, ouvrir le projet, remplacer tout le contenu par `Code.gs` et enregistrer. Copier depuis GitHub, ou avec `LANG=en_US.UTF-8 pbcopy` : sans UTF-8, les accents s’abîment et Notion refuse le statut « √Ä exp√©dier ».
3. Première fois seulement : ajouter la propriété du script `NOTION_TOKEN`. Le jeton ne va ni dans le code, ni dans le dépôt, ni dans une conversation.
4. Choisir la fonction `install`, Exécuter, et accepter l’autorisation Google : le script peut désormais **envoyer** des messages depuis ce compte.

Le nom affiché de l’expéditeur est `SENDER_NAME`. Le script envoie depuis le compte où il est installé, quel que soit « Expéditeur modèle ».

## Arrêter et dépanner

Pour arrêter : onglet Déclencheurs, supprimer `sendQueuedEmails` et `syncSentEmails` ; supprimer l’intégration Notion révoque le jeton. L’onglet Exécutions donne la raison de chaque fiche non envoyée ou ignorée, sans nom ni adresse.

## Test local

`node tools/gmail-notion-sync/Code.test.cjs` (ou `pnpm test:gmail`, inclus dans `pnpm verify`) vérifie l’envoi avec des services simulés, sans réseau ni message réel.
