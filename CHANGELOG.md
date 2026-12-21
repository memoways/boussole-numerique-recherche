# CHANGELOG — Boussole Numérique Culture

Ce journal consolide les modifications **effectivement livrées** dans le dépôt. Il suit l’esprit de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) : chaque version décrit les fonctions, corrections et décisions qui ont modifié le portail ou son exploitation.

## [Unreleased]

- Correction des vulnérabilités de dépendances (21 décembre 2026) : `pnpm audit --prod` passe de 1 critique, 6 élevées, 33 modérées et 9 faibles à 0 critique, 0 élevée, 13 modérées et 2 faibles. Mises à jour de `nodemailer` (^10.0.6) et `zod` (^4.6.6), et `overrides` ajoutés ou relevés dans `pnpm-workspace.yaml` : `proxy-addr` 2.0.8, `body-parser` 2.4.0, `router>path-to-regexp` 8.4.0, `dompurify` 3.5.0, `zod` 4.6.6. `pnpm verify` et le test d’avis démo passent. Détail : [`docs/ETAT_CORRECTION_DEPENDANCES_2026-12-21.md`](docs/ETAT_CORRECTION_DEPENDANCES_2026-12-21.md).
- Retrait des scripts Apps Script internes MemoWays `tools/gmail-notion-sync/` et `tools/mesh-depuis-gmail/`, migrés vers le dépôt privé `memoways/memoways-automations`. Ce dépôt conserve `tools/boussole-confirmation-inscription/`. `pnpm test:gmail` ne lance plus que son test. Détail : [`docs/ETAT_RETRAIT_SCRIPTS_GMAIL_MEMOWAYS_2026-12-16.md`](docs/ETAT_RETRAIT_SCRIPTS_GMAIL_MEMOWAYS_2026-12-16.md).

- Mail de confirmation des ateliers : boutons « Google Agenda » (lien prérempli) et « Apple / Outlook » (fichier `.ics`, nouvelle route publique `GET /api/ateliers/:id/calendrier.ics`). Mail en HTML avec version texte ; modèle Notion inchangé. API déployée et vérifiée ; script mis à jour ; essai réel réussi le 10 décembre 2026 (deux boutons vérifiés par Ulrich, fiche d’essai annulée).

- Confirmation d’inscription aux ateliers : un script Google dédié, séparé de l’envoi générique, envoie un message depuis Gmail à chaque nouvelle inscription, et le site l’annonce ([état](docs/ETAT_CONFIRMATION_INSCRIPTION_ATELIERS_2026-12-10.md)). En service, essai réel reçu.

- Envois Gmail sans mention Notion en service (10 décembre 2026) : bouton réglé sur la mise en file, script installé, essai réel reçu. Formule `Message final` corrigée dans le mode d’emploi.

- Envois Gmail : le script envoie les fiches mises en file par le bouton Notion, sans la mention « Envoyé via Notion Automations » ([état](docs/ETAT_ENVOIS_SANS_MENTION_2026-12-10.md)). Testé avec services simulés ; installation et réglage du bouton à faire.

- Confirmation d’inscription aux ateliers : état vérifié et plan proposé ([document](docs/PLAN_CONFIRMATION_INSCRIPTION_ATELIERS_2026-12-08.md)). Documentation seule, aucun envoi.

- Envois Gmail : une automatisation Notion recopie l’adresse du contact dans `Email`, sans donner au script l’accès à la base des contacts.

- Suivi des envois Gmail installé et vérifié en réel (fiche « TEST » marquée avec l’heure d’envoi) ; le journal du script indique désormais pourquoi une fiche est ignorée.

- Envois Gmail depuis Notion : les deux bases communes et leur mode d’emploi sont centralisés dans la page Marketing & communication ; la page projet Boussole n’en montre que des vues filtrées.

- Envois Gmail depuis Notion rendus génériques : bases « Modèles d’email » et « Envois Gmail », différenciées par la base Initiatives.

- Envois Gmail depuis Notion : script Google Apps Script qui passe la fiche à « Envoyé » avec la date d’envoi. Testé avec services simulés. Code retiré de ce dépôt le 16 décembre 2026 (`memoways/memoways-automations`).

- Envois Gmail depuis Notion : le texte d’essai quitte la ligne « TEST » ; un « mot personnel » vide ne laisse plus de ligne blanche.

- Envois personnalisés pour les ateliers (8 décembre 2026) : bases Notion « Modèles d’email Boussole » et « Envois Boussole », lien de rédaction Gmail prérempli par personne, envoi manuel. Aucun code du site modifié. Détail : `docs/ETAT_ENVOIS_GMAIL_NOTION_2026-12-08.md`.

- Démo playback `/experience/demo` — **restitution : retours d'Ulrich du 25 novembre 2026**, appliqués aux trois parcours :
  - La phrase « Ce qu'on peut évaluer, on peut l'améliorer. » quitte les trois lettres (trois paragraphes) ; elle reste sur la page Projet du site.
  - **Radar explicatif** : le survol d'une dimension (par secteur, tout le radar compte), le focus ou le toucher d'une des cinq pastilles affiche à droite du radar (sous lui sur mobile) le détail de la dimension : pourquoi ce niveau (`restitution.detail`), ce que la Boussole a relevé dans le parcours (les niveaux `curseurs` avec les mots dits et l'échange), et les critères (`restitution.criteres` : ce que la Boussole regarde, puis l'échelle des quatre niveaux appliquée à la dimension, le niveau du parcours marqué). Le point et le libellé de la dimension affichée se détachent sur le radar.
  - **Trois pistes** : chaque piste dit quelle dimension elle fait avancer (`dimension`, niveau actuel → suivant) et son lien est justifié par une phrase (`lien.raison`). Six pistes mènent à l'animation correspondante de la page « À quoi ça pourrait ressembler » (ancre `#demo-micro-<id>`, la page s'y place), trois à une ressource du corpus citée dans la démo (nouvel onglet, auteur, média, langue). Le lien générique « Voir les ressources » disparaît.
  - Contrôles : `verify-demo-content` (critères, détail, raisons, liens existants) et `check-demo-playback` (survol, panneau à droite, liens des pistes). Production non publiée.

- Démo playback `/experience/demo` — **retours d'Ulrich du 24 novembre 2026**, appliqués par principe aux trois parcours (Claire, Marc, Nadia) :
  - **Questions** : toute question de la Boussole (échange, relance sur d'autres outils, classement, approfondissement, précision, validation) s'affiche dans un bloc `QuestionCard` en grand ; le rappel de la question sur les pages suivantes reste lisible.
  - **Extraction puis transformation** : après chaque réponse, une « Synthèse de la Boussole » étiquetée range la réponse dans une fiche de données structurées (`retenu.fiche`, de deux à quatre lignes champ / valeur). Elle vient après la réponse, jamais en même temps, et ne cite que ce qui est visible sur la page : le passage clé est surligné dans la réponse, jamais recopié dans la synthèse. Ce qui fonctionne et ce qui pèse (échanges « outils ») s’y affiche outil par outil.
  - **Correction du 25 novembre (relecture d’Ulrich sur la première livraison, PR #37)** : suppression des blocs sans valeur (reformulation de la réponse, notes recopiées du panneau, « à quoi ça sert » vague, légendes sous les extraits du panneau) ; suppression de la question reprise en tête de la page 2 (une seule question par page) ; plus de passage retenu cité dans une synthèse où il n’est pas visible.
  - **Précision** : six questions de relance (deux par parcours) creusent un passage ambigu, la personne répond à la voix et une note s'ajoute (`retenu.precision`).
  - **Validation en fin de dimension** : les niveaux ne s'affichent plus sous chaque réponse (« D'après ce que tu dis… » disparaît). Le dernier échange de chaque dimension a sa page de validation, où la personne valide ou corrige à la voix (`validation.voix`) ; les quatre échanges « curseurs » deviennent des questions ordinaires (cinéma 4, Marc 8, Nadia 4 et 7), trois dimensions qui n'avaient aucun niveau en reçoivent (cinéma, Marc : publics ; Nadia : outils).
  - **Playback partout** : la précision et la validation s'écrivent mot à mot avec l'onde, comme la première réponse ; la parole passe avant ce qu'elle déclenche.
  - **Restitution** : lettre ramenée de 154-173 à 101-120 mots, en courts paragraphes avec le fil rouge à part ; le niveau s'écrit sous chaque dimension du radar (comparaison comprise) ; liste latérale remplacée par une version lisible au lecteur d'écran ; couleur unique par niveau (`LEVEL_COLORS`, AA) dans le radar, la légende, les curseurs et les jauges ; légende titrée « Légende : ce que veulent dire les niveaux » ; phrase « Ni bien ni mal. Un point de départ. » retirée sous le radar de la restitution (reste dans la comparaison).
  - `verify-demo-content` et `check-demo-playback` contrôlent ces principes sur les trois parcours. Voir [`docs/ETAT_RETOURS_DEMO_PRINCIPES_2026-11-24.md`](docs/ETAT_RETOURS_DEMO_PRINCIPES_2026-11-24.md). Production non publiée.

- Refonte visuelle « spectre », **lot 1 bis** (direction visuelle) — **arrêté, aucune direction choisie** :
  - trois histoires et une grammaire commune (G1–G8) ; histoire A « Le panneau au départ » retenue, noms des cinq chemins fixés (« Partage & collaboration »), nord posé à la fin ;
  - tirage Impeccable et trois esquisses HTML (signalétique de quai, balisage de randonnée, plans coulissants), vérifiées à 1440 et 390 px, toutes écartées par Ulrich ;
  - matériel sauvegardé dans `docs/refonte-visuelle-lot1bis/` ; pistes, prototypes et captures rassemblés dans la tâche Notion « Boussole : concept design UI/UX et storytelling » à la demande d'Ulrich.
  - Voir [`docs/ETAT_REFONTE_VISUELLE_LOT1BIS_2026-11-17.md`](docs/ETAT_REFONTE_VISUELLE_LOT1BIS_2026-11-17.md). Documentaire seulement : aucun fichier de `client/` modifié ; production non publiée.

- Refonte visuelle « spectre », **lot 1** (direction visuelle) — **non terminé, aucune direction choisie** :
  - `PRODUCT.md` : section « Brand Commitments » réécrite (jetons Memoways, spectre arc-en-ciel comme engagement, multiplicité lisible, blocs bruts, grotesque libre auto-hébergée, aucune image inventée, paires de contraste AA mesurées) ; « l'identité actuelle est l'incumbent » retiré ;
  - `AGENTS.md` : règle de palette « bleu-cyan-vert-orange » remplacée par la nouvelle identité ;
  - deux mains d'esquisses de direction présentées à Ulrich, jugées **inutilisables** (bonnes idées, exécution insuffisante, pas d'histoire) ; huit esquisses HTML, captures, données du tirage et scripts sauvegardés dans `docs/refonte-visuelle-lot1-esquisses/` ;
  - règles épinglées par Ulrich consignées (titre jamais coupé, rien de rétro, boussole sans effet de cible, cohérence, storytelling) ;
  - prompt de reprise pour un modèle plus fort : `docs/PROMPT_REPRISE_REFONTE_LOT1BIS_2026-11-17.md`.
  - Voir [`docs/ETAT_REFONTE_VISUELLE_LOT1_2026-11-17.md`](docs/ETAT_REFONTE_VISUELLE_LOT1_2026-11-17.md). Documentaire seulement : aucun fichier de `client/` modifié ; production non publiée.

- Refonte visuelle « spectre », **lot 0** (correctifs immédiats, aucune nouvelle identité) :
  - boutons orange : fond `#B8531A` et texte blanc (4,89:1 au lieu de 3,14:1) pour tous les CTA, y compris le « Participer » du menu, les ateliers, la démo et le questionnaire ; surcharge CSS unique à la place des anciennes règles ;
  - radar (`AnimatedRadarGraphic`) : une seule lecture de 4 s au lieu d'une boucle, statique sous `prefers-reduced-motion` (préférence écoutée en direct) ;
  - `/projet` : « 1 500 tests » et « 600 utilisateurs… 30 % » retirés (origine non confirmée), « 3 à 7 heures par semaine » retiré, coches de la colonne « Piste Boussole » remplacées par « prévu » ou « à tester », objectifs restants en puces neutres sous « Objectifs visés à deux ans » ;
  - visuel « signaux » de la présentation partenaire : pourcentages 72/54/38 remplacés par trois lignes numérotées ;
  - graisses : `font-extrabold` et `font-black` alignés sur 700 ; Open Sans chargé en 400/500/600/700 et Roboto Mono en 500/700.
  - Voir [`docs/ETAT_REFONTE_VISUELLE_LOT0_2026-11-17.md`](docs/ETAT_REFONTE_VISUELLE_LOT0_2026-11-17.md). Fusion sur `main` ; production non publiée.

