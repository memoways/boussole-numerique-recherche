# Boussole Numérique Culture

## Aperçu

**14 novembre 2026 — Confirmation Boussole** : la page de confirmation indique `Ce choix concerne uniquement le projet « Boussole Numérique Culture ».` ; la phrase sur les autres abonnements y est retirée, conformément au retour d’Ulrich sur capture. La page de retrait et les règles de consentement restent inchangées.

**14 novembre 2026 — Nouvelles de la Boussole** : parcours distinct `/nouvelles`, confirmation explicite et retrait limité à cet abonnement. CTA accueil, Participer et pied de page. Le formulaire d’intérêt ateliers/ouverture publique reste séparé. Le backend partagé Memoways et sa migration Staging attendent leur activation ; aucun email réel envoyé. [État et recette](docs/ETAT_NEWSLETTERS_2026-11-14.md).

**Boussole Numérique Culture** est le dépôt du site compagnon et du module partenaire qui préparent un outil en co-conception destiné aux actrices, acteurs et structures culturelles. La Boussole n’existe pas encore comme outil utilisable : l’accueil distingue explicitement le portail existant du futur prototype et oriente vers deux parcours, Partenaire culturel et Artiste. Le portail explique le projet, ses jalons, l’expérience illustrative, la méthode, la recherche et les modalités de co-construction. Le module partenaire ajoute une présentation dédiée, des invitations personnelles, un questionnaire qualitatif, une collecte d’intérêt consentie, une console d’administration et l’envoi de récapitulatifs contrôlés.

Le projet est conçu pour être déployé et maintenu hors plateforme : le portail est une application statique servie par Nginx ; l’API partenaire est une application Express distincte ; PostgreSQL et l’API sont actifs dans Coolify pour le pilote de base. La zone Cloudflare utilise deux CNAME DNS only vers `lime.1024b.net`, tandis que le proxy Coolify conserve son challenge HTTP standard pour émettre les certificats si les ports 80 et 443 sont publics. Le DNS challenge Cloudflare est une option pour les wildcards, les serveurs sans port 80 ou un échec HTTP-01 confirmé. Dreamlit reste un service externe, à connecter seulement après validation du pilote de base.

> **Principe produit.** La future Boussole aidera à situer des pratiques et à choisir une prochaine étape. Elle ne produira pas une note unique et ne recommandera pas automatiquement un outil commercial.

Le portail présente un **projet** de Boussole Numérique Culture, et non le diagnostic public déjà disponible. La co-conception est en cours ; le questionnaire visible concerne uniquement les partenaires invités. Les pages éditoriales distinguent donc les engagements actuels du projet, comme la gratuité, la neutralité, le code ouvert et l’hébergement, des fonctionnalités prévues pour la future version publique.

Une première passe de révision rédactionnelle a clarifié cet état d’avancement sur l’Accueil, le Projet, l’Expérience et le Calendrier. Elle a aussi retiré les revendications d’exclusivité non étayées de la page Références et resserré les répétitions sur Méthode et Partenaires. Le diagnostic, les réécritures appliquées et les questions de la prochaine passe sont conservés dans [`docs/PLAN_OPTIMISATION_REDACTIONNELLE.md`](./docs/PLAN_OPTIMISATION_REDACTIONNELLE.md).

Une seconde passe a distingué, sur la page Recherche, les constats sourcés des pistes de conception du projet. Elle a précisé, sur la page Partenaires, les étapes possibles de contribution et ce que le projet prévoit de partager. Le footer reprend ce même état de co-conception.

Une troisième passe a clarifié la page Ressources, désormais centrée sur les documents et sources qui éclairent la co-conception. Elle a également harmonisé les microtextes transversaux : les CTA indiquent l’action et le contenu de la destination, les liens externes distinguent PDF et source web, et la demande d’invitation partenaire est formulée explicitement.

Une quatrième passe a resserré les pages Projet et Méthode. Les parcours individuels et collectifs, la restitution, les comparaisons et l’architecture y sont présentés comme des choix à tester avec les partenaires. Les engagements du projet restent visibles, mais les éléments techniques à confirmer avant le déploiement public sont désormais signalés comme tels.

Une cinquième passe a consolidé les pages historiques. Les anciennes URLs de projet et de gouvernance redirigent vers les pages actives ; les études, sources et synthèses historiques restent accessibles dans l’arborescence `/ressources/*`. Les redirections sont prévues à la fois dans l’application et dans Nginx pour le déploiement Coolify. Voir [`docs/ARCHIVE_PAGES_HISTORIQUES.md`](./docs/ARCHIVE_PAGES_HISTORIQUES.md).

Une sixième passe a amélioré l’exploration des Ressources par catégorie et période. Les documents d’archive affichent désormais une date de version lorsque celle-ci est connue, ou signalent son absence. Ils indiquent aussi que les services, priorités et constats cités doivent être lus dans le contexte de leur date de recherche. Le relevé des affirmations datées est disponible dans [`docs/CONTEXTE_ARCHIVES_MARKDOWN.md`](./docs/CONTEXTE_ARCHIVES_MARKDOWN.md).

