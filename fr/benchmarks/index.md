# Benchmarks

Ces pages montrent ce que mesurent les benchmarks, comment ils sont lancés, et les chiffres qu'ils ont donnés. Chaque chiffre vient d'un fichier de résultats committé dans `labs/benchmarks/results/`. Rien n'est arrondi à la main, et aucun chiffre ne vient d'une passe qui n'est pas committée. Un résultat défavorable à Ream est montré comme les autres.

- [Micro-benchmarks](/fr/benchmarks/micro) : quinze paires, un paquet `@c9up` face au paquet AdonisJS qui fait le même travail, puis les métriques, les jetons, le courrier, les images et les PDF face aux bibliothèques Node usuelles, et aurora face à Solid et Preact.
- [Application HTTP](/fr/benchmarks/http) : la même petite app écrite pour Ream, AdonisJS v7, Fastify, Express, NestJS et `node:http` nu, sous charge.

## État des résultats

Les résultats ont été pris sur **iapod**, une machine dédiée qui n'était pas tout à fait au repos. La charge moyenne sur une minute, avant chaque passe, était entre 0,70 et 1,88 pour les micro-benchmarks (0,19 à 1,20 pour les images et les PDF, 1,09 à 1,72 pour la journalisation, les métriques, les jetons, les files de tâches, les événements envoyés par le serveur et les pages Inertia, 1,18 et 1,45 pour la base de données), et de 1,24 et 1,53 pour les passes HTTP. Chaque suite a été lancée deux fois, et les deux passes sont montrées avec leur écart. Une nouvelle passe sur une machine sans autre travail reste à faire. D'ici là, lisez les écarts de quelques pour cent comme approximatifs.

## Comment lire les chiffres

- Un micro-benchmark mesure une opération sur une entrée. La plupart de ces opérations prennent quelques microsecondes. Pour les paquets qui ont un moteur natif (installé à côté du paquet sous le nom `@c9up/<nom>-linux-x64-gnu` : atlas, atom, chronos, sigil, inker, rune et goldstone), une grande part de ce temps est le coût du passage de JavaScript vers le code natif et retour. Un rapport sur une telle opération dit comment les deux bibliothèques se comparent sur cet appel. Il ne dit pas comment se comportera une requête complète.
- Un rapport compare deux médianes. « 1,10x plus lent » veut dire que la ligne prend 1,10 fois le temps de la ligne la plus rapide du même cas. Chaque ligne dit son sens en mots.
- Le temps d'un micro-benchmark n'est pas le temps d'une application. Une bibliothèque trois fois plus rapide sur une opération ne change peut-être pas la latence d'une requête.
- Les chiffres HTTP valent pour une app, une taille de réponse et une machine. Ils ne disent rien d'autres applications ni d'autre matériel.

## Machine

| | |
|---|---|
| Processeur | Intel Core i7-3770, 3,40 GHz, 4 cœurs et 8 threads |
| Mémoire | 7,6 GiB (7614 MiB) |
| Système de l'hôte | Fedora Linux 45 Server, noyau 7.3.4-300.fc45.x86_64 |
| Conteneurs | podman 6.2.0, sans root |
| Node.js | 25.2.1, V8 14.1.146.11-node.14, image officielle `docker.io/library/node:25.2.1` (Debian 12, glibc) |
| PostgreSQL | 17, image `docker.io/library/postgres:17` |
| Empreintes des images | node `9fb1f6936059e09696ad4d0659bbf210707002be493dcf3a8196c3e888cdebe7`, postgres `4b444e65387d720c34e85ca9a6ae6b1c232d0d02d23f874dbaf8779a34c35359` |

Chaque fichier de résultats enregistre ces valeurs, lues sur la machine, et non saisies à la main.

## Protocole

Le contrat complet est `labs/benchmarks/PROTOCOL.md`. En bref :