- `docs/PLAN_REFONTE_VISUELLE_SPECTRE_2026-11-17.md` : critique Impeccable du site (24/40), décisions d’Ulrich pour une nouvelle identité (couleurs Memoways, spectre arc-en-ciel, blocs bruts, grotesque libre auto-hébergée) et plan en sept lots avec le prompt du lot 0. Référencé dans `docs/README.md` et `HANDOFF.md`. Aucun changement de code ni de rendu.

- `PRODUCT.md` : contexte produit durable (public, objectif, positionnement, contraintes, accessibilité) créé via `/impeccable init`, à la racine, pour guider les futurs travaux de design. Aucun changement de code ni de rendu.

- `/nouvelles/confirmation` : texte remplacé par `Ce choix concerne uniquement le projet « Boussole Numérique Culture ».` ; phrase sur les autres abonnements retirée sur cette seule page (retour d’Ulrich sur capture).

- `/nouvelles`, `/nouvelles/confirmation`, `/nouvelles/preferences` : formulaire Boussole dédié, accord décoché, confirmation explicite et retrait du seul abonnement Boussole. Identité du projet, état indisponible honnête, fragments de jetons effacés ; aucune clé privée côté client.
- CTA newsletter dans l’accueil, Participer et le pied de page ; liens distincts vers Memoways. Collecte d’intérêt existante inchangée, aucun import ou envoi d’email.
- Routes HTML générées pour Nginx, confirmation et préférences non indexables. Backend partagé Memoways soumis au gate Staging ; livraison du code distincte de l’activation et de la Production.

## [1.10.0] — 2026-10-16 — Menu simplifié, page « Participer au projet », cartes d’atelier lisibles

### Ajouté

- Page `/participer` : les ateliers d’abord (format d’un atelier, cartes, inscription), puis le questionnaire partenaire et la demande d’invitation. Ancres `#ateliers`, `#questionnaire` et `#<slug>` d’un atelier.

### Modifié

- Menu du haut : Projet, Expérience, Partenaires, Calendrier, puis le bouton « Participer au projet » vers `/participer`. Méthode et Ateliers quittent le menu et restent dans le pied de page (colonne « Engagement » : Participer au projet, Ateliers, Partenaires, Données & gouvernance).
- `/partenaires` simplifiée : plus de mini-chronologie, de parcours en quatre étapes, de bloc ateliers ni de bloc « site compagnon ». Un CTA vers `/participer` en haut et un seul bouton « Voir le calendrier » en bas.
- Cartes d’atelier : public (« À qui s’adresse cet atelier ») et informations pratiques visibles sans clic, objectifs et programme en puces, ligne « Organisateur » retirée, libellé « Professionnel·les du cinéma ».
- `/ateliers` redirige vers `/participer` (301 Nginx, redirection client qui conserve `#<slug>`) ; canonique et SEO mis à jour, `llms.txt` et pré-rendu inclus. Les CTA « contribuer » de Projet et Méthode et le bloc d’appel de l’accueil pointent vers `/participer`.

Voir [`docs/ETAT_NAVIGATION_PARTICIPER_2026-10-16.md`](docs/ETAT_NAVIGATION_PARTICIPER_2026-10-16.md).

## [1.9.0] — 2026-10-16 — Démo : accueil sans titre, Marc et Nadia au niveau de Claire

### Modifié

- Accueil de chaque parcours : plus de titre d’accroche rédigé après coup, ni âge ni contexte. L’écran dit « Tu es Marc, metteur en scène », puis trois blocs : « Imagine que tu es Marc » (tu réponds à sa place, pour toi ce serait différent, la démo montre la mécanique et les principes), la consigne du playback et le message de confiance.
- Le champ `accroche` du JSON disparaît. Choix de la personne : « Choisis la personne dont tu prends la place », bouton « Être Claire », carte réduite au prénom et au métier.
- Marc : 12 échanges. Nouvel échange 7 sur la reprise d’un ancien spectacle (archivage des spectacles passés), nouveau curseur, deux ordres de grandeur illustratifs, une copie de plus dans la micro-démo de convergence, lettre, idéal et piste complétés.
- Nadia : 12 échanges. Nouvel échange 4 (curseurs) avec la sauvegarde des images proposée puis corrigée, réponses plus riches aux échanges 2, 9 et 11, un curseur induit à l’échange 11, un ordre de grandeur illustratif de plus, lettre et idéal complétés.
- `verify-demo-content` : refuse toute `accroche`, vérifie les textes d’accueil et impose aux trois parcours 12 échanges, au moins quatre échanges à curseurs induits et trois premiers regards avec ordre de grandeur illustratif. `check-demo-playback` : repères de Marc et de Nadia mis à jour, contrôles de l’accueil ajoutés.

Voir [`docs/ETAT_ACCUEIL_ET_PARITE_PARCOURS_2026-10-16.md`](docs/ETAT_ACCUEIL_ET_PARITE_PARCOURS_2026-10-16.md).

## [1.8.0] — 2026-10-15 — Page Ateliers et inscription en ligne (source Notion)

### Ajouté

- Page publique `/ateliers` : cartes des ateliers à venir (titre, date et horaires en fr-CH, lieu, adresse, type, public, objectifs), programme et informations pratiques dépliables, places restantes, badges « Complet » et « Inscriptions closes », ancre `/ateliers#<slug>`. État vide « Dates en cours de confirmation » avec lien vers `/partenaires`, état d’erreur avec « Réessayer ».
- Inscription en dialog (prénom, nom, e-mail, structure, remarque facultative, consentement) avec validation, focus sur le premier champ en erreur et états chargement, succès (« Inscription enregistrée », sans promesse d’e-mail), erreur, doublon, complet et clos.
- API : `GET /api/ateliers` (Statut Publié ou Complet, début à partir d’aujourd’hui en heure de Zurich, `placesRestantes`, `inscriptionsOuvertes`, cache de 5 minutes) et `POST /api/ateliers/:id/inscriptions` (Zod, champ caché anti-robots, limite de 10 demandes par heure et par IP, revérification de l’ouverture et des places, doublon e-mail + atelier refusé en 409, verrou par atelier). Données dans les bases Notion « Ateliers Boussole » et « Inscriptions ateliers Boussole » via les data sources (version d’API `2025-09-03`), avec le jeton `NOTION_TOKEN` déjà utilisé pour les retours du démonstrateur ; aucun PostgreSQL, aucun e-mail.
- Variables d’environnement `NOTION_ATELIERS_DS_ID` et `NOTION_INSCRIPTIONS_DS_ID` (API, `docker-compose.partner-feedback.yml`, `config/ENVIRONMENT.md`).
- Entrée « Ateliers » dans la navigation principale et le footer ; bloc d’appel vers `/ateliers` sur l’accueil et sur `/partenaires`.
- SEO : titre, description, canonique et Open Graph, page statique pré-rendue, sitemap, `llms.txt`, fil d’Ariane, redirection Nginx `/ateliers/` → `/ateliers`.
- `pnpm test:ateliers`, inclus dans `pnpm verify`, avec un Notion simulé ; `/ateliers` ajouté à `pnpm audit:mobile`.

### À savoir

- L’intégration « Boussole démo » doit pouvoir lire le contenu des deux bases (elle n’avait que « insérer du contenu ») et ces bases doivent lui être partagées ; sans cela, l’API répond 502 (`403 restricted_resource` dans les journaux) et `/ateliers` affiche son message d’erreur.
- Activé en production le 15 octobre 2026 et contrôlé contre les vraies bases : liste, inscription, doublon, complet, consentement absent et atelier inconnu, avec un atelier de test ensuite supprimé. Non vérifié : `docker build`, appareils réels, interface testée seulement avec une API simulée.

Voir [`docs/ETAT_ATELIERS_INSCRIPTION_2026-10-15.md`](docs/ETAT_ATELIERS_INSCRIPTION_2026-10-15.md).

## [1.7.0] — 2026-10-15 — Démo : Marc recentré sur la préparation, la médiation et la tournée ; Nadia part de ses outils

### Modifié

- Okafor : la ressource « I Tried Every “Second Brain” App… » quitte le catalogue de « D’autres regards » et l’échange 1 de Marc. Onze ressources restent, chacune citée au moins une fois.
- Marc : la création en répétition reste humaine et hors écran, et la Boussole le retient. Le parcours porte sur la préparation (références, scénographie, arrivée d’une costumière), la médiation et la communication (programmateurs, médiateurs, dossier pour les scolaires), puis la logistique de tournée. Échanges 1 à 5 réécrits ; 6 à 11 inchangés.
- Marc, micro-démos : « Une décision, une trace » (`note`) est remplacée par « Les références rejoignent le dossier du spectacle » (`source-unique`) ; « Un socle, plusieurs documents » (`fiche`) montre la médiation ; « Une info, plusieurs copies » est conservée. Lettre, pistes et idéal reprennent ce cadre.
- Nadia : le parcours commence par ses outils de tous les jours (échange 1, approfondissement conservé) et le numérique responsable (2), puis l’inventaire vient comme besoin précis (3). Ordre des dimensions : outils, données, publics, compétences, partage. Onze échanges au lieu de dix.
- Nadia, ouverture : archives d’atelier qui dorment (échange 4, quatrième curseur), envie de montrer le travail par séries et de l’expliquer à une classe (7), IA locale pour retrouver des liens entre les œuvres (9). « Où va quoi » gagne une place « Archives d’atelier ».
- `verify-demo-content` : ordre des dimensions de Nadia mis à jour. `check-demo-playback` : repères de Marc et de Nadia alignés (11 échanges, premiers regards 2, 4, 7, 9 et 11, rebonds 2 et 9).

Voir [`docs/ETAT_RETOUCHES_MARC_NADIA_2026-10-15.md`](docs/ETAT_RETOUCHES_MARC_NADIA_2026-10-15.md).

## [1.6.8] — 2026-10-15 — Démo : Nadia, approfondissement sur ses outils choisis

### Modifié

- Nadia, échange 3 : après le classement, la Boussole creuse ses trois outils en tête (Proton Mail, kDrive, LibreOffice) : ce qui tient la route (savoir où sont ses messages, ses images rangées comme son inventaire) et ce qui pèse, côté pratique (liens Google et fichiers Word des galeries à convertir, partenaires qui ne savent pas ouvrir le kDrive et copies qui circulent, mise en page abîmée quand une galerie ouvre son fichier dans Word). Les capsules arrivent l’une après l’autre. La question de fond sur le numérique responsable reste à l’échange 4.
- Deux notes de plus retenues : « formats des galeries à convertir » et « copies qui circulent hors du kDrive ». La phrase retenue « C’est politique. », reprise par le rebond de l’échange 4, est conservée.

### Vérifié

- `tsc`, `verify:demo-content`, Playwright (710 contrôles, sans échec) et lecture visuelle de la page 2 de l’échange 3. Les trois parcours ont maintenant leur approfondissement sur les outils.

## [1.6.7] — 2026-10-15 — Démo : Marc, outils de tournée en liste et approfondissement

### Modifié

- Marc, échange 8 : « Le planning de tournée, il vit où ? » devient une liste d’outils de tournée, jouée comme celle de Claire : repérage à la voix (Google Sheets, WhatsApp), relance avec boutons (e-mails, fiche technique en PDF activés par la réponse, Outlook et Dropbox qui arrivent ensuite), classement qui se construit au fil de la parole.
- Approfondissement propre à Marc : sur le Sheets, WhatsApp et les mails, ce qui tient la route et ce qui pèse (besoins techniques absents du Sheets, information de tournée introuvable trois semaines plus tard, mails réécrits à la main). Les capsules arrivent l’une après l’autre. L’échange 9 (WhatsApp, Meta) reste tel quel.
- Deux notes de plus retenues : « besoins techniques absents du Sheets » et « mails de tournée réécrits à la main ». La phrase retenue de l’échange 8, reprise par le rebond de l’échange 11, est conservée.

### Vérifié

- `tsc`, `verify:demo-content`, Playwright (710 contrôles, sans échec) et lecture visuelle des pages 1 et 2 de l’échange 8.

## [1.6.6] — 2026-10-15 — Démo : toute parole a son onde et s’écrit mot à mot

### Modifié

- Les paroles secondaires d’un échange (réponse à la relance sur d’autres outils, classement, approfondissement) s’écrivent comme la première : onde animée, curseur, texte mot à mot, clic pour l’afficher en entier (`SpokenBubble`, `useTypedSpeech`). Elles apparaissaient jusque-là d’un bloc.
- Approfondissement (Claire, échange 1) : les trois capsules « Ce qui marche / Ce qui pèse » arrivent l’une après l’autre, quand la fin du passage qui les concerne est dite (`outils.approfondissement.outils[].dit`).
- Micro-démo « Une décision, une trace » (Marc) : les phrases dictées s’écrivent mot à mot avec l’onde, au lieu d’apparaître d’un bloc.
- `verify-demo-content` contrôle que les mots des capsules figurent dans la réponse d’approfondissement, dans l’ordre ; `check-demo-playback` vérifie l’arrivée progressive des capsules et la présence de l’onde.