Les liens externes des archives sont signalés par une icône et un texte accessible ; ils s’ouvrent dans un nouvel onglet protégé. Le contrôle HTTP du 14 août 2026 couvre 152 URL uniques et distingue les liens en 404 des accès protégés ou des réponses qui demandent une vérification humaine. Les résultats sont consignés dans [`docs/CONTROLE_LIENS_ARCHIVES_2026-08-14.md`](./docs/CONTROLE_LIENS_ARCHIVES_2026-08-14.md).

Les liens 404 qualifiés ont été remplacés par des destinations officielles lorsque cela était possible. Les sources sans équivalent fiable restent mentionnées comme archives, sans lien sortant actif. Les fiches des documents historiques affichent la date de leur dernier contrôle de liens.

Une clarification de l’accueil a ensuite établi que le portail existe aujourd’hui, tandis que la Boussole reste en préparation. Il présente deux parcours prioritaires, Partenaire culturel et Artiste, ainsi que les jalons de l’atelier et du cadrage à l’automne 2026, du prototype à tester visé fin 2026 et de l’ouverture publique visée début 2027. Les jalons sont volontairement non numérotés et l’entrée de profil ne répète pas son intention afin de préserver une lecture directe sur mobile. Le plan validé est archivé dans [`docs/PLAN_CLARIFICATION_SITE_COMPAGNON_2026-08-16.md`](./docs/PLAN_CLARIFICATION_SITE_COMPAGNON_2026-08-16.md).

Les deux récits de profils explicitent aussi la logique de la démarche : pourquoi améliorer les pratiques numériques, quoi la future Boussole doit rendre possible, comment l’atelier et le prototype seront co-conçus, puis quels bénéfices sont recherchés. Le radar reste placé dans la partie consacrée au futur outil. Cette architecture est détaillée dans [`docs/PLAN_RECOMPOSITION_RECITS_PROFILS_2026-08-22.md`](./docs/PLAN_RECOMPOSITION_RECITS_PROFILS_2026-08-22.md).

L’accueil reprend aussi la capsule de soutien institutionnel de la page Partenaires au bas du bloc de participation, avec le lien vers la démarche de subvention correspondante et un rendu adapté au fond sombre.

La mention globale de footer qualifie désormais le portail de « projet collaboratif en cours ».

Les FAQ des parcours Partenaire culturel et Artiste complètent désormais les récits sans les répéter : elles détaillent les rôles, la participation collective, le devenir des retours, les règles de confidentialité, la neutralité, les situations ponctuelles et la place à tester de l’IA. Leur structure et leurs garde-fous sont consignés dans [`docs/PLAN_ENRICHISSEMENT_FAQ_PROFILS_2026-08-22.md`](./docs/PLAN_ENRICHISSEMENT_FAQ_PROFILS_2026-08-22.md).

La page Ressources complète ses filtres de catégorie et de période par une recherche locale guidée. Elle propose des suggestions thématiques, recherche sans tenir compte de la casse ou des accents, et permet d’effacer la requête sans réinitialiser les autres filtres.

Le tutoriel de déploiement actuellement applicable est [`docs/TUTORIEL_CLOUDFLARE_CNAME_COOLIFY_QUESTIONNAIRE_2026-08-27.md`](./docs/TUTORIEL_CLOUDFLARE_CNAME_COOLIFY_QUESTIONNAIRE_2026-08-27.md). Il remplace les instructions anciennes fondées sur des enregistrements A : il couvre les deux CNAME vers `lime.1024b.net`, le challenge HTTP standard, le DNS challenge optionnel, les trois ressources Coolify, les secrets, la migration initiale et le pilote du questionnaire. Son point 5 détaille champ par champ la création de PostgreSQL, de l’API et du portail.

## Ce que contient le portail

| Ensemble | Rôle | Routes ou emplacement |
|---|---|---|
| Récit institutionnel | Projet, calendrier, méthode, gouvernance, partenaires et soutien institutionnel | `/projet`, `/timeline`, `/methode`, `/partenaires` |
| Accueil à deux profils | Lanceur réversible qui annonce le site compagnon, le statut de l’outil en préparation et les parcours Partenaire culturel et Artiste | `/?public=partenaire`, `/?public=artiste` |
| FAQ par persona | Réponses contextualisées avec liens vers les pages de profondeur pertinentes | Déployée après la sélection d’un parcours sur l’accueil |
| Expérience Boussole | Démonstration des cinq dimensions, radars et parcours | `/experience` |
| Démonstration playback | Parcours fictifs en mode immersif, avis final envoyé vers Notion, `noindex` ; parcours de Claire, Marc et Nadia jouables de bout en bout selon l’annexe v2 (échelle Exploration · Improvisation · Organisé · Orchestré, « Un premier regard » replié ; synthèse après chaque réponse ; niveaux validés à la voix en fin de dimension), puis comparaison des trois parcours avant l’avis ; « D’autres regards » : citations du corpus de veille sous certaines réponses ; accès depuis le hero de l’accueil (« Essayer l’expérience Boussole ») et depuis `/experience` ; consigne « bouton orange » pour expliquer le playback | `/experience/demo`, `/experience/demo/:persona/:etape` |
| Ateliers et inscription | Ateliers à venir lus dans Notion par l’API, carte par atelier (public, informations pratiques, places restantes, objectifs, programme), inscription en dialog (prénom, nom, e-mail, structure, consentement) écrite dans la base Notion « Inscriptions ateliers Boussole » ; confirmation envoyée par un script Google, aucun PostgreSQL | `/participer`, `/participer#ateliers`, `/participer#<slug>` (`/ateliers` redirige) |
| Recherche | Méthode de recherche, références comparables et ressources | `/recherche`, `/references`, `/ressources` |
| Présentation partenaire | Neuf slides avec détails dépliables, contexte conservé dans l’URL et navigation fixe | `/partenaires/presentation` |
| Questionnaire partenaire | Demande d’invitation publique ou questionnaire privé par lien personnel | `/partenaires/questionnaire`, `/partenaires/questionnaire/:token` |
| Administration | Organisations, contacts, invitations, réponses, manifestations d’intérêt, exports CSV et boîte Dreamlit | `/admin` et `/partenaires/admin` |