1. **Vérification d'abord.** Les deux bibliothèques calculent le résultat sur la même entrée avant toute mesure. Les résultats sont normalisés (un flottant est arrondi, une date est sérialisée) et comparés avec une égalité stricte et profonde. Si elles ne sont pas d'accord, la passe s'arrête et rien n'est mesuré.
2. **Échauffement.** Chaque bibliothèque tourne 1000 ms avant le premier échantillon, pour que le JIT et l'initialisation paresseuse du code natif soient stabilisés.
3. **Échantillons.** 100 échantillons par bibliothèque et par cas, ou le nombre donné dans la commande de la suite quand il diffère. Un échantillon est un lot d'appels d'environ 20 ms, divisé par le nombre d'appels. Les cas synchrones sont mesurés avec le temps CPU du thread. Les cas asynchrones (cache, base de données, validation, hachage, verrou, limiteur, stockage, modèles, métriques, jetons, files de tâches, événements, pages Inertia) sont mesurés avec l'horloge murale, car leur travail se passe dans le pool de threads de libuv, dans des threads natifs ou dans PostgreSQL.
4. **Alternance.** Les échantillons sont pris à tour de rôle : un échantillon de chaque bibliothèque, puis le tour suivant. Une lente dérive de la machine touche toutes les bibliothèques de la même façon.
5. **Statistique.** La médiane des échantillons. Les tableaux montrent les deux médianes (passage A et passage B), l'écart entre les deux passes, et la moyenne des deux médianes, qui sert au rapport. Les fichiers bruts gardent aussi chaque échantillon, l'écart interquartile, la MAD et le p99.
6. **Deux passes.** Chaque suite tourne deux fois avec la même commande. Des passes qui s'écartent de plus que la tolérance ne sont pas publiées.

Pour la suite HTTP, l'outil de charge est autocannon 9.0.0 ; le protocole est décrit sur la [page HTTP](/fr/benchmarks/http).

### Figer les versions et les limites

- Chaque bibliothèque est installée depuis npm, à une version publiée exacte. `package.json` n'a ni `^` ni `~`, `package-lock.json` est committé, et l'installation se fait avec `npm ci`.
- Le processus de mesure est fixé sur un seul CPU logique avec `taskset -c 2`. Son jumeau SMT reste inactif.
- La passe refuse de démarrer (code de sortie 2) quand la charge moyenne sur une minute dépasse 2.

### Écart entre deux passes

Sur les 124 paires cas et bibliothèque des micro-benchmarks, 105 diffèrent de 5 % ou moins entre leurs deux passes, 122 de 10 % ou moins, et 123 de 15 % ou moins. Les images et les PDF sont comptés à part : 1,5 % au plus. Les nouveaux chiffres d'inker aussi : 2,8 % au plus. Les 54 paires des suites d'aurora aussi : 47 sont à 15 % ou moins, et les sept autres sont signalées sous leur tableau. Les suites `logger`, `metrics`, `tokens`, `queue`, `broadcast` et `pages`, prises plus tard, comptent 56 paires : 48 à 5 % ou moins, 52 à 10 % ou moins, 53 à 15 % ou moins, et les trois autres sont signalées sous leur tableau. Les 14 paires de `database`, reprises plus tard, sont à 2,2 % au plus. Les 124 paires comptent encore les premières mesures de `logger` et de `database`, que les nouvelles remplacent dans les tableaux.

Le protocole fixe la tolérance à 15 %. Parmi les 124 paires, une la dépasse : le chemin de cache raté de `@c9up/echo` (getOrSet sur une clé absente, puis suppression), avec 19,4 %. Le protocole dit qu'une suite dont les passes dépassent la tolérance n'est pas publiée. Elle est montrée ici avec son écart, et une nouvelle passe est nécessaire avant de considérer ce chiffre comme ferme. Le cas du verrou tenu par un autre (`@adonisjs/lock`, 13,4 %) reste dans la tolérance.

Pour l'app HTTP, les deux passes diffèrent de 2,5 % au plus sur chaque endpoint et chaque serveur.

## Versions

Seules les versions publiées sont citées. Les tableaux des images, des PDF, d'aurora, d'inker, de la journalisation, des métriques, des files de tâches, des événements envoyés par le serveur et des pages Inertia font exception : ils mesurent les sources de la version suivante, avant sa sortie, comme le dit la [page des micro-benchmarks](/fr/benchmarks/micro). Le tableau de la base de données et ceux de l'app HTTP ont été mesurés sur les paquets construits depuis les commits de release des versions ci-dessous. Les autres versions sont celles des fichiers de verrouillage committés.

