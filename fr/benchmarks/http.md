# Application HTTP

La même petite app HTTP est écrite une fois pour Ream et une fois pour AdonisJS v7. Les deux répondent aux mêmes quatre endpoints, depuis la même table PostgreSQL 17, sous la même charge. Les chiffres sont des requêtes par seconde et une latence, mesurées avec autocannon.

## L'app

| Endpoint | Ce qu'il fait | Taille de la réponse |
|---|---|---|
| `GET /json` | Renvoie un petit objet JSON. Ni base de données, ni validation. | 17 octets |
| `POST /validate` | Valide un corps JSON (rune sur Ream, VineJS sur AdonisJS) et le renvoie. | 72 octets |
| `GET /posts/42` | Lit une ligne par l'ORM (atlas sur Ream, Lucid sur AdonisJS), `findOrFail`. | 182 octets |
| `GET /posts` | Lit 20 lignes, `ORDER BY id DESC LIMIT 20`. | 3494 octets |

Avant toute charge, chaque endpoint est appelé sur les deux serveurs. La passe s'arrête si le statut et le corps ne sont pas identiques octet pour octet. Les réponses d'erreur (404, 422) ne sont pas comparées : Ream répond en HTML sans `Accept: application/json`, AdonisJS répond en JSON.

La base est PostgreSQL 17 avec une table `posts` de 100 lignes (`db/init.sql`). Les deux apps utilisent un pool de connexions d'au plus 10.

## Mode production et piles de middlewares

- **Ream** est construit avec `ream build` et lancé avec `ream start`, qui exécute `node` sur la sortie compilée. Son middleware serveur est `@c9up/blackhole` (en-têtes de sécurité, réglages CORS dans `config/blackhole.ts`). Son middleware de routeur est le body parser et `@c9up/blackhole`.
- **AdonisJS** est construit avec `node ace build` et lancé avec `node bin/server.js` depuis `build/`, après `npm ci --omit=dev`. Son middleware serveur est `force_json_response`, `container_bindings` (tous deux écrits pour l'app de test) et `cors`. Son middleware de routeur est le body parser, `session`, `shield`, l'initialisation de l'auth et `silent_auth` (écrit pour l'app de test).

Chaque serveur est un seul processus. Le moteur natif de Ream ajoute ses propres threads dans ce processus.

Les deux piles sont les réglages par défaut de chaque framework. Elles ne sont pas égales : AdonisJS pose un cookie de session et un en-tête `x-request-id` sur chaque réponse, Ream pose un autre jeu d'en-têtes de sécurité. Les différences sont listées dans chaque fichier de résultats. C'est le coût des réglages par défaut de chaque framework, pas une tentative d'égaliser les fonctions.

## Protocole