La navigation publique principale reste limitée à **Projet, Expérience, Partenaires et Calendrier**, avec le bouton « Participer au projet » (`/participer`, qui réunit les ateliers et le questionnaire partenaire). Méthode, Ateliers, Recherche et Ressources restent accessibles par le footer et des liens contextuels. Les sous-pages utilisent le fil d’Ariane global plutôt que des retours dupliqués dans le contenu.

## Architecture

```text
Navigateur
  └─ Cloudflare DNS : CNAME DNS only vers lime.1024b.net
       └─ Proxy Coolify : TLS des FQDN publics via challenge HTTP standard
            ├─ Portail React/Vite statique ── Nginx interne :8080
            │    └─ VITE_PARTNER_API_URL ── API partenaire Express interne :3001
            │                                   ├─ PostgreSQL privé
            │                                   ├─ Deepgram (transcription optionnelle)
            │                                   ├─ SMTP (invitations optionnelles)
            │                                   └─ Dreamlit (récapitulatifs depuis boîte d’envoi limitée)
```

| Dossier ou fichier | Responsabilité |
|---|---|
| `client/src/pages/` | Pages publiques, présentation, questionnaire et console |
| `client/src/components/` | Navigation, fil d’Ariane, primitives UI et radar illustratif partagé (une lecture de 4 s, statique sous « mouvement réduit ») |
| `shared/seo-pages.json` | Registre unique des titres, descriptions, canoniques, directives et fils d’Ariane SEO |
| `client/src/lib/seo.ts` | Accès typé au registre SEO depuis l’interface React |
| `scripts/generate-seo.mjs` | Génération post-build des pages HTML, du JSON-LD, sitemap, robots et llms.txt |
| `scripts/verify-seo.mjs` | Contrôle automatisé des pages HTML, métadonnées, schémas, assets et routes non indexables |
| `services/partner-feedback-api/` | API Express, schéma SQL, invitations, réponses, session admin et récapitulatifs |
| `Dockerfile` | Image Nginx du portail avec fallback SPA |
| `infra/nginx/default.conf` | Cache, routes générées, redirections publiques et endpoint local `/healthz` du healthcheck Docker |
| `services/partner-feedback-api/Dockerfile` | Image de l’API partenaire |
| `services/partner-feedback-api/package.json` | Build CommonJS de l’API et démarrage `dist/index.cjs` compatible avec Express en production |
| `client/src/pages/PartnerQuestionnaire.tsx` | Questionnaire partenaire, brouillons, transcription vocale et confirmation finale dégagée de la navigation |
| `client/src/pages/Home.tsx` | Accueil sous forme de tableau de cadrage : statut du projet, métriques descriptives, deux profils et chemin de co-conception |
| `client/index.html` | Métadonnées globales, polices et chargement du script d’instrumentation GrainQL |
| `config/ENVIRONMENT.md` | Variables de build publiques et secrets runtime |
| `docs/` | Guides d’exploitation, migration, activation et archives |

## Démarrage local

Utilisez **Node.js 22** et **pnpm 10**.

| Besoin | Commande |
|---|---|
| Installer les dépendances | `corepack enable && pnpm install --frozen-lockfile` |
| Démarrer le portail | `pnpm dev` |
| Vérifier TypeScript du portail | `pnpm check` |
| Construire les pages HTML statiques et les fichiers d’indexation | `pnpm build` |
| Vérifier HTML, JSON-LD, sitemap, robots et llms.txt | `pnpm verify:seo` |
| Vérifier portail + API partenaire | `pnpm verify` |
| Prévisualiser le build statique | `pnpm preview` |
| Tester le formateur Dreamlit | `pnpm --filter @boussole/partner-feedback-api test:response-recap` |
| Lancer API + PostgreSQL localement | `docker compose -f docker-compose.partner-feedback.yml up --build` |

