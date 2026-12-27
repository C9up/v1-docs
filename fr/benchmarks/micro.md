# Micro-benchmarks

Douze paires, puis trois suites face aux bibliothèques Node usuelles et quatre face à Solid et Preact. Dans chaque paire, un paquet `@c9up` est mesuré face au paquet AdonisJS qui fait le même travail, sur la même entrée, avec le même résultat attendu. Le protocole et la machine sont décrits dans la [vue d'ensemble](/fr/benchmarks/).

Les tableaux sont générés à partir du résumé committé, `labs/benchmarks/results/iapod/SUMMARY.md` (`results/iapod-78-15/SUMMARY.md` pour les images et les PDF, `results/iapod-78-16/SUMMARY.md` pour aurora, `results/iapod-78-17/SUMMARY.md` pour inker), qui est construit à partir des deux fichiers bruts de chaque suite. Colonnes : **Passage A** et **Passage B** sont les médianes des deux passes (temps par opération) ; **Écart** est la différence entre les deux passes ; **Moyenne** est la moyenne des deux médianes, que le rapport utilise ; **Résultat** donne le sens de chaque ligne par rapport à la ligne la plus rapide de son cas.

Les résultats défavorables sont dans les tableaux, avec le même poids que les autres. Sous chaque tableau, une ligne liste les cas où le paquet `@c9up` est plus lent et ceux où il est plus rapide. Les noms des cas sont ceux de la suite, en anglais, tels qu'ils figurent dans le résumé committé.

## Reproduire une suite

Sur iapod, `scripts/run-micro-on-host.sh iapod 100` lance les dix-neuf suites, deux passes chacune, sous le verrou partagé de l'hôte. Pour une seule suite, la même passe s'obtient avec :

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
| info line, message only | @c9up/spectrum | 10,15 µs | 10,12 µs | 0,3 % | 10,14 µs | 28,37x plus lent |
| info line, message only | @adonisjs/logger | 364 ns | 351 ns | 3,7 % | 357 ns | le plus rapide |
| info line with a structured object | @c9up/spectrum | 14,06 µs | 13,72 µs | 2,5 % | 13,89 µs | 9,63x plus lent |
| info line with a structured object | @adonisjs/logger | 1,43 µs | 1,45 µs | 1,4 % | 1,44 µs | le plus rapide |
| line from a child logger with bindings | @c9up/spectrum | 11,39 µs | 11,27 µs | 1,1 % | 11,33 µs | 21,37x plus lent |
| line from a child logger with bindings | @adonisjs/logger | 546 ns | 514 ns | 6,1 % | 530 ns | le plus rapide |
| 100 debug calls below the level (dropped) | @c9up/spectrum | 2,94 µs | 2,87 µs | 2,5 % | 2,91 µs | 1,59x plus lent |
| 100 debug calls below the level (dropped) | @adonisjs/logger | 1,85 µs | 1,81 µs | 2,2 % | 1,83 µs | le plus rapide |

Cas où le paquet `@c9up` est plus lent : info line, message only (28,37x plus lent); info line with a structured object (9,63x plus lent); line from a child logger with bindings (21,37x plus lent); 100 debug calls below the level (dropped) (1,59x plus lent). Cas où il est plus rapide : aucun.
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

Suite `templates`. Mêmes modèles, compilés et mis en cache, échappement HTML actif. Inker tourne avec `cacheMode: 'never'` (analyse une seule fois, mode production) ; Edge avec `cache: true`, le réglage équivalent. Tâches : une carte avec trois interpolations échappées, une page de facture de 5 lignes, et une page de facture de 200 lignes, toutes deux avec `@if` et `@each`. 50 échantillons par cas. Le premier rendu d'un modèle n'est pas dans ces temps : inker parcourt alors le modèle analysé, et le compile en JavaScript pour les rendus suivants.

::: warning Pas la version publiée
Ce tableau mesure le code de la **prochaine** version. Les chiffres de la version publiée, 0.1.26, sont donnés en dessous. Un modèle enregistré en mémoire ou rendu depuis une chaîne n'est pas compilé, il gagne donc moins.
:::

```bash
taskset -c 2 npm run bench -- templates --samples 50 --max-load 2
```

<!-- table:templates -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| card: 3 interpolations, escaped input | @c9up/inker | 4,44 µs | 4,44 µs | 0,1 % | 4,44 µs | le plus rapide |
| card: 3 interpolations, escaped input | edge.js | 5,44 µs | 5,59 µs | 2,8 % | 5,51 µs | 1,24x plus lent |
| invoice page: 5 lines, @if, @each | @c9up/inker | 8,59 µs | 8,74 µs | 1,8 % | 8,66 µs | le plus rapide |
| invoice page: 5 lines, @if, @each | edge.js | 13,05 µs | 13,07 µs | 0,1 % | 13,06 µs | 1,51x plus lent |
| invoice page: 200 lines, @if, @each | @c9up/inker | 110,77 µs | 112,70 µs | 1,7 % | 111,73 µs | le plus rapide |
| invoice page: 200 lines, @if, @each | edge.js | 227,91 µs | 232,41 µs | 2,0 % | 230,16 µs | 2,06x plus lent |

Cas où le paquet `@c9up` est plus lent : aucun. Cas où il est plus rapide : card: 3 interpolations, escaped input; invoice page: 5 lines, @if, @each; invoice page: 200 lines, @if, @each.
<!-- /table:templates -->

`@c9up/inker` 0.1.26, dans le même ordre : 29,06 µs ; 106,51 µs ; 2,55 ms, soit 5,09x ; 8,58x ; 10,99x plus lent qu'Edge le même jour.

## Courrier, images et PDF : face aux bibliothèques Node usuelles

AdonisJS n'a pas de paquet pour ces trois tâches. Le paquet `@c9up` est donc mesuré face à la bibliothèque qu'une application Node utiliserait. Les trois suites ont été prises avec 40 échantillons par cas au lieu de 100, deux passes chacune, sur la même machine.

### Courrier reçu : `@c9up/goldstone` contre `mailparser`

Suite `mail`. Analyse d'un court message texte, d'un message avec 20 Kio de HTML, et d'un message avec une pièce jointe de 2 Mio. L'expéditeur, le sujet, les noms et les tailles des pièces jointes sont comparés. Les deux ne font pas le même travail sur le cas HTML : goldstone nettoie aussi le HTML (scripts, images distantes), ce que `mailparser` laisse à l'appelant, et ce travail est compté dans son temps.

```bash
taskset -c 2 npm run bench -- mail --samples 40 --max-load 2
```

<!-- table:mail -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| a short text message | @c9up/goldstone | 76,94 µs | 76,75 µs | 0,3 % | 76,84 µs | le plus rapide |
| a short text message | mailparser | 259,14 µs | 242,62 µs | 6,8 % | 250,88 µs | 3,26x plus lent |
| a 20 KiB HTML newsletter | @c9up/goldstone | 2,87 ms | 2,86 ms | 0,6 % | 2,87 ms | 7,60x plus lent |
| a 20 KiB HTML newsletter | mailparser | 383,29 µs | 370,58 µs | 3,4 % | 376,93 µs | le plus rapide |
| a message with a 2 MiB attachment | @c9up/goldstone | 16,83 ms | 16,58 ms | 1,5 % | 16,70 ms | le plus rapide |
| a message with a 2 MiB attachment | mailparser | 43,17 ms | 40,98 ms | 5,3 % | 42,07 ms | 2,52x plus lent |

Cas où le paquet `@c9up` est plus lent : a 20 KiB HTML newsletter (7,60x plus lent). Cas où il est plus rapide : a short text message; a message with a 2 MiB attachment.
<!-- /table:mail -->

### Images : `@c9up/prism` contre `sharp`

Suite `images`. Décodage, redimensionnement en Lanczos3 et encodage en qualité 82 : un JPEG de 12 mégapixels vers une vignette et vers 1600 px, un PNG vers 400 px, un JPEG vers AVIF. Les encodeurs diffèrent : le format et la taille en pixels sont comparés, pas les octets. Les deux écrivent le JPEG avec un encodeur de la famille libjpeg-turbo, mais prism garde la couleur en pleine résolution (4:4:4), alors que sharp la réduit de moitié par défaut (4:2:0) : prism écrit deux fois plus d'échantillons.

::: warning Pas la version publiée
Ce tableau et le suivant mesurent le code de la **prochaine** version, compilé depuis les sources sur Debian 12. Les binaires linux-x64 publiés de `@c9up/prism` 0.1.9 et de `@c9up/vellum` 0.1.11 demandent la glibc 2.43 et ne se chargent pas sur cette machine. Les sources de ces versions, compilées de la même façon, sont données sous chaque tableau.
:::

```bash
taskset -c 2 npm run bench -- images --samples 40 --max-load 2
```

<!-- table:images -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| 12 Mpx JPEG to a 300x300 WebP thumbnail | @c9up/prism | 58,61 ms | 59,07 ms | 0,8 % | 58,84 ms | 1,55x plus lent |
| 12 Mpx JPEG to a 300x300 WebP thumbnail | sharp | 37,93 ms | 37,91 ms | 0,0 % | 37,92 ms | le plus rapide |
| 12 Mpx JPEG to a 1600 px JPEG | @c9up/prism | 157,64 ms | 158,48 ms | 0,5 % | 158,06 ms | 1,27x plus lent |
| 12 Mpx JPEG to a 1600 px JPEG | sharp | 124,00 ms | 124,05 ms | 0,0 % | 124,03 ms | le plus rapide |
| 1600 px PNG to a 400 px PNG | @c9up/prism | 26,04 ms | 26,05 ms | 0,0 % | 26,04 ms | le plus rapide |
| 1600 px PNG to a 400 px PNG | sharp | 40,82 ms | 40,32 ms | 1,2 % | 40,57 ms | 1,56x plus lent |
| 1600 px JPEG to an 800 px AVIF | @c9up/prism | 1260,74 ms | 1259,76 ms | 0,1 % | 1260,25 ms | le plus rapide |
| 1600 px JPEG to an 800 px AVIF | sharp | 2133,92 ms | 2134,64 ms | 0,0 % | 2134,28 ms | 1,69x plus lent |

Cas où le paquet `@c9up` est plus lent : 12 Mpx JPEG to a 300x300 WebP thumbnail (1,55x plus lent); 12 Mpx JPEG to a 1600 px JPEG (1,27x plus lent). Cas où il est plus rapide : 1600 px PNG to a 400 px PNG; 1600 px JPEG to an 800 px AVIF.
<!-- /table:images -->

Pour la vignette, prism lit le JPEG au quart de sa taille, et sharp fait aussi une lecture réduite ; vers 1600 px, prism le lit en entier.

Sources de `@c9up/prism` 0.1.9, dans le même ordre : 342,14 ms, 543,42 ms, 58,38 ms, 2068,32 ms.

### PDF : `@c9up/vellum` contre `pdfkit`

Suite `pdf`. Le même document écrit par les mêmes appels, avec les mêmes polices embarquées : une facture d'une page, et un rapport de 90 paragraphes. Le texte relu dans les deux fichiers est le même.

```bash
taskset -c 2 npm run bench -- pdf --samples 40 --max-load 2
```

<!-- table:pdf -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| a one-page invoice, two fonts | @c9up/vellum | 3,81 ms | 3,83 ms | 0,4 % | 3,82 ms | le plus rapide |
| a one-page invoice, two fonts | pdfkit | 66,33 ms | 66,45 ms | 0,2 % | 66,39 ms | 17,38x plus lent |
| a report of 90 paragraphs | @c9up/vellum | 39,05 ms | 39,28 ms | 0,6 % | 39,17 ms | le plus rapide |
| a report of 90 paragraphs | pdfkit | 70,18 ms | 69,12 ms | 1,5 % | 69,65 ms | 1,78x plus lent |

Cas où le paquet `@c9up` est plus lent : aucun. Cas où il est plus rapide : a one-page invoice, two fonts; a report of 90 paragraphs.
<!-- /table:pdf -->

Sources de `@c9up/vellum` 0.1.11, dans le même ordre : 6,49 ms, 161,70 ms.

## Interface : `@c9up/aurora` contre Solid et Preact

AdonisJS n'a pas de moteur d'interface. aurora est donc mesuré face à deux bibliothèques, l'une qui met la page à jour de la même façon (Solid), l'autre qui passe par un arbre virtuel (Preact). Les quatre suites ont été prises avec 40 échantillons par cas, deux passes chacune, sur la même machine. Solid compile ses templates à l'avance ; aurora n'a pas d'étape de build et prépare chaque template à son premier rendu.

::: warning Pas la version publiée
Ces quatre tableaux mesurent le code de la **prochaine** version. Les chiffres de la version publiée, 0.1.57, sont donnés sous chaque tableau.
:::

### Rendu serveur

Suite `ssr`. Une fiche produit, un tableau de 1000 lignes, et 100 produits faits de cinq composants chacun. Les trois bibliothèques donnent la même page, aux repères d'hydratation près, et le temps comprend sa conversion en octets, tels qu'un serveur les envoie.

```bash
taskset -c 2 npm run bench -- ssr --samples 40 --max-load 2
```

<!-- table:ssr -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| one card | @c9up/aurora | 1,75 µs | 1,72 µs | 1,9 % | 1,74 µs | le plus rapide |
| one card | solid-js | 3,34 µs | 3,40 µs | 1,6 % | 3,37 µs | 1,94x plus lent |
| one card | preact | 4,54 µs | 4,38 µs | 3,8 % | 4,46 µs | 2,57x plus lent |
| table of 1000 rows | @c9up/aurora | 1,24 ms | 1,24 ms | 0,0 % | 1,24 ms | 1,28x plus lent |
| table of 1000 rows | solid-js | 993,79 µs | 947,43 µs | 4,9 % | 970,61 µs | le plus rapide |
| table of 1000 rows | preact | 2,61 ms | 2,61 ms | 0,0 % | 2,61 ms | 2,69x plus lent |
| 100 products, 5 components each | @c9up/aurora | 208,84 µs | 207,86 µs | 0,5 % | 208,35 µs | le plus rapide |
| 100 products, 5 components each | solid-js | 343,32 µs | 343,49 µs | 0,1 % | 343,41 µs | 1,65x plus lent |
| 100 products, 5 components each | preact | 596,04 µs | 569,31 µs | 4,7 % | 582,68 µs | 2,80x plus lent |

Cas où le paquet `@c9up` est plus lent : table of 1000 rows (1,28x plus lent). Cas où il est plus rapide : one card; 100 products, 5 components each.
<!-- /table:ssr -->

`@c9up/aurora` 0.1.57, dans le même ordre : 10,60 µs ; 10,93 ms ; 2,56 ms.

### Signaux

Suite `signals`, face à `solid-js` et `@preact/signals-core` : les signaux, les valeurs calculées et les effets seuls, sans page.

```bash
taskset -c 2 npm run bench -- signals --samples 40 --max-load 2
```

<!-- table:signals -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| create and read 1000 signals | @c9up/aurora | 996,33 µs | 1,05 ms | 5,3 % | 1,02 ms | 1,94x plus lent |
| create and read 1000 signals | solid-js | 512,17 µs | 540,31 µs | 5,5 % | 526,24 µs | le plus rapide |
| create and read 1000 signals | @preact/signals-core | 906,02 µs | 951,14 µs | 5,0 % | 928,58 µs | 1,76x plus lent |
| start and end 1000 effects on one signal | @c9up/aurora | 155,63 µs | 184,04 µs | 18,3 % | 169,83 µs | 1,29x plus lent |
| start and end 1000 effects on one signal | solid-js | 207,01 µs | 212,65 µs | 2,7 % | 209,83 µs | 1,60x plus lent |
| start and end 1000 effects on one signal | @preact/signals-core | 117,34 µs | 145,21 µs | 23,8 % | 131,27 µs | le plus rapide |
| write a signal read by 1000 effects | @c9up/aurora | 140,39 µs | 147,04 µs | 4,7 % | 143,72 µs | 2,63x plus lent |
| write a signal read by 1000 effects | solid-js | 159,48 µs | 160,71 µs | 0,8 % | 160,09 µs | 2,93x plus lent |
| write a signal read by 1000 effects | @preact/signals-core | 52,77 µs | 56,50 µs | 7,1 % | 54,64 µs | le plus rapide |
| write one of 1000 signals, one effect each | @c9up/aurora | 210 ns | 244 ns | 15,9 % | 227 ns | 2,25x plus lent |
| write one of 1000 signals, one effect each | solid-js | 428 ns | 397 ns | 7,8 % | 413 ns | 4,10x plus lent |
| write one of 1000 signals, one effect each | @preact/signals-core | 101 ns | 100 ns | 0,5 % | 101 ns | le plus rapide |
| write through a chain of 50 memos | @c9up/aurora | 7,29 µs | 7,27 µs | 0,3 % | 7,28 µs | 2,49x plus lent |
| write through a chain of 50 memos | solid-js | 13,55 µs | 14,18 µs | 4,6 % | 13,86 µs | 4,75x plus lent |
| write through a chain of 50 memos | @preact/signals-core | 3,10 µs | 2,74 µs | 13,0 % | 2,92 µs | le plus rapide |
| write through 100 memos joined into one | @c9up/aurora | 19,06 µs | 19,07 µs | 0,1 % | 19,07 µs | 2,10x plus lent |
| write through 100 memos joined into one | solid-js | 30,76 µs | 33,24 µs | 8,1 % | 32,00 µs | 3,53x plus lent |
| write through 100 memos joined into one | @preact/signals-core | 9,07 µs | 9,05 µs | 0,2 % | 9,06 µs | le plus rapide |

Cas où le paquet `@c9up` est plus lent : create and read 1000 signals (1,94x plus lent); start and end 1000 effects on one signal (1,29x plus lent); write a signal read by 1000 effects (2,63x plus lent); write one of 1000 signals, one effect each (2,25x plus lent); write through a chain of 50 memos (2,49x plus lent); write through 100 memos joined into one (2,10x plus lent). Cas où il est plus rapide : aucun.
<!-- /table:signals -->

`@c9up/aurora` 0.1.57, dans le même ordre : 2,52 ms ; 477,20 µs ; 223,96 µs ; 400 ns ; 12,85 µs ; 34,04 µs.

Au-dessus de la tolérance de 15 % entre les deux passes, donc approximatif : « start and end 1000 effects on one signal », @c9up/aurora (18,3 %) ; « start and end 1000 effects on one signal », @preact/signals-core (23,8 %) ; « write one of 1000 signals, one effect each », @c9up/aurora (15,9 %). Pour la version 0.1.57, « write one of 1000 signals » est approximatif aussi : ses deux passes diffèrent de 40,7 %.

### Mise à jour d'une page

Suite `dom`. Un tableau de 1000 lignes dans Chromium sans fenêtre, chronométré par la page elle-même. Chaque opération peut être répétée : les lignes enlevées sont remises. Le temps est celui du script ; la mise en page et le dessin n'y sont pas.

```bash
taskset -c 2 npm run bench -- dom --samples 40 --max-load 2
```

<!-- table:dom -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| clear 1000 rows, then create 1000 | @c9up/aurora | 16,80 ms | 16,60 ms | 1,2 % | 16,70 ms | 1,90x plus lent |
| clear 1000 rows, then create 1000 | solid-js | 8,95 ms | 8,60 ms | 4,1 % | 8,78 ms | le plus rapide |
| clear 1000 rows, then create 1000 | preact | 30,40 ms | 29,65 ms | 2,5 % | 30,02 ms | 3,42x plus lent |
| append 1000 rows, then remove them | @c9up/aurora | 12,90 ms | 12,70 ms | 1,6 % | 12,80 ms | 2,09x plus lent |
| append 1000 rows, then remove them | solid-js | 6,20 ms | 6,03 ms | 2,8 % | 6,12 ms | le plus rapide |
| append 1000 rows, then remove them | preact | 26,80 ms | 26,10 ms | 2,7 % | 26,45 ms | 4,32x plus lent |
| change 100 labels | @c9up/aurora | 70,80 µs | 71,38 µs | 0,8 % | 71,09 µs | le plus rapide |
| change 100 labels | solid-js | 97,58 µs | 112,78 µs | 15,6 % | 105,18 µs | 1,48x plus lent |
| change 100 labels | preact | 826,32 µs | 790,91 µs | 4,5 % | 808,61 µs | 11,37x plus lent |
| swap two rows | @c9up/aurora | 407,14 µs | 383,65 µs | 6,1 % | 395,40 µs | 3,24x plus lent |
| swap two rows | solid-js | 121,34 µs | 122,56 µs | 1,0 % | 121,95 µs | le plus rapide |
| swap two rows | preact | 348,15 µs | 344,07 µs | 1,2 % | 346,11 µs | 2,84x plus lent |
| remove a row, then put it back | @c9up/aurora | 213,27 µs | 220,53 µs | 3,4 % | 216,90 µs | 1,90x plus lent |
| remove a row, then put it back | solid-js | 113,98 µs | 114,09 µs | 0,1 % | 114,03 µs | le plus rapide |
| remove a row, then put it back | preact | 672,41 µs | 656,45 µs | 2,4 % | 664,43 µs | 5,83x plus lent |
| reverse the rows | @c9up/aurora | 2,21 ms | 2,17 ms | 1,7 % | 2,19 ms | 1,13x plus lent |
| reverse the rows | solid-js | 1,96 ms | 1,92 ms | 1,7 % | 1,94 ms | le plus rapide |
| reverse the rows | preact | 6,27 ms | 6,37 ms | 1,6 % | 6,32 ms | 3,26x plus lent |
| select a row | @c9up/aurora | 180,58 µs | 174,51 µs | 3,5 % | 177,55 µs | le plus rapide |
| select a row | solid-js | 257,69 µs | 254,43 µs | 1,3 % | 256,06 µs | 1,44x plus lent |
| select a row | preact | 319,05 µs | 303,03 µs | 5,3 % | 311,04 µs | 1,75x plus lent |

Cas où le paquet `@c9up` est plus lent : clear 1000 rows, then create 1000 (1,90x plus lent); append 1000 rows, then remove them (2,09x plus lent); swap two rows (3,24x plus lent); remove a row, then put it back (1,90x plus lent); reverse the rows (1,13x plus lent). Cas où il est plus rapide : change 100 labels; select a row.
<!-- /table:dom -->

`@c9up/aurora` 0.1.57, dans le même ordre : 43,63 ms ; 37,20 ms ; 102,03 µs ; 3,49 ms ; 708,04 µs ; 3,58 ms ; 489,78 µs.

Juste au-dessus de la tolérance de 15 % entre les deux passes, donc approximatif : « change 100 labels », solid-js (15,6 %).

### Reprise d'une page rendue par le serveur

Suite `hydrate`. La page rendue par le serveur est déjà dans Chromium sans fenêtre ; le temps est celui de l'appel qui la rend interactive. La suite vérifie d'abord que les éléments du serveur sont conservés et qu'un clic répond.

```bash
taskset -c 2 npm run bench -- hydrate --samples 40 --max-load 2
```

<!-- table:hydrate -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| table of 1000 rows | @c9up/aurora | 15,25 ms | 12,60 ms | 21,0 % | 13,92 ms | 2,01x plus lent |
| table of 1000 rows | solid-js | 6,83 ms | 7,02 ms | 2,7 % | 6,93 ms | le plus rapide |
| table of 1000 rows | preact | 23,30 ms | 22,90 ms | 1,7 % | 23,10 ms | 3,34x plus lent |
| 100 products, 5 components each | @c9up/aurora | 1,39 ms | 1,36 ms | 2,1 % | 1,37 ms | le plus rapide |
| 100 products, 5 components each | solid-js | 1,89 ms | 1,97 ms | 4,1 % | 1,93 ms | 1,41x plus lent |
| 100 products, 5 components each | preact | 3,35 ms | 3,34 ms | 0,2 % | 3,35 ms | 2,44x plus lent |

Cas où le paquet `@c9up` est plus lent : table of 1000 rows (2,01x plus lent). Cas où il est plus rapide : 100 products, 5 components each.
<!-- /table:hydrate -->

`@c9up/aurora` 0.1.57, dans le même ordre : 34,75 ms ; 4,43 ms.

Au-dessus de la tolérance de 15 % entre les deux passes, donc approximatif : « table of 1000 rows », @c9up/aurora (21,0 %).

### Poids et mémoire

Pas une durée : ce que le tableau de la suite `dom` coûte au navigateur. Le poids est celui du seul script de la page, assemblé pour la production, les quelques lignes du tableau comprises. La mémoire est celle du JavaScript : ce que garde chacune des 10 000 lignes une fois affichée, et ce qu'alloue la création d'une ligne, libéré ensuite en grande partie. Les éléments eux-mêmes, identiques pour les trois bibliothèques, et les données des lignes ne sont pas comptés. Médiane de cinq pages.

```bash
taskset -c 2 npm run footprint -- --out results/footprint
```

| Bibliothèque | Minifié | gzip | brotli | Gardé par ligne | Alloué par ligne |
|---|---:|---:|---:|---:|---:|
| @c9up/aurora | 58,2 Ko | 20,8 Ko | 18,7 Ko | 1432 o | 2241 o |
| @c9up/aurora 0.1.57 | 88,3 Ko | 29,7 Ko | 26,4 Ko | 2653 o | 5885 o |
| solid-js | 15,5 Ko | 6,3 Ko | 5,7 Ko | 955 o | 1478 o |
| preact | 12,0 Ko | 5,2 Ko | 4,8 Ko | 1576 o | 2610 o |

aurora n'a pas de compilateur : le code qui lit les templates, et les contrôles qui empêchent une valeur de devenir du balisage, sont dans la page. Chargée sans bundler, ce qu'aurora permet, une page télécharge des modules entiers et pèse plus lourd que cela.

## Paires non mesurées

Paires écartées volontairement, avec la raison :

- `@c9up/bay` et `@adonisjs/queue` (`@boringnode/queue`) : la latence d'une tâche est l'intervalle d'interrogation du worker, pas le CPU de la bibliothèque. Une tâche de micro-benchmark mesurerait un timer.
- `@c9up/rover` et `@adonisjs/mail` : les deux envoient par nodemailer ; le coût est le transport SMTP. Un envoi avec un faux transport ne mesurerait que la construction du message.
- `@c9up/quasar` et `@adonisjs/redis` : les deux utilisent ioredis 6 ; le temps est l'aller-retour réseau vers un serveur Valkey.
- `@c9up/relay` et `@adonisjs/transmit`, `@c9up/transit` et `@adonisjs/ally`, `@c9up/warden` et `@adonisjs/auth` : leurs contreparties AdonisJS ne tournent que dans une requête HTTP. Elles relèvent de suites HTTP, pas d'une suite micro. Aucune suite HTTP de ce type n'est encore mesurée.

Les autres paquets `@c9up` publiés n'ont pas de contrepartie AdonisJS (voir la matrice du chantier d'interopérabilité), donc pas de paire ici, en dehors des suites ci-dessus.
