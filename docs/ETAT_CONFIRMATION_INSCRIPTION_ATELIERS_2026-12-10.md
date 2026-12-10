# État — confirmation d’inscription aux ateliers — 10 décembre 2026

**Construit et testé avec des services simulés. Pas encore en service : aucun e-mail envoyé, aucune inscription de test.**

## Choix

Ulrich a approuvé l’envoi par le script Google « Envois Gmail », depuis son Gmail. Le [plan du 8 décembre](./PLAN_CONFIRMATION_INSCRIPTION_ATELIERS_2026-12-08.md) a été revu :

- **Dreamlit** : se déclenche depuis PostgreSQL ; les inscriptions ne sont que dans Notion. Il faudrait une copie des données, une migration et un redéploiement.
- **Plunk** : `/v1/send` crée ou met à jour un contact ([documentation](https://docs.useplunk.com/api-reference/public-api/sendEmail)) ; les inscrits se mêleraient aux contacts newsletter.
- **Automatisation Notion** : ajoute « Envoyé via Notion Automations ».

Écarts avec le plan : déclencheur toutes les minutes, fiche marquée avant le départ (plus de contrôle du dossier « Envoyés »), repères `«jour»` et `«infos»` ajoutés.

## Livré

- `tools/gmail-notion-sync/Confirmations.gs` et ses tests, ajoutés à `pnpm verify`. Fonctionnement et mise en service : [mode d’emploi](../tools/gmail-notion-sync/README.md#confirmation-des-inscriptions-aux-ateliers).
- Notion : propriétés `Confirmation` et `Confirmation envoyée le` sur les inscriptions ; modèle « Confirmation d’inscription — ateliers Boussole ».
- Site : la confirmation est annoncée sous le champ d’adresse et dans le message de succès, sans délai promis. L’API ne change pas.
- Contrôles : `pnpm verify` ; fenêtre d’inscription vue sur ordinateur et mobile avec une API simulée.

## Reste à faire

Connecter les deux bases à l’intégration, installer le script, faire un essai réel vers l’adresse d’Ulrich avec son accord, puis fusionner (le site ne doit pas annoncer l’e-mail avant). L’inscription antérieure à la mise en service ne reçoit rien automatiquement.
