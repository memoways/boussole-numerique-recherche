# État — retrait des scripts Gmail MemoWays — 16 décembre 2026

Les deux projets Google Apps Script internes à MemoWays ont quitté ce dépôt le 16 décembre 2026. Ils vivent dans le dépôt privé `memoways/memoways-automations`.

| Ancien emplacement | Rôle |
|---|---|
| `tools/gmail-notion-sync/` | Envoi des fiches « Envois Gmail » mises en file |
| `tools/mesh-depuis-gmail/` | Copie des fils étiquetés « Mesh » dans le corps de la fiche Mesh Contacts |

`docs/ETAT_MESH_DEPUIS_GMAIL_2026-12-16.md` part avec le script Mesh.

Ce dépôt conserve `tools/boussole-confirmation-inscription/`. `pnpm test:gmail` ne lance que `node tools/boussole-confirmation-inscription/Code.test.cjs`. Le workflow `.github/workflows/verify.yml` appelle `pnpm verify`, qui inclut ce test.

Les notes des 8 et 10 décembre sur les bases Notion « Modèles d’email » et « Envois Gmail » restent ici. Elles décrivent les bases et l’essai réel, pas le code du script.