Le portail public ne requiert aucun secret. `SITE_URL` et `VITE_PARTNER_API_URL` sont des variables de build publiques. Les chaînes de connexion, mots de passe et clés de services sont uniquement chargés dans l’environnement runtime de l’API. Le registre complet est disponible dans [`config/ENVIRONMENT.md`](./config/ENVIRONMENT.md).

## Module partenaire

### Présentation et questionnaire

La page Partenaires fournit deux CTA indépendants : **Découvrir la Boussole** et **Partager mes idées et feedbacks**. La présentation contient neuf slides ; les panneaux de détail s’ouvrent dans le flux de lecture et l’URL conserve la slide et le détail ouverts. Sur desktop, le deck occupe un gabarit intérieur de 900 px avec une bande de navigation fixe. La première slide reprend le radar de l’accueil (une lecture, statique sous « mouvement réduit ») ; les illustrations des suivantes sont choisies selon leur pertinence narrative.

Le questionnaire accepte les liens personnels sécurisés, conserve les brouillons et propose une transcription vocale optionnelle. La personne répondante peut relire et modifier le texte avant sa sauvegarde ; les fichiers audio sont supprimés après transcription. Les réponses restent disponibles jusqu’à la fin du développement de la version publique, selon le texte de consentement affiché. La console `/admin` restaure automatiquement une session valide à partir de son cookie lors d’un rafraîchissement ; seule la déconnexion explicite met fin à l’accès côté interface.

### API, données et sécurité

Le schéma PostgreSQL crée des organisations, contacts, demandes, invitations, manifestations d’intérêt, versions de questionnaire, réponses, réponses détaillées, événements et une boîte d’envoi de récapitulatifs. Une manifestation d’intérêt associe un consentement explicite à un choix indépendant entre ateliers et notification ; elle est conservée séparément des réponses qualitatives partenaires. Une invitation est générée de manière aléatoire ; seule son empreinte SHA-256 renforcée par un secret serveur est persistée. L’administration utilise une session JWT signée, stockée dans un cookie `httpOnly` de huit heures.

La console est disponible à `/admin`. L’identifiant initial doit être défini par `ADMIN_EMAIL` — prévu pour `ulrich.fischer@memoways.com` — et son mot de passe par `ADMIN_PASSWORD` dans Coolify. La console ne doit jamais être indexée par les moteurs de recherche.

### Récapitulatifs Dreamlit

Après une soumission, l’API prépare un texte de récapitulatif déterministe dans `notifications.partner_response_recap_outbox`. Dreamlit devra se connecter avec un utilisateur PostgreSQL limité à cette boîte, puis déclencher un e-mail lors d’une insertion ou d’une mise à jour de `updated_at`. La console affiche les messages préparés, leur destinataire, leur contenu et le nombre de régénérations ; l’action de régénération met à jour la même ligne et ne crée pas de doublon. L’endpoint PostgreSQL public répond en TLS, mais Dreamlit ne reconnaît pas encore l’autorité de certificat interne Coolify : aucun workflow de récapitulatif n’est donc publié à ce stade.

Le fonctionnement complet, les droits SQL minimaux et le workflow Dreamlit sont documentés dans [`docs/PARTNER_FEEDBACK_OPERATIONS.md`](./docs/PARTNER_FEEDBACK_OPERATIONS.md) et [`docs/DREAMLIT_EMAIL_INTEGRATION_OPTIONS.md`](./docs/DREAMLIT_EMAIL_INTEGRATION_OPTIONS.md). L’état pilotable sans e-mail est consigné dans [`docs/ETAT_PILOTE_QUESTIONNAIRE_2026-09-03.md`](./docs/ETAT_PILOTE_QUESTIONNAIRE_2026-09-03.md). Deux prompts prêts à l’emploi encadrent la proposition via Codex et Dreamlit, sans publication ni e-mail prématuré : [`docs/PROMPTS_CODEX_DREAMLIT_RECAPITULATIFS.md`](./docs/PROMPTS_CODEX_DREAMLIT_RECAPITULATIFS.md).

La migration de l’outbox versionnée, la base dédiée `dreamlit_boussole`, les droits Dreamlit restreints et la séquence de validation avant publication sont détaillés dans [`docs/MIGRATION_OUTBOX_DREAMLIT_2026-09-04.md`](./docs/MIGRATION_OUTBOX_DREAMLIT_2026-09-04.md).

### Démonstration playback

