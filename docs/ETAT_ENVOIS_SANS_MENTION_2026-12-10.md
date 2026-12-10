# État — envois Gmail sans mention Notion — 10 décembre 2026

## Constat

Le bouton Notion « Envoyer email » (action « Send mail to ») fonctionne depuis le 9 décembre, test réel reçu. Il ajoute en bas de chaque message « Envoyé via Notion Automations ». Aucune option de l’action ni de la documentation consultée ne permet de la retirer. Ulrich a choisi d’envoyer par le script Google.

Piège résolu le 9 décembre : l’autorisation Gmail d’une automatisation Notion est distincte de la connexion des Réglages. Compte affiché en rouge : « Ajouter un compte Gmail » depuis l’automatisation, sans rien déconnecter. Notion marquait « Envoyé » même quand l’envoi échouait.

## Livré dans le dépôt

Envoi des fiches mises en file par le script, décrit dans [`tools/gmail-notion-sync/README.md`](../tools/gmail-notion-sync/README.md), testé avec des services simulés.

## À faire hors dépôt

1. Dans « Envois Gmail » : propriétés `Message final`, `Message à envoyer`, `Objet à envoyer` et nouveaux statuts.
2. Mettre à jour le script dans le compte Google et relancer `install`.
3. Remplacer l’action d’envoi du bouton par la mise en file, puis un envoi d’essai.

Les inscriptions du site ne passent pas par ce bouton (voir le [plan de confirmation](./PLAN_CONFIRMATION_INSCRIPTION_ATELIERS_2026-12-08.md)).
