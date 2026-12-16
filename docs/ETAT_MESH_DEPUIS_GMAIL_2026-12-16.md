# État — Mesh depuis Gmail — 16 décembre 2026

## Décision

Ulrich Fischer, le 16 décembre 2026 : dans Gmail, c’est lui qui glisse un e-mail sur l’étiquette « Mesh ». L’échange doit être écrit dans le corps de la fiche Mesh Contacts de la personne, pour suivre la conversation. Il a écarté une page séparée (ticket ou lead) qui ne mettrait qu’un lien dans la fiche. Il a demandé de démarrer le développement.

L’intégration Notion « Envois Gmail » n’a pas accès à Mesh Contacts, par choix du 8 décembre 2026. Le script est donc un projet Apps Script séparé, sur le modèle de la confirmation Boussole.

## Livré dans le dépôt

Script, tests et mode d’emploi : [`tools/mesh-depuis-gmail/`](../tools/mesh-depuis-gmail/README.md).

- Lecture des fils étiquetés « Mesh », rapprochement par `Primary Email` ou `Secondary Email`, sans création de fiche.
- Section « Échanges email », un volet par fil, réponses ajoutées dans l’ordre des dates, repères contre les doublons, blocs de 2 000 caractères.
- Adresse absente ou présente sur plusieurs fiches : rien pour cette adresse, ligne dans le journal.
- Mode essai par défaut (`DRY_RUN`), et `previewMeshThreads` qui n’écrit jamais.
- Retrait de l’étiquette : le texte déjà copié n’est pas supprimé.
- Tests locaux avec services simulés, branchés dans `pnpm test:gmail`.

Aucun déploiement Apps Script, aucune étiquette créée, aucune écriture dans une page Notion réelle, aucun e-mail envoyé.

## Pas encore fait

- Créer l’étiquette, l’intégration « Mesh depuis Gmail » limitée à Mesh Contacts, le projet Apps Script et le jeton : voir le mode d’emploi.
- Essai réel sur une fiche, puis passage de `DRY_RUN` à `false`.
- Vérifier si le corps survit à une resynchronisation Mesh. Ce point est inconnu ; le script ne peut pas le trancher.
