# Environnements et secrets

## État actuel

La version actuelle de **Boussole Numérique Culture** est un portail statique accompagné d’une API partenaire optionnelle. Les réglages de build publics sont `SITE_URL`, l’URL publique finale utilisée pour les fichiers générés (`sitemap.xml`, `robots.txt` et pages de partage), `VITE_SITE_URL`, l’origine publique utilisée par l’interface pour les balises canoniques et Open Graph, ainsi que `VITE_PARTNER_API_URL`, l’URL publique de l’API partenaire.

> Ne créez pas de variable `VITE_*` pour un secret : Vite l'intègre au JavaScript distribué au navigateur.

## Règle pour les évolutions futures

Si une fonctionnalité a besoin d'un secret — clé IA, API externe, envoi d'e-mail, base de données ou authentification — elle doit être exécutée par un backend distinct. Le secret est alors créé dans Coolify comme variable d'exécution du backend, sans préfixe `VITE_`.

| Type de valeur | Où la stocker | Exposition au navigateur |
|---|---|---|
| URL publique du site (`SITE_URL`) | Variable de build Coolify | Oui, dans les métadonnées générées |
| Origine publique côté interface (`VITE_SITE_URL`) | Variable de build Coolify | Oui, dans le JavaScript et les métadonnées dynamiques |
| Réglage purement public côté interface | Variable `VITE_*` au build, si nécessaire | Oui |
| Clé API, token, mot de passe, clé privée | Variable runtime du backend dans Coolify | Non |
| Certificat ou secret multiligne | Variable multiligne verrouillée dans Coolify | Non |

Dans Coolify, ajoutez `SITE_URL=https://boussole-culture-recherche.memoways.com`, `VITE_SITE_URL=https://boussole-culture-recherche.memoways.com` et `VITE_PARTNER_API_URL=https://api.boussole-culture-recherche.memoways.com` comme variables de **build**, sans slash final ni port `:8080`. Ces valeurs sont publiques. Les anciennes variables propres à Manus ne doivent pas être copiées vers Coolify.

## Questionnaire partenaire

Le questionnaire partenaire et le formulaire public de manifestation d’intérêt utilisent un backend distinct déployé comme une seconde application Coolify. La page statique reçoit uniquement l’URL publique de cette API via `VITE_PARTNER_API_URL` au **build**. Cette URL est publique et ne contient aucun secret.