- **Machine.** iapod, la même machine que les micro-benchmarks (voir la [vue d'ensemble](/fr/benchmarks/#machine)). Les serveurs sont fixés sur les CPU 0, 1, 4 et 5 (deux cœurs physiques, leurs deux threads SMT), PostgreSQL sur les CPU 2 et 6, et le générateur de charge sur les CPU 3 et 7. Le générateur ne partage jamais un cœur physique avec un serveur ou la base. L'affinité lue dans `/proc` est enregistrée dans chaque résultat.
- **Mémoire.** Chaque conteneur a `--memory 1g` et pas de swap.
- **Générateur de charge.** autocannon 9.0.0, un seul processus, 64 connexions, keep-alive, pas de pipelining. Une passe de contrôle, un serveur `node:http` nu qui renvoie le même JSON, atteint environ 21 700 requêtes par seconde sur ce montage : le générateur n'est pas la limite des deux serveurs, qui atteignent au plus 4 870 requêtes par seconde sur les endpoints ci-dessus.
- **Passes.** Pour chaque endpoint et chaque serveur, le serveur démarre à froid, 10 s de charge sont écartées comme échauffement, puis 5 passes de 30 s sont mesurées. Le serveur est retiré ensuite.
- **Statistique.** Par passe : requêtes par seconde, et latence p50 et p99 de l'histogramme d'autocannon (résolution de 1 ms). Le tableau montre la médiane des cinq passes pour chacun, et l'écart interquartile des requêtes par seconde en pourcentage de la médiane. Une passe avec une erreur, un délai dépassé ou une réponse non 2xx fait échouer toute la suite.
- **Logiciels.** Node.js 25.2.1 dans le conteneur `node:25.2.1` (glibc), PostgreSQL 17 dans le conteneur `postgres:17`, les deux avec une limite de mémoire. Les versions de chaque framework et bibliothèque sont dans le tableau de versions de la [vue d'ensemble](/fr/benchmarks/#versions).

Les deux passes ont tourné avec les mêmes réglages. La seconde a réutilisé les apps installées.

## Résultats

Chaque tableau est généré à partir du fichier de résultats committé de sa passe. Les rapports donnent le sens de chaque ligne par rapport à la ligne la plus rapide du même endpoint.

### Passe 1, 2026-12-20 12:49 UTC

Charge moyenne sur une minute avant la passe : 2,13. Commande : `npm run bench -- http-app --host iapod`.

<!-- table:http-1 -->
| Endpoint | Serveur | Requêtes/s | IQR (%) | p50 (ms) | p99 (ms) | Résultat |
|---|---|---:|---:|---:|---:|---|
| GET /json (plain JSON) | Ream | 4237 | 0,7 | 13,00 | 29,00 | 1,15x plus lent |
| GET /json (plain JSON) | AdonisJS | 4888 | 0,6 | 12,00 | 25,00 | le plus rapide |
| POST /validate (validated JSON body) | Ream | 3647 | 0,2 | 16,00 | 36,00 | 1,07x plus lent |
| POST /validate (validated JSON body) | AdonisJS | 3913 | 0,6 | 15,00 | 31,00 | le plus rapide |
| GET /posts/42 (ORM read, one row) | Ream | 2441 | 0,2 | 25,00 | 44,00 | 1,03x plus lent |
| GET /posts/42 (ORM read, one row) | AdonisJS | 2518 | 0,2 | 25,00 | 27,00 | le plus rapide |
| GET /posts (ORM read, 20 rows) | Ream | 1640 | 0,2 | 38,00 | 58,00 | le plus rapide |
| GET /posts (ORM read, 20 rows) | AdonisJS | 1389 | 0,2 | 45,00 | 48,00 | 1,18x plus lent |
<!-- /table:http-1 -->

Dans cette passe, Ream est plus lent sur l'endpoint JSON simple (1,15x), sur le corps validé (1,07x) et sur une ligne (1,03x), et plus rapide sur 20 lignes (AdonisJS est 1,18x plus lent).

### Passe 2, 2026-12-20 13:21 UTC

Charge moyenne sur une minute avant la passe : 1,71. Commande : `npm run bench -- http-app --host iapod --skip-setup`.

<!-- table:http-2 -->
| Endpoint | Serveur | Requêtes/s | IQR (%) | p50 (ms) | p99 (ms) | Résultat |
|---|---|---:|---:|---:|---:|---|
| GET /json (plain JSON) | Ream | 4285 | 0,5 | 13,00 | 27,00 | 1,14x plus lent |
| GET /json (plain JSON) | AdonisJS | 4870 | 0,5 | 12,00 | 25,00 | le plus rapide |
| POST /validate (validated JSON body) | Ream | 3650 | 0,3 | 16,00 | 36,00 | 1,08x plus lent |
| POST /validate (validated JSON body) | AdonisJS | 3924 | 0,4 | 15,00 | 31,00 | le plus rapide |
| GET /posts/42 (ORM read, one row) | Ream | 2431 | 0,2 | 26,00 | 43,00 | 1,04x plus lent |
| GET /posts/42 (ORM read, one row) | AdonisJS | 2531 | 0,2 | 25,00 | 27,00 | le plus rapide |
| GET /posts (ORM read, 20 rows) | Ream | 1660 | 0,2 | 38,00 | 57,00 | le plus rapide |
| GET /posts (ORM read, 20 rows) | AdonisJS | 1396 | 0,3 | 45,00 | 48,00 | 1,19x plus lent |
<!-- /table:http-2 -->

Dans cette passe, Ream est plus lent sur l'endpoint JSON simple (1,14x), sur le corps validé (1,08x) et sur une ligne (1,04x), et plus rapide sur 20 lignes (AdonisJS est 1,19x plus lent).

AdonisJS a la latence p99 la plus basse sur chaque endpoint, dans les deux passes. Les deux passes diffèrent de 1,2 % au plus sur chaque endpoint et chaque serveur.

## Autres frameworks

<!-- 77-07 -->
> **Pas encore mesuré.** Fastify, Express, NestJS (adaptateurs Express et Fastify) et `node:http` nu font l'objet d'une mesure à part. Cette section sera complétée de leurs résultats, avec les mêmes quatre endpoints, la même base, les mêmes cœurs et le même protocole. D'ici là, les seuls résultats de cette page sont ceux de Ream et d'AdonisJS ci-dessus.
<!-- /77-07 -->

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
- Pas une machine dédiée au repos : la charge moyenne sur une minute était de 2,13 avant la passe 1 et de 1,71 avant la passe 2.
- Les réponses d'erreur ne sont pas comparées.
- Un seul processus de génération de charge, avec exactement 64 connexions. Seuls les rapports, avec leur environnement, sont offerts.