### Vérifié

- `tsc`, `verify:demo-content`, Playwright (710 contrôles, sans échec) et lecture visuelle de la page 1 et de la page 2 de l’échange 1 de Claire et de la dictée de Marc.

## [1.6.5] — 2026-10-15 — Démo : le classement des outils se fait au fil de la parole

### Modifié

- Échanges « outils », page 2 : la parole de classement s’écrit en haut, mot à mot. Les outils démarrent en ordre alphabétique (rien n’est classé) et montent à leur rang au moment où les mots qui les désignent sont dits. Les numéros n’apparaissent qu’à la fin.
- `outils.ordre` devient une liste `{ outil, dit }` : `dit` reprend les mots de `classement` qui placent l’outil. Nadia : la phrase de classement nomme désormais SwissTransfer et son site au lieu de « le reste ».
- `verify-demo-content` contrôle que ces mots figurent dans la parole de classement, dans l’ordre du classement ; `check-demo-playback` vérifie le départ en désordre, l’absence de numéros pendant la parole et l’ordre final.

### Vérifié

- `tsc`, `verify:demo-content`, Playwright (707 contrôles, sans échec) et lecture visuelle de la page 2 de l’échange 1 de Claire.

## [1.6.4] — 2026-10-15 — Démo : relance sur d’autres outils, boutons activés par la parole

### Modifié

- Échanges « outils » (Claire 1 et 11, Marc 4, Nadia 3), page 1 : après la première liste, la Boussole pose une question de relance (`outils.question`) avec des boutons d’outils du même registre. La personne répond à la voix : la réponse s’écrit mot à mot et chaque bouton s’active quand les mots qui le désignent sont dits (`ajoutes[].dit`). De nouveaux boutons arrivent selon ce qui vient d’être dit (`suites`, par exemple Signal et Telegram après WhatsApp). Les boutons proposés qui ne sont pas cités restent non sélectionnés.
- Les boutons sont de vrais boutons (`aria-pressed`) : un clic ajoute ou retire un outil non cité. Le choix n’est pas enregistré et ne change pas le classement joué ; la mention « Tu peux aussi cliquer… » le dit.
- Le bouton « Autre » n’est plus proposé : la voix le remplace.
- `ajoutes` devient une liste `{ outil, dit }`. `verify-demo-content` contrôle la question, les mots déclencheurs dans la réponse et que les suites n’existent pas déjà parmi les options ; `check-demo-playback` vérifie l’activation, l’arrivée des nouveaux boutons et le clic.

### Vérifié

- `tsc`, `verify:demo-content`, Playwright (702 contrôles, desktop et mobile, sans échec) et lecture visuelle de l’échange 1 de Claire.

## [1.6.3] — 2026-10-15 — Calendriers alignés sur trois jalons, titre d’accueil multicolore

### Modifié

- Calendriers de l’accueil, de `/partenaires` et de `/timeline` (ainsi que les descriptions SEO, `llms.txt` et pages pré-rendues) alignés sur trois jalons : **octobre 2026** (démonstrateur, prototype léger avec 3 persona, retours implémentés directement) ; **fin 2026 – début 2027** (échanges et ateliers avec les professionnels de la culture, partenariats de co-conception et de dissémination) ; **février–mars 2027** (publication d’une première version de la Boussole). La phase 04 « Diffuser et accompagner » de `/timeline` est conservée.
- Hero de l’accueil : libellé « Description du projet » retiré, titre en dégradé multicolore (bleu Memoways → vert → jaune → orange), sous-titre plus petit, phrase du démonstrateur remplacée par « Pour tester l’outil en mode conversationnel, via 3 persona fictifs ».

## [1.6.2] — 2026-10-15 — Démo : échanges découpés en pages, écriture plus rapide

### Modifié

- Un échange chargé n’est plus affiché sur un seul écran. Pour les échanges « outils » (ex. échange 1 de Claire), la page 1 montre la question, la réponse et les outils repérés ; la page 2 le classement du plus au moins important et l’approfondissement. Une page « Ce que la Boussole retient » s’ajoute quand la réception compte au moins deux blocs (curseurs à valider, « D’autres regards », point d’étape). Les échanges légers restent sur une seule page.
- Un bouton orange « Voir la suite » passe d’une page à l’autre ; « Passer l’animation » affiche la fin de la page en cours. « Partie n sur N » s’affiche à côté du numéro d’échange, et chaque page repart du haut.
- Transcription écrite environ 2,4 fois plus vite (55 ms par mot au lieu de 130, durée bornée entre 0,9 et 2,8 s) ; pauses de l’approfondissement raccourcies.
- `scripts/check-demo-playback.mjs` suit les nouvelles pages ; le sélecteur de l’onde est corrigé.

## [1.6.1] — 2026-10-15 — Boutons d’appel lisibles et hero de la démo plus engageant

### Modifié

- Tous les boutons orange d’appel à l’action (accueil, `/experience`, démo) ont désormais un **texte blanc** ; le survol passe à un orange plus foncé. Le contrôle de contraste (`scripts/check-contrast.mjs`) vérifie le couple blanc sur orange (3:1, seuil grand texte).
- Hero de l’accueil agrandi (titre, texte, bouton plus haut et plus large, ombre orange) pour donner envie d’essayer l’expérience.
- Hero de `/experience` réécrit : titre « Essayez la Boussole avant qu’elle existe », texte de vente, bouton **« Voir une démonstration du parcours »** tout en haut, et aperçu visuel d’une conversation.

### Supprimé

- Le label orange « Prévisualisation du futur prototype » et les trois pastilles du hero de `/experience`. Les pastilles orange et blanc sont réservées aux boutons d’appel.
- Le bloc d’appel « Voir la conversation se dérouler » en bas de `/experience` : il ne reste que le bouton du hero et le bloc sous les quatre écrans.

## [1.6.0] — 2026-10-15 — Accueil : bouton vers la démo, démo plus compacte

### Ajouté

- Hero de l’accueil : bouton orange **« Essayer l’expérience Boussole »** vers `/experience/demo`, avec la mention « Une conversation fictive en playback : cliquez sur le bouton orange à chaque échange pour la faire avancer ».
- Démo : encadré orange « Tu fais avancer la conversation » sur l’écran d’accueil de chaque parcours, et rappel « Clique sur le bouton orange… » au premier échange, tant que la réponse n’est pas lancée. Ils expliquent que le playback demande de cliquer à chaque étape.

### Modifié

- Hero de l’accueil resserré (marges, tailles, textes raccourcis) pour que le bouton soit visible sans défiler, sur ordinateur comme sur smartphone.
- Démo : gain de hauteur partout (bandeau, en-tête, progression, marges, question, réponse, curseurs, barre de commandes, cartes des personas, encadré de confiance), sur ordinateur et smartphone.

### Vérifié

- `pnpm verify`, `verify-demo-content`, captures Playwright de l’accueil et de la démo en 1280 × 720 et 390 × 780.

## [1.5.2] — 2026-10-15 — Démo playback : les outils d’abord à la voix, la liste ensuite

### Modifié

- Les quatre échanges « cases » (Claire 1 et 11, Marc 4, Nadia 3) ne montrent plus une liste d’outils cochée d’avance. La personne parle ; la Boussole repère les outils nommés, avec les mots exacts qui les justifient (`outils.cites[].dit`) ; elle propose des outils du même registre ; la personne en ajoute à la voix, souvent un oubli (`ajoutes`, `complement`) ; puis elle les classe du plus au moins important (`ordre`, `classement`).
- Claire, échange 1 : approfondissement sur les trois outils en tête (Gmail / Outlook, Excel / Sheets, WeTransfer) : « Ce qui fonctionne » et « Ce qui pèse » (`outils.approfondissement`), pour montrer qu’une liste permet d’aller en profondeur. Une note de plus est retenue : « validations en allers-retours de mails ». Les deux autres parcours n’ont pas cet approfondissement.
- Nadia, échange 3 : la réponse nomme désormais ses outils (LibreOffice, Proton Mail, kDrive, GIMP) ; la phrase citée en restitution est conservée.
- Machine de lecture : nouvelles phases `detecting`, `proposing`, `ranking`, `probing` entre la parole et la prise de note. « Passer l’animation » et le mouvement réduit affichent tout d’un coup.
- `verify-demo-content` contrôle chaque échange « cases » (outils cités = passages exacts de la transcription, ajouts distincts, classement complet, approfondissement sur les outils en tête). `check-demo-playback` attend jusqu’à 45 s la fin d’un échange.

### Vérifié

- `pnpm verify`, `pnpm verify:demo-content`, `check-demo-playback` (voir [`docs/ETAT_OUTILS_VOIX_D_ABORD_2026-10-15.md`](./docs/ETAT_OUTILS_VOIX_D_ABORD_2026-10-15.md)).

## [1.5.1] — 2026-10-15 — Démo playback : parole en direct, curseurs en contexte, typographie

### Modifié

- La réponse vocale et sa transcription sont simultanées : le texte s’écrit dès que l’onde s’anime, au rythme de la parole (de 1,8 à 5,5 s selon la longueur), et l’onde s’apaise sur le dernier quart du texte jusqu’à s’arrêter avec lui. « {prénom} parle… » disparaît.
- Les curseurs induits ne tombent plus hors contexte : une phrase résume ce qui a été dit (`retenu.resume`), et chaque curseur rappelle les mots exacts qui justifient son niveau (« Tu as dit : « … » », champ `dit`) ou indique « Tu n’en as pas encore parlé. » (`nonAborde`), souvent là où la personne corrige.
- Le libellé au-dessus de la question devient « La question de la Boussole ».
- Typographie allégée dans toute la démo : la question et les titres passent en graisse normale, en plus grand ; les autres textes en gras passent en demi-gras.
- Claire : la citation de Nadia Okafor sous l’échange 2 est retirée (quatre échanges avec ressources).
- Sur smartphone, une marge sous l’échange évite que le bouton du tiroir recouvre la dernière ligne.
- `verify-demo-content` contrôle le résumé et l’indice de chaque curseur (passage exact d’une réponse déjà donnée) et les nouveaux libellés ; `check-demo-playback` vérifie l’écriture pendant l’onde, l’onde au repos en fin de texte, les indices et le résumé à chaque échange.

### Vérifié

