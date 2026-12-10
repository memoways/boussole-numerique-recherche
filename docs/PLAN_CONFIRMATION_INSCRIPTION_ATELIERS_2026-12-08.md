# Plan — confirmation par e-mail après inscription à un atelier (8 décembre 2026)

**Statut : approuvé par Ulrich le 10 décembre 2026 (script Google). Ce document garde l’analyse du 8 décembre ; le comportement construit est décrit dans [l’état du 10 décembre](./ETAT_CONFIRMATION_INSCRIPTION_ATELIERS_2026-12-10.md).**

## Aujourd’hui (vérifié le 8 décembre)

- Formulaire de `/participer` → `POST /api/ateliers/:id/inscriptions` (API partenaire) → une ligne dans la base Notion « Inscriptions ateliers Boussole ». Rien dans PostgreSQL, aucun e-mail (code : `services/partner-feedback-api/src/ateliers.ts`).
- Stocké : prénom, nom, e-mail, structure, remarque facultative, consentement, statut `Inscrit`, atelier lié, date d’inscription.
- Consentement affiché : « J’accepte que ces informations soient enregistrées pour organiser cet atelier. »
- Le message de succès ne promet aucun e-mail.

## Services d’envoi existants

| Service | État constaté | Pour une confirmation |
|---|---|---|
| Script Google « Envois Gmail » | installé, passage toutes les 5 minutes, lit seulement les messages envoyés | à étendre ; aucun nouveau service |
| Automatisation Notion « Send mail to » | non utilisée ; envoie depuis un Gmail lié, offre payante | sans code ; voir les inconnues ci-dessous |
| Dreamlit, projet « Boussole démarrage » | un workflow publié, déclenché par la boîte PostgreSQL des récapitulatifs partenaires | demanderait une table PostgreSQL, une copie des données personnelles et une migration |
| SMTP dans l’API (`mail.ts`) | code présent pour les invitations ; configuration en production non vérifiée | demanderait des secrets Coolify, des reprises et une trace à construire |
| Plunk | newsletters en production | écarté : `/v1/send` crée un contact Plunk, ce qui mêle les inscriptions à l’outil newsletter |

## Proposition : étendre le script Google

Le script lit les inscriptions et envoie la confirmation depuis Gmail.

1. **Notion** : ajouter `Confirmation envoyée le` (date) aux inscriptions. Créer un modèle « Confirmation d’inscription » dans « Modèles d’email » (type `Logistique`, initiative Boussole). Variables : `«prénom»`, `«atelier»`, `«date»`, `«lieu»`, `«adresse»`.
2. **Script** : un fichier distinct dans `tools/`, avec sa propre liste de configurations (base d’inscriptions, modèle). Une autre initiative = un modèle et une entrée de configuration, avec les mêmes noms de propriétés.
3. **Règle d’envoi** : statut `Inscrit`, consentement coché, atelier lié, e-mail présent, `Confirmation envoyée le` vide, et inscription créée après une date de mise en service. Les inscriptions antérieures ne reçoivent donc rien automatiquement.
4. **Contre les doublons** : verrou du script, date écrite juste après l’envoi, et contrôle du dossier « Envoyés » avant tout envoi (cas où l’écriture Notion échoue).
5. **Accès** : l’intégration « Envois Gmail » reçoit en plus « Inscriptions ateliers Boussole » et « Ateliers Boussole ». Pas la base des contacts. Google demandera une nouvelle autorisation : l’envoi de messages.
6. **Site** : annoncer l’e-mail sous le champ d’adresse et dans le message de succès, sans promettre de délai. À publier après la mise en service du script.
7. **Contrôles** : tests avec Gmail et Notion simulés, `pnpm verify`, puis un seul essai réel vers l’adresse d’Ulrich, avec son accord.

**Ce que cela implique** : l’e-mail arrive après quelques minutes (environ 15 lors du premier essai du script de suivi), part du compte Gmail d’Ulrich, et s’arrête si le déclencheur ou le jeton est retiré. Les quotas d’envoi Google s’appliquent ; non vérifiés, a priori loin du volume de deux ateliers de 15 places par défaut.

## Variante sans code : automatisation Notion

« Page ajoutée » → « Send mail to ». Envoi en quelques minutes au plus (l’aide Notion annonce jusqu’à deux minutes). La documentation officielle lue le 8 décembre ne dit pas :

- si une page créée par l’API déclenche l’automatisation ;
- si une propriété `Email` peut servir de destinataire (elle cite les propriétés personne, les membres et une adresse saisie) ;
- s’il existe un journal des envois.

Chaque initiative demanderait sa propre automatisation, modifiable seulement par la personne qui a lié son Gmail. Un essai réel serait nécessaire avant de la retenir. Sources : [automatisations](https://www.notion.com/help/database-automations), [boutons](https://www.notion.com/help/database-buttons).

## Consentement et données

- La confirmation répond à une demande de la personne et sert à organiser l’atelier : à notre lecture, la case actuelle la couvre, à condition de l’annoncer. Ce n’est pas un avis juridique.
- Elle n’abonne à aucune newsletter et ne contient aucun contenu promotionnel.
- Une personne peut saisir l’adresse d’un tiers. Limites existantes : champ caché anti-robots, 10 demandes par heure et par IP. L’e-mail ne reprendra ni la remarque, ni la structure, ni le nom ; le prénom sera ignoré s’il contient une adresse web ou dépasse 40 caractères.
- Nouvelle donnée stockée : la date d’envoi seulement.

## Décisions attendues

1. Script Google (recommandé) ou automatisation Notion.
2. Expéditeur : le compte où le script est installé (ulrich.fischer@memoways.com), sauf autre choix.

## Hors périmètre

Rappels avant l’atelier, annulation en ligne, liste d’attente, rattrapage des inscriptions existantes.
