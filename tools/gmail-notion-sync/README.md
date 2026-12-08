# Mise à jour des fiches « Envois Gmail » après envoi

Commun à toutes les initiatives (Boussole, Memoways, Gamiways, etc.). Un lien Gmail prérempli ne prévient pas Notion. Ce script Google Apps Script regarde les messages envoyés toutes les 5 minutes et passe la fiche correspondante à `Statut = Envoyé`, avec `Envoyé le` à l’heure réelle de l’envoi.

## Règle de correspondance

Une fiche (statut « À envoyer » ou vide) est marquée quand un message envoyé a :

- le même destinataire (`Email` de la fiche, sinon celui du contact) ;
- exactement l’objet du modèle : **ne pas modifier l’objet dans Gmail** ;
- une date postérieure à la création de la fiche.

## Installation (une fois)

1. Créer une intégration interne Notion « Envois Gmail » dans l’espace Ulrich (<https://www.notion.so/profile/integrations>), avec la lecture et la mise à jour du contenu.
2. Dans la base « Envois Gmail », menu `•••` → Connexions → ajouter cette intégration. Ajouter aussi la connexion à « Modèles d’email » si l’objet arrive vide. Ne pas connecter la base des contacts : l’intégration pourrait alors lire et modifier tous les contacts.
3. Sur <https://script.google.com>, avec le compte qui envoie les messages, créer un projet et y coller `Code.gs`.
4. Paramètres du projet → Propriétés du script : ajouter `NOTION_TOKEN` avec le jeton de l’intégration. Le jeton ne va ni dans le code, ni dans le dépôt, ni dans une conversation.
5. Dans l’éditeur, choisir la fonction `install` puis Exécuter, et accepter l’autorisation Google. Le script reçoit un accès à Gmail : il ne fait que chercher et lire les messages envoyés.

Le script ne voit que les envois du compte Google où il est installé. Pour envoyer depuis un second compte, l’installer aussi dans ce compte (étapes 3 à 5).

## Arrêter

Dans Apps Script, onglet Déclencheurs, supprimer le déclencheur `syncSentEmails`. Supprimer l’intégration Notion révoque le jeton.

## Dépannage

L’onglet Exécutions affiche `Pending rows: N`, la raison de chaque fiche ignorée (`missing: recipient`, `missing: subject`, `no matching sent message`), puis `Rows marked as sent: N`, ou l’erreur renvoyée par Notion. La mise à jour peut prendre plus de 5 minutes (environ 15 lors du premier essai réel).

Le destinataire est lu dans `Email`, rempli par l’automatisation Notion « Ajout email » quand le contact est choisi ; l’intégration n’a donc pas besoin de la base des contacts.

Après une modification de `Code.gs`, recoller le fichier dans le projet Apps Script ; le déclencheur reste en place.