`/experience/demo` est une démonstration fictive : rien n’est saisi pendant le parcours et seul l’avis final est envoyé. L’API écrit cet avis dans la base Notion « Retours démo Boussole » (`POST /api/public/demo-feedback`) et transcrit la dictée via Deepgram (`POST /api/public/demo/transcribe`) sans conserver l’audio ni utiliser PostgreSQL. Elle requiert `NOTION_TOKEN` et `NOTION_FEEDBACK_DB_ID` côté API (voir [`config/ENVIRONMENT.md`](./config/ENVIRONMENT.md)). Chaque parcours s’ouvre sur « Tu es {prénom}, {métier} » (`accueil` : ni titre d’accroche, ni âge, ni contexte) puis trois blocs : on répond à la place de la personne, le playback, la confiance. Les trois parcours comptent 12 échanges. Les textes viennent de `client/src/data/demo-parcours.json`, contrôlé par `pnpm verify:demo-content` ; `pnpm test:demo-feedback` vérifie la construction de la page Notion. Le plan des lots est dans [`docs/PLAN_DEMO_PLAYBACK_2026-10-14.md`](./docs/PLAN_DEMO_PLAYBACK_2026-10-14.md). Le moteur de lecture est dans `client/src/components/demo/` (`useStepPlayback`, `StepPlayer`, `MemoryPanel`, `Restitution`, `MicroDemos`, `FutureFeatures`, `ComparisonView`) ; un persona passe à `"statut": "pret"` dès que son parcours est complet dans le JSON, ce qui active ses contrôles. Chaque dimension contient au moins un échange marqué `"pese": true` (ce qui pèse) et un seul « premier regard » (`pointEtape`) sous son dernier échange ; les niveaux et leurs définitions sont dans `niveauxRadar` et `niveauxDefinitions`. Les micro-démos utilisent les gabarits `convergence`, `tri`, `validation`, `fiche`, `source-unique` et `note` (`MicroDemos.tsx`). La comparaison (`comparaison` dans le JSON) s’insère entre `futur` et `avis` dès que les trois personas sont `pret` ; elle reprend la première question de chaque parcours sur la dimension comparée. L’ouverture d’un premier regard émet `demo_regard_ouvert`. La transcription s’écrit pendant que l’onde s’anime. Dans les échanges « outils » (`outils` dans le JSON, `ToolsAnswer.tsx`), la Boussole relance avec des boutons d’outils (`question`) ; la réponse à la voix (`complement`) active ceux qu’elle nomme (`ajoutes[].dit`) et fait arriver de nouveaux boutons (`suites`) ; un clic ajoute un outil non cité, sans enregistrement. Sur la page 2, la parole de classement (`classement`) s’écrit en haut et chaque outil monte à son rang quand ses mots (`ordre[].dit`) sont dits ; les numéros arrivent à la fin. Toute parole de la démo (première réponse, relance, classement, approfondissement, dictée de la micro-démo « note ») passe par l’onde et l’écriture mot à mot (`SpokenBubble`, `useTypedSpeech`, `Waveform`, `TypedTranscript`) ; une nouvelle parole doit réutiliser ces composants. Les échanges « cases » ne montrent aucune liste d’avance : la personne parle, la Boussole repère les outils cités (`outils.cites`), propose des outils du même registre, la personne en ajoute (`outils.ajoutes`), puis les classe (`outils.ordre`) ; Claire, échange 1, creuse en plus « ce qui fonctionne » et « ce qui pèse » (`outils.approfondissement`). Rendu dans `ToolsAnswer.tsx`. Après chaque réponse, une synthèse étiquetée « Synthèse de la Boussole » (`SyntheseCard.tsx`) arrive sous la réponse et jamais en même temps : `retenu.fiche` la range en champs et valeurs (jamais une reformulation de la réponse ni une citation absente de la page), `retenu.extrait` est le passage surligné dans la réponse et `retenu.tags` les notes du panneau ; une question de précision facultative (`retenu.precision`) la prolonge à la voix. Les niveaux qualitatifs (`retenu.curseurs`, chacun avec les mots exacts qui le justifient, `dit`, ou la mention `nonAborde`) ne se valident qu’une fois par dimension, sur une page propre au dernier échange de la dimension (`validation.voix` : la personne valide ou corrige à la voix, le curseur glisse) ; il n’existe plus d’échange « curseurs ». Toute question de la Boussole s’affiche dans `QuestionCard.tsx`, en grand. Les niveaux gardent la même couleur partout (`LEVEL_COLORS` dans `demoTheme.ts`) et s’écrivent sous chaque dimension du radar ; la lettre de restitution compte trois ou quatre courts paragraphes. Dans la restitution, le radar est explicatif (`Restitution.tsx` : survol par secteur, détail à droite avec `restitution.detail`, relevés `curseurs` et `restitution.criteres`) et chaque piste porte sa dimension et un lien justifié (`lien.demo` ou `lien.ressource`, plus `raison`) ; une ancre `#demo-micro-<id>` mène à une animation précise de `MicroDemos.tsx`. Sous certaines réponses, « D’autres regards » (`RelatedResources.tsx`) affiche une ou deux citations du corpus « Ressources web MW » : le catalogue est dans `client/src/data/demo-ressources.json` (identifiant de page Notion, auteur, média, URL publique nettoyée, langue), les citations dans le champ `ressources` des étapes (`ref`, `citation`, `citationOriginale` pour une source anglaise, `role`). Aucun appel à Notion au runtime ; l’ouverture d’un lien émet `demo_ressource_ouverte`. `verify-demo-content` contrôle aussi ces citations (longueur, URL, rythme par parcours) et bannit « concret » et la tournure « ce n’est pas X, c’est Y » dans les textes de la démo. Raccourcis : Entrée ou Espace pour avancer, flèches pour changer d’étape. `pnpm check:demo-playback <url>` rejoue les trois parcours et la comparaison avec Playwright contre un serveur en marche.

