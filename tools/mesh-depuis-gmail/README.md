# Mesh depuis Gmail

Un script Google Apps Script, **dans son propre projet**, recopie les fils Gmail étiquetés « Mesh » dans le corps de la fiche Mesh Contacts déjà existante. Il est indépendant de l’[envoi générique](../gmail-notion-sync/README.md) et de la [confirmation Boussole](../boussole-confirmation-inscription/README.md). Ne pas le coller dans le projet « Envois Gmail depuis Notion » : l’intégration « Envois Gmail » n’a pas accès à Mesh Contacts, par choix du 8 décembre 2026.

Décision d’Ulrich Fischer du 16 décembre 2026 : c’est lui qui glisse un e-mail sur l’étiquette « Mesh ». L’échange est alors écrit dans le corps de la fiche de la personne, pour suivre la conversation. Une page séparée (ticket ou lead) qui ne mettrait qu’un lien dans Mesh a été écartée.

Le script n’est pas installé par cette livraison. Il n’envoie aucun e-mail, ne crée pas l’étiquette, ne crée aucune fiche et n’écrit dans aucune page tant que le mode essai est actif.

## Ce qu’il fait

Toutes les 5 minutes, il lit les fils qui portent l’étiquette (hors corbeille et spam). Pour chaque participant externe, il cherche une fiche dont `Primary Email` ou `Secondary Email` est exactement cette adresse.

| Situation | Effet |
|---|---|
| Une seule fiche | Le fil est écrit dans son corps. |
| Plusieurs participants, chacun sur une seule fiche | Le même fil est écrit dans chacune. |
| Adresse absente, ou présente sur plusieurs fiches | Rien n’est écrit pour cette adresse. Le journal nomme l’adresse et, s’il y en a plusieurs, les identifiants de fiches. Les autres participants encore univoques sont écrits. |
| Seulement les adresses d’Ulrich | Rien n’est écrit. |
| Étiquette retirée ensuite | Le texte déjà copié reste. Le script ne supprime rien. |

Le corps n’est pas remplacé. S’il n’y a pas encore de titre « Échanges email », le script l’ajoute à la fin de la page. Chaque fil est un volet repliable, inséré juste sous ce titre. Le titre du volet est : date du dernier message (Europe/Zurich), sens `reçu` ou `envoyé`, objet, nombre de messages. Exemple : `17 décembre 2026 · envoyé · Bonjour · 2 messages`.

Dans le volet : un lien « Ouvrir dans Gmail », puis chaque message avec la date et l’heure de Zurich, le sens, l’expéditeur, les destinataires, le texte, les noms des pièces jointes (les fichiers ne sont pas copiés) et un repère du message. Un repère du fil évite d’écrire deux fois le même échange. Une réponse ultérieure s’ajoute dans le même volet, à sa place dans l’ordre des dates, sans réécrire les messages déjà copiés. Les citations (`Le … a écrit :`, `On … wrote:` ou un bloc final de lignes `>`) et la signature (ligne `--`) sont repliées quand le repère est net. Un message long est découpé en blocs de 2 000 caractères, limite de Notion.

Les adresses d’Ulrich sont ignorées pour le rapprochement : `ulrich.fischer@memoways.com` en permanence, plus le compte qui exécute le script, ses alias Gmail, et la propriété `OWN_ADDRESSES`. Un message parti de l’une d’elles est marqué `envoyé`.

## Mode essai

Tant que la propriété `DRY_RUN` n’est pas `false`, le script lit Gmail et Notion mais n’écrit rien. Le journal commence par `Mode essai : rien n'est écrit dans Notion.` et décrit la section, le volet et les messages qui seraient ajoutés. `previewMeshThreads` force ce mode, même si `DRY_RUN` vaut `false`.

## Installation

1. Dans Gmail, avec le compte qui lira les fils, créer l’étiquette `Mesh` (exactement ce nom, ou un autre nom reporté dans `GMAIL_LABEL`). Ne pas la créer depuis le script.
2. Dans Notion, créer une intégration interne « Mesh depuis Gmail », distincte de « Envois Gmail ». Capacités : lire le contenu, insérer du contenu, mettre à jour le contenu. La connecter **uniquement** à la base Mesh Contacts (`collection://17751168-2fc3-8141-bba9-000b1c9494c4`). Ne pas lui donner « Envois Gmail » ni les autres bases.
3. Sur <https://script.google.com>, avec le compte Gmail concerné, créer un **nouveau** projet, le nommer « Mesh depuis Gmail », runtime V8. Remplacer tout `Code.gs` par le fichier de ce dossier et enregistrer. Depuis ce dossier : `LANG=en_US.UTF-8 pbcopy < Code.gs` (sans UTF-8, les accents s’abîment et le titre « Échanges email » ne sera pas reconnu).
4. Paramètres du projet, propriétés du script :

   | Propriété | Valeur |
   |---|---|
   | `NOTION_TOKEN` | Jeton de l’intégration « Mesh depuis Gmail ». Ni dans le code, ni dans le dépôt, ni dans une conversation. |
   | `DRY_RUN` | `true` pour l’essai. `false`, `non` ou `0` pour écrire. Absente, elle vaut `true`. |
   | `GMAIL_LABEL` | Facultatif. Défaut `Mesh`. |
   | `OWN_ADDRESSES` | Facultatif. Autres adresses d’Ulrich, séparées par des virgules. |

