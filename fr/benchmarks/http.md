# Application HTTP

La même petite app HTTP est écrite pour Ream, AdonisJS v7, Fastify, Express, NestJS (sur Express et sur Fastify) et `node:http` nu. Toutes répondent aux mêmes quatre endpoints, depuis la même table PostgreSQL 17, sous la même charge. Les chiffres sont des requêtes par seconde et une latence, mesurées avec autocannon.

## L'app

| Endpoint | Ce qu'il fait | Taille de la réponse |
|---|---|---|
| `GET /json` | Renvoie un petit objet JSON. Ni base de données, ni validation. | 17 octets |
| `POST /validate` | Valide un corps JSON avec le validateur de chaque app et le renvoie. | 72 octets |
| `GET /posts/42` | Lit une ligne par sa clé primaire. | 182 octets |
| `GET /posts` | Lit 20 lignes, `ORDER BY id DESC LIMIT 20`. | 3494 octets |

Avant toute charge, chaque endpoint est appelé sur tous les serveurs. La passe s'arrête si le statut et le corps ne sont pas identiques octet pour octet. Les réponses d'erreur (404, 422) ne sont pas comparées : chaque framework y répond à sa façon.

La base est PostgreSQL 17 avec une table `posts` de 100 lignes (`db/init.sql`). Toutes les apps utilisent un pool de connexions d'au plus 10.

## Mode production et piles de middlewares

- **Ream** est construit avec `ream build` et lancé avec `ream start`, qui exécute `node` sur la sortie compilée. Son middleware serveur est `@c9up/blackhole` (en-têtes de sécurité, réglages CORS dans `config/blackhole.ts`). Son middleware de routeur est le body parser et `@c9up/blackhole`.
- **AdonisJS** est construit avec `node ace build` et lancé avec `node bin/server.js` depuis `build/`, après `npm ci --omit=dev`. Son middleware serveur est `force_json_response`, `container_bindings` (tous deux écrits pour l'app de test) et `cors`. Son middleware de routeur est le body parser, `session`, `shield`, l'initialisation de l'auth et `silent_auth` (écrit pour l'app de test).
- **Les cinq autres** sont construits dans l'image node (`npm ci`, `npm run build`, `npm prune --omit=dev`) et lancés depuis la sortie compilée avec `NODE_ENV=production`, réglés comme le recommande la documentation de chaque framework :

| Serveur | Validation | Accès aux données | Réglages |
|---|---|---|---|
| Fastify | schémas JSON (ajv intégré) | `@fastify/postgres`, SQL brut, sans ORM | schémas de réponse, pino au niveau `warn`, `@fastify/helmet` |
| Express | zod | Prisma avec `@prisma/adapter-pg` | Express 5, `helmet`, pas de journal des requêtes |
| NestJS (Express) | `ValidationPipe` avec class-validator | TypeORM | adaptateur par défaut, journal aux niveaux `error` et `warn`, `helmet` |
| NestJS (Fastify) | la même | le même | la même app sur `FastifyAdapter`, `@fastify/helmet` |
| `node:http` | contrôles écrits à la main | `pg`, SQL brut | pas de framework, pas d'en-têtes de sécurité : la référence du plafond |

Fastify et `node:http` lisent la base sans ORM. Ream, AdonisJS, Express et NestJS construisent des modèles ou des objets en passant par un ORM.

Chaque serveur est un seul processus. Le moteur natif de Ream ajoute ses propres threads dans ce processus.

Les piles sont les réglages par défaut de chaque framework, ou ceux de sa documentation. Elles ne sont pas égales : AdonisJS pose un cookie de session et un en-tête `x-request-id` sur chaque réponse, Ream pose un autre jeu d'en-têtes de sécurité. Les différences sont listées dans chaque fichier de résultats. C'est le coût des réglages par défaut de chaque framework, pas une tentative d'égaliser les fonctions.

## Protocole