## Ateliers et inscription

`/participer` affiche les ateliers de la base Notion « 🗓️ Ateliers Boussole » (Statut `Publié` ou `Complet`, date de début à partir d’aujourd’hui en heure de Zurich) et enregistre les inscriptions dans « ✍️ Inscriptions ateliers Boussole » (`POST /api/ateliers/:id/inscriptions`, Statut `Inscrit`). L’API réutilise `NOTION_TOKEN` (intégration « Boussole démo ») et lit `NOTION_ATELIERS_DS_ID` et `NOTION_INSCRIPTIONS_DS_ID`, des identifiants de data sources ; il faut partager les deux bases avec l’intégration et lui permettre de lire le contenu (voir [`config/ENVIRONMENT.md`](./config/ENVIRONMENT.md)). Les places restantes valent la capacité (15 si vide) moins les inscriptions non annulées ; les inscriptions ferment au Statut `Complet`, à la date limite ou quand il n’y a plus de place, et l’API le revérifie avant d’écrire. Le doublon e-mail + atelier est refusé (409). La liste est mise en cache 5 minutes côté API. Le code est dans `services/partner-feedback-api/src/ateliers.ts`, `client/src/pages/Participer.tsx` et `client/src/components/ateliers/` ; `pnpm test:ateliers` (inclus dans `pnpm verify`) en vérifie les règles avec un Notion simulé. Une erreur `403 restricted_resource` dans les journaux de l’API signifie que l’intégration n’a pas la capacité « Lire le contenu » ou que les deux bases ne lui sont pas partagées. Détail : [`docs/ETAT_ATELIERS_INSCRIPTION_2026-10-15.md`](./docs/ETAT_ATELIERS_INSCRIPTION_2026-10-15.md).

Les messages personnels (ateliers Boussole, et désormais toute initiative) se préparent dans des bases Notion communes, centralisées dans la page Marketing & communication, et partent de Gmail : à la main, ou par un [script](tools/gmail-notion-sync/README.md) quand le bouton Notion met la fiche en file (en service, [état](docs/ETAT_ENVOIS_SANS_MENTION_2026-12-10.md)). Chaque inscription à un atelier reçoit une confirmation par e-mail, envoyée par un [script dédié](tools/boussole-confirmation-inscription/README.md), hors de l’API ([état](docs/ETAT_CONFIRMATION_INSCRIPTION_ATELIERS_2026-12-10.md)). Un troisième script, lui aussi séparé et pas encore installé, recopiera les fils étiquetés « Mesh » dans le corps de la fiche Mesh Contacts ([mode d’emploi](tools/mesh-depuis-gmail/README.md), [état](docs/ETAT_MESH_DEPUIS_GMAIL_2026-12-16.md)).

Le mail de confirmation propose « Google Agenda » et « Apple / Outlook » (`GET /api/ateliers/:id/calendrier.ics`) : voir le [mode d’emploi du script](tools/boussole-confirmation-inscription/README.md).

## Déploiement Coolify

Le déploiement final utilise trois ressources : le portail Nginx, une base PostgreSQL privée et l’API partenaire. Un quatrième élément, le workflow Dreamlit, délivre les e-mails après connexion à la boîte d’envoi. La procédure pas à pas est documentée ; elle comprend les domaines, les variables, les droits PostgreSQL, les tests de pilote et les sauvegardes.

Le domaine public de référence est `https://boussole-culture-recherche.memoways.com`. Il est défini comme valeur par défaut de `SITE_URL` dans le Dockerfile et doit être repris comme variable de build dans Coolify. La valeur peut être surchargée explicitement au build si l’environnement de préproduction utilise un domaine distinct.

Le 14 août 2026, le domaine a été validé en IPv4 avec HTTP 200 et un certificat TLS valide. Son CNAME publie toutefois une IPv6 qui ne répond pas. La correction consiste à remplacer ce CNAME par l’A record `185.131.204.133` et à ne pas publier d’AAAA avant une configuration IPv6 complète du serveur. La procédure complète est dans [`docs/DIAGNOSTIC_DOMAINE_BOUSSOLE_2026-08-14.md`](./docs/DIAGNOSTIC_DOMAINE_BOUSSOLE_2026-08-14.md).

| Composant | Déploiement | Documentation |
|---|---|---|
| Portail | Image du `Dockerfile` racine | [`docs/COOLIFY_MIGRATION.md`](./docs/COOLIFY_MIGRATION.md) |
| PostgreSQL | Service privé Coolify | [`docs/PARTNER_FEEDBACK_OPERATIONS.md`](./docs/PARTNER_FEEDBACK_OPERATIONS.md) |
| API partenaire | `services/partner-feedback-api/Dockerfile` | [`docs/PARTNER_FEEDBACK_OPERATIONS.md`](./docs/PARTNER_FEEDBACK_OPERATIONS.md) |
| Dreamlit | Workflow PostgreSQL transactionnel | [`docs/DREAMLIT_EMAIL_INTEGRATION_OPTIONS.md`](./docs/DREAMLIT_EMAIL_INTEGRATION_OPTIONS.md) |