| Variable backend | Type | Règle |
|---|---|---|
| `DATABASE_URL` | Secret | Connexion PostgreSQL privée fournie par Coolify. |
| `PUBLIC_APP_URL` | Configuration | URL HTTPS du portail partenaire. |
| `ALLOWED_ORIGIN` | Configuration | Origine HTTPS exacte du portail. |
| `INVITATION_TOKEN_PEPPER` | Secret | Chaîne aléatoire de 32 caractères minimum. |
| `ADMIN_SESSION_SECRET` | Secret | Chaîne aléatoire de 32 caractères minimum. |
| `ADMIN_EMAIL` | Configuration | E-mail administrateur initial : `ulrich.fischer@memoways.com`. |
| `ADMIN_PASSWORD` | Secret | Mot de passe long, unique et stocké uniquement dans Coolify. |
| `DEEPGRAM_API_KEY` | Secret optionnel | Active la transcription des réponses vocales ; absente, la réponse écrite reste disponible. |
| `NOTION_TOKEN` | Secret optionnel | Jeton de l’intégration interne Notion « Boussole démo » (capacité « insérer du contenu » uniquement). Active l’envoi de l’avis final de la démonstration `/experience/demo` et, avec les deux variables ci-dessous, la page `/ateliers` (lecture et insertion de contenu) ; absent, ces endpoints répondent 503. |
| `NOTION_FEEDBACK_DB_ID` | Configuration optionnelle | Identifiant de la base Notion « 💬 Retours démo Boussole » (`b706f947bc904ab9827b2cca81af8b09`). |
| `NOTION_ATELIERS_DS_ID` | Configuration optionnelle | Identifiant de la data source Notion « 🗓️ Ateliers Boussole » (`070a5d73-0636-4c77-b3bc-8ba2ac05cd6c`). Avec les deux autres variables Notion, active `GET /api/ateliers` ; absente, l’endpoint répond 503 et `/ateliers` affiche un message d’erreur. |
| `NOTION_INSCRIPTIONS_DS_ID` | Configuration optionnelle | Identifiant de la data source Notion « ✍️ Inscriptions ateliers Boussole » (`793208d0-7dc2-4946-b5e4-5b0a98bf8b59`). Active `POST /api/ateliers/:id/inscriptions` ; absente, l’endpoint répond 503. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM` | Secrets et configuration optionnels | Activent l’envoi facultatif des invitations personnelles ; les récapitulatifs sont placés dans une boîte d’envoi PostgreSQL pour Dreamlit. |
| `RUN_MIGRATIONS` | Configuration | `true` au premier déploiement ou après une migration contrôlée. |

Dreamlit ne requiert aucune clé dans l’API : sa connexion PostgreSQL et son mot de passe dédié sont configurés dans Dreamlit. La base expose à Dreamlit uniquement `notifications.partner_response_recap_outbox`, avec un utilisateur distinct et des droits minimaux. Ne créez jamais ces secrets dans le frontend ni dans un fichier d’environnement commité. La liste complète et la procédure d’activation figurent dans [le tutoriel partenaire](../docs/PARTNER_FEEDBACK_OPERATIONS.md).

## Ateliers et inscriptions

`/ateliers` lit la liste des ateliers et écrit les inscriptions dans Notion, via l’API partenaire, avec **le même `NOTION_TOKEN`** que les retours du démonstrateur. Les deux bases (Ateliers Boussole, Inscriptions ateliers Boussole) doivent être partagées avec l’intégration « Boussole démo », qui doit pouvoir **lire et insérer du contenu** (la lecture est nécessaire à la liste et au décompte des places). Les identifiants sont ceux des data sources (`NOTION_ATELIERS_DS_ID`, `NOTION_INSCRIPTIONS_DS_ID`). Aucun PostgreSQL, aucune migration. L’API n’envoie aucun e-mail : la confirmation d’inscription part d’un [script Google dédié](../tools/boussole-confirmation-inscription/README.md), avec le jeton de l’intégration « Envois Gmail » rangé dans les propriétés du script. Avec la même configuration, `GET /api/ateliers/:id/calendrier.ics` sert le fichier agenda d’un atelier publié ; son URL publique est écrite en dur dans le script de confirmation. Détail : [`docs/ETAT_ATELIERS_INSCRIPTION_2026-10-15.md`](../docs/ETAT_ATELIERS_INSCRIPTION_2026-10-15.md).

## Manifestations d’intérêt

Le formulaire de l’accueil ne transmet une adresse e-mail que lorsque `VITE_PARTNER_API_URL` est configurée et que l’API partenaire est déployée. Les données sont alors stockées dans `public_interest_submissions` : public déclaré, intérêt pour un atelier, intérêt pour une notification, date de consentement et page d’origine. La table est créée par `schema.sql` lors d’un déploiement avec `RUN_MIGRATIONS=true`.

Le formulaire reste sur un lien `mailto:` honnête tant que l’API n’est pas disponible. Une adresse enregistrée peut être mise à jour par une nouvelle soumission ; le retrait de consentement est traité par l’équipe de projet depuis la console d’administration. Les exports dédiés sont protégés par la session administrateur et ne doivent pas être partagés hors du cadre de la co-conception.


## Nouvelles de la Boussole

`VITE_NEWSLETTER_API_ORIGIN` est une origine publique de build, facultative, défaut `https://memoways.com`. Aucune clé Plunk/Supabase/Notion côté client. Le backend partagé expose seulement les API newsletter ; l’origine Boussole canonique est autorisée par CORS. Pour une recette Staging autorisée, construire avec l’origine Staging activée. L’API partenaire et sa collecte `public_interest_submissions` ne sont pas utilisées pour cet abonnement. Les confirmations et retraits utilisent un fragment retiré de l’URL avant interaction ; GET ne modifie aucun abonnement. Voir `docs/ETAT_NEWSLETTERS_2026-11-14.md`.
