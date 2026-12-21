# État — correction des dépendances vulnérables (21 décembre 2026)

## Contexte

Lors d'un état des lieux après changement d'ordinateur, `pnpm audit --prod` signalait 49 alertes : 1 critique, 6 élevées, 33 modérées, 9 faibles.

## Changements

| Paquet | Avant | Après | Où |
|---|---|---|---|
| `nodemailer` | ^9.0.5 | ^10.0.6 | API partenaire |
| `zod` | ^4.1.12 | ^4.6.6 | site et API |
| `proxy-addr` (via Express) | < 2.0.8 | 2.0.8 (override) | API partenaire |
| `body-parser` (via Express) | < 2.4.0 | 2.4.0 (override) | API partenaire |
| `router>path-to-regexp` | 8.3.0 | 8.4.0 (override) | API partenaire |
| `dompurify` (via streamdown, mermaid) | 3.4.0 | 3.5.0 (override) | site |

Les overrides sont dans `pnpm-workspace.yaml`.

## Résultat

`pnpm audit --prod` : 0 critique, 0 élevée, 13 modérées, 2 faibles. `pnpm verify` et `pnpm test:demo-feedback` passent avec Node 22.24 et pnpm 10.33.0.

## Non vérifié

- Envoi réel d'un e-mail par la nouvelle version de `nodemailer` (le code n'utilise que `createTransport`). À confirmer après déploiement par une inscription d'essai.
- `docker build` (Docker absent de ce Mac) : couvert par la CI.
- Déploiement Coolify : à confirmer par Ulrich (dernier déploiement = SHA de ce lot) et par `GET /health` de l'API.

## Outillage de ce Mac

Le Node actif (v26) ne convient pas : utiliser Node 22 (`mise use node@22`) et `npx pnpm@10.33.0` si `corepack` échoue.