Exemple de construction du portail :

```bash
docker build \
  --build-arg SITE_URL=https://boussole-culture-recherche.memoways.com \
  --build-arg VITE_PARTNER_API_URL=https://api.boussole-culture-recherche.memoways.com \
  -t boussole-numerique-culture .

docker run --rm -p 8080:8080 boussole-numerique-culture
```

## Qualité et règles de contribution

Avant un checkpoint, exécutez `pnpm verify`. Toute évolution visuelle doit rester responsive, conserver le focus clavier, éviter les débordements horizontaux et respecter les contrastes. Les modifications de routes doivent mettre à jour le registre SEO, le fil d’Ariane si nécessaire et les tests de navigation concernés.

Les aperçus de partage, le rendu React et le pré-rendu statique partagent `shared/seo-pages.json`. Après Vite, `scripts/generate-seo.mjs` injecte dans chaque page publique un titre, une description, une canonique, les métadonnées Open Graph et Twitter, un graphe JSON-LD fidèle au contenu, un `h1` et une synthèse HTML sémantique. Il produit également `sitemap.xml`, `robots.txt`, `llms.txt` et une page `404.html` non indexable. Nginx sert ces pages HTML générées et retourne une vraie 404 pour les routes inconnues. `pnpm verify:seo` contrôle ces sorties avant une livraison.

Toute modification effectivement livrée doit mettre à jour `CHANGELOG.md`, `STORY.md`, `README.md` lorsqu’elle modifie le fonctionnement ou le contexte, et l’archive appropriée dans `docs/`. Les règles détaillées, notamment pour les secrets, l’administration et les migrations, sont dans [`AGENTS.md`](./AGENTS.md).

## Documentation de référence

