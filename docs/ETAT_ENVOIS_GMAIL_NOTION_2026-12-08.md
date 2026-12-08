# État — envois personnalisés depuis Notion par Gmail, toutes initiatives (8 décembre 2026)

Aucun code du site, aucun secret dans le dépôt, aucun envoi automatique.

## Ce qui existe

Mécanique commune à toutes les initiatives. Les deux bases et le mode d’emploi (section « Emails personnels ») sont centralisés dans la page [Marketing & communication](https://app.notion.com/p/2dc511682fc380aa90e9d0345c47606b). Une page projet n’en montre que des vues liées filtrées, jamais une copie. Première page équipée : Boussole Numérique Culture, colonne « Communication ».

- Vue « Modèles Boussole » : filtre sur la relation `Initiative`.
- Vue « Envois Boussole » : filtre sur la formule `Nom initiative` (un filtre sur le rollup `Initiative` est ignoré par le connecteur) contient « Boussole Numérique Culture », ou est vide pour garder visible une ligne sans modèle. Renommer l’initiative oblige à corriger ce filtre.


- [Modèles d’email](https://app.notion.com/p/430511682fc381d4978cf63623d21304) : `Initiative`, `Type`, `Objet`, `Corps` (texte brut), `Expéditeur`. Deux modèles Boussole : save the date et invitation à s’inscrire (ateliers des 11 et 14 janvier 2027).
- [Envois Gmail](https://app.notion.com/p/430511682fc38165a3b9e2288c46946f) : une ligne par personne et par message. `Contact` (relation Mesh Contacts), `Modèle`, `Mot personnel`, `Statut`, `Envoyé le` ; `Initiative` vient du modèle ; `Prénom` et `Email` remplacent au besoin les valeurs du contact.
- [Initiatives](https://app.notion.com/p/41a511682fc381599406e7e03810820c) : référentiel qui différencie les envois ; chaque initiative liste ses modèles.

| Nature | Où | État |
|---|---|---|
| Ponctuel, relu et envoyé à la main | Modèles d’email + Envois Gmail | en place |
| Newsletter et envois groupés | Campagnes email MW (Plunk), relation `Initiative` existante | inchangé |
| Transactionnel automatique | aucun moteur | à concevoir |

Nouvel usage : créer un modèle, choisir son `Initiative` et son `Expéditeur`, puis une ligne d’envoi par personne.

## Fonctionnement

La formule `Gmail` remplace `«prénom»` et `«mot»` dans le corps du modèle et fabrique un lien de rédaction Gmail prérempli. Le message se relit, se modifie et s’envoie à la main dans Gmail. `Statut` et `Envoyé le` se remplissent à la main tant que le script de [`tools/gmail-notion-sync/`](../tools/gmail-notion-sync/README.md) n’est pas installé ; installé, il les met à jour dans les 5 minutes après l’envoi (testé avec Gmail et Notion simulés seulement, essai réel à faire). Si `Mot personnel` est vide, la formule retire aussi la ligne `«mot»` et sa ligne blanche.

Les rollups (`Prénom contact`, `Email contact`, `Objet modèle`, `Corps modèle`, `Expéditeur modèle`) alimentent la formule : l’API Notion refuse de lire les propriétés d’une page liée directement dans une formule.

## Limites

- Texte brut ; la signature dépend des réglages Gmail.
- Le texte passe dans l’adresse du lien : garder les modèles sous environ 1200 caractères.
- Modifier un modèle change tous les liens pas encore ouverts.
- Le résultat de la formule n’est pas lisible par l’API. Ulrich a vérifié le lien de la ligne « TEST » le 8 décembre (objet, accents, retours à la ligne, caractères spéciaux). Le texte d’essai a ensuite été retiré et la formule ajustée pour le mot vide : ce second rendu n’est pas encore vérifié.

## Autres types d’envois (non traités)

- Newsletter : le circuit existant (inscription `/nouvelles`, consentement, Plunk) reste inchangé. Une inscription à un atelier ou un envoi personnel ne vaut pas abonnement.
- Transactionnel automatique (confirmation d’inscription, rappels) : lot suivant. L’inscription actuelle n’envoie aucun email.