- **Machine.** iapod, la même machine que les micro-benchmarks (voir la [vue d'ensemble](/fr/benchmarks/#machine)). Les serveurs sont fixés sur les CPU 0, 1, 4 et 5 (deux cœurs physiques, leurs deux threads SMT), PostgreSQL sur les CPU 2 et 6, et le générateur de charge sur les CPU 3 et 7. Le générateur ne partage jamais un cœur physique avec un serveur ou la base. L'affinité lue dans `/proc` est enregistrée dans chaque résultat.
- **Mémoire.** Chaque conteneur a `--memory 1g` et pas de swap.
- **Générateur de charge.** autocannon 9.0.0, un seul processus, 64 connexions, keep-alive, pas de pipelining. Une passe de contrôle, un serveur `node:http` nu qui renvoie le même JSON, a atteint environ 21 700 requêtes par seconde sur ce montage. Les lignes les plus rapides ci-dessous, `node:http` et Ream sur `GET /json`, s'en approchent (20 286 et 17 902) : leur avance sur les autres peut donc être plus grande que celle montrée. Les lignes sous 14 000 en sont loin.
- **Passes.** Pour chaque endpoint et chaque serveur, le serveur démarre à froid, 10 s de charge sont écartées comme échauffement, puis 5 passes de 30 s sont mesurées. Le serveur est retiré ensuite.
- **Statistique.** Par passe : requêtes par seconde, et latence p50 et p99 de l'histogramme d'autocannon (résolution de 1 ms). Le tableau montre la médiane des cinq passes pour chacun, et l'écart interquartile des requêtes par seconde en pourcentage de la médiane. Une passe avec une erreur, un délai dépassé ou une réponse non 2xx fait échouer toute la suite.
- **Logiciels.** Node.js 25.2.1 dans le conteneur `node:25.2.1` (glibc), PostgreSQL 17 dans le conteneur `postgres:17`, les deux avec une limite de mémoire. Les versions de chaque framework et bibliothèque sont dans le tableau de versions de la [vue d'ensemble](/fr/benchmarks/#versions).

Les deux passes ont tourné avec les mêmes réglages. La seconde a réutilisé les apps installées.

## Résultats

Chaque tableau est généré à partir du fichier de résultats committé de sa passe, dans `labs/benchmarks/results/iapod-78-26-release/`. Les rapports donnent le sens de chaque ligne par rapport à la ligne la plus rapide du même endpoint. Ream a été mesuré sur les paquets construits depuis les commits de release des versions citées dans la vue d'ensemble, juste avant leur publication sur npm.

### Passe 1, 2026-12-31 17:38 UTC

Charge moyenne sur une minute avant la passe : 1,24. Commande : `npm run bench -- http-app --host iapod --max-load 1.5`.

<!-- table:http-1 -->
| Endpoint | Serveur | Requêtes/s | IQR (%) | p50 (ms) | p99 (ms) | Résultat |
|---|---|---:|---:|---:|---:|---|
| GET /json (plain JSON) | Ream | 17902 | 0,1 | 3,00 | 5,00 | 1,13x plus lent |
| GET /json (plain JSON) | AdonisJS | 4911 | 0,4 | 12,00 | 25,00 | 4,13x plus lent |
| GET /json (plain JSON) | Fastify | 11518 | 2,6 | 5,00 | 10,00 | 1,76x plus lent |
| GET /json (plain JSON) | Express | 11888 | 0,6 | 5,00 | 10,00 | 1,71x plus lent |
| GET /json (plain JSON) | NestJS (Express) | 8963 | 0,1 | 6,00 | 15,00 | 2,26x plus lent |
| GET /json (plain JSON) | NestJS (Fastify) | 9807 | 0,4 | 5,00 | 14,00 | 2,07x plus lent |
| GET /json (plain JSON) | `node:http` | 20286 | 0,6 | 3,00 | 6,00 | le plus rapide |
| POST /validate (validated JSON body) | Ream | 13283 | 1,8 | 4,00 | 6,00 | 1,04x plus lent |
| POST /validate (validated JSON body) | AdonisJS | 3931 | 0,2 | 15,00 | 31,00 | 3,50x plus lent |
| POST /validate (validated JSON body) | Fastify | 9258 | 1,3 | 6,00 | 13,00 | 1,49x plus lent |
| POST /validate (validated JSON body) | Express | 8837 | 0,2 | 7,00 | 14,00 | 1,56x plus lent |
| POST /validate (validated JSON body) | NestJS (Express) | 5649 | 0,5 | 10,00 | 22,00 | 2,44x plus lent |
| POST /validate (validated JSON body) | NestJS (Fastify) | 6219 | 0,5 | 9,00 | 21,00 | 2,21x plus lent |
| POST /validate (validated JSON body) | `node:http` | 13757 | 1,1 | 4,00 | 9,00 | le plus rapide |
| GET /posts/42 (ORM read, one row) | Ream | 7893 | 0,8 | 8,00 | 10,00 | 1,17x plus lent |
| GET /posts/42 (ORM read, one row) | AdonisJS | 2522 | 0,1 | 25,00 | 27,00 | 3,66x plus lent |
| GET /posts/42 (ORM read, one row) | Fastify | 6292 | 0,5 | 10,00 | 11,00 | 1,47x plus lent |
| GET /posts/42 (ORM read, one row) | Express | 3511 | 0,2 | 18,00 | 22,00 | 2,63x plus lent |
| GET /posts/42 (ORM read, one row) | NestJS (Express) | 3607 | 0,2 | 17,00 | 31,00 | 2,56x plus lent |
| GET /posts/42 (ORM read, one row) | NestJS (Fastify) | 3862 | 0,2 | 15,00 | 30,00 | 2,39x plus lent |
| GET /posts/42 (ORM read, one row) | `node:http` | 9237 | 0,4 | 6,00 | 8,00 | le plus rapide |
| GET /posts (ORM read, 20 rows) | Ream | 5622 | 0,8 | 12,00 | 12,00 | 1,37x plus lent |
| GET /posts (ORM read, 20 rows) | AdonisJS | 1405 | 0,2 | 45,00 | 47,00 | 5,48x plus lent |
| GET /posts (ORM read, 20 rows) | Fastify | 5393 | 1,6 | 11,00 | 12,00 | 1,43x plus lent |
| GET /posts (ORM read, 20 rows) | Express | 3347 | 0,2 | 18,00 | 28,00 | 2,30x plus lent |
| GET /posts (ORM read, 20 rows) | NestJS (Express) | 3167 | 0,4 | 18,00 | 34,00 | 2,43x plus lent |
| GET /posts (ORM read, 20 rows) | NestJS (Fastify) | 3277 | 0,3 | 17,00 | 35,00 | 2,35x plus lent |
| GET /posts (ORM read, 20 rows) | `node:http` | 7694 | 8,8 | 8,00 | 9,00 | le plus rapide |
<!-- /table:http-1 -->

### Passe 2, 2026-12-31 19:10 UTC

Charge moyenne sur une minute avant la passe : 1,53. Commande : `npm run bench -- http-app --host iapod --skip-setup`.

<!-- table:http-2 -->
| Endpoint | Serveur | Requêtes/s | IQR (%) | p50 (ms) | p99 (ms) | Résultat |
|---|---|---:|---:|---:|---:|---|
| GET /json (plain JSON) | Ream | 17463 | 0,6 | 3,00 | 5,00 | 1,16x plus lent |
| GET /json (plain JSON) | AdonisJS | 4905 | 0,5 | 12,00 | 25,00 | 4,11x plus lent |
| GET /json (plain JSON) | Fastify | 11405 | 0,8 | 5,00 | 10,00 | 1,77x plus lent |
| GET /json (plain JSON) | Express | 11867 | 0,8 | 5,00 | 10,00 | 1,70x plus lent |
| GET /json (plain JSON) | NestJS (Express) | 8910 | 0,5 | 6,00 | 15,00 | 2,27x plus lent |
| GET /json (plain JSON) | NestJS (Fastify) | 9802 | 0,1 | 5,00 | 14,00 | 2,06x plus lent |
| GET /json (plain JSON) | `node:http` | 20185 | 1,4 | 3,00 | 6,00 | le plus rapide |
| POST /validate (validated JSON body) | Ream | 13144 | 1,1 | 4,00 | 6,00 | 1,04x plus lent |
| POST /validate (validated JSON body) | AdonisJS | 3887 | 0,4 | 16,00 | 32,00 | 3,53x plus lent |
| POST /validate (validated JSON body) | Fastify | 9291 | 0,1 | 6,00 | 13,00 | 1,48x plus lent |
| POST /validate (validated JSON body) | Express | 8853 | 0,9 | 7,00 | 13,00 | 1,55x plus lent |
| POST /validate (validated JSON body) | NestJS (Express) | 5632 | 0,1 | 10,00 | 22,00 | 2,44x plus lent |
| POST /validate (validated JSON body) | NestJS (Fastify) | 6197 | 0,4 | 9,00 | 21,00 | 2,21x plus lent |
| POST /validate (validated JSON body) | `node:http` | 13718 | 0,7 | 4,00 | 9,00 | le plus rapide |
| GET /posts/42 (ORM read, one row) | Ream | 7856 | 2,0 | 8,00 | 10,00 | 1,16x plus lent |
| GET /posts/42 (ORM read, one row) | AdonisJS | 2524 | 0,3 | 25,00 | 27,00 | 3,61x plus lent |
| GET /posts/42 (ORM read, one row) | Fastify | 6172 | 0,2 | 10,00 | 14,00 | 1,48x plus lent |
| GET /posts/42 (ORM read, one row) | Express | 3508 | 0,3 | 18,00 | 22,00 | 2,60x plus lent |
| GET /posts/42 (ORM read, one row) | NestJS (Express) | 3557 | 0,2 | 17,00 | 32,00 | 2,56x plus lent |
| GET /posts/42 (ORM read, one row) | NestJS (Fastify) | 3849 | 0,2 | 15,00 | 30,00 | 2,37x plus lent |
| GET /posts/42 (ORM read, one row) | `node:http` | 9108 | 10,9 | 6,00 | 8,00 | le plus rapide |
| GET /posts (ORM read, 20 rows) | Ream | 5540 | 2,8 | 12,00 | 12,00 | 1,39x plus lent |
| GET /posts (ORM read, 20 rows) | AdonisJS | 1401 | 0,2 | 45,00 | 47,00 | 5,48x plus lent |
| GET /posts (ORM read, 20 rows) | Fastify | 5330 | 0,2 | 11,00 | 16,00 | 1,44x plus lent |
| GET /posts (ORM read, 20 rows) | Express | 3362 | 0,1 | 18,00 | 28,00 | 2,28x plus lent |
| GET /posts (ORM read, 20 rows) | NestJS (Express) | 3195 | 0,1 | 18,00 | 34,00 | 2,40x plus lent |
| GET /posts (ORM read, 20 rows) | NestJS (Fastify) | 3304 | 0,6 | 17,00 | 35,00 | 2,32x plus lent |
| GET /posts (ORM read, 20 rows) | `node:http` | 7674 | 8,9 | 8,00 | 9,00 | le plus rapide |
<!-- /table:http-2 -->

### Ce que disent les deux passes

- **Parmi les frameworks, Ream est le plus rapide sur chaque endpoint, dans les deux passes.** Le suivant est Express sur `GET /json` (Ream répond à 1,47 à 1,51 fois plus de requêtes), et Fastify sur les trois autres (1,41 à 1,43 sur le corps validé, 1,25 à 1,27 sur une ligne).
- **Sur 20 lignes, Ream et Fastify sont proches :** 1,04 dans les deux passes. Fastify y envoie du SQL brut, Ream passe par son ORM.
- **Face à AdonisJS**, Ream répond à 3,4 à 3,7 fois plus de requêtes sans base de données, 3,1 sur une ligne et 4 sur 20 lignes.
- **`node:http` nu reste devant Ream partout :** Ream en atteint 96 à 97 % sur le corps validé, 87 à 88 % sur `GET /json`, 85 à 86 % sur une ligne et 72 à 73 % sur 20 lignes.
- **Latence.** Ream a la latence p99 la plus basse des frameworks sur chaque endpoint, à égalité avec Fastify sur 20 lignes dans la première passe. Celle de `node:http` est plus basse sur les deux endpoints qui lisent la base.

Les deux passes diffèrent de 2,5 % au plus sur chaque endpoint et chaque serveur. À l'intérieur d'une passe, l'IQR reste sous 3 %, sauf pour `node:http` sur les endpoints qui lisent la base, où il monte à 10,9 % : lisez ces lignes comme approximatives.

## Reproduire

```bash
cd labs/benchmarks
npm ci
npm run bench -- http-app --host iapod                        # passe 1 : installe et construit les apps
npm run bench -- http-app --host iapod --skip-setup           # passe 2 : réutilise les apps installées
npm run compare -- results/http-app/<passe-1>.json results/http-app/<passe-2>.json
```

Options, avec leurs valeurs par défaut : `--node-image` (`docker.io/library/node:25.2.1`), `--pg-image` (`docker.io/library/postgres:17`), `--server-cpus` (`0,1,4,5`), `--db-cpus` (`2,6`), `--load-cpus` (`3,7`), `--memory` (`1g`), `--warmup` (10 s), `--duration` (30 s), `--runs` (5), `--out DIR`. La commande copie le dossier sur l'hôte, lance `npm ci` et le build de production de chaque app dans l'image node à partir de leurs fichiers de verrouillage, démarre PostgreSQL dans un conteneur au nom unique, et supprime tous les conteneurs qu'elle a créés à la fin.

## Ce qui n'est pas affirmé

- Pas représentatif d'un matériel de production. C'est un CPU de bureau de 4 cœurs assez ancien, et les serveurs disposent de 4 threads matériels.
- Pas une machine dédiée au repos : la charge moyenne sur une minute était de 1,24 avant la passe 1 et de 1,53 avant la passe 2.
- Pas le travail fait par CPU. Le moteur natif de Ream a ses propres threads et peut occuper plus des 4 threads matériels qu'un serveur qui ne tourne que sur le thread JavaScript. L'usage du CPU par les serveurs n'est pas mesuré.
- Les réponses d'erreur ne sont pas comparées.
- Un seul processus de génération de charge, avec exactement 64 connexions. Seuls les rapports, avec leur environnement, sont offerts.