| Document | Finalité |
|---|---|
| [`STORY.md`](./STORY.md) | Contexte, périmètre, décisions, état et limites du projet |
| [`CHANGELOG.md`](./CHANGELOG.md) | Historique consolidé des versions et changements réellement livrés |
| [`docs/README.md`](./docs/README.md) | Index des documents opérationnels |
| [`docs/COOLIFY_MIGRATION.md`](./docs/COOLIFY_MIGRATION.md) | Migration et déploiement du portail hors plateforme |
| [`docs/PARTNER_FEEDBACK_OPERATIONS.md`](./docs/PARTNER_FEEDBACK_OPERATIONS.md) | Activation du module partenaire et du pilote |
| [`docs/ETAT_PILOTE_QUESTIONNAIRE_2026-09-03.md`](./docs/ETAT_PILOTE_QUESTIONNAIRE_2026-09-03.md) | État du pilote, contrôles hors e-mail et périmètre actuel du parcours artiste |
| [`docs/PLAN_PARTENAIRES_PRESENTATION_QUESTIONNAIRE.md`](./docs/PLAN_PARTENAIRES_PRESENTATION_QUESTIONNAIRE.md) | Décisions de conception du module partenaire |
| [`docs/IMPLEMENTATION_ARCHIVE_PARTNER_MODULE_2026-08-13.md`](./docs/IMPLEMENTATION_ARCHIVE_PARTNER_MODULE_2026-08-13.md) | Archive factuelle des fonctionnalités partenaire livrées |
| [`docs/PLAN_OPTIMISATION_REDACTIONNELLE.md`](./docs/PLAN_OPTIMISATION_REDACTIONNELLE.md) | Diagnostic rédactionnel et plan d’amélioration à valider avant réécriture |
| [`docs/AUDIT_SEO_GEO_2026-08-15.md`](./docs/AUDIT_SEO_GEO_2026-08-15.md) | Référentiel, constats, corrections et contrôles SEO-GEO des pages HTML statiques |
| [`docs/PLAN_REFONTE_ACCUEIL_PERSONAS_2026-08-16.md`](./docs/PLAN_REFONTE_ACCUEIL_PERSONAS_2026-08-16.md) | Plan validé et décisions de la refonte de l’accueil par persona |
| [`docs/PLAN_REFONTE_EDITORIALE_ACCUEIL_2026-08-16.md`](./docs/PLAN_REFONTE_EDITORIALE_ACCUEIL_2026-08-16.md) | Plan et critères de la réécriture de l’accueil centrée sur le pourquoi du projet |
| [`docs/DIAGNOSTIC_REECRITURE_ACCUEIL_PROFILS_2026-08-16.md`](./docs/DIAGNOSTIC_REECRITURE_ACCUEIL_PROFILS_2026-08-16.md) | Diagnostic des formulations et texte de référence de la réécriture par profil |
| [`docs/CONTROLE_REECRITURE_ACCUEIL_2026-08-16.md`](./docs/CONTROLE_REECRITURE_ACCUEIL_2026-08-16.md) | Contrôle des parcours, des métadonnées et des liens de profondeur après réécriture |
| [`docs/CONTROLE_ACCUEIL_PERSONAS_2026-08-16.md`](./docs/CONTROLE_ACCUEIL_PERSONAS_2026-08-16.md) | Contrôle des parcours, de l’accessibilité et de l’activation de la collecte d’intérêt |
| [`docs/PLAN_CLARIFICATION_SITE_COMPAGNON_2026-08-16.md`](./docs/PLAN_CLARIFICATION_SITE_COMPAGNON_2026-08-16.md) | Plan validé : site compagnon existant, Boussole en préparation, deux profils et jalons 2026–2027 |
| [`docs/PLAN_RECOMPOSITION_RECITS_PROFILS_2026-08-22.md`](./docs/PLAN_RECOMPOSITION_RECITS_PROFILS_2026-08-22.md) | Architecture Pourquoi, Quoi, Comment et bénéfices des parcours Partenaire culturel et Artiste |
| [`docs/PLAN_ENRICHISSEMENT_FAQ_PROFILS_2026-08-22.md`](./docs/PLAN_ENRICHISSEMENT_FAQ_PROFILS_2026-08-22.md) | FAQ complémentaires : rôles, participation, retours, garde-fous et IA à tester |
| [`docs/ETAT_LIEUX_ACTIVATION_QUESTIONNAIRE_COOLIFY_2026-08-25.md`](./docs/ETAT_LIEUX_ACTIVATION_QUESTIONNAIRE_COOLIFY_2026-08-25.md) | État prêt/non activé du questionnaire et checklist Coolify de finalisation |
| [`docs/TUTORIEL_CLOUDFLARE_CNAME_COOLIFY_QUESTIONNAIRE_2026-08-27.md`](./docs/TUTORIEL_CLOUDFLARE_CNAME_COOLIFY_QUESTIONNAIRE_2026-08-27.md) | Tutoriel détaillé Cloudflare/CNAME vers `lime.1024b.net`, Coolify, certificats et pilote questionnaire |
| [`docs/DIAGNOSTIC_ECHEC_DEPLOIEMENT_COOLIFY_2026-08-28.md`](./docs/DIAGNOSTIC_ECHEC_DEPLOIEMENT_COOLIFY_2026-08-28.md) | Analyse du rollback 503, correction `/healthz`, redéploiement et commandes DNS macOS |
| [`docs/DIAGNOSTIC_API_EXPRESS_COOLIFY_2026-08-29.md`](./docs/DIAGNOSTIC_API_EXPRESS_COOLIFY_2026-08-29.md) | Analyse des redémarrages Express, correctif CommonJS et étapes de redeploy de l’API |
| [`docs/CONTROLE_CLARIFICATION_SITE_COMPAGNON_2026-08-16.md`](./docs/CONTROLE_CLARIFICATION_SITE_COMPAGNON_2026-08-16.md) | Contrôles de la clarification du statut, des parcours, de l’ancienne URL et des jalons visibles |
| [`docs/PLAN_DEMO_PLAYBACK_2026-10-14.md`](./docs/PLAN_DEMO_PLAYBACK_2026-10-14.md) | Plan validé de la démo playback en trois lots |
| [`docs/ETAT_LOT1_DEMO_PLAYBACK_2026-10-14.md`](./docs/ETAT_LOT1_DEMO_PLAYBACK_2026-10-14.md) | Socle, contrôles et activation Notion du lot 1 |
| [`docs/ETAT_ATELIERS_INSCRIPTION_2026-10-15.md`](./docs/ETAT_ATELIERS_INSCRIPTION_2026-10-15.md) | Page des ateliers (désormais `/participer`), API Notion, règles d’inscription, contrôles et activation |
| [`docs/ETAT_CONFIRMATION_INSCRIPTION_ATELIERS_2026-12-10.md`](./docs/ETAT_CONFIRMATION_INSCRIPTION_ATELIERS_2026-12-10.md) | Confirmation d’inscription par script Google : choix, livraison, mise en service |
| [`docs/ETAT_NAVIGATION_PARTICIPER_2026-10-16.md`](./docs/ETAT_NAVIGATION_PARTICIPER_2026-10-16.md) | Menu simplifié, page Participer au projet, cartes d’atelier, redirection de `/ateliers` |
| [`docs/PLAN_PREVISUALISATION_EXPERIENCE_2026-08-20.md`](./docs/PLAN_PREVISUALISATION_EXPERIENCE_2026-08-20.md) | Cadrage des quatre écrans illustratifs du futur prototype sur la page Expérience |
| [`docs/CONTROLE_PREVISUALISATION_EXPERIENCE_2026-08-20.md`](./docs/CONTROLE_PREVISUALISATION_EXPERIENCE_2026-08-20.md) | Contrôle des écrans, interactions, garde-fous et tests restant sur mobile réel |
| [`docs/CONTROLE_RESPONSIVE_SMARTPHONE_2026-08-20.md`](./docs/CONTROLE_RESPONSIVE_SMARTPHONE_2026-08-20.md) | Audit 320 px et 390 px, contrôles tactiles, interactions prioritaires, retour en haut global et limites de la simulation mobile |

## Licence

© 2026 Memoways. Tous droits réservés.