- `pnpm verify`, `pnpm test:demo-feedback`, Playwright (687 contrôles sur le build servi par Nginx, 693 sur le serveur de développement, sans échec). Détail : [`docs/ETAT_LOT4_DEMO_PLAYBACK_2026-10-15.md`](./docs/ETAT_LOT4_DEMO_PLAYBACK_2026-10-15.md#retouches-du-15-octobre-2026-v151).

## [1.5.0] — 2026-10-15 — Démo playback : ressources liées et finitions (lot 4)

### Ajouté

- « D’autres regards » : sous 13 échanges des trois parcours, une ou deux citations courtes tirées des « Ressources web MW » liées au projet, avec auteur, média, titre et lien « Lire l’article » (nouvel onglet, `rel="noopener noreferrer"`, mention lue par les lecteurs d’écran). Une citation d’une source anglaise s’affiche traduite, avec la mention « traduit de l’anglais ». Sélection, traductions et libellé validés par Ulrich dans l’annexe v3 du PRD.
- Catalogue `client/src/data/demo-ressources.json` (12 ressources : identifiant de page Notion, auteur, média, URL publique nettoyée, langue, statut éditorial pour mémoire) et champ `ressources` des étapes. Aucun appel à Notion au runtime.
- Événement de mesure `demo_ressource_ouverte` (persona, échange, ressource), sans donnée personnelle.
- Restitution : ligne « Les citations de ce parcours viennent du corpus de veille du projet. », avec un lien vers `/ressources`.
- Tiroir mobile : le bouton « Ce que je retiens (n) » pulse brièvement quand la réponse ajoute des éléments (désactivé en mouvement réduit).

### Modifié

- Le bloc « La Boussole retient » sous la réponse est retiré : notes et extrait restent dans le panneau et surlignés dans la transcription. Les curseurs induits et « {prénom} valide. » passent dans un encadré « D’après ce que tu dis… » ; la correction de curseur reste affichée sous la réponse.
- Écriture de Marc, de Nadia et de la comparaison reprise d’après les retours d’Ulrich : phrases plus courtes, sans le mot « concret » ni la tournure « ce n’est pas X, c’est Y » (premiers regards, lettres, pistes, textes des micro-démos, titre et texte de la comparaison). Les mêmes tournures sont retirées du reste de la démo (accueil, deux premiers regards et une réplique de Claire). La phrase sous les radars devient « Ni bien ni mal. Un point de départ. ».
- Micro-démo « Où va quoi » de Nadia : la légende courte reste dans l’inventaire, les textes longs vont dans des documents liés aux numéros.
- `verify-demo-content` contrôle les ressources liées (catalogue, URL en `https` sans traceur ni redirection de newsletter, 30 mots au plus, original pour une source anglaise, deux citations au plus par échange qui se répondent, quatre à sept échanges par parcours jamais consécutifs, au moins une ouverture, aucune ressource répétée) et bannit les tournures ci-dessus.
- `check-demo-playback` vérifie l’absence de l’ancien bloc, les curseurs induits, « D’autres regards » aux bons échanges, les liens, la mesure d’ouverture, le signal du tiroir et l’origine des citations dans la restitution.
- `check-contrast` couvre les couleurs du nouveau bloc.

### Vérifié

- `pnpm verify`, `pnpm test:demo-feedback`, `scripts/check-contrast.mjs`, 17 mutations de `verify-demo-content` refusées, contrôles Playwright sur le serveur de développement (628) et sur le build servi par Nginx (622), sans échec ; routes directes via Nginx.
- Deux avis de test réels, un vocal et un avec e-mail, reçus dans « Retours démo Boussole ».
- Détail : [`docs/ETAT_LOT4_DEMO_PLAYBACK_2026-10-15.md`](./docs/ETAT_LOT4_DEMO_PLAYBACK_2026-10-15.md).

## [1.4.3] — 2026-10-14 — Démo playback : Marc, Nadia et comparaison (lot 3)

### Ajouté

- Parcours de Marc (metteur en scène, 11 échanges) et de Nadia (plasticienne, 10 échanges) jouables de bout en bout, repris de l’annexe v2 du PRD : trame concret → général → ce qui pèse, premiers regards repliés, correction de curseur, deux rebonds, une question de numérique responsable, numérique idéal, restitution (lettre, radar, citations, trois pistes vers les pages Ressources existantes) et trois micro-démos chacun.
- Gabarit de micro-démo `note` (« Une décision, une trace ») : trois phrases dictées deviennent une note de répétition structurée, puis partagée avec l’équipe.
- Écran de comparaison des trois parcours, entre les fonctions futures et l’avis : la même dimension (Données & archivage) formulée par chaque persona, avec lien vers l’échange, et les trois radars côte à côte sur le même ordre d’axes. Le parcours suivi est signalé ; « Voir le parcours de… » mène aux deux autres.

### Modifié

- Le bouton de l’écran « futur » devient « Comparer les trois parcours » ; le choix du persona n’affiche plus de parcours « en préparation ».
- `verify-demo-content` contrôle les trois personas, les gabarits `note`, `fiche` et `source-unique`, et les textes de la comparaison.
- `check-demo-playback` rejoue les trois parcours à 1280 et 390 px avec des repères par persona, puis la comparaison (radars, formulations, liens, clavier, mouvement réduit) et les redirections des étapes absentes.
- `check-contrast` couvre le badge de la comparaison et les contours des radars.

### Vérifié

- `pnpm verify`, `pnpm test:demo-feedback`, `scripts/check-contrast.mjs` et 330 contrôles Playwright sur le serveur de développement et sur le build servi par Nginx ; routes directes via Nginx. Avis de test réels reportés. Détail et contenu complété pour relecture : [`docs/ETAT_LOT3_DEMO_PLAYBACK_2026-10-14.md`](./docs/ETAT_LOT3_DEMO_PLAYBACK_2026-10-14.md).

## [1.4.2] — 2026-10-14 — Démo playback : refonte du parcours Claire (lot 2bis)

### Modifié

- Parcours de Claire réécrit selon l’annexe v2 du PRD, validée le 14 octobre 2026 : 12 échanges suivant la trame concret → général → ce qui pèse, centrés sur la redondance des informations, la source de vérité, la transmission des processus et l’IA nourrie de contexte. Le nommage de fichiers disparaît. Numérique idéal, lettre de restitution (9 phrases), radar, citations et pistes repris de l’annexe.
- Échelle qualitative : Exploration · Improvisation · Organisé · Orchestré (au lieu de Bricolage, Structuré, Fluide), avec une définition par niveau affichée sous le radar, en aide repliable sous les curseurs et au survol des jauges.
- Les points d’étape deviennent « Un premier regard » : bloc replié par défaut sous le dernier échange de chaque dimension, ouvert au clic ou au clavier.
- « Ce qui peut s’améliorer » devient « Ce qui pourrait être plus léger ».
- Micro-démos centrées sur les données : « Une info, cinq endroits » (des valeurs qui divergent convergent vers une fiche film qui fait foi), « Où va quoi » (base structurée, documents, suivi de tâches, stockage des médias) et « Valider sans allers-retours » (un document, sa liste de validation et son historique). Le gabarit d’arborescence et de nommage est retiré.
- Guillemets et points-virgules tenus par des espaces insécables dans les transcriptions et les textes concernés.

### Ajouté

- Événement de mesure `demo_regard_ouvert` (persona, échange, dimension) à chaque ouverture d’un premier regard.
- `verify-demo-content` contrôle l’échelle et ses définitions, l’absence de l’ancienne échelle, 2 à 3 échanges par dimension, au moins un échange « ce qui pèse » (`pese: true`) après l’entrée concrète, un seul premier regard sous le dernier échange de chaque dimension, les libellés de restitution et les nouveaux gabarits de micro-démos.
- `check-demo-playback` couvre les 12 échanges, les regards repliés par défaut, leur ouverture au clic et au clavier sans changer d’étape, la mesure d’ouverture, l’aide des niveaux, les définitions sous le radar et le chevauchement des libellés de l’échelle à 390 px.

### Vérifié

- `pnpm verify`, `pnpm test:demo-feedback`, `scripts/check-contrast.mjs` (nouvelles paires en AA) et 105 contrôles Playwright à 1280 et 390 px sur le serveur de développement et sur le build servi par Nginx ; routes directes via Nginx. Détail et contenu complété pour relecture : [`docs/ETAT_LOT2BIS_DEMO_PLAYBACK_2026-10-14.md`](./docs/ETAT_LOT2BIS_DEMO_PLAYBACK_2026-10-14.md).

## [1.4.1] — 2026-10-14 — Démo playback : parcours Claire de bout en bout (lot 2)

### Ajouté

- Parcours de Claire (productrice cinéma) jouable de bout en bout : 11 échanges sur les cinq dimensions, numérique idéal, restitution, micro-démos, fonctions futures, puis avis. Script repris de l’annexe A du PRD.
- Lecture des échanges : question en fondu, réponse de Claire (cases cochées une à une, micro-scénario A/B/C/D ou voix avec onde animée), transcription mot par mot, temps de digestion puis « La Boussole retient ». Curseurs qualitatifs induits avec correction animée, rebonds mémoire et points d’étape « Premier constat » avec ordre de grandeur illustratif.
- Panneau « Ce que la Boussole retient » (extraits, notes par dimension, repères par dimension) : colonne rétractable sur ordinateur, bouton « Ce que je retiens (n) » et tiroir sur smartphone. Le cumul est déduit de l’URL.
- Restitution : lettre, radar Recharts qualitatif sans chiffre dessiné axe par axe, ce qui fonctionne et ce qui peut s’améliorer reliés aux phrases dites, trois pistes vers les ressources du site. Trois micro-démos au clic et cinq fonctions futures grisées.
- Commandes « Passer l’animation » et « Aller à la restitution », raccourcis clavier (Entrée ou Espace pour avancer, flèches pour changer d’étape), respect de `prefers-reduced-motion`.
- Deux blocs « Voir une démonstration du parcours » sur `/experience` : la démo devient publique. Marc et Nadia restent « en préparation ».

### Modifié

- `verify-demo-content` contrôle la grammaire complète des étapes et la restitution des personas « pret ».
- `check-contrast` couvre les nouvelles couleurs de texte de la démo.

### Vérifié

- `pnpm verify`, `pnpm test:demo-feedback`, contrôles Playwright à 1280 et 390 px (parcours complet, sauts de chapitre, rechargement direct, bouton retour, clavier, mouvement réduit, tiroir, aucun débordement ni erreur console) sur le serveur de développement et sur le build servi par Nginx, et routes directes via Nginx. Détail et contenu complété pour relecture : [`docs/ETAT_LOT2_DEMO_PLAYBACK_2026-10-14.md`](./docs/ETAT_LOT2_DEMO_PLAYBACK_2026-10-14.md).

## [1.4.0] — 2026-10-14 — Démo playback : socle et avis réel (lot 1)

### Ajouté

- Route `/experience/demo` et `/experience/demo/:persona/:etape`, chargée en différé, en mode immersif : bandeau « Démonstration — parcours fictif », en-tête minimal avec « Quitter la démo », barre de progression à cinq segments dans l’ordre du persona plus la restitution. Aucun menu, fil d’Ariane ni pied de page du site.
- Choix entre trois personas fictifs (Claire, Marc, Nadia), accueil avec message de confiance et écran « en préparation » pour les étapes du parcours qui seront livrées au lot 2.
- Avis final réel : texte ou dictée (enregistrer, réécouter, transcrire, relire, envoyer), e-mail facultatif, champ caché anti-robots et confirmation « Merci, ton avis est bien arrivé. ». Le texte est conservé en cas d’échec d’envoi.
- API : `POST /api/public/demo-feedback` écrit l’avis dans la base Notion « Retours démo Boussole » (aucune écriture PostgreSQL) et `POST /api/public/demo/transcribe` transcrit la dictée via Deepgram, sans stocker l’audio. Variables `NOTION_TOKEN` et `NOTION_FEEDBACK_DB_ID`.
- Contenu de la démo dans `client/src/data/demo-parcours.json`, contrôlé par `scripts/verify-demo-content.mjs` (intégré à `pnpm verify`) ; test `pnpm test:demo-feedback`.
- Mesure GrainQL de la démo via `window.GrainTag.track`, sans effet si le script est absent et sans adresse e-mail.

### Modifié

- La transcription Deepgram est extraite dans `services/partner-feedback-api/src/deepgram.ts` et partagée avec la route d’invitation ; une erreur réseau vers Deepgram répond désormais 502 au lieu d’une erreur serveur non gérée.
- Nginx : règle dédiée au préfixe `/experience/demo/` avec repli vers sa page statique et `X-Robots-Tag: noindex`. Le reste du site garde ses vraies 404.
- SEO : `/experience/demo` est une page `noindex`, hors sitemap et `llms.txt`.

### Vérifié

- `pnpm verify`, `pnpm test:demo-feedback`, rendus à 1280 px et 390 px sans débordement ni erreur console, et routes directes via Nginx (`/experience/demo/*`, `/projet`, `/timeline`, `/references`). `docker build` n’a pas pu être exécuté faute de Docker sur la machine. Détail dans [`docs/ETAT_LOT1_DEMO_PLAYBACK_2026-10-14.md`](./docs/ETAT_LOT1_DEMO_PLAYBACK_2026-10-14.md).
- Activé le 14 octobre 2026 après configuration de `NOTION_TOKEN` et `NOTION_FEEDBACK_DB_ID` sur l’API Coolify : un avis de test texte est bien arrivé dans Notion. Sans ces variables, l’endpoint répond 503.

## [1.3.23] — 2026-09-14 — Accueil recentré sur la raison d’être du projet

### Modifié

- Le hero de l’accueil reprend une lecture éditoriale proche de la page Projet : titre « Description du projet », nom de la Boussole, explication immédiate de l’outil en co-conception et statut explicite d’un outil qui n’existe pas encore.
- Les métriques, statuts et numéros décoratifs ont été retirés des cartouches du hero et des deux cartes de profils. Les entrées Partenaire culturel et Artiste sont conservées, mais arrivent après une explication claire de leur rôle dans la co-conception.
- Une section d’orientation précède désormais les deux profils. Elle explicite le problème traité, l’opportunité de l’outil, le rôle du site compagnon et relie sans répétition vers Projet, Enjeux, Méthode et Partenaires.
- Le bloc neutre après les profils rappelle que la phase actuelle sert à recueillir les retours et à préparer un prototype, sans présenter le diagnostic comme disponible.

### Vérifié

- `pnpm verify` passe intégralement : TypeScript portail et API, build, génération SEO-GEO, contrôle SEO et bundle de l’API.
- Le nouveau cadrage et les parcours par profil sont contrôlés en rendu complet à 1280 px et à 390 px, sans débordement horizontal.

## [1.3.22] — 2026-09-04 — Outbox Dreamlit versionnée

### Ajouté

- L’outbox partenaire suit désormais `send_version`, `delivery_status`, `sent_at`, `last_attempt_at`, `provider_message_id` et `last_error` afin de distinguer une version d’envoi attendue, envoyée ou en échec.
- La console `/admin` affiche l’état de livraison, la version d’envoi et les erreurs techniques éventuelles, sans exposer de données supplémentaires.
- Le guide [`docs/MIGRATION_OUTBOX_DREAMLIT_2026-09-04.md`](./docs/MIGRATION_OUTBOX_DREAMLIT_2026-09-04.md) documente la migration de la base dédiée `dreamlit_boussole`, le droit `UPDATE` limité et les validations nécessaires avant mise en service.

### Modifié

- L’action administrative de régénération devient **Nouvel envoi** : elle crée explicitement une nouvelle version, remet la livraison à `pending` et efface seulement les traces de la tentative précédente.
- Le module ne prévoit aucune relance automatique après un échec ; Dreamlit devra signaler `failed` et attendre une décision administrative visible.

### Vérifié

- Les contrôles TypeScript du portail et de l’API, le build, les sorties SEO-GEO et le bundle CommonJS de l’API passent après le changement de contrat d’outbox.

## [1.3.21] — 2026-09-04 — Instrumentation GrainQL

### Ajouté

- Le script fourni par GrainQL est chargé dans le `<head>` de `client/index.html`, afin d’être disponible sur toutes les pages publiques du portail.
- L’accueil présente un tableau de cadrage latéral, des métriques de lecture et un chemin de co-conception à quatre étapes afin de rendre l’état du projet immédiatement lisible.

### Modifié

- Le hero abandonne le dégradé décoratif et la composition centrée au profit d’une structure asymétrique. Indigo, cyan, vert et orange y portent désormais des rôles explicites : cadre, flux, test et action.
- Les deux profils restent les uniques entrées du site, mais leurs cartes sont intégrées à une lecture de contribution numérotée plutôt qu’à une succession de blocs promotionnels.

### Vérifié

- Le script répond à une requête `GET` et le build du portail génère les pages statiques, le sitemap, `robots.txt` et `llms.txt` sans erreur.
- L’accueil restructuré est contrôlé sur smartphone à 390 px, sans débordement horizontal ni perte de lisibilité des repères de cadrage.

## [1.3.20] — 2026-09-03 — Prompts de configuration Dreamlit

### Ajouté

- [`docs/PROMPTS_CODEX_DREAMLIT_RECAPITULATIFS.md`](./docs/PROMPTS_CODEX_DREAMLIT_RECAPITULATIFS.md) fournit un prompt Codex et un prompt Dreamlit pour préparer le workflow de récapitulatif partenaire sans publier, modifier la base ou envoyer d’e-mail.
- Les prompts documentent le périmètre strict de la boîte `notifications.partner_response_recap_outbox`, le modèle transactionnel français, la proposition attendue et une validation séparée pour la publication puis l’envoi de test.

## [1.3.19] — 2026-09-03 — Contrôles de pilote hors e-mail complétés

### Ajouté

- La console `/admin` liste désormais les invitations encore actives et permet leur révocation explicite. Le lien personnel devient alors immédiatement inutilisable, sans effacer une réponse déjà soumise.
- L’endpoint d’administration fournit les données d’invitation nécessaires à ce contrôle, en complément des organisations, contacts, réponses, intérêts et récapitulatifs existants.
- L’état des lieux [`docs/ETAT_PILOTE_QUESTIONNAIRE_2026-09-03.md`](./docs/ETAT_PILOTE_QUESTIONNAIRE_2026-09-03.md) sépare les contrôles finalisables sans Dreamlit, le périmètre actuel des artistes et le blocage de certificat TLS restant.
- Les écrans sans API configurée affichent maintenant un statut de collecte structuré, des repères numérotés et des libellés monospace cohérents avec le langage visuel analytique du portail.

### Corrigé

- La confirmation publique après soumission ne promet plus qu’un e-mail sera envoyé alors que le workflow Dreamlit n’est pas encore actif ; elle indique qu’une copie pourra être transmise après son activation.
- Les libellés de l’administration parlent de boîte d’envoi et de récapitulatifs préparés durant la phase de transition, sans présenter Dreamlit comme déjà opérationnel.

### Vérifié

- Les contrôles TypeScript du portail et de l’API passent après l’ajout de la révocation.

## [1.3.18] — 2026-08-29 — Session administrateur restaurée au rafraîchissement

### Corrigé

- La console `/admin` vérifie désormais la session stockée dans le cookie `partner_admin_session` dès son chargement en appelant `/api/admin/overview` avec les identifiants de requête inclus.
- Un état de vérification explicite s’affiche pendant ce contrôle ; le formulaire de connexion n’apparaît qu’en l’absence de session valide. Une déconnexion explicite reste la seule action qui efface l’état local de la session.

### À contrôler en production

- Le portail doit être rebâti puis redéployé dans Coolify avant de tester un rafraîchissement d’onglet avec une session déjà ouverte.

## [1.3.17] — 2026-08-29 — Confirmation de questionnaire dégagée

### Corrigé

- Le panneau de remerciement qui suit la soumission du questionnaire reçoit une marge supérieure de 2,5 rem sur mobile et 3,5 rem à partir de `sm`, afin de ne plus être visuellement collé à la navigation fixe.

### Vérifié

- TypeScript passe après l’ajustement de la vue de confirmation.

## [1.3.16] — 2026-08-29 — Démarrage Express fiable dans l’API Coolify

### Corrigé

- L’API partenaire n’est plus bundlée en ESM avec les dépendances CommonJS d’Express, ce qui causait `Dynamic require of "tty" is not supported` et des redémarrages en boucle dans Coolify.
- L’artefact API est compilé en CommonJS, utilise un chemin de schéma compatible production et embarque ses dépendances runtime via `pnpm deploy --legacy --prod`.
- La surcharge pnpm de `path-to-regexp` est désormais ciblée sur le routeur Express 5 avec la version 8.3.0, compatible avec son API `match`.

### Vérifié

- Le bundle CommonJS et l’artefact runtime isolé démarrent avec l’ensemble des variables obligatoires et exposent le message `Partner feedback API listening on 3999` lors du contrôle local.

### Ajouté

- Diagnostic de redéploiement [`docs/DIAGNOSTIC_API_EXPRESS_COOLIFY_2026-08-29.md`](./docs/DIAGNOSTIC_API_EXPRESS_COOLIFY_2026-08-29.md).

## [1.3.15] — 2026-08-29 — Procédure Coolify détaillée pour les trois ressources

### Modifié

- Le point 5 du tutoriel Cloudflare/Coolify devient une procédure guidée : préparation des secrets, création de PostgreSQL privé, déploiement de l’API partenaire, déploiement ou correction du portail et contrôles attendus à chaque étape.
- Chaque écran Coolify important est documenté avec sa valeur exacte : Dockerfile, base directory, ports internes, FQDN, portée des variables et statut des intégrations optionnelles.

### Ajouté

- Étapes de contrôle après chaque déploiement, critères du statut Healthy et diagnostic de la différence entre un portail sain et un questionnaire réellement connecté à l’API.

## [1.3.14] — 2026-08-28 — Parcours de certificat Coolify simplifié

### Corrigé

- Le tutoriel ne présente plus le DNS challenge Cloudflare comme obligatoire avec les deux CNAME DNS only vers `lime.1024b.net`.
- Le chemin initial est désormais le challenge HTTP standard de Coolify, sous réserve que les ports publics 80 et 443 soient accessibles ; le DNS challenge reste réservé aux wildcards, au port 80 inaccessible ou à un échec HTTP-01 confirmé.

### Ajouté

- Tableau décisionnel HTTP-01/DNS-01, garde-fous de sécurité sur le token Cloudflare et références officielles Coolify/Let’s Encrypt corrigées.

## [1.3.13] — 2026-08-28 — Healthcheck Coolify indépendant du routage public

### Corrigé

- Le healthcheck Docker du portail ne demande plus la racine sur `127.0.0.1:8080`, qui suivait une redirection HTTPS vers le FQDN public et pouvait provoquer un rollback `503` avant la fin du routage Coolify.
- Nginx expose maintenant `/healthz`, endpoint interne qui répond `200 ok` sans redirection ; le healthcheck Docker cible exclusivement cet endpoint local.
- La normalisation des anciennes URL publiques contenant `:8080` reste active pour le FQDN canonique, mais ne s’applique plus aux requêtes locales de healthcheck.

### Ajouté

- Diagnostic de déploiement [`docs/DIAGNOSTIC_ECHEC_DEPLOIEMENT_COOLIFY_2026-08-28.md`](./docs/DIAGNOSTIC_ECHEC_DEPLOIEMENT_COOLIFY_2026-08-28.md) et commandes `dig` macOS dans le tutoriel de migration.

### Vérifié

- `pnpm verify` passe avec le pré-rendu, le contrôle SEO-GEO et le build de l’API. La validation Docker finale sera effectuée par le prochain redeploy Coolify, Docker n’étant pas présent dans l’environnement local de contrôle.

## [1.3.12] — 2026-08-27 — Continuité documentaire Cloudflare et Coolify

### Modifié

- README et STORY distinguent désormais explicitement ce qui est livré dans le dépôt de ce qui reste à activer dans Coolify : PostgreSQL privé, API partenaire, secrets runtime, migration, rebuild du portail et pilote.
- L’architecture du README représente Cloudflare, les CNAME DNS only vers `lime.1024b.net`, le proxy Coolify, les deux ports internes et la séparation des services optionnels.
- Les références d’exploitation renvoient au tutoriel Cloudflare/CNAME applicable, qui remplace les anciennes indications basées sur des enregistrements A.

## [1.3.11] — 2026-08-27 — Migration Coolify adaptée à Cloudflare

### Modifié

- Le plan de migration Coolify couvre désormais le portail, l’API partenaire et PostgreSQL, au lieu de décrire uniquement la publication statique initiale.
- La stratégie DNS du projet est adaptée à Cloudflare : les sous-domaines publics reposent sur des CNAME DNS only vers `lime.1024b.net`, et le proxy Coolify demande les certificats via le DNS challenge Cloudflare.

### Ajouté

- Tutoriel téléchargeable [`docs/TUTORIEL_CLOUDFLARE_CNAME_COOLIFY_QUESTIONNAIRE_2026-08-27.md`](./docs/TUTORIEL_CLOUDFLARE_CNAME_COOLIFY_QUESTIONNAIRE_2026-08-27.md) : DNS, token Cloudflare minimal, proxy, ressources, secrets, migration, pilote, options et diagnostic d’incidents.

### Documenté

- Le target `lime.1024b.net` résout vers `185.131.204.133`, mais retourne actuellement 503 en HTTPS et 404 en HTTP lorsqu’il est appelé directement. Ce comportement est attendu tant qu’aucune ressource Coolify n’est routée pour ce hostname ; les contrôles doivent viser les deux FQDN publics de la Boussole après déploiement.

## [1.3.10] — 2026-08-25 — État des lieux d’activation du questionnaire

### Ajouté

- Tutoriel opérationnel [`docs/ETAT_LIEUX_ACTIVATION_QUESTIONNAIRE_COOLIFY_2026-08-25.md`](./docs/ETAT_LIEUX_ACTIVATION_QUESTIONNAIRE_COOLIFY_2026-08-25.md), qui distingue le module prêt au déploiement des ressources encore non activées en production.
- Checklist ordonnée pour le DNS, PostgreSQL privé, l’API partenaire, les secrets runtime, les migrations initiales, le rebuild du portail, le test pilote et les options Deepgram, SMTP et Dreamlit.

### Documenté

- L’API publique `api.boussole-culture-recherche.memoways.com` ne résout pas encore ; elle ne peut donc pas recevoir de réponses de questionnaire tant que le DNS, PostgreSQL et le service API ne sont pas mis en place.
- La console `/admin` reste volontairement dans son état d’activation tant que `VITE_PARTNER_API_URL` n’est pas injectée au build du portail et que l’API/PostgreSQL ne sont pas déployés.

## [1.3.9] — 2026-08-22 — FAQ complémentaires aux récits de profils

### Modifié

- Les FAQ ne répètent plus le pourquoi, le quoi, le comment ou les bénéfices déjà exposés dans les récits Partenaire culturel et Artiste.
- Le parcours Partenaire culturel répond désormais aux rôles dans les arbitrages, à la participation d’équipe, au devenir des retours, aux écarts de perception et aux garde-fous de neutralité et de données.
- Le parcours Artiste répond désormais à la participation sans expertise, aux situations ponctuelles, au devenir d’une manifestation d’intérêt, à la confidentialité et à la place encore à tester de l’IA.
- Le titre et l’introduction de la section FAQ précisent qu’il s’agit de détails pratiques, de règles de participation et de garde-fous complémentaires.

### Vérifié

- L’ouverture d’une FAQ complémentaire dans chacun des deux profils est couverte par l’audit smartphone ; les dix interactions prioritaires passent à 320 px.

## [1.3.8] — 2026-08-22 — FAQ approfondies par profil

### Modifié

- Les FAQ Partenaire culturel et Artiste passent de trois à cinq réponses ciblées, articulées autour du pourquoi, du quoi, de la phase actuelle, du comment et des bénéfices attendus.
- La phase actuelle est explicitée dans les deux parcours : site compagnon actif, atelier et cadrage à l’automne 2026, prototype à tester visé fin 2026 et ouverture publique visée début 2027.
- Les réponses précisent que la Boussole sera un outil non jugeant, sans note, classement ou solution imposée ; elles donnent un rôle concret aux retours de terrain.

### Ajouté

- Plan de référence [`docs/PLAN_ENRICHISSEMENT_FAQ_PROFILS_2026-08-22.md`](./docs/PLAN_ENRICHISSEMENT_FAQ_PROFILS_2026-08-22.md).

### Vérifié

- Les deux FAQ enrichies restent lisibles à 390 px ; les interactions mobiles prioritaires passent après leur intégration.

## [1.3.7] — 2026-08-22 — Mention collaborative de footer

### Modifié

- La mention de bas de page devient : « © 2026 Memoways — Genève. Projet collaboratif en cours. »

## [1.3.6] — 2026-08-22 — Soutien institutionnel sur l’accueil

### Ajouté

- La capsule « Avec le soutien de — Ville de Genève », déjà présente sur la page Partenaires, est désormais placée en bas du bloc sombre « Vous souhaitez participer au projet ? » de l’accueil.
- La capsule reprend le logo, le lien vers la démarche de subvention et une version adaptée au fond sombre, contrôlée à 390 px.

## [1.3.5] — 2026-08-22 — Récits de profils centrés sur le pourquoi

### Modifié

- Les parcours Partenaire culturel et Artiste suivent désormais le même fil de lecture : **Pourquoi agir maintenant**, **Quoi prépare la future Boussole**, **Comment la co-conception se déroule**, puis **Bénéfices attendus**.
- Les raisons d’agir explicitent les conséquences concrètes de pratiques numériques mal ajustées : besoins invisibles, outils qui créent de la friction, coordination difficile et choix subis.
- La partie « Quoi » décrit une application web en préparation, un état des lieux non jugeant et les cinq dimensions à discuter ; le radar interactif y est conservé comme représentation illustrative, jamais comme score.
- La partie « Comment » relie situations réelles, questionnaire, atelier, cadrage et prototype à une décision concertée avec les partenaires et les artistes.

### Ajouté

- Plan de référence [`docs/PLAN_RECOMPOSITION_RECITS_PROFILS_2026-08-22.md`](./docs/PLAN_RECOMPOSITION_RECITS_PROFILS_2026-08-22.md).

### Vérifié

- Les deux parcours sont contrôlés à 390 px : la lecture suit Pourquoi, Quoi, Comment, bénéfices ; le radar reste dans « Quoi ». `pnpm verify` passe avec le build statique, le contrôle SEO-GEO et l’API partenaire.

## [1.3.4] — 2026-08-20 — Hero allégé

### Modifié

- Les quatre jalons de l’accueil conservent leur date et leur intention, sans numérotation décorative.
- La phrase redondante sous « Entrée dans le site par profil » est retirée.
- La capsule Artiste commence directement par le bénéfice de la contribution, sans énumération préalable des pratiques culturelles.

### Vérifié

- Le hero simplifié reste lisible à 390 px ; l’audit mobile repasse sans débordement, erreur JavaScript ni cible tactile sous-dimensionnée.

## [1.3.3] — 2026-08-20 — Retour en haut pour les lectures longues

### Ajouté

- Bouton global « Retour en haut » : il apparaît après 480 px de défilement, reste fixe en bas à droite et présente une cible tactile d’au moins 48 px sur smartphone.
- Remontée fluide vers le sommet, avec retour immédiat lorsque la préférence système de réduction des mouvements est active.
- Contrôle automatique de l’apparition et de la remontée dans l’audit mobile reproductible ; le scénario d’interactions vérifie désormais neuf gestes prioritaires.

### Vérifié

- Le bouton apparaît, reste lisible au-dessus des cartes de Ressources à 320 px et remonte effectivement au sommet après activation au clavier ou au toucher simulé.

## [1.3.2] — 2026-08-20 — Audit et corrections smartphone

### Modifié

- Les actions compactes de l’accueil, les filtres de Recherche et Ressources, la recherche 404 et les liens de cartes Ressources atteignent désormais une cible tactile adaptée aux petits écrans.
- Les documents historiques replient leur structure en une colonne sur smartphone ; leurs tableaux utilisent un défilement horizontal local et les URL longues se coupent sans élargir la page.
- Les en-têtes, boutons et actions de téléchargement des documents historiques sont adaptés aux largeurs étroites ; les actions de bas de page se superposent sur mobile.
- Le conteneur global cesse d’imposer une hauteur minimale d’écran, conformément aux règles de mise en page du projet.

### Ajouté

- Audits reproductibles `pnpm audit:mobile` et `pnpm audit:mobile:interactions`, basés sur Playwright et couvrant vingt routes à 320 px et 390 px, ainsi que huit interactions mobiles prioritaires.
- Document de contrôle [`docs/CONTROLE_RESPONSIVE_SMARTPHONE_2026-08-20.md`](./docs/CONTROLE_RESPONSIVE_SMARTPHONE_2026-08-20.md).

### Vérifié

- Les 40 rendus audités répondent sans erreur JavaScript, sans débordement horizontal du document et sans contrôle visible sous 36 px. Le burger, les parcours de l’accueil, les écrans Expérience, les recherches, les filtres et la pagination partenaire passent à 320 px.
- `pnpm verify` passe après les corrections : TypeScript, build statique, pré-rendu SEO-GEO et build de l’API partenaire.

## [1.3.1] — 2026-08-20 — Prévisualisation concrète de l’expérience Boussole

### Modifié

- La page Expérience devient une démonstration en quatre écrans cohérents avec les wireframes de référence : **Se situer**, **Décrire**, **Comprendre** et **Agir**.
- Chaque étape comporte désormais un cadre applicatif, une indication de progression, des contrôles illustratifs et une explication de ce que le futur prototype devra permettre.
- L’écran de conversation rend visibles une question en langage ordinaire, des réponses rapides et les modes écrit ou vocal, sans sauvegarde ni envoi de données.
- L’écran de panorama relie le radar interactif partagé à des repères par dimension, explicitement formulés comme des points à discuter et non comme des scores personnels.
- L’écran d’action propose trois premières améliorations illustratives et rappelle que les ressources ou recommandations resteront à co-concevoir, sans décision automatisée.
- Titre, description SEO et pré-rendu HTML de `/experience` sont alignés sur cette prévisualisation de quatre écrans.

### Ajouté

- Plan de conception [`docs/PLAN_PREVISUALISATION_EXPERIENCE_2026-08-20.md`](./docs/PLAN_PREVISUALISATION_EXPERIENCE_2026-08-20.md) et contrôle associé [`docs/CONTROLE_PREVISUALISATION_EXPERIENCE_2026-08-20.md`](./docs/CONTROLE_PREVISUALISATION_EXPERIENCE_2026-08-20.md).

### Vérifié

- Les quatre écrans, le radar à icônes périphériques, les choix illustratifs et les actions de navigation ont été contrôlés dans le navigateur. `pnpm verify` passe après génération du pré-rendu, contrôle SEO-GEO et build de l’API partenaire.

## [1.3.0] — 2026-08-16 — Site compagnon et Boussole en préparation

### Modifié

- Premier écran de l’accueil reformulé pour distinguer sans ambiguïté le site compagnon existant de la Boussole, qui reste en préparation et n’est pas encore utilisable.
- Statut visible ajouté sur l’accueil et Partenaires : recueil des retours aujourd’hui, atelier et cadrage entre septembre et octobre 2026, prototype à tester visé fin 2026, ouverture publique visée début 2027.
- Entrée de l’accueil simplifiée à deux profils : **Partenaire culturel** et **Artiste**. Le profil « Enjeux du numérique » et son récit, ses visualisations, sa FAQ et son choix dans le sous-menu sont retirés.
- Sous-menu sticky, URL partageable et retour à l’entrée adaptés aux deux profils ; l’ancienne valeur `?public=enjeux-numeriques` revient désormais proprement à l’accueil neutre.
- Récits Partenaire culturel et Artiste réécrits autour d’un état des lieux non jugeant et de conseils d’optimisation actionnables portant sur les outils, les procédures et les pratiques de collaboration.
- Page Partenaires alignée sur le rôle de co-conception avant développement : questionnaire, atelier, cadrage, prototype puis ajustements avant l’ouverture publique visée.
- Calendrier aligné sur les jalons validés tout en conservant un horizon de vingt-quatre mois indicatifs et quatre phases de développement.
- Registre SEO, pré-rendu HTML et `llms.txt` de l’accueil, Partenaires et Calendrier mis à jour pour déclarer explicitement que la Boussole n’existe pas encore.

### Ajouté

- Archive de décision [`docs/PLAN_CLARIFICATION_SITE_COMPAGNON_2026-08-16.md`](./docs/PLAN_CLARIFICATION_SITE_COMPAGNON_2026-08-16.md), qui fixe le calendrier, les deux profils, la ligne éditoriale et le périmètre de cette passe.

## [1.2.1] — 2026-08-16 — Refonte de l’accueil et continuité de parcours

### Modifié

- Accueil entièrement réécrit autour de la raison d’être de la Boussole : difficultés concrètes des pratiques numériques, amélioration progressive recherchée et priorité donnée aux artistes, sans présenter le futur outil comme déjà disponible.
- Hero et entrée par profils clarifiés : trois capsules colorées et accessibles — Institutionnel, Artiste, Enjeux du numérique — permettent de reconnaître son rôle avant d’ouvrir un récit dédié.
- Trois récits alignés sur une structure commune, mais différenciés dans leur contenu : situation concrète, contribution ou bénéfice attendu, trois questions utiles, deux actions hiérarchisées et lien de profondeur explicitement annoncé.
- Sous-menu de profils conservé dès le clic et pendant tout le récit ; le profil actif reste coloré, le changement de persona est immédiat et le menu disparaît seulement au retour effectif dans le hero.
- Ancrage du récit harmonisé avec les barres fixes : 7 rem sur mobile et 8 rem à partir de `sm`, afin que le séparateur, le radar et ses contrôles restent visibles après un défilement de profil.
- FAQ, radar et boussole narrative adaptés à chaque persona ; les radars partagés et celui de la page Expérience réservent l’interaction aux icônes périphériques, les points restant graphiques.
- Pré-rendu de l’accueil, description SEO, données structurées et `llms.txt` alignés sur la nouvelle promesse, les rôles des publics et le statut de co-conception.

### Corrigé

- Contrôle de `llms.txt` rendu insensible à la casse, pour vérifier le rôle du site compagnon sans imposer une capitalisation précise au manifeste conversationnel.
- Documentation de continuité complétée : plan de réécriture, diagnostic par profils et contrôle de l’accueil sont désormais référencés dans `docs/`, `README.md`, `STORY.md` et le suivi des tâches.

### Vérifié

- `pnpm verify` repasse après la réécriture : TypeScript du portail et de l’API, build statique, génération des dix routes indexables, contrôle SEO-GEO et build de l’API partenaire.
- Les trois parcours expliquent une situation, un apport ou bénéfice, l’étape actuelle et des liens cohérents ; la page hydratée conserve une canonique sans paramètre et un unique graphe JSON-LD.

## [1.2.0] — 2026-08-13 — Module partenaire et préparation du pilote

### Ajouté

- Deux parcours autonomes depuis la page **Partenaires** : une présentation libre à `/partenaires/presentation` et un accès indépendant au questionnaire à `/partenaires/questionnaire`.
- Présentation partenaire en neuf slides, avec détails dépliables accessibles, liens contextuels, conservation de la slide et du détail dans l’URL, raccourcis clavier et retour navigateur cohérent.
- Compositions visuelles spécifiques au propos des slides : radar animé à l’ouverture, parcours, communauté, cycle, principes, réseau de contribution et atelier ; les slides qui n’ont pas besoin d’illustration restent volontairement sobres.
- API partenaire Express/TypeScript distincte du portail, schéma PostgreSQL, invitations personnelles liées aux organisations et contacts, demandes publiques d’invitation, brouillons et questionnaires versionnés.
- Questionnaire multi-étapes avec questions Likert, choix simples et multiples, réponses ouvertes, consentement, sauvegarde de brouillon et transcription Deepgram optionnelle avec suppression de l’audio après transcription.
- Console `/admin`, avec l’alias historique `/partenaires/admin`, pour les organisations, contacts, invitations, demandes, réponses et export CSV.
- Sessions d’administration par cookie `httpOnly`, jetons d’invitation hashés, limitation locale des tentatives de connexion et des demandes d’invitation.
- Boîte d’envoi PostgreSQL `notifications.partner_response_recap_outbox`, récapitulatif déterministe créé lors de la soumission et test automatisé du formateur.
- Intégration Dreamlit de type « boîte d’envoi restreinte » : Dreamlit ne lit que le destinataire et le récapitulatif préparé, sans accès aux tables de réponses brutes.
- Vue d’administration des e-mails prêts, aperçu du récapitulatif et régénération manuelle sans doublon, avec compteur et trace d’événement.
- Documentation d’exploitation de l’API, de PostgreSQL, de Dreamlit, de Coolify, de l’environnement et du contrôle pilote.
- Page **404** française, intégrée au layout du portail, avec recherche locale tolérante aux accents dans les documents et sources, suggestions, résultats immédiats et cinq raccourcis de réorientation.
- Composant partagé `InteractiveNarrativeIllustration` pour les huit schémas de présentation non radar : signaux, parcours, communauté, cycle, principes, passerelle, atelier et contribution.
- Accueil entièrement transformé en lanceur de parcours : sélection réversible entre partenaires relais, artistes ou personnes actives dans la culture, et personnes intéressées par les enjeux numériques ; chaque choix déploie un récit, des questions de contribution, des actions et une illustration appropriée.
- Formulaire de manifestation d’intérêt prêt à être activé : consentement explicite, intérêt dissocié pour les ateliers et les notifications, source de la demande, fallback e-mail honnête sans API et retour de confirmation après enregistrement.
- Stockage PostgreSQL `public_interest_submissions`, route publique limitée `/api/public/interests`, export CSV protégé et section dédiée dans la console d’administration partenaire.
- Document de contrôle de l’accueil par personas et documentation d’activation de la collecte d’intérêt ajoutés dans `docs/` et `config/`.
- FAQ dynamique ajoutée aux trois parcours de l’accueil : trois questions et réponses adaptées par persona, une réponse ouverte à la fois, libellés et états accessibles, ainsi que des liens vers les pages d’approfondissement utiles.
- Deux visualisations interactives restaurées sur chacun des parcours : un radar contextualisé et une boussole narrative complémentaire. Les dimensions et étapes varient selon le rôle sélectionné.
- Composant radar corrigé : son commentaire contextuel se place désormais hors du conteneur SVG, évitant tout chevauchement avec le radar sur petit écran.
- Récit par persona resserré à un CTA primaire et un CTA secondaire ; le troisième lien d’action a été retiré.
- Hero de l’accueil allégé selon les annotations : suppression du sur-titre de statut et de la phrase d’orientation, afin de concentrer l’entrée sur le nom de l’outil et sa promesse.
- Entrée par personas renommée « Entrée dans le site par profil » ; le libellé redondant, la ligne décorative et la note de réversibilité ont été retirés.
- Sous-menu de profils sticky ajouté après sélection : « Institutionnel », « Artiste » et « Enjeux du numérique » restent disponibles sous la navigation principale, avec le profil actif mis en évidence par sa couleur.
- Radar de la page Expérience clarifié : les icônes périphériques, fixes et accessibles, deviennent les seuls contrôles des dimensions ; les points du tracé sont désormais purement visuels.
- Convention appliquée au radar partagé de l’accueil et de la présentation partenaire : les points restent graphiques, les cinq icônes périphériques portent les contrôles, les états et les retours de survol.
- Boussole narrative optimisée pour mobile : ses étapes sont empilées sous `sm`, conservent des cibles de 92 px et des libellés de taille lisible ; elles retrouvent leur grille sur écrans plus larges.
- Sous-menu sticky de profils ajouté après sélection : Institutionnel, Artiste et Enjeux du numérique restent disponibles sous la navigation principale, avec le profil actif mis en évidence par sa couleur et un changement direct de récit.
- Hero et entrée de l’accueil simplifiés selon annotations : le hero ne conserve que le titre et la promesse ; la section s’intitule « Entrée dans le site par profil » sans libellés ni décorations redondantes.
- Traits verticaux décoratifs retirés des questions, du message de contribution et du résumé de la boussole dans les trois parcours de profils.
- Ancrage du récit de profil rendu responsive : 7 rem sur mobile et 8 rem à partir de `sm`, correspondant aux hauteurs respectives de navigation et de sous-menu ; le séparateur arrive sous les barres fixes sans masquer le radar.
- Sélecteur unique de profils intégré au hero : trois capsules colorées Institutionnel, Artiste et Enjeux du numérique remplacent les boutons orange et les cartes redondantes, avec icône, périmètre et état sélectionné.
- Sous-menu de profils conditionné au dépassement complet du hero : il disparaît dès que le sélecteur unique redevient visible et réapparaît seulement dans le récit personnalisé.
- Séparateur retiré avant « Ce qui se construit maintenant » afin de relier plus naturellement le hero et le contenu de contexte.
- Transition de profil renforcée : le sous-menu sticky apparaît immédiatement au clic sur une capsule, reste visible pendant le défilement vers le récit puis reprend son comportement contextuel après l’arrivée.
- Seuil de maintien recalibré sur le bas de la rangée de capsules : le sous-menu persiste dans l’ensemble du récit tant que les capsules restent derrière les barres fixes, et ne se masque qu’à leur retour effectif sous la navigation.

### Modifié

- Deck partenaire stabilisé sur desktop : gabarit interne de 950 px, zone narrative de 580 px sans défilement interne, titre compact, navigation fixe de 72 px et approfondissements réservés à la partie basse.
- Boutons **Précédent** et **Suivant** stabilisés avant les toggles afin qu’ils ne changent plus de position à l’ouverture d’un détail.
- Radar-boussole réservé à la première slide ; le radar animé de l’accueil est désormais fourni par le composant partagé `AnimatedRadarGraphic`.
- Radar de la première slide rendu exploratoire : repères et dimensions lisibles, activation à la souris ou au clavier, résumé contextuel et absence de panneau glassmorphism.
- Éléments de navigation redondants retirés de la présentation et du questionnaire : le fil d’Ariane global porte seul le chemin Accueil → Partenaires → sous-page.
- README, STORY, archive d’implémentation, opérations et index documentaire restructurés pour refléter la réalité livrée.
- Open Graph renforcé dans le layout de secours, le composant de métadonnées et le générateur statique : titre, description, URL, image sécurisée, texte alternatif et carte Twitter enrichie.
- `SITE_URL` fixé par défaut dans le Dockerfile et la documentation sur `https://boussole-culture-recherche.memoways.com`, avec vérification des URL canoniques et Open Graph générées.
- Sitemap généré au build avec domaine final, date de génération, fréquence et priorité par route indexable ; `robots.txt` référence ce sitemap et exclut les parcours administratifs et de questionnaire.
- Radar de l’accueil extrait dans `AnimatedRadarGraphic`, puis réemployé dans la première slide partenaire ; les autres slides utilisent des illustrations limitées à leur rôle narratif.
- Aide textuelle redondante de navigation retirée du deck afin de dégager la bande de commandes ; le compteur de slide accompagne désormais la barre de progression.
- Origine des métadonnées dynamiques stabilisée sur `VITE_SITE_URL`, avec repli sur le domaine public final, pour empêcher la reprise d’un éventuel port interne Coolify dans les URL canoniques et Open Graph.
- Nginx configuré pour ne jamais propager `:8080` dans une redirection (`absolute_redirect off`, `port_in_redirect off`) ; les chemins partenaires avec slash terminal sont canonisés par redirection relative 308.
- Canonisation des trois parcours partenaires sans slash terminal, avec conservation explicite des paramètres de requête, notamment `?slide=` et `?detail=` de la présentation.
- Navigation du deck consolidée sur le chemin relatif `/partenaires/presentation` : la pagination produit des URL internes canoniques, sans origine reconstruite ni port de service.
- Contenu des neuf slides partenaire recomposé : explication, mise en contexte, trois effets attendus et valeur de contribution structurent une colonne narrative majoritaire ; la zone d’illustration, élargie à droite, accueille des schémas narratifs sans panneau ni effet glassmorphism.
- La phrase d’instruction « Ouvrez les repères ci-dessous… » est retirée du deck ; les accordéons restent disponibles comme approfondissement facultatif.
- Schémas narratifs rendus exploratoires : chaque repère répond au survol, au focus ou au clic, modifie l’élément actif et affiche une explication complémentaire ; le radar de la première slide adopte aussi l’activation au survol.
- Entrées directionnelles de 260 ms ajoutées aux slides lors d’une navigation par commande, sans animation pour les flèches clavier ni pour les préférences de mouvement réduit.
- Illustrations du deck recomposées dans un système commun : étapes contenues dans leurs tuiles, explication contextuelle séparée, zone de schéma élargie et colonne textuelle resserrée pour éliminer les chevauchements ; le cycle utilise une matrice à quatre temps et les signaux des barres progressives.
- Accueil repositionné comme site compagnon d’un outil en co-conception : partenaires institutionnels, structures, associations, réseaux, collectifs et contributeurs individuels sont identifiés dès le hero ; le questionnaire partenaire devient l’action principale.
- Page Partenaires recentrée sur la phase 1 : rôle de réflexion, co-conception, prototypage et relais explicité ; le questionnaire, la demande d’invitation et la préparation de l’atelier deviennent le chemin d’engagement prioritaire.
- Chemin de vie du site rendu explicite : mobilisation et écoute, travail collectif, prototype et tests, puis diffusion et accompagnement, sans annoncer comme actifs les contenus des phases futures.
- Pages Projet, Méthode, Expérience et Calendrier alignées sur ce déroulé : les partenaires relient l’outil aux artistes, le questionnaire prépare l’atelier et les phases suivantes restent formulées comme des étapes à venir.
- Métadonnées SEO actualisées pour présenter le site comme le compagnon d’un outil en co-conception et préciser le rôle des partenaires dans les aperçus de partage.
- Parcours Accueil → Page Partenaires → Questionnaire et calendrier de phase 1 contrôlés visuellement : l’action principale mène au point d’entrée qui propose une invitation tant que la collecte sécurisée n’est pas activée.
- Accueil et métadonnées de partage contrôlés dans le navigateur : titre, description et Open Graph identifient bien le site compagnon d’un outil en co-conception destiné aux partenaires culturels.
- Plan d’optimisation rédactionnelle ajouté dans `docs/`, avec diagnostic des promesses au présent, répétitions, CTA et affirmations documentaires à vérifier avant réécriture.
- Première passe éditoriale appliquée : Accueil, Projet, Expérience et Calendrier distinguent la co-conception du futur outil ; Références renonce aux revendications d’exclusivité non étayées ; Méthode et Partenaires resserrent leurs répétitions et CTA.
- Seconde passe éditoriale appliquée : Recherche distingue les constats sourcés des pistes de conception ; Partenaires clarifie les étapes et contreparties de contribution ; le footer décrit le projet au stade de co-conception.
- Troisième passe éditoriale appliquée : Ressources devient « Documents et sources », les fiches et liens précisent le type d’accès, et les microtextes de navigation, footer, accueil, méthode et questionnaire annoncent l’action attendue.
- Quatrième passe éditoriale appliquée : Projet et Méthode distinguent les engagements actuels, les choix à confirmer et les fonctions futures ; le parcours, les comparaisons, l’architecture et les CTA sont resserrés.
- Cinquième passe éditoriale appliquée : les pages historiques sont archivées sous Ressources ou redirigées vers leur page canonique, avec redirections applicatives et HTTP 301 prévues dans Nginx.
- Diagnostic du domaine public : chemin IPv4, TLS et certificat validés ; CNAME/IPv6 défaillant identifié et procédure de remplacement par A record documentée.
- Sixième passe éditoriale appliquée : Ressources filtre désormais par catégorie et période ; les archives Markdown affichent leur statut, leur date connue et le contexte de leurs affirmations datées.
- Contrôle des liens d’archives : 152 URL externes uniques vérifiées, rapport de qualification des 404 et accès protégés, et icône accessible ajoutée aux liens sortants.
- Liens d’archives actualisés : les destinations officielles identifiées remplacent les 404 ; Diag-numerique et une référence ScienceDirect sont archivés sans lien actif ; les fiches d’archive affichent le dernier contrôle.
- Ressources : recherche par mot-clé ajoutée avec suggestions accessibles, prise en charge des accents et combinaison avec les filtres existants de catégorie et de période.
- Les données et fonctions de recherche Ressources sont rendues réutilisables par la page 404 afin que les deux parcours proposent les mêmes résultats et suggestions.
- Registre SEO complété par l’itinéraire `/404`, explicitement non indexable.
- Référentiel SEO unique ajouté dans `shared/seo-pages.json` : l’interface React, les aperçus de partage et la génération statique utilisent désormais les mêmes titres, descriptions, canoniques, directives d’indexation et fils d’Ariane.
- Génération post-build de pages HTML complètes : les dix routes indexables contiennent désormais leur titre, description, canonique, `h1`, navigation, liens de parcours et graphe JSON-LD avant toute exécution de JavaScript.
- Graphe JSON-LD consolidé par page avec `WebSite`, `Organization`, `WebPage` et `BreadcrumbList` lorsque pertinent ; les données décrivent uniquement le contenu visible et les relations réellement établies.
- Fichiers `llms.txt`, `robots.txt`, `sitemap.xml` et `404.html` produits dans la sortie de build ; `llms.txt` explicite le statut de co-conception, les publics prioritaires et les parcours sans prétendre garantir une citation par un assistant tiers.
- Nginx sert les index HTML compilés et retourne une vraie 404 pour les routes inconnues au lieu d’un fallback SPA assimilable à une soft 404.
- Commande `pnpm verify:seo` ajoutée puis intégrée à `pnpm verify` : elle contrôle les pages HTML, titres, descriptions, canoniques, graphes JSON-LD, assets, sitemap, robots, llms.txt et parcours non indexables.
- Pré-rendu HTML de l’accueil, description SEO et `llms.txt` alignés sur les trois parcours ; les paramètres `?public=` restent des états de lecture partageables et ne modifient pas la canonique de la page.
- Réécriture éditoriale complète de l’accueil : le hero répond désormais à la raison d’être de la Boussole, à ses bénéficiaires premiers et à son statut de co-conception ; le tronc commun nomme des difficultés concrètes et l’opportunité d’une amélioration progressive.
- Parcours Institutionnel, Artiste et Enjeux du numérique reconstruits sur une même logique : situation spécifique, apport ou bénéfice concret, trois questions utiles, deux actions hiérarchisées et un lien de profondeur explicitement annoncé.
- Liens, pré-rendu HTML, meta description et manifeste conversationnel de l’accueil alignés sur la nouvelle promesse, les rôles et le statut réel du projet.

### Vérifié

- Vérifications TypeScript, build du portail et build de l’API partenaire via `pnpm verify`.
- Routes profondes de présentation, questionnaire et administration contrôlées dans le build statique.
- Navigation du deck, ouverture des détails, retour navigateur, gabarit desktop et absence de débordement horizontal contrôlés visuellement.
- Pages Recherche et Partenaires contrôlées visuellement après la seconde passe ; premier écran, deux parcours d’entrée, CTA de contribution et hiérarchie documentaire validés.
- Fallback `/liaison-introuvable` contrôlé visuellement : hiérarchie, contraste, raccourcis et CTA de retour lisibles ; la requête « UNESCO » fait apparaître la source correspondante.
- Route `/404` contrôlée : titre « Page introuvable », canonique dédiée et directive `noindex,follow` rendus dans le navigateur.
- Slide partenaire 7 contrôlée visuellement : le titre tient sur une ligne à largeur desktop, la barre est située entre Précédent et Suivant, et le contenu utile gagne 50 px de hauteur ; les canoniques et Open Graph n’exposent pas le port interne.
- Première slide contrôlée visuellement : le radar sans overlay affiche les cinq dimensions, et le choix de « Compétences » met à jour son résumé contextuel.
- Slide 3 contrôlée visuellement : le texte occupe la colonne principale, la valeur partenaire ancre la lecture vers le bas, et le schéma Décrire → Situer → Agir est rendu sans capsule extérieure.
- Zone narrative desktop portée à 580 px et contrôlée sans défilement interne avant la navigation, afin de conserver le récit, le schéma et les commandes dans un même gabarit de lecture.
- Schéma de la slide 3 contrôlé : l’activation de « Situer » sélectionne le repère central et met à jour l’explication narrative correspondante.
- Passage commandé de la slide 3 à la slide 4 et schéma « Les réalités à relier » contrôlés : la sélection de « Besoins » modifie l’élément actif et son explication sans perturber les commandes de navigation.
- Animation de transition contrôlée dans le navigateur : la slide appelée par une commande porte une entrée directionnelle de 0,26 s ; TypeScript et le build final sont validés.
- Slides 2 et 5 contrôlées visuellement : les barres de signaux et les quatre temps du cycle occupent la zone d’illustration sans libellé flottant, ni superposition avec l’explication narrative.
- Slides 1 et 9 contrôlées visuellement : le radar reste contenu et lisible dans sa zone élargie ; les étapes Invitation, Brouillon et Contribution sont alignées, contenues et accompagnées de leur lecture narrative.
- Compilation TypeScript et build final validés après l’application systématique de cette composition aux neuf slides.
- Audit SEO-GEO contrôlé : les dix pages indexables générées ont chacune une meta description, une URL canonique, un `h1`, un graphe JSON-LD valide et des assets compilés ; les trois parcours privés et la 404 sont non indexables.
- Contrôle navigateur de la page Partenaires : après hydratation React, une seule meta description, une seule canonique et un seul graphe JSON-LD à quatre entités subsistent.
- Présentation partenaire contrôlée sur les slides 3 puis 4 : le bouton Suivant met à jour uniquement `?slide=`, le compteur correspond au contenu et l’URL reste relative au domaine public.
- Vérification complète `pnpm verify` validée : TypeScript du portail et de l’API, build statique, `pnpm verify:seo` et build de l’API partenaire passent.
- Accueil neutre, parcours Partenaire, Artiste et Enjeux numériques contrôlés visuellement ; les URLs partageables activent le bon récit, le retour vers les trois choix est disponible et le fallback e-mail apparaît tant que l’API n’est pas configurée.
- Contrôle DOM du parcours Enjeux numériques : états `aria-pressed` cohérents, titre de récit focalisable, une canonique sans paramètre et un seul graphe JSON-LD après hydratation.
- Validation finale : TypeScript du portail et de l’API, build statique, vérification SEO-GEO et build de l’API partenaire passent après l’ajout des parcours par persona et de la collecte d’intérêt.
- FAQ partenaire, Artiste et Enjeux numériques contrôlées visuellement : les réponses se remplacent correctement, les questions restent adaptées au parcours actif et les liens contextuels vers les phases, l’expérience et les sources sont accessibles.
- Les trois parcours contrôlés après restauration des visuels : radars activables et boussoles interactives présents, commentaires mis à jour au clic et deux CTA seulement dans chaque récit. Le contrôle DOM confirme une séparation de 16 px entre le radar et son commentaire.
- Vérification complète `pnpm verify` validée après ces corrections : TypeScript, build statique, vérification SEO-GEO et build de l’API partenaire passent.
- Rendu de l’accueil contrôlé après relance du serveur : les éléments annotés ont disparu, le nouvel intitulé est correctement hiérarchisé et les trois profils restent accessibles.
- Vérification complète `pnpm verify` validée après la simplification : TypeScript, build statique, vérification SEO-GEO et build de l’API partenaire passent.
- Changement direct de profil et maintien du sous-menu au défilement contrôlés : une seule entrée est active, le menu reste fixé sous la navigation globale et l’URL ainsi que le récit sont actualisés.
- Page Expérience contrôlée : l’icône Outils met à jour sa lecture contextuelle, tandis que les points du radar ne sont plus exposés comme contrôles ni accessibles au focus.
- Parcours Artiste contrôlé : l’icône Compétences met à jour le radar partagé, l’étape Situer met à jour la boussole et les contrôles restent distincts des points du tracé.
- Contrôles récents consolidés : les profils actifs, les cinq icônes radar, les boussoles, les CTA limités à deux et la lecture mobile des étapes sont validés ; TypeScript, build statique, vérification SEO-GEO et API partenaire passent.
- Sélection Artiste contrôlée : le sous-menu sticky reste visible tandis que la totalité du radar est dégagée sous son ancre.
- Sélection Artiste affinée : le séparateur du récit s’aligne exactement sous le sous-menu, sans espace blanc excessif avant le contenu.
- Défilement fluide contrôlé sur Institutionnel et Enjeux du numérique : les deux récits atteignent leur séparateur, radars et boussoles entièrement visibles ; l’animation est automatiquement désactivée si `prefers-reduced-motion` est activé.
- Accueil contrôlé : les CTA orange sont présents en état neutre ; le CTA Artiste ouvre son récit et le sous-menu actif apparaît après les cartes, puis disparaît au retour dans le hero.
- Accueil final contrôlé : une seule rangée de capsules colorées est présente dans le hero ; le parcours Institutionnel ouvre correctement le récit et le sous-menu contextuel persiste après le dépassement du hero.
- Transition Artiste contrôlée : le sous-menu est disponible dès l’amorce du défilement, puis le récit, les deux CTA, le radar et la boussole arrivent avec le profil actif conservé.
- Défilement aller-retour Artiste contrôlé : le sous-menu reste visible après le dépassement des capsules et disparaît seulement lorsqu’elles reviennent dans le hero.
- Réécriture contrôlée sur les trois parcours : Institutionnel, Artiste et Enjeux du numérique expliquent chacun une situation, une contribution ou un bénéfice, l’étape actuelle et des liens cohérents ; la page hydratée conserve une canonique sans paramètre et un unique graphe JSON-LD.

## [1.1.0] — 2026-08-09 au 2026-08-12 — Alignement institutionnel, accessibilité et diffusion

### Ajouté

- Contenu du portail aligné sur le dossier de subvention : principes, évaluation continue, neutralité de l’annuaire, partenaires confirmés et calendrier de 24 mois en quatre phases.
- Encarts de soutien de la Ville de Genève avec logo fourni et lien vers la démarche publique, sur les pages Projet et Partenaires.
- Partenaires confirmés : Fonction:Cinéma, Pôle de création numérique, XN Swiss et Observatoire Romand de la Culture, avec leurs liens respectifs.
- Référence **Digitale Transformatie Scan** de DEN intégrée au tableau comparatif et à sa fiche détaillée.
- Sommaire actif de la page Projet, barre de progression de lecture et sélecteur mobile fixe.
- Fil d’Ariane centralisé, compact sur écrans étroits et prêt à accueillir un troisième niveau.
- SEO complet par route : titres, descriptions, balises Open Graph et Twitter, URL canoniques, JSON-LD, sitemap, robots et pages statiques pour les robots sociaux.
- Scripts de vérification du menu mobile, de l’accessibilité, du contraste et du tableau comparatif responsive.
- Kit de déploiement autonome : Dockerfile Nginx, configuration SPA, CI GitHub, guides Coolify et règles pour Cursor, Codex et Claude Code.
- Documents de continuité `CHANGELOG.md`, `STORY.md`, `AGENTS.md`, `docs/README.md` et diagnostics de domaine.

### Modifié

- Navigation principale resserrée à **Projet, Calendrier, Expérience, Méthode, Partenaires**. Recherche et Ressources sont conservées dans le footer et reliées depuis les pages pertinentes.
- Méthode et Gouvernance réunies afin d’éviter deux récits concurrents de la même démarche.
- Hero d’accueil et hero Partenaires allégés, avec davantage d’espace, des CTA hiérarchisés et une lecture mobile plus nette.
- Spectre visuel des partenaires harmonisé de bleu à cyan, vert puis orange ; CTA orange et contenus de pastilles blancs.
- Tableau de références repensé pour mobile : défilement tactile, colonne de noms figée, en-têtes raccourcis, pictogrammes et largeur optimisée.
- Boussole interactive simplifiée par suppression de ses traits de construction internes.

### Corrigé

- Débordements horizontaux, libellés dépassant sur mobile, menu burger et navigation clavier sur les pages publiques.
- Contrastes, hiérarchie de titres, lien d’évitement, préférences de mouvement réduit et libellés ARIA.
- Fil d’Ariane dupliqué sur la page Projet et comportement sticky du sommaire desktop.
- Cohérence des liens partenaires, des CTA et des libellés blancs sur les fonds colorés.

## [1.0.0] — 2026-03-04 au 2026-08-08 — Portail institutionnel et base documentaire

### Ajouté

- Pages publiques de présentation du projet, calendrier, expérience Boussole, méthode, partenaires, recherche, références et ressources.
- Page de projet longue avec note d’intention, contexte, cinq dimensions, parcours en trois temps, principes, architecture et calendrier.
- Expérience Boussole avec radar, parcours de diagnostic, restitution pédagogique et interactions au clavier.
- Recherche et contexte : insights structurés, sources, documents, liens vers les sections pertinentes et références comparables.
- Tableau de positionnement puis comparatif interactif avec filtres, tri, réinitialisation et variantes responsives.
- Composants de navigation et de lecture : retour automatique en haut à chaque route, logo cliquable, menu adapté aux tablettes et schémas convertis en accordéons sur mobile.
- Table des matières interactive sur la page projet, avec suivi de section par `IntersectionObserver` et commande mobile.
- Premières intégrations d’analytique et scripts de contrôle du projet.

### Modifié

- Contenus, structure éditoriale, intitulés et CTA affinés au fil de la recherche documentaire et des retours de lecture.
- Dépendances minimales mises à jour et composants responsive consolidés.

## [0.1.0] — 2026-02-09 — Initialisation

### Ajouté

- Initialisation du dépôt avec React 19, TypeScript, Vite, Tailwind CSS 4, Wouter et shadcn/ui.
- Première structure de navigation, thèmes, composants et pages éditoriales.
