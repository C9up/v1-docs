# Micro-benchmarks

Douze paires. Dans chaque paire, un paquet `@c9up` est mesuré face au paquet AdonisJS qui fait le même travail, sur la même entrée, avec le même résultat attendu. Le protocole et la machine sont décrits dans la [vue d'ensemble](/fr/benchmarks/).

Les tableaux sont générés à partir du résumé committé, `labs/benchmarks/results/iapod/SUMMARY.md`, qui est construit à partir des deux fichiers bruts de chaque suite. Colonnes : **Passage A** et **Passage B** sont les médianes des deux passes (temps par opération) ; **Écart** est la différence entre les deux passes ; **Moyenne** est la moyenne des deux médianes, que le rapport utilise ; **Résultat** donne le sens de chaque ligne par rapport à la ligne la plus rapide de son cas.

Les résultats défavorables sont dans les tableaux, avec le même poids que les autres. Sous chaque tableau, une ligne liste les cas où le paquet `@c9up` est plus lent et ceux où il est plus rapide. Les noms des cas sont ceux de la suite, en anglais, tels qu'ils figurent dans le résumé committé.

## Reproduire une suite

Sur iapod, `scripts/run-micro-on-host.sh iapod 100` lance les douze suites, deux passes chacune, sous le verrou partagé de l'hôte. Pour une seule suite, la même passe s'obtient avec :

```bash
taskset -c 2 npm run bench -- <suite> --samples 100 --max-load 2
```

La commande tourne dans le conteneur `docker.io/library/node:25.2.1`, depuis `labs/benchmarks` où `npm ci` est déjà fait, comme le décrit le protocole. La suite `database` demande `BENCH_PG_URL` vers un PostgreSQL 17 ; le script en démarre un pour elle. Ensuite, `npm run compare -- <passe-a>.json <passe-b>.json` vérifie l'écart, et `npm run summary` reconstruit `SUMMARY.md`.

## Validation : `@c9up/rune` contre `@vinejs/vine`

Suite `validation`. Schémas compilés, mêmes charges utiles. Un petit schéma (4 champs) et un schéma imbriqué de 50 lignes, chacun avec une charge valide et une charge invalide. Les deux côtés renvoient les mêmes erreurs, comparées après tri des chemins d'erreur.

```bash
taskset -c 2 npm run bench -- validation --samples 100 --max-load 2
```

<!-- table:validation -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| small schema (4 fields), valid payload | @c9up/rune | 10,05 µs | 9,73 µs | 3,2 % | 9,89 µs | 2,60x plus lent |
| small schema (4 fields), valid payload | @vinejs/vine | 3,90 µs | 3,73 µs | 4,5 % | 3,81 µs | le plus rapide |
| small schema (4 fields), invalid payload | @c9up/rune | 18,27 µs | 18,57 µs | 1,7 % | 18,42 µs | le plus rapide |
| small schema (4 fields), invalid payload | @vinejs/vine | 45,22 µs | 45,78 µs | 1,2 % | 45,50 µs | 2,47x plus lent |
| large schema (nested, 50 lines), valid payload | @c9up/rune | 592,33 µs | 566,78 µs | 4,5 % | 579,56 µs | 20,24x plus lent |
| large schema (nested, 50 lines), valid payload | @vinejs/vine | 28,51 µs | 28,76 µs | 0,9 % | 28,64 µs | le plus rapide |
| large schema (nested, 50 lines), invalid payload | @c9up/rune | 595,17 µs | 562,71 µs | 5,8 % | 578,94 µs | 7,08x plus lent |
| large schema (nested, 50 lines), invalid payload | @vinejs/vine | 81,69 µs | 81,82 µs | 0,2 % | 81,76 µs | le plus rapide |

Cas où le paquet `@c9up` est plus lent : small schema (4 fields), valid payload (2,60x plus lent); large schema (nested, 50 lines), valid payload (20,24x plus lent); large schema (nested, 50 lines), invalid payload (7,08x plus lent). Cas où il est plus rapide : small schema (4 fields), invalid payload.
<!-- /table:validation -->

## Cache : `@c9up/echo` contre `@adonisjs/cache`

Suite `cache`. Magasin en mémoire. Lecture d'un objet en cache, écriture avec un TTL d'une heure puis relecture, lecture-ou-calcul sur un succès et sur un échec, lecture de 1000 clés distinctes, et le chemin d'échec (getOrSet sur une clé absente, puis suppression).

```bash
taskset -c 2 npm run bench -- cache --samples 100 --max-load 2
```

<!-- table:cache -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| get a cached object (hit) | @c9up/echo | 4,32 µs | 4,25 µs | 1,5 % | 4,28 µs | le plus rapide |
| get a cached object (hit) | @adonisjs/cache | 4,70 µs | 4,70 µs | 0,0 % | 4,70 µs | 1,10x plus lent |
| set an object with a 1 h ttl | @c9up/echo | 8,40 µs | 8,49 µs | 1,0 % | 8,45 µs | le plus rapide |
| set an object with a 1 h ttl | @adonisjs/cache | 8,44 µs | 8,49 µs | 0,6 % | 8,46 µs | 1,00x plus lent |
| getOrSet, value already cached | @c9up/echo | 4,41 µs | 4,38 µs | 0,7 % | 4,40 µs | le plus rapide |
| getOrSet, value already cached | @adonisjs/cache | 5,21 µs | 5,35 µs | 2,6 % | 5,28 µs | 1,20x plus lent |
| read 1000 distinct keys (hits) | @c9up/echo | 3,03 ms | 2,93 ms | 3,3 % | 2,98 ms | le plus rapide |
| read 1000 distinct keys (hits) | @adonisjs/cache | 4,88 ms | 4,78 ms | 2,2 % | 4,83 ms | 1,62x plus lent |
| getOrSet on a missing key, then delete it (miss path with factory) | @c9up/echo | 5,28 µs | 4,42 µs | 19,4 % | 4,85 µs | le plus rapide |
| getOrSet on a missing key, then delete it (miss path with factory) | @adonisjs/cache | 16,82 µs | 16,42 µs | 2,5 % | 16,62 µs | 3,42x plus lent |

Cas où le paquet `@c9up` est plus lent : aucun. Cas où il est plus rapide : get a cached object (hit); set an object with a 1 h ttl; getOrSet, value already cached; read 1000 distinct keys (hits); getOrSet on a missing key, then delete it (miss path with factory).
<!-- /table:cache -->

## Base de données : `@c9up/atlas` contre `@adonisjs/lucid`

Suite `database`. Les deux ORM sur la même base PostgreSQL 17, remplie par la suite (20 000 articles, 200 auteurs), chacun avec son propre pool et une requête à la fois. Les modèles sont hydratés des deux côtés. Tâches : trouver une ligne par clé primaire, une requête filtrée, triée et limitée à 50, une jointure, le chargement de l'auteur (belongs-to) sur 50 articles, le chargement des articles (has-many) pour 10 auteurs, la mise à jour d'une ligne, l'insertion puis la suppression d'une ligne. La durée de la mise à jour et de l'insertion-suppression vient surtout de PostgreSQL.

```bash
BENCH_PG_URL=postgres://user:password@host:port/database taskset -c 2 npm run bench -- database --samples 100 --max-load 2
```

<!-- table:database -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| find one row by primary key | @c9up/atlas | 822,78 µs | 786,92 µs | 4,6 % | 804,85 µs | 1,25x plus lent |
| find one row by primary key | @adonisjs/lucid | 650,57 µs | 637,85 µs | 2,0 % | 644,21 µs | le plus rapide |
| where + order + limit 50 (indexed filter, models hydrated) | @c9up/atlas | 4,09 ms | 3,98 ms | 2,8 % | 4,03 ms | le plus rapide |
| where + order + limit 50 (indexed filter, models hydrated) | @adonisjs/lucid | 4,53 ms | 4,48 ms | 1,0 % | 4,51 ms | 1,12x plus lent |
| joined query (posts INNER JOIN authors), 50 rows | @c9up/atlas | 3,50 ms | 3,52 ms | 0,6 % | 3,51 ms | 1,05x plus lent |
| joined query (posts INNER JOIN authors), 50 rows | @adonisjs/lucid | 3,34 ms | 3,35 ms | 0,4 % | 3,34 ms | le plus rapide |
| relation: 50 posts with preload(author) | @c9up/atlas | 5,51 ms | 5,30 ms | 3,9 % | 5,41 ms | le plus rapide |
| relation: 50 posts with preload(author) | @adonisjs/lucid | 6,26 ms | 6,22 ms | 0,7 % | 6,24 ms | 1,15x plus lent |
| relation: 10 authors with preload(posts), 1000 posts | @c9up/atlas | 11,94 ms | 11,83 ms | 0,9 % | 11,88 ms | le plus rapide |
| relation: 10 authors with preload(posts), 1000 posts | @adonisjs/lucid | 17,27 ms | 17,04 ms | 1,4 % | 17,15 ms | 1,44x plus lent |
| update one row (find, set, save) | @c9up/atlas | 8,36 ms | 8,32 ms | 0,5 % | 8,34 ms | le plus rapide |
| update one row (find, set, save) | @adonisjs/lucid | 8,33 ms | 8,36 ms | 0,3 % | 8,35 ms | 1,00x plus lent |
| insert one row, then delete it | @c9up/atlas | 16,69 ms | 16,73 ms | 0,2 % | 16,71 ms | 1,00x plus lent |
| insert one row, then delete it | @adonisjs/lucid | 16,67 ms | 16,64 ms | 0,2 % | 16,65 ms | le plus rapide |

Cas où le paquet `@c9up` est plus lent : find one row by primary key (1,25x plus lent); joined query (posts INNER JOIN authors), 50 rows (1,05x plus lent); insert one row, then delete it (1,00x plus lent). Cas où il est plus rapide : where + order + limit 50 (indexed filter, models hydrated); relation: 50 posts with preload(author); relation: 10 authors with preload(posts), 1000 posts; update one row (find, set, save).
<!-- /table:database -->

## Dates : `@c9up/chronos` contre `luxon`

Suite `date`. AdonisJS n'a pas de module de dates ; Luxon est ce qu'utilisent les applications AdonisJS. Tâches : lire un horodatage ISO et le reformater, ajouter un mois, début de mois, différence en jours, format `dd/MM/yyyy HH:mm`, changement de fuseau vers Europe/Zurich, 30 jours consécutifs formatés, et un lot de 200 horodatages convertis vers Zurich et formatés.

```bash
taskset -c 2 npm run bench -- date --samples 100 --max-load 2
```

<!-- table:date -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| parse ISO + toISO | @c9up/chronos | 4,50 µs | 4,68 µs | 4,2 % | 4,59 µs | le plus rapide |
| parse ISO + toISO | luxon | 5,76 µs | 6,06 µs | 5,2 % | 5,91 µs | 1,29x plus lent |
| plus 1 month | @c9up/chronos | 9,35 µs | 9,23 µs | 1,4 % | 9,29 µs | le plus rapide |
| plus 1 month | luxon | 11,30 µs | 11,50 µs | 1,8 % | 11,40 µs | 1,23x plus lent |
| startOf month | @c9up/chronos | 8,91 µs | 8,77 µs | 1,6 % | 8,84 µs | 1,17x plus lent |
| startOf month | luxon | 7,54 µs | 7,60 µs | 0,8 % | 7,57 µs | le plus rapide |
| diff in days | @c9up/chronos | 31,59 µs | 31,58 µs | 0,0 % | 31,59 µs | le plus rapide |
| diff in days | luxon | 32,64 µs | 32,09 µs | 1,7 % | 32,37 µs | 1,02x plus lent |
| format dd/MM/yyyy HH:mm | @c9up/chronos | 13,99 µs | 14,18 µs | 1,4 % | 14,09 µs | 1,52x plus lent |
| format dd/MM/yyyy HH:mm | luxon | 9,32 µs | 9,24 µs | 0,9 % | 9,28 µs | le plus rapide |
| setZone Europe/Zurich + toISO | @c9up/chronos | 21,13 µs | 21,32 µs | 0,9 % | 21,22 µs | 1,02x plus lent |
| setZone Europe/Zurich + toISO | luxon | 20,93 µs | 20,80 µs | 0,6 % | 20,87 µs | le plus rapide |
| calendar: 30 consecutive days, formatted | @c9up/chronos | 375,89 µs | 375,94 µs | 0,0 % | 375,92 µs | 1,64x plus lent |
| calendar: 30 consecutive days, formatted | luxon | 236,66 µs | 220,96 µs | 7,1 % | 228,81 µs | le plus rapide |
| batch: 200 ISO stamps to Europe/Zurich, formatted dd/MM/yyyy HH:mm | @c9up/chronos | 3,79 ms | 3,79 ms | 0,0 % | 3,79 ms | le plus rapide |
| batch: 200 ISO stamps to Europe/Zurich, formatted dd/MM/yyyy HH:mm | luxon | 4,98 ms | 4,98 ms | 0,0 % | 4,98 ms | 1,32x plus lent |

Cas où le paquet `@c9up` est plus lent : startOf month (1,17x plus lent); format dd/MM/yyyy HH:mm (1,52x plus lent); setZone Europe/Zurich + toISO (1,02x plus lent); calendar: 30 consecutive days, formatted (1,64x plus lent). Cas où il est plus rapide : parse ISO + toISO; plus 1 month; diff in days; batch: 200 ISO stamps to Europe/Zurich, formatted dd/MM/yyyy HH:mm.
<!-- /table:date -->

## Décimaux : `@c9up/atom` contre `big.js`

Suite `decimal`. Arithmétique décimale exacte, le choix habituel des applications AdonisJS (le cœur n'en a pas). Tâches : total d'une facture de 100 lignes (quantité fois prix, puis TVA de 20 %, à 2 décimales), le même total replié ligne à ligne, somme de 10 000 prix, valorisation de 10 000 lignes, et un tableau d'amortissement d'un prêt sur 360 mois arrondi à 2 décimales chaque mois.

```bash
taskset -c 2 npm run bench -- decimal --samples 100 --max-load 2
```

<!-- table:decimal -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| invoice total, 100 lines (qty x price, then 20% VAT, 2 dp) | @c9up/atom | 184,24 µs | 187,70 µs | 1,9 % | 185,97 µs | 2,69x plus lent |
| invoice total, 100 lines (qty x price, then 20% VAT, 2 dp) | big.js | 69,06 µs | 69,28 µs | 0,3 % | 69,17 µs | le plus rapide |
| invoice total, 100 lines, folded line by line | @c9up/atom | 829,54 µs | 865,48 µs | 4,3 % | 847,51 µs | 12,40x plus lent |
| invoice total, 100 lines, folded line by line | big.js | 69,06 µs | 67,65 µs | 2,1 % | 68,35 µs | le plus rapide |
| sum of 10 000 prices | @c9up/atom | 9,47 ms | 9,96 ms | 5,2 % | 9,71 ms | 2,72x plus lent |
| sum of 10 000 prices | big.js | 3,65 ms | 3,48 ms | 4,7 % | 3,57 ms | le plus rapide |
| quantity x price valuation, 10 000 lines | @c9up/atom | 16,93 ms | 16,94 ms | 0,0 % | 16,93 ms | 2,49x plus lent |
| quantity x price valuation, 10 000 lines | big.js | 6,96 ms | 6,63 ms | 4,8 % | 6,79 ms | le plus rapide |
| loan schedule, 360 months (balance x rate, rounded to 2 dp each month) | @c9up/atom | 3,15 ms | 3,16 ms | 0,0 % | 3,15 ms | 16,23x plus lent |
| loan schedule, 360 months (balance x rate, rounded to 2 dp each month) | big.js | 193,41 µs | 195,29 µs | 1,0 % | 194,35 µs | le plus rapide |

Cas où le paquet `@c9up` est plus lent : invoice total, 100 lines (qty x price, then 20% VAT, 2 dp) (2,69x plus lent); invoice total, 100 lines, folded line by line (12,40x plus lent); sum of 10 000 prices (2,72x plus lent); quantity x price valuation, 10 000 lines (2,49x plus lent); loan schedule, 360 months (balance x rate, rounded to 2 dp each month) (16,23x plus lent). Cas où il est plus rapide : aucun.
<!-- /table:decimal -->

## Hachage : `@c9up/sigil` contre `@adonisjs/hash`

Suite `hash`. Hacher et vérifier un mot de passe avec argon2id, bcrypt et scrypt. Les deux côtés utilisent les mêmes paramètres : argon2id avec une mémoire de 65536, 3 itérations et un parallélisme de 4 ; bcrypt avec 10 tours. Avant la mesure, chaque bibliothèque vérifie les hachages de l'autre. Ces opérations sont dominées par la dérivation de clé, lente par conception.

```bash
taskset -c 2 npm run bench -- hash --samples 100 --max-load 2
```

<!-- table:hash -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| argon2: hash a password | @c9up/sigil | 201,70 ms | 201,21 ms | 0,2 % | 201,45 ms | 1,15x plus lent |
| argon2: hash a password | @adonisjs/hash | 175,02 ms | 175,15 ms | 0,1 % | 175,08 ms | le plus rapide |
| bcrypt: hash a password | @c9up/sigil | 61,25 ms | 61,29 ms | 0,1 % | 61,27 ms | 1,08x plus lent |
| bcrypt: hash a password | @adonisjs/hash | 56,67 ms | 56,71 ms | 0,1 % | 56,69 ms | le plus rapide |
| scrypt: hash a password | @c9up/sigil | 27,89 ms | 27,66 ms | 0,8 % | 27,78 ms | le plus rapide |
| scrypt: hash a password | @adonisjs/hash | 37,66 ms | 37,36 ms | 0,8 % | 37,51 ms | 1,35x plus lent |
| argon2: verify a password | @c9up/sigil | 201,65 ms | 200,43 ms | 0,6 % | 201,04 ms | 1,15x plus lent |
| argon2: verify a password | @adonisjs/hash | 175,26 ms | 174,91 ms | 0,2 % | 175,08 ms | le plus rapide |
| bcrypt: verify a password | @c9up/sigil | 61,25 ms | 66,69 ms | 8,9 % | 63,97 ms | 1,08x plus lent |
| bcrypt: verify a password | @adonisjs/hash | 56,65 ms | 61,69 ms | 8,9 % | 59,17 ms | le plus rapide |
| scrypt: verify a password | @c9up/sigil | 27,91 ms | 29,06 ms | 4,1 % | 28,49 ms | le plus rapide |
| scrypt: verify a password | @adonisjs/hash | 37,70 ms | 39,50 ms | 4,8 % | 38,60 ms | 1,36x plus lent |

Cas où le paquet `@c9up` est plus lent : argon2: hash a password (1,15x plus lent); bcrypt: hash a password (1,08x plus lent); argon2: verify a password (1,15x plus lent); bcrypt: verify a password (1,08x plus lent). Cas où il est plus rapide : scrypt: hash a password; scrypt: verify a password.
<!-- /table:hash -->

## i18n : `@c9up/rosetta` contre `@adonisjs/i18n`

Suite `i18n`. Mêmes catalogues, formateur ICU, chargeur de fichiers. Tâches : interpolation simple, pluriel (locale française), select, un message avec pluriel, devise et date, et une page de 40 clés avec pluriels.

```bash
taskset -c 2 npm run bench -- i18n --samples 100 --max-load 2
```

<!-- table:i18n -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| simple interpolation (1 key) | @c9up/rosetta | 3,73 µs | 3,82 µs | 2,4 % | 3,78 µs | le plus rapide |
| simple interpolation (1 key) | @adonisjs/i18n | 16,88 µs | 15,63 µs | 8,0 % | 16,25 µs | 4,30x plus lent |
| plural, French locale | @c9up/rosetta | 16,62 µs | 15,75 µs | 5,5 % | 16,19 µs | le plus rapide |
| plural, French locale | @adonisjs/i18n | 30,69 µs | 30,04 µs | 2,1 % | 30,37 µs | 1,88x plus lent |
| select | @c9up/rosetta | 4,26 µs | 4,32 µs | 1,3 % | 4,29 µs | le plus rapide |
| select | @adonisjs/i18n | 27,62 µs | 25,33 µs | 9,1 % | 26,48 µs | 6,17x plus lent |
| plural + currency + date in one message | @c9up/rosetta | 40,56 µs | 40,82 µs | 0,6 % | 40,69 µs | le plus rapide |
| plural + currency + date in one message | @adonisjs/i18n | 138,55 µs | 135,41 µs | 2,3 % | 136,98 µs | 3,37x plus lent |
| page of 40 keys with plurals | @c9up/rosetta | 696,75 µs | 686,81 µs | 1,4 % | 691,78 µs | le plus rapide |
| page of 40 keys with plurals | @adonisjs/i18n | 1,33 ms | 1,42 ms | 7,1 % | 1,38 ms | 1,99x plus lent |

Cas où le paquet `@c9up` est plus lent : aucun. Cas où il est plus rapide : simple interpolation (1 key); plural, French locale; select; plural + currency + date in one message; page of 40 keys with plurals.
<!-- /table:i18n -->

## Limitation de débit : `@c9up/blackhole` contre `@adonisjs/limiter`

Suite `limiter`. Magasin en mémoire. Consommer un point pour une clé autorisée, consommer sur une clé épuisée (refusée, le cas 429), et lire les points restants.

```bash
taskset -c 2 npm run bench -- limiter --samples 100 --max-load 2
```

<!-- table:limiter -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| consume one point, request allowed | @c9up/blackhole | 733 ns | 693 ns | 5,8 % | 713 ns | le plus rapide |
| consume one point, request allowed | @adonisjs/limiter | 1,11 µs | 1,07 µs | 3,1 % | 1,09 µs | 1,53x plus lent |
| consume on an exhausted key, request refused (429) | @c9up/blackhole | 18,56 µs | 18,93 µs | 2,0 % | 18,74 µs | le plus rapide |
| consume on an exhausted key, request refused (429) | @adonisjs/limiter | 27,52 µs | 27,75 µs | 0,9 % | 27,64 µs | 1,47x plus lent |
| remaining points for a key | @c9up/blackhole | 673 ns | 622 ns | 8,2 % | 647 ns | 1,13x plus lent |
| remaining points for a key | @adonisjs/limiter | 578 ns | 564 ns | 2,5 % | 571 ns | le plus rapide |

Cas où le paquet `@c9up` est plus lent : remaining points for a key (1,13x plus lent). Cas où il est plus rapide : consume one point, request allowed; consume on an exhausted key, request refused (429).
<!-- /table:limiter -->

## Verrous : `@c9up/eclipse` contre `@adonisjs/lock`

Suite `lock`. Magasin en mémoire, sur `@verrou/core`. Prendre puis relâcher un verrou libre, exécuter une section critique sous verrou, et tenter un verrou tenu par un autre, refusé. Pour ce dernier cas, le nom de la suite dit « refusé tout de suite » ; côté AdonisJS, le refus prend environ 1,2 ms, ce que mesure la ligne à 852x. La cause n'est pas confirmée ici ; le chiffre est mesuré tel quel.

```bash
taskset -c 2 npm run bench -- lock --samples 100 --max-load 2
```

<!-- table:lock -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| acquire then release a free lock | @c9up/eclipse | 1,66 µs | 1,63 µs | 2,0 % | 1,65 µs | le plus rapide |
| acquire then release a free lock | @adonisjs/lock | 9,20 µs | 8,95 µs | 2,8 % | 9,08 µs | 5,52x plus lent |
| run a critical section under the lock | @c9up/eclipse | 1,86 µs | 1,84 µs | 1,5 % | 1,85 µs | le plus rapide |
| run a critical section under the lock | @adonisjs/lock | 9,38 µs | 9,43 µs | 0,5 % | 9,40 µs | 5,08x plus lent |
| try a lock another holder owns (refused at once) | @c9up/eclipse | 1,45 µs | 1,48 µs | 1,8 % | 1,47 µs | le plus rapide |
| try a lock another holder owns (refused at once) | @adonisjs/lock | 1,33 ms | 1,17 ms | 13,4 % | 1,25 ms | 852,41x plus lent |

Cas où le paquet `@c9up` est plus lent : aucun. Cas où il est plus rapide : acquire then release a free lock; run a critical section under the lock; try a lock another holder owns (refused at once).
<!-- /table:lock -->

## Journalisation : `@c9up/spectrum` contre `@adonisjs/logger`

Suite `logger`. Lignes JSON écrites dans un puits en mémoire, les deux au niveau info. Tâches : une ligne info avec un message, une avec un objet structuré, une venant d'un logger enfant avec des liaisons, et 100 appels debug sous le niveau (ignorés). `@adonisjs/logger` est pino 10.4.0.

```bash
taskset -c 2 npm run bench -- logger --samples 100 --max-load 2
```

<!-- table:logger -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| info line, message only | @c9up/spectrum | 15,13 µs | 15,11 µs | 0,1 % | 15,12 µs | 4,50x plus lent |
| info line, message only | @adonisjs/logger | 3,42 µs | 3,30 µs | 3,6 % | 3,36 µs | le plus rapide |
| info line with a structured object | @c9up/spectrum | 20,69 µs | 21,52 µs | 4,0 % | 21,11 µs | 3,04x plus lent |
| info line with a structured object | @adonisjs/logger | 6,98 µs | 6,89 µs | 1,2 % | 6,93 µs | le plus rapide |
| line from a child logger with bindings | @c9up/spectrum | 16,59 µs | 17,29 µs | 4,2 % | 16,94 µs | 3,63x plus lent |
| line from a child logger with bindings | @adonisjs/logger | 4,76 µs | 4,56 µs | 4,4 % | 4,66 µs | le plus rapide |
| 100 debug calls below the level (dropped) | @c9up/spectrum | 2,97 µs | 2,93 µs | 1,2 % | 2,95 µs | 1,60x plus lent |
| 100 debug calls below the level (dropped) | @adonisjs/logger | 1,85 µs | 1,84 µs | 0,5 % | 1,84 µs | le plus rapide |

Cas où le paquet `@c9up` est plus lent : info line, message only (4,50x plus lent); info line with a structured object (3,04x plus lent); line from a child logger with bindings (3,63x plus lent); 100 debug calls below the level (dropped) (1,60x plus lent). Cas où il est plus rapide : aucun.
<!-- /table:logger -->

## Stockage : `@c9up/archive` contre `@adonisjs/drive`

Suite `storage`. Disque local sur un tmpfs (en RAM), pour que les chiffres mesurent les bibliothèques et non le disque de l'hôte ; une première passe sur le disque a varié jusqu'à 580 % et a été écartée. Tâches : écrire puis lire un fichier de 1 KiB, lire un fichier de 1 MiB, écrire un fichier de 1 MiB, vérifier qu'un fichier existe, lister un dossier de 100 fichiers, écrire puis supprimer un fichier de 1 KiB. `@adonisjs/drive` est flydrive 2.2.0.

```bash
taskset -c 2 npm run bench -- storage --samples 100 --max-load 2
```

<!-- table:storage -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| put then get a 1 KiB file | @c9up/archive | 368,98 µs | 359,72 µs | 2,6 % | 364,35 µs | 1,22x plus lent |
| put then get a 1 KiB file | @adonisjs/drive | 299,51 µs | 297,06 µs | 0,8 % | 298,29 µs | le plus rapide |
| read a 1 MiB file | @c9up/archive | 589,81 µs | 595,31 µs | 0,9 % | 592,56 µs | le plus rapide |
| read a 1 MiB file | @adonisjs/drive | 1,30 ms | 1,31 ms | 0,5 % | 1,30 ms | 2,20x plus lent |
| write a 1 MiB file | @c9up/archive | 498,54 µs | 507,84 µs | 1,9 % | 503,19 µs | 1,07x plus lent |
| write a 1 MiB file | @adonisjs/drive | 465,75 µs | 476,36 µs | 2,3 % | 471,05 µs | le plus rapide |
| exists (present file) | @c9up/archive | 69,14 µs | 69,02 µs | 0,2 % | 69,08 µs | 1,90x plus lent |
| exists (present file) | @adonisjs/drive | 36,44 µs | 36,18 µs | 0,7 % | 36,31 µs | le plus rapide |
| list a directory of 100 files | @c9up/archive | 15,32 ms | 15,30 ms | 0,1 % | 15,31 ms | 38,18x plus lent |
| list a directory of 100 files | @adonisjs/drive | 400,51 µs | 401,47 µs | 0,2 % | 400,99 µs | le plus rapide |
| put, then delete, a 1 KiB file | @c9up/archive | 385,01 µs | 380,27 µs | 1,2 % | 382,64 µs | 1,82x plus lent |
| put, then delete, a 1 KiB file | @adonisjs/drive | 210,96 µs | 209,29 µs | 0,8 % | 210,13 µs | le plus rapide |

Cas où le paquet `@c9up` est plus lent : put then get a 1 KiB file (1,22x plus lent); write a 1 MiB file (1,07x plus lent); exists (present file) (1,90x plus lent); list a directory of 100 files (38,18x plus lent); put, then delete, a 1 KiB file (1,82x plus lent). Cas où il est plus rapide : read a 1 MiB file.
<!-- /table:storage -->

## Modèles : `@c9up/inker` contre `edge.js`

Suite `templates`. Mêmes modèles, compilés et mis en cache, échappement HTML actif. Inker tourne avec `cacheMode: 'never'` (analyse une seule fois, mode production) ; Edge avec `cache: true`, le réglage équivalent. Tâches : une carte avec trois interpolations échappées, une page de facture de 5 lignes, et une page de facture de 200 lignes, toutes deux avec `@if` et `@each`.

```bash
taskset -c 2 npm run bench -- templates --samples 100 --max-load 2
```

<!-- table:templates -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| card: 3 interpolations, escaped input | @c9up/inker | 27,72 µs | 27,93 µs | 0,8 % | 27,83 µs | 5,12x plus lent |
| card: 3 interpolations, escaped input | edge.js | 5,48 µs | 5,38 µs | 1,7 % | 5,43 µs | le plus rapide |
| invoice page: 5 lines, @if, @each | @c9up/inker | 102,50 µs | 101,61 µs | 0,9 % | 102,06 µs | 8,18x plus lent |
| invoice page: 5 lines, @if, @each | edge.js | 12,88 µs | 12,07 µs | 6,8 % | 12,47 µs | le plus rapide |
| invoice page: 200 lines, @if, @each | @c9up/inker | 2,49 ms | 2,50 ms | 0,7 % | 2,50 ms | 10,32x plus lent |
| invoice page: 200 lines, @if, @each | edge.js | 248,22 µs | 235,16 µs | 5,6 % | 241,69 µs | le plus rapide |

Cas où le paquet `@c9up` est plus lent : card: 3 interpolations, escaped input (5,12x plus lent); invoice page: 5 lines, @if, @each (8,18x plus lent); invoice page: 200 lines, @if, @each (10,32x plus lent). Cas où il est plus rapide : aucun.
<!-- /table:templates -->

## Paires non mesurées

Paires écartées volontairement, avec la raison :

- `@c9up/bay` et `@adonisjs/queue` (`@boringnode/queue`) : la latence d'une tâche est l'intervalle d'interrogation du worker, pas le CPU de la bibliothèque. Une tâche de micro-benchmark mesurerait un timer.
- `@c9up/rover` et `@adonisjs/mail` : les deux envoient par nodemailer ; le coût est le transport SMTP. Un envoi avec un faux transport ne mesurerait que la construction du message.
- `@c9up/quasar` et `@adonisjs/redis` : les deux utilisent ioredis 6 ; le temps est l'aller-retour réseau vers un serveur Valkey.
- `@c9up/relay` et `@adonisjs/transmit`, `@c9up/transit` et `@adonisjs/ally`, `@c9up/warden` et `@adonisjs/auth` : leurs contreparties AdonisJS ne tournent que dans une requête HTTP. Elles relèvent de suites HTTP, pas d'une suite micro. Aucune suite HTTP de ce type n'est encore mesurée.

Les autres paquets `@c9up` publiés n'ont pas de contrepartie AdonisJS (voir la matrice du chantier d'interopérabilité), donc pas de paire ici.
