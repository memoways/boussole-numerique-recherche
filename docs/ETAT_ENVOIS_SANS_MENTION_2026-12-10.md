# État — envois Gmail sans mention Notion — 10 décembre 2026

## Constat

Le bouton Notion « Envoyer email » (action « Send mail to ») fonctionne depuis le 9 décembre, test réel reçu. Il ajoute en bas de chaque message « Envoyé via Notion Automations ». Aucune option de l’action ni de la documentation consultée ne permet de la retirer. Ulrich a choisi d’envoyer par le script Google.

Piège résolu le 9 décembre : l’autorisation Gmail d’une automatisation Notion est distincte de la connexion des Réglages. Compte affiché en rouge : « Ajouter un compte Gmail » depuis l’automatisation, sans rien déconnecter. Notion marquait « Envoyé » même quand l’envoi échouait.

## Livré dans le dépôt

Envoi des fiches mises en file par le script, décrit dans [`tools/gmail-notion-sync/README.md`](../tools/gmail-notion-sync/README.md), testé avec des services simulés.

## En service depuis le 10 décembre

- Base « Envois Gmail » : propriétés `Message final`, `Message à envoyer`, `Objet à envoyer` et statuts `À expédier`, `Envoi en cours`, `Erreur`.
- Bouton « Envoyer email » : l’action « Send mail to » est supprimée ; il met la fiche en file.
- Script installé dans le compte Google d’Ulrich, `install` exécuté.
- Essai réel vers sa propre adresse : mail reçu à 13:41, sans mention, une seule ligne vide quand le mot personnel manque ; fiche passée à « Envoyé » avec l’heure.

Pièges rencontrés : une copie du script sans UTF-8 abîme les accents (Notion répond 400 sur le statut) ; dans la formule de propriété, `.first()` échoue sur un rollup de texte.

Non essayés en réel : un envoi à un autre destinataire, un mot personnel rempli, le statut « Erreur ».

Les inscriptions du site ne passent pas par ce bouton (voir le [plan de confirmation](./PLAN_CONFIRMATION_INSCRIPTION_ATELIERS_2026-12-08.md)).
