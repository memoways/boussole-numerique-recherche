# Mise à jour des fiches « Envois Boussole » après envoi

Un lien Gmail prérempli ne prévient pas Notion. Ce script Google Apps Script regarde les messages envoyés toutes les 5 minutes et passe la fiche correspondante à `Statut = Envoyé`, avec `Envoyé le` à l’heure réelle de l’envoi.

## Règle de correspondance

Une fiche (statut « À envoyer » ou vide) est marquée quand un message envoyé a :

- le même destinataire (`Email` de la fiche, sinon celui du contact) ;
- exactement l’objet du modèle : **ne pas modifier l’objet dans Gmail** ;
- une date postérieure à la création de la fiche.

## Installation (une fois)

1. Créer une intégration interne Notion dans l’espace Ulrich (<https://www.notion.so/profile/integrations>), avec la lecture et la mise à jour du contenu.
2. Dans la base « Envois Boussole », menu `•••` → Connexions → ajouter cette intégration. Si les colonnes reprises du contact ou du modèle arrivent vides, ajouter aussi la connexion à « Modèles d’email Boussole » et à la base des contacts : cette dernière donne alors à l’intégration l’accès à tous les contacts.
3. Sur <https://script.google.com>, avec le compte qui envoie les messages, créer un projet et y coller `Code.gs`.
4. Paramètres du projet → Propriétés du script : ajouter `NOTION_TOKEN` avec le jeton de l’intégration. Le jeton ne va ni dans le code, ni dans le dépôt, ni dans une conversation.
5. Dans l’éditeur, choisir la fonction `install` puis Exécuter, et accepter l’autorisation Google. Le script reçoit un accès à Gmail : il ne fait que chercher et lire les messages envoyés.

## Arrêter

Dans Apps Script, onglet Déclencheurs, supprimer le déclencheur `syncSentEmails`. Supprimer l’intégration Notion révoque le jeton.

## Dépannage

L’onglet Exécutions affiche `Rows marked as sent: N` ou l’erreur renvoyée par Notion.