| Rôle | Paquet | Version |
|---|---|---|
| Ream, micro | `@c9up/echo`, `@c9up/atlas`, `@c9up/chronos`, `@c9up/atom`, `@c9up/sigil`, `@c9up/rosetta`, `@c9up/blackhole`, `@c9up/eclipse`, `@c9up/spectrum`, `@c9up/archive`, `@c9up/inker`, `@c9up/rune` | 0.2.7, 0.3.30, 0.1.19, 0.1.19, 0.1.22, 0.3.13, 0.1.32, 0.1.8, sources après 0.1.22, 0.1.23, sources après 0.1.26, 0.2.7 (même ordre) |
| AdonisJS, micro | `@adonisjs/cache` (avec `bentocache` 1.6.1), `@adonisjs/lucid`, `luxon`, `big.js`, `@adonisjs/hash` (avec `argon2` 0.44.0, `bcrypt` 6.0.0), `@adonisjs/i18n` (avec `@adonisjs/core` 7.7.2), `@adonisjs/limiter`, `@adonisjs/lock` (avec `@verrou/core` 0.5.2), `@adonisjs/logger` (avec `pino` 10.4.0), `@adonisjs/drive` (avec `flydrive` 2.2.0), `edge.js`, `@vinejs/vine` | 2.1.0, 22.5.1, 3.7.2, 7.0.1, 10.1.1, 3.0.2, 3.1.0, 2.1.1, 7.1.1, 4.0.0, 6.5.3, 4.4.0 (même ordre) |
| Ream, courrier, images et PDF | `@c9up/goldstone`, `@c9up/prism`, `@c9up/vellum` | 0.1.2, sources après 0.1.9, sources après 0.1.11 (même ordre) |
| Ream, des métriques aux pages Inertia | `@c9up/parsec`, `@c9up/warden`, `@c9up/bay`, `@c9up/relay`, `@c9up/ream`, `@c9up/photon` | sources après 0.1.7, 0.2.9, sources après 0.2.9, 0.1.30, sources après 0.2.35, sources après 0.1.29 (même ordre) |
| Comparés à eux | `prom-client`, `fast-jwt`, `jsonwebtoken`, `jose`, `@boringnode/queue`, `@boringnode/transmit`, `@adonisjs/inertia`, `@adonisjs/vite` | 15.1.3, 6.3.8, 9.0.3, 6.3.1, 0.10.1, 0.4.4, 5.0.6, 6.0.5 (même ordre) |
| Suites d'interface | `@c9up/aurora`, `solid-js`, `preact`, `preact-render-to-string`, `@preact/signals-core` | sources après 0.1.57, 1.9.21, 11.3.0, 6.8.4, 1.15.0 (même ordre), Chromium de Playwright 1.63.0 |
| Bibliothèques Node | `mailparser`, `sharp`, `pdfkit` | 3.15.6, 0.35.6, 0.21.0 (même ordre) |
| Pilote de base | `pg` | 8.23.1 |
| HTTP, Ream | `@c9up/ream`, `@c9up/atlas`, `@c9up/rune`, `@c9up/blackhole`, `@c9up/ream-cli` | 0.2.37, 0.3.30, 0.2.8, 0.1.33, 0.3.25 |
| HTTP, AdonisJS | `@adonisjs/core`, `@adonisjs/http-server`, `@adonisjs/lucid`, `@vinejs/vine` | 7.7.2, 9.4.1, 22.5.1, 4.4.0 |
| HTTP, Fastify | `fastify`, `@fastify/postgres`, `@fastify/helmet`, `ajv` | 5.12.10, 6.1.3, 13.2.1, 8.20.0 |
| HTTP, Express | `express`, `helmet`, `zod`, `@prisma/client` | 5.3.0, 9.0.0, 4.6.7, 7.10.1 |
| HTTP, NestJS | `@nestjs/core` (les deux adaptateurs à la même version), `@nestjs/typeorm`, `typeorm`, `class-validator`, `class-transformer` | 12.7.3, 12.0.3, 1.1.4, 0.15.1, 0.5.1 |
| HTTP, générateur de charge | `autocannon` | 9.0.0 |

Les moteurs natifs de `@c9up/atlas`, `@c9up/atom`, `@c9up/chronos`, `@c9up/sigil`, `@c9up/inker`, `@c9up/rune` et `@c9up/goldstone` sont installés à la même version que leur paquet (par exemple `@c9up/rune-linux-x64-gnu` 0.2.7).

## Ce qui n'est pas affirmé

- Pas une affirmation sur toutes les charges. Un résultat vaut pour une opération, une taille d'entrée et une version de bibliothèque.
- Pas portable. Les chiffres absolus appartiennent à cette machine. Un autre CPU, un autre système ou une autre version de Node peut les changer, voire inverser un rapport.
- Aucune affirmation sur la mémoire, le démarrage ou la taille du bundle, sauf là où le texte en donne une avec son chiffre.
- Les bibliothèques sont utilisées avec leur configuration par défaut et l'API documentée pour l'opération. Rien n'est réglé d'un côté ni de l'autre.

## Reproduire

Depuis `labs/benchmarks` sur la machine de développement, avec un accès `ssh` et `podman` à iapod :

```bash
scripts/run-micro-on-host.sh iapod 100   # les vingt-quatre suites de micro-benchmarks, deux passes chacune
```

Pour l'app HTTP :

```bash
cd labs/benchmarks
npm ci
npm run bench -- http-app --host iapod
```

Chaque suite a sa propre commande, sur la [page des micro-benchmarks](/fr/benchmarks/micro) et sur la [page HTTP](/fr/benchmarks/http).