5. Choisir `installMeshSync`, Exécuter, et accepter l’autorisation Google (lecture Gmail, pas d’envoi). Cela vérifie que la base répond, puis crée un déclencheur de `syncMeshThreads` toutes les 5 minutes. Tant que `DRY_RUN` n’est pas `false`, ce déclencheur n’écrit rien.

## Essai sur une fiche

1. Laisser `DRY_RUN` à `true`. Choisir une fiche dont l’adresse principale ou secondaire n’existe sur aucune autre fiche.
2. Dans Gmail, glisser un fil avec cette personne sur l’étiquette « Mesh ».
3. Exécuter `previewMeshThreads`. Le journal doit nommer la fiche, le volet et le nombre de messages, et ne doit pas contenir le texte du message. La page Notion ne change pas.
4. Passer `DRY_RUN` à `false`, exécuter `syncMeshThreads` une fois. La section « Échanges email » apparaît en bas de la fiche, sans effacer le reste. Rouvrir le volet : lien Gmail, message, repères. Les propriétés de la fiche ne changent pas.
5. Répondre dans le même fil, laisser l’étiquette, relancer `syncMeshThreads`. La réponse s’ajoute dans le même volet ; l’ancien message n’est pas dupliqué.
6. Retirer l’étiquette et relancer. Le volet reste.

Une adresse inconnue ou en double n’écrit rien pour elle : le journal le dit. Ne pas créer de fiche pour la débloquer depuis ce script.

S’il y a plus de 25 fils étiquetés, un passage en écriture en traite 25 et reprend plus loin au suivant ; les 5 plus récents sont revus à chaque passage dès que la fenêtre a avancé. L’essai regarde toujours les 25 plus récents.

## Survie après une resynchronisation Mesh

On ne sait pas si un texte ajouté dans le corps survit à la synchro qui remplit Mesh Contacts. Le script n’efface rien de son côté, mais la synchro pourrait remplacer la page. À vérifier une fois, sur la fiche d’essai, avant d’étiqueter des échanges importants :

1. Noter une phrase du volet et l’heure de `Dernière synchronisation` sur la fiche.
2. Lancer la resynchronisation Mesh habituelle.
3. Rouvrir la même fiche. Si « Échanges email » est encore là, le corps survit. S’il a disparu, arrêter le déclencheur et ne plus compter sur ce script tant que la synchro n’a pas un mode qui préserve le corps.

Si Notion répond 400 ou 403 à l’écriture, la fiche est peut-être verrouillée par la synchro : le journal donne le statut, et rien d’autre n’est inventé pour contourner.

## Arrêter

Onglet Déclencheurs, supprimer `syncMeshThreads`. Retirer l’intégration Notion révoque le jeton. Le texte déjà copié reste dans les fiches.

## Limites connues

- Pas de nouvelle fiche, pas de choix au hasard quand l’adresse est ambiguë.
- Une adresse en copie absente de Mesh est signalée à chaque passage ; elle ne bloque pas l’écriture sur les fiches trouvées de façon univoque.
- `Reply-To` compte parmi les participants.
- Brouillons ignorés. Un corps illisible est réessayé au passage suivant, sans être marqué comme copié.
- Au-delà de 100 000 caractères, le texte du message est tronqué avec la mention `(texte tronqué)`.
- Le repli des citations et des signatures est une heuristique simple. Un échange cité au milieu du texte peut se retrouver dans le volet « Citation ».
- Les propriétés Mesh ne sont pas modifiées. L’historique écrit ici n’alimente pas `Dernier échange`.

## Test local

`node tools/mesh-depuis-gmail/Code.test.cjs` (ou `pnpm test:gmail`, inclus dans `pnpm verify`) vérifie le rapprochement, les doublons, l’ajout des réponses dans l’ordre des dates et le découpage à 2 000 caractères, avec Gmail et Notion simulés. Aucun réseau, aucun message réel, aucune page réelle.
