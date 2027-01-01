# Micro-benchmarks

Quinze paires, puis cinq suites face aux bibliothèques Node usuelles et quatre face à Solid et Preact. Dans chaque paire, un paquet `@c9up` est mesuré face au paquet AdonisJS qui fait le même travail, ou à la bibliothèque sur laquelle ce paquet repose, sur la même entrée, avec le même résultat attendu. Le protocole et la machine sont décrits dans la [vue d'ensemble](/fr/benchmarks/).

Les tableaux sont générés à partir du résumé committé, `labs/benchmarks/results/iapod/SUMMARY.md` (`results/iapod-78-26-release/SUMMARY.md` pour la base de données, `results/iapod-78-15/SUMMARY.md` pour les images et les PDF, `results/iapod-78-16/SUMMARY.md` pour aurora, `results/iapod-78-17/SUMMARY.md` pour inker, `results/iapod-78-21/SUMMARY.md` pour la journalisation, les métriques, les jetons, les files de tâches et les événements envoyés par le serveur, `results/iapod-78-22/SUMMARY.md` pour les pages Inertia), qui est construit à partir des deux fichiers bruts de chaque suite. Colonnes : **Passage A** et **Passage B** sont les médianes des deux passes (temps par opération) ; **Écart** est la différence entre les deux passes ; **Moyenne** est la moyenne des deux médianes, que le rapport utilise ; **Résultat** donne le sens de chaque ligne par rapport à la ligne la plus rapide de son cas.

Les résultats défavorables sont dans les tableaux, avec le même poids que les autres. Sous chaque tableau, une ligne liste les cas où le paquet `@c9up` est plus lent et ceux où il est plus rapide. Les noms des cas sont ceux de la suite, en anglais, tels qu'ils figurent dans le résumé committé.

## Reproduire une suite

Sur iapod, `scripts/run-micro-on-host.sh iapod 100` lance les vingt-quatre suites, deux passes chacune, sous le verrou partagé de l'hôte. Pour une seule suite, la même passe s'obtient avec :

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
| find one row by primary key | @c9up/atlas | 512,02 µs | 510,80 µs | 0,2 % | 511,41 µs | le plus rapide |
| find one row by primary key | @adonisjs/lucid | 833,34 µs | 836,30 µs | 0,4 % | 834,82 µs | 1,63x plus lent |
| where + order + limit 50 (indexed filter, models hydrated) | @c9up/atlas | 3,00 ms | 2,94 ms | 2,0 % | 2,97 ms | le plus rapide |
| where + order + limit 50 (indexed filter, models hydrated) | @adonisjs/lucid | 4,73 ms | 4,78 ms | 1,0 % | 4,75 ms | 1,60x plus lent |
| joined query (posts INNER JOIN authors), 50 rows | @c9up/atlas | 3,17 ms | 3,10 ms | 2,2 % | 3,14 ms | le plus rapide |
| joined query (posts INNER JOIN authors), 50 rows | @adonisjs/lucid | 3,41 ms | 3,34 ms | 2,0 % | 3,38 ms | 1,08x plus lent |
| relation: 50 posts with preload(author) | @c9up/atlas | 4,28 ms | 4,30 ms | 0,5 % | 4,29 ms | le plus rapide |
| relation: 50 posts with preload(author) | @adonisjs/lucid | 7,87 ms | 7,82 ms | 0,6 % | 7,84 ms | 1,83x plus lent |
| relation: 10 authors with preload(posts), 1000 posts | @c9up/atlas | 5,71 ms | 5,63 ms | 1,4 % | 5,67 ms | le plus rapide |
| relation: 10 authors with preload(posts), 1000 posts | @adonisjs/lucid | 17,06 ms | 17,14 ms | 0,5 % | 17,10 ms | 3,02x plus lent |
| update one row (find, set, save) | @c9up/atlas | 8,32 ms | 8,33 ms | 0,2 % | 8,32 ms | le plus rapide |
| update one row (find, set, save) | @adonisjs/lucid | 8,36 ms | 8,36 ms | 0,0 % | 8,36 ms | 1,00x plus lent |
| insert one row, then delete it | @c9up/atlas | 16,64 ms | 16,64 ms | 0,0 % | 16,64 ms | le plus rapide |
| insert one row, then delete it | @adonisjs/lucid | 16,70 ms | 16,70 ms | 0,0 % | 16,70 ms | 1,00x plus lent |

Cas où le paquet `@c9up` est plus lent : aucun. Cas où il est plus rapide : find one row by primary key; where + order + limit 50 (indexed filter, models hydrated); joined query (posts INNER JOIN authors), 50 rows; relation: 50 posts with preload(author); relation: 10 authors with preload(posts), 1000 posts; update one row (find, set, save); insert one row, then delete it. L'écart de la mise à jour et de l'insertion-suppression est inférieur à 1 % : PostgreSQL y prend presque tout le temps.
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

Suite `logger`. Lignes JSON écrites dans un puits en mémoire, les deux au niveau info. Tâches : une ligne info avec un message, une avec un objet structuré, une venant d'un logger enfant avec des liaisons, trois avec des chemins `redact` (tous présents dans l'objet, aucun présent, et des chemins avec jokers), et 100 appels debug sous le niveau (ignorés). `@adonisjs/logger` est pino 10.4.0.

::: info Mesuré avant la sortie
Ce tableau mesure les sources de la version 0.1.23, avant sa sortie. Les chiffres de la version précédente, 0.1.22, sont donnés en dessous.
:::

```bash
taskset -c 2 npm run bench -- logger --samples 40 --max-load 2
```

<!-- table:logger -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| info line, message only | @c9up/spectrum | 305 ns | 303 ns | 0,7 % | 304 ns | le plus rapide |
| info line, message only | @adonisjs/logger | 449 ns | 454 ns | 1,1 % | 451 ns | 1,49x plus lent |
| info line with a structured object | @c9up/spectrum | 1,10 µs | 1,03 µs | 7,3 % | 1,06 µs | le plus rapide |
| info line with a structured object | @adonisjs/logger | 1,49 µs | 1,40 µs | 6,4 % | 1,45 µs | 1,36x plus lent |
| line from a child logger with bindings | @c9up/spectrum | 488 ns | 476 ns | 2,6 % | 482 ns | le plus rapide |
| line from a child logger with bindings | @adonisjs/logger | 640 ns | 639 ns | 0,1 % | 640 ns | 1,33x plus lent |
| redaction: 3 paths, all of them present | @c9up/spectrum | 2,35 µs | 2,25 µs | 4,5 % | 2,30 µs | le plus rapide |
| redaction: 3 paths, all of them present | @adonisjs/logger | 5,07 µs | 4,41 µs | 15,1 % | 4,74 µs | 2,06x plus lent |
| redaction: 3 paths, none of them present | @c9up/spectrum | 1,12 µs | 1,15 µs | 2,9 % | 1,13 µs | le plus rapide |
| redaction: 3 paths, none of them present | @adonisjs/logger | 1,70 µs | 1,62 µs | 4,8 % | 1,66 µs | 1,46x plus lent |
| redaction: 2 paths with wildcards | @c9up/spectrum | 3,66 µs | 3,31 µs | 10,7 % | 3,49 µs | le plus rapide |
| redaction: 2 paths with wildcards | @adonisjs/logger | 5,49 µs | 5,51 µs | 0,3 % | 5,50 µs | 1,58x plus lent |
| 100 debug calls below the level (dropped) | @c9up/spectrum | 1,94 µs | 1,94 µs | 0,2 % | 1,94 µs | 1,05x plus lent |
| 100 debug calls below the level (dropped) | @adonisjs/logger | 1,84 µs | 1,84 µs | 0,2 % | 1,84 µs | le plus rapide |

Cas où le paquet `@c9up` est plus lent : 100 debug calls below the level (dropped) (1,05x plus lent). Cas où le paquet `@c9up` est plus rapide : info line, message only ; info line with a structured object ; line from a child logger with bindings ; redaction: 3 paths, all of them present ; redaction: 3 paths, none of them present ; redaction: 2 paths with wildcards.
<!-- /table:logger -->

Au-dessus de la tolérance de 15 %, donc approximatifs : redaction: 3 paths, all of them present, @adonisjs/logger: 15,1 %.

`@c9up/spectrum` 0.1.22, même ordre : 10,17 µs ; 14,17 µs ; 11,47 µs ; 27,38 µs ; 15,69 µs ; 24,13 µs ; 3,07 µs.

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

::: info Mesuré avant la sortie
Ce tableau mesure les sources de la version 0.1.27, avant sa sortie. Les chiffres de la version précédente, 0.1.26, sont donnés en dessous. Un modèle enregistré en mémoire ou rendu depuis une chaîne n'est pas compilé, il gagne donc moins.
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

## Métriques : `@c9up/parsec` contre `prom-client`

Suite `metrics`. Le format Prometheus, avec les trois mêmes étiquettes et les onze mêmes intervalles des deux côtés. Tâches : compter 40 requêtes, chacune avec ses étiquettes ; mesurer la durée de 40 requêtes dans un histogramme ; et écrire la page que lit Prometheus, pour 40 routes puis pour 1000, avec un compteur et un histogramme chacune. La suite vérifie d'abord que les deux pages contiennent les mêmes lignes. `prom-client` 15.1.3 est marqué obsolète sur npm ; c'est encore la bibliothèque la plus utilisée pour cela dans les applications Node.

::: info Mesuré avant la sortie
Ce tableau mesure les sources de la version 0.1.8, avant sa sortie. Les chiffres de la version précédente, 0.1.7, sont donnés en dessous.
:::

```bash
taskset -c 2 npm run bench -- metrics --samples 40 --max-load 2
```

<!-- table:metrics -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| count 40 requests, 3 labels | @c9up/parsec | 4,77 µs | 4,75 µs | 0,3 % | 4,76 µs | le plus rapide |
| count 40 requests, 3 labels | prom-client | 13,82 µs | 13,80 µs | 0,1 % | 13,81 µs | 2,90x plus lent |
| time 40 requests in a histogram, 3 labels | @c9up/parsec | 5,30 µs | 5,69 µs | 7,4 % | 5,50 µs | le plus rapide |
| time 40 requests in a histogram, 3 labels | prom-client | 26,43 µs | 26,49 µs | 0,2 % | 26,46 µs | 4,81x plus lent |
| metrics page, 40 routes | @c9up/parsec | 153,30 µs | 152,24 µs | 0,7 % | 152,77 µs | le plus rapide |
| metrics page, 40 routes | prom-client | 611,82 µs | 582,32 µs | 5,1 % | 597,07 µs | 3,91x plus lent |
| metrics page, 1000 routes | @c9up/parsec | 4,94 ms | 4,80 ms | 2,8 % | 4,87 ms | le plus rapide |
| metrics page, 1000 routes | prom-client | 17,22 ms | 17,26 ms | 0,3 % | 17,24 ms | 3,54x plus lent |

Cas où le paquet `@c9up` est plus lent : aucun. Cas où le paquet `@c9up` est plus rapide : count 40 requests, 3 labels ; time 40 requests in a histogram, 3 labels ; metrics page, 40 routes ; metrics page, 1000 routes.
<!-- /table:metrics -->

`@c9up/parsec` 0.1.7, même ordre : 26,31 µs ; 28,54 µs ; 1,55 ms ; 41,37 ms.

Chaque série prend maintenant environ 450 octets dans la table qui la retrouve, au lieu d'environ 200 : c'est la mémoire payée pour ne plus fabriquer une clé de texte à chaque mesure.

## Jetons : `@c9up/warden` contre `fast-jwt`, `jsonwebtoken` et `jose`

Suite `tokens`. Un JWT signé en HS256 : en vérifier un, puis en signer un. `@c9up/warden` charge aussi l'utilisateur du jeton, ici depuis la mémoire. Le cache des jetons déjà vérifiés, que `fast-jwt` propose en option, est désactivé. C'est la version publiée, 0.2.9, qui est mesurée.

```bash
taskset -c 2 npm run bench -- tokens --samples 40 --max-load 2
```

<!-- table:tokens -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| check a token | @c9up/warden | 7,98 µs | 8,07 µs | 1,1 % | 8,03 µs | le plus rapide |
| check a token | fast-jwt | 18,12 µs | 18,41 µs | 1,6 % | 18,27 µs | 2,27x plus lent |
| check a token | jsonwebtoken | 76,85 µs | 76,35 µs | 0,6 % | 76,60 µs | 9,54x plus lent |
| check a token | jose | 102,69 µs | 102,50 µs | 0,2 % | 102,60 µs | 12,78x plus lent |
| sign a token | @c9up/warden | 6,28 µs | 6,30 µs | 0,4 % | 6,29 µs | le plus rapide |
| sign a token | fast-jwt | 11,19 µs | 11,52 µs | 3,0 % | 11,36 µs | 1,81x plus lent |
| sign a token | jsonwebtoken | 65,02 µs | 65,59 µs | 0,9 % | 65,31 µs | 10,38x plus lent |
| sign a token | jose | 102,42 µs | 102,86 µs | 0,4 % | 102,64 µs | 16,31x plus lent |

Cas où le paquet `@c9up` est plus lent : aucun. Cas où le paquet `@c9up` est plus rapide : check a token ; sign a token.
<!-- /table:tokens -->

## Files de tâches : `@c9up/bay` contre `@boringnode/queue`

Suite `queue`. `@boringnode/queue` est le moteur de `@adonisjs/queue`. Des tâches sont mises en file en mémoire, puis prises et terminées une par une, dans l'ordre ; ni worker ni intervalle d'interrogation n'entrent en jeu. Le pilote en mémoire est celui du développement et des tests. Les pilotes Redis ne sont pas dans cette suite.

::: info Mesuré avant la sortie
Ce tableau mesure les sources de la version 0.2.10, avant sa sortie. Les chiffres de la version précédente, 0.2.9, sont donnés en dessous.
:::

```bash
taskset -c 2 npm run bench -- queue --samples 40 --max-load 2
```

<!-- table:queue -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| queue 100 jobs, then run them all | @c9up/bay | 253,20 µs | 250,70 µs | 1,0 % | 251,95 µs | le plus rapide |
| queue 100 jobs, then run them all | @boringnode/queue | 329,82 µs | 336,40 µs | 2,0 % | 333,11 µs | 1,32x plus lent |
| queue 1000 jobs, then run them all | @c9up/bay | 2,48 ms | 2,44 ms | 1,6 % | 2,46 ms | le plus rapide |
| queue 1000 jobs, then run them all | @boringnode/queue | 4,35 ms | 4,44 ms | 2,1 % | 4,40 ms | 1,79x plus lent |
| queue 5000 jobs, then run them all | @c9up/bay | 13,03 ms | 12,88 ms | 1,2 % | 12,95 ms | le plus rapide |
| queue 5000 jobs, then run them all | @boringnode/queue | 56,89 ms | 57,45 ms | 1,0 % | 57,17 ms | 4,41x plus lent |

Cas où le paquet `@c9up` est plus lent : aucun. Cas où le paquet `@c9up` est plus rapide : queue 100 jobs, then run them all ; queue 1000 jobs, then run them all ; queue 5000 jobs, then run them all.
<!-- /table:queue -->

`@c9up/bay` 0.2.9, même ordre : 280,42 µs ; 4,65 ms ; 70,34 ms.

## Événements envoyés par le serveur : `@c9up/relay` contre `@boringnode/transmit`

Suite `broadcast`. `@boringnode/transmit` est le moteur de `@adonisjs/transmit`. Un événement est envoyé à tous les flux ouverts, par de vraies sockets ; les clients vivent dans un autre processus, sur d'autres CPU. Deux temps sont donnés : jusqu'à ce que le dernier client ait lu l'événement, et le temps CPU dépensé par le serveur, sur tous ses threads.

::: info Mesuré avant la sortie
Ce tableau mesure `@c9up/relay` 0.1.30 sur les sources de `@c9up/ream` 0.2.36, avant sa sortie. Les chiffres sur `@c9up/ream` 0.2.35 sont donnés en dessous.
:::

```bash
taskset -c 2 npm run bench -- broadcast --samples 40 --max-load 2
```

<!-- table:broadcast -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| 200 B to 1 client, until all have it | @c9up/relay | 87,10 µs | 171,58 µs | 97,0 % | 129,34 µs | 1,41x plus lent |
| 200 B to 1 client, until all have it | @boringnode/transmit | 75,59 µs | 108,20 µs | 43,1 % | 91,90 µs | le plus rapide |
| 200 B to 1 client, CPU time of the server | @c9up/relay | 54,68 µs | 55,83 µs | 2,1 % | 55,25 µs | 1,12x plus lent |
| 200 B to 1 client, CPU time of the server | @boringnode/transmit | 48,99 µs | 49,33 µs | 0,7 % | 49,16 µs | le plus rapide |
| 200 B to 1000 clients, until all have it | @c9up/relay | 21,88 ms | 21,55 ms | 1,5 % | 21,71 ms | 1,06x plus lent |
| 200 B to 1000 clients, until all have it | @boringnode/transmit | 20,11 ms | 20,70 ms | 2,9 % | 20,40 ms | le plus rapide |
| 200 B to 1000 clients, CPU time of the server | @c9up/relay | 10,93 ms | 11,15 ms | 2,0 % | 11,04 ms | le plus rapide |
| 200 B to 1000 clients, CPU time of the server | @boringnode/transmit | 15,84 ms | 15,64 ms | 1,3 % | 15,74 ms | 1,43x plus lent |
| 20 kB to 1000 clients, until all have it | @c9up/relay | 49,36 ms | 49,60 ms | 0,5 % | 49,48 ms | le plus rapide |
| 20 kB to 1000 clients, until all have it | @boringnode/transmit | 72,48 ms | 72,32 ms | 0,2 % | 72,40 ms | 1,46x plus lent |
| 20 kB to 1000 clients, CPU time of the server | @c9up/relay | 44,23 ms | 44,31 ms | 0,2 % | 44,27 ms | le plus rapide |
| 20 kB to 1000 clients, CPU time of the server | @boringnode/transmit | 67,38 ms | 67,53 ms | 0,2 % | 67,46 ms | 1,52x plus lent |

Cas où le paquet `@c9up` est plus lent : 200 B to 1 client, until all have it (1,41x plus lent) ; 200 B to 1 client, CPU time of the server (1,12x plus lent) ; 200 B to 1000 clients, until all have it (1,06x plus lent). Cas où le paquet `@c9up` est plus rapide : 200 B to 1000 clients, CPU time of the server ; 20 kB to 1000 clients, until all have it ; 20 kB to 1000 clients, CPU time of the server.
<!-- /table:broadcast -->

Au-dessus de la tolérance de 15 %, donc approximatifs : 200 B to 1 client, until all have it, @c9up/relay: 97,0 % ; 200 B to 1 client, until all have it, @boringnode/transmit: 43,1 %.

`@c9up/ream` 0.2.35, même ordre : 111,90 µs ; 105,15 µs ; 25,14 ms ; 21,60 ms ; 67,60 ms ; 62,88 ms.

Avec `@c9up/ream` jusqu'à la 0.2.35, des événements envoyés en rafale, sans s'attendre les uns les autres, pouvaient arriver chez un client dans le désordre. Depuis la 0.2.36, l'ordre est gardé.

## Pages Inertia : `@c9up/photon` contre `@adonisjs/inertia`

Suite `pages`. Le côté serveur d'une visite Inertia, sans rendu du composant sur le serveur. Tâches : le JSON d'une visite et le document HTML complet d'un premier chargement, pour une petite page et pour une page de 100 lignes. Les deux répondent comme dans une application, de la requête jusqu'au texte (`render`) ; avant, les tâches JSON appelaient la fonction qui construit seulement l'objet de page. Les deux lisent le manifeste du même build de production de 60 pages ; `@adonisjs/inertia` rend son document avec Edge et `@adonisjs/vite`. La suite vérifie d'abord que le navigateur reçoit le même composant, les mêmes props, la même URL et la même version.

::: info Mesuré avant la sortie
Ce tableau mesure les sources de la version 0.1.30, avant sa sortie. Les chiffres de la version précédente, 0.1.29, sont donnés en dessous.
:::

```bash
taskset -c 2 npm run bench -- pages --samples 40 --max-load 2
```

<!-- table:pages -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| small page, JSON of a visit | @c9up/photon | 7,29 µs | 7,35 µs | 0,7 % | 7,32 µs | 1,11x plus lent |
| small page, JSON of a visit | @adonisjs/inertia | 6,66 µs | 6,54 µs | 1,9 % | 6,60 µs | le plus rapide |
| small page, whole document | @c9up/photon | 13,58 µs | 13,52 µs | 0,5 % | 13,55 µs | le plus rapide |
| small page, whole document | @adonisjs/inertia | 22,98 µs | 23,35 µs | 1,6 % | 23,17 µs | 1,71x plus lent |
| page with 100 rows, JSON of a visit | @c9up/photon | 19,59 µs | 19,86 µs | 1,3 % | 19,72 µs | 1,03x plus lent |
| page with 100 rows, JSON of a visit | @adonisjs/inertia | 19,31 µs | 19,17 µs | 0,7 % | 19,24 µs | le plus rapide |
| page with 100 rows, whole document | @c9up/photon | 26,15 µs | 26,47 µs | 1,2 % | 26,31 µs | le plus rapide |
| page with 100 rows, whole document | @adonisjs/inertia | 37,18 µs | 37,73 µs | 1,5 % | 37,45 µs | 1,42x plus lent |

Cas où le paquet `@c9up` est plus lent : small page, JSON of a visit (1,11x plus lent) ; page with 100 rows, JSON of a visit (1,03x plus lent). Cas où le paquet `@c9up` est plus rapide : small page, whole document ; page with 100 rows, whole document.
<!-- /table:pages -->

`@c9up/photon` 0.1.29, même ordre : 14,68 µs ; 107,73 µs ; 81,09 µs ; 171,19 µs.

`@c9up/photon` ne recopie plus les props avant de les écrire en JSON. Il le fait encore quand un composant serveur ou une vue racine lit la page : ces deux cas ne sont pas dans cette suite.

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

::: info Mesuré avant la sortie
Ce tableau et le suivant mesurent les sources de `@c9up/prism` 0.1.10 et de `@c9up/vellum` 0.1.12, avant leur sortie, compilées sur Debian 12. Les binaires linux-x64 publiés des versions précédentes, `@c9up/prism` 0.1.9 et `@c9up/vellum` 0.1.11, demandent la glibc 2.43 et ne se chargent pas sur cette machine. Les sources de ces versions, compilées de la même façon, sont données sous chaque tableau.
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

::: info Mesuré avant la sortie
Ces quatre tableaux mesurent les sources de la version 0.1.58, avant sa sortie. Les chiffres de la version précédente, 0.1.57, sont donnés sous chaque tableau.
:::

### Rendu serveur

Suite `ssr`. Une fiche produit, un tableau de 1000 lignes, et 100 produits faits de cinq composants chacun. Les trois bibliothèques donnent la même page, aux repères d'hydratation près, et le temps comprend sa conversion en octets, tels qu'un serveur les envoie.

```bash
taskset -c 2 npm run bench -- ssr --samples 40 --max-load 2
```

<!-- table:ssr -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| one card | @c9up/aurora | 1,79 µs | 1,76 µs | 1,7 % | 1,77 µs | le plus rapide |
| one card | solid-js | 3,36 µs | 3,51 µs | 4,4 % | 3,44 µs | 1,94x plus lent |
| one card | preact | 4,33 µs | 4,44 µs | 2,6 % | 4,39 µs | 2,48x plus lent |
| table of 1000 rows | @c9up/aurora | 1,24 ms | 1,24 ms | 0,0 % | 1,24 ms | 1,25x plus lent |
| table of 1000 rows | solid-js | 994,33 µs | 994,55 µs | 0,0 % | 994,44 µs | le plus rapide |
| table of 1000 rows | preact | 2,62 ms | 2,59 ms | 1,2 % | 2,60 ms | 2,62x plus lent |
| 100 products, 5 components each | @c9up/aurora | 207,55 µs | 209,75 µs | 1,1 % | 208,65 µs | le plus rapide |
| 100 products, 5 components each | solid-js | 355,59 µs | 350,46 µs | 1,5 % | 353,03 µs | 1,69x plus lent |
| 100 products, 5 components each | preact | 569,27 µs | 569,13 µs | 0,0 % | 569,20 µs | 2,73x plus lent |

Cas où le paquet `@c9up` est plus lent : table of 1000 rows (1,25x plus lent). Cas où il est plus rapide : one card; 100 products, 5 components each.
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
| create and read 1000 signals | @c9up/aurora | 949,25 µs | 1,03 ms | 8,6 % | 989,99 µs | 1,73x plus lent |
| create and read 1000 signals | solid-js | 530,08 µs | 615,18 µs | 16,1 % | 572,63 µs | le plus rapide |
| create and read 1000 signals | @preact/signals-core | 948,79 µs | 948,21 µs | 0,1 % | 948,50 µs | 1,66x plus lent |
| start and end 1000 effects on one signal | @c9up/aurora | 159,45 µs | 137,34 µs | 16,1 % | 148,40 µs | 1,08x plus lent |
| start and end 1000 effects on one signal | solid-js | 231,66 µs | 202,38 µs | 14,5 % | 217,02 µs | 1,58x plus lent |
| start and end 1000 effects on one signal | @preact/signals-core | 157,08 µs | 117,80 µs | 33,3 % | 137,44 µs | le plus rapide |
| write a signal read by 1000 effects | @c9up/aurora | 103,81 µs | 129,90 µs | 25,1 % | 116,85 µs | 2,22x plus lent |
| write a signal read by 1000 effects | solid-js | 160,70 µs | 188,02 µs | 17,0 % | 174,36 µs | 3,32x plus lent |
| write a signal read by 1000 effects | @preact/signals-core | 52,76 µs | 52,35 µs | 0,8 % | 52,56 µs | le plus rapide |
| write one of 1000 signals, one effect each | @c9up/aurora | 167 ns | 192 ns | 14,6 % | 180 ns | 1,79x plus lent |
| write one of 1000 signals, one effect each | solid-js | 456 ns | 464 ns | 1,7 % | 460 ns | 4,58x plus lent |
| write one of 1000 signals, one effect each | @preact/signals-core | 104 ns | 97 ns | 6,3 % | 101 ns | le plus rapide |
| write through a chain of 50 memos | @c9up/aurora | 5,84 µs | 7,76 µs | 33,0 % | 6,80 µs | 2,37x plus lent |
| write through a chain of 50 memos | solid-js | 14,17 µs | 14,59 µs | 3,0 % | 14,38 µs | 5,02x plus lent |
| write through a chain of 50 memos | @preact/signals-core | 2,96 µs | 2,76 µs | 7,2 % | 2,86 µs | le plus rapide |
| write through 100 memos joined into one | @c9up/aurora | 14,57 µs | 18,36 µs | 26,0 % | 16,46 µs | 1,91x plus lent |
| write through 100 memos joined into one | solid-js | 31,79 µs | 34,42 µs | 8,3 % | 33,10 µs | 3,84x plus lent |
| write through 100 memos joined into one | @preact/signals-core | 8,41 µs | 8,81 µs | 4,7 % | 8,61 µs | le plus rapide |

Cas où le paquet `@c9up` est plus lent : create and read 1000 signals (1,73x plus lent); start and end 1000 effects on one signal (1,08x plus lent); write a signal read by 1000 effects (2,22x plus lent); write one of 1000 signals, one effect each (1,79x plus lent); write through a chain of 50 memos (2,37x plus lent); write through 100 memos joined into one (1,91x plus lent). Cas où il est plus rapide : aucun.
<!-- /table:signals -->

`@c9up/aurora` 0.1.57, dans le même ordre : 2,52 ms ; 477,20 µs ; 223,96 µs ; 400 ns ; 12,85 µs ; 34,04 µs.

Au-dessus de la tolérance de 15 % entre les deux passes, donc approximatif : « create and read 1000 signals », solid-js (16,1 %) ; « start and end 1000 effects on one signal », @c9up/aurora (16,1 %) ; « start and end 1000 effects on one signal », @preact/signals-core (33,3 %) ; « write a signal read by 1000 effects », @c9up/aurora (25,1 %) ; « write a signal read by 1000 effects », solid-js (17,0 %) ; « write through a chain of 50 memos », @c9up/aurora (33,0 %) ; « write through 100 memos joined into one », @c9up/aurora (26,0 %). Pour la version 0.1.57, « write one of 1000 signals » est approximatif aussi : ses deux passes diffèrent de 40,7 %.

### Mise à jour d'une page

Suite `dom`. Un tableau de 1000 lignes dans Chromium sans fenêtre, chronométré par la page elle-même. Chaque opération peut être répétée : les lignes enlevées sont remises. Le temps est celui du script ; la mise en page et le dessin n'y sont pas.

```bash
taskset -c 2 npm run bench -- dom --samples 40 --max-load 2
```

<!-- table:dom -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| clear 1000 rows, then create 1000 | @c9up/aurora | 15,90 ms | 16,15 ms | 1,6 % | 16,02 ms | 1,78x plus lent |
| clear 1000 rows, then create 1000 | solid-js | 8,97 ms | 9,07 ms | 1,1 % | 9,02 ms | le plus rapide |
| clear 1000 rows, then create 1000 | preact | 29,30 ms | 29,40 ms | 0,3 % | 29,35 ms | 3,25x plus lent |
| append 1000 rows, then remove them | @c9up/aurora | 12,02 ms | 12,05 ms | 0,2 % | 12,04 ms | 1,95x plus lent |
| append 1000 rows, then remove them | solid-js | 6,07 ms | 6,28 ms | 3,6 % | 6,18 ms | le plus rapide |
| append 1000 rows, then remove them | preact | 25,55 ms | 25,80 ms | 1,0 % | 25,67 ms | 4,16x plus lent |
| change 100 labels | @c9up/aurora | 71,80 µs | 71,14 µs | 0,9 % | 71,47 µs | le plus rapide |
| change 100 labels | solid-js | 98,02 µs | 97,86 µs | 0,2 % | 97,94 µs | 1,37x plus lent |
| change 100 labels | preact | 802,17 µs | 880,00 µs | 9,7 % | 841,09 µs | 11,77x plus lent |
| swap two rows | @c9up/aurora | 133,77 µs | 143,00 µs | 6,9 % | 138,39 µs | 1,14x plus lent |
| swap two rows | solid-js | 120,48 µs | 122,01 µs | 1,3 % | 121,25 µs | le plus rapide |
| swap two rows | preact | 365,00 µs | 333,33 µs | 9,5 % | 349,17 µs | 2,88x plus lent |
| remove a row, then put it back | @c9up/aurora | 211,00 µs | 209,41 µs | 0,8 % | 210,20 µs | 1,85x plus lent |
| remove a row, then put it back | solid-js | 113,66 µs | 113,51 µs | 0,1 % | 113,59 µs | le plus rapide |
| remove a row, then put it back | preact | 645,16 µs | 653,23 µs | 1,3 % | 649,19 µs | 5,72x plus lent |
| reverse the rows | @c9up/aurora | 2,00 ms | 2,01 ms | 0,6 % | 2,01 ms | le plus rapide |
| reverse the rows | solid-js | 2,13 ms | 1,99 ms | 7,0 % | 2,06 ms | 1,03x plus lent |
| reverse the rows | preact | 6,27 ms | 6,47 ms | 3,2 % | 6,37 ms | 3,17x plus lent |
| select a row | @c9up/aurora | 185,71 µs | 178,33 µs | 4,1 % | 182,02 µs | le plus rapide |
| select a row | solid-js | 261,04 µs | 266,67 µs | 2,2 % | 263,85 µs | 1,45x plus lent |
| select a row | preact | 309,23 µs | 309,09 µs | 0,0 % | 309,16 µs | 1,70x plus lent |

Cas où le paquet `@c9up` est plus lent : clear 1000 rows, then create 1000 (1,78x plus lent); append 1000 rows, then remove them (1,95x plus lent); swap two rows (1,14x plus lent); remove a row, then put it back (1,85x plus lent). Cas où il est plus rapide : change 100 labels; reverse the rows; select a row.
<!-- /table:dom -->

`@c9up/aurora` 0.1.57, dans le même ordre : 43,63 ms ; 37,20 ms ; 102,03 µs ; 3,49 ms ; 708,04 µs ; 3,58 ms ; 489,78 µs.

### Reprise d'une page rendue par le serveur

Suite `hydrate`. La page rendue par le serveur est déjà dans Chromium sans fenêtre ; le temps est celui de l'appel qui la rend interactive. La suite vérifie d'abord que les éléments du serveur sont conservés et qu'un clic répond.

```bash
taskset -c 2 npm run bench -- hydrate --samples 40 --max-load 2
```

<!-- table:hydrate -->
| Cas | Bibliothèque | Passage A | Passage B | Écart | Moyenne | Résultat |
|---|---|---:|---:|---:|---:|---|
| table of 1000 rows | @c9up/aurora | 13,00 ms | 14,30 ms | 10,0 % | 13,65 ms | 1,97x plus lent |
| table of 1000 rows | solid-js | 6,97 ms | 6,92 ms | 0,7 % | 6,94 ms | le plus rapide |
| table of 1000 rows | preact | 21,70 ms | 22,70 ms | 4,6 % | 22,20 ms | 3,20x plus lent |
| 100 products, 5 components each | @c9up/aurora | 1,36 ms | 1,37 ms | 0,8 % | 1,36 ms | le plus rapide |
| 100 products, 5 components each | solid-js | 1,85 ms | 1,92 ms | 4,0 % | 1,88 ms | 1,38x plus lent |
| 100 products, 5 components each | preact | 3,20 ms | 3,22 ms | 0,5 % | 3,21 ms | 2,35x plus lent |

Cas où le paquet `@c9up` est plus lent : table of 1000 rows (1,97x plus lent). Cas où il est plus rapide : 100 products, 5 components each.
<!-- /table:hydrate -->

`@c9up/aurora` 0.1.57, dans le même ordre : 34,75 ms ; 4,43 ms.

### Poids et mémoire

Pas une durée : ce que le tableau de la suite `dom` coûte au navigateur. Le poids est celui du seul script de la page, assemblé pour la production, les quelques lignes du tableau comprises. La mémoire est celle du JavaScript : ce que garde chacune des 10 000 lignes une fois affichée, et ce qu'alloue la création d'une ligne, libéré ensuite en grande partie. Les éléments eux-mêmes, identiques pour les trois bibliothèques, et les données des lignes ne sont pas comptés. Médiane de cinq pages.

```bash
taskset -c 2 npm run footprint -- --out results/footprint
```

| Bibliothèque | Minifié | gzip | brotli | Gardé par ligne | Alloué par ligne |
|---|---:|---:|---:|---:|---:|
| @c9up/aurora | 58,4 Ko | 20,9 Ko | 18,8 Ko | 1436 o | 2064 o |
| @c9up/aurora 0.1.57 | 88,3 Ko | 29,7 Ko | 26,4 Ko | 2653 o | 5885 o |
| solid-js | 15,5 Ko | 6,3 Ko | 5,7 Ko | 955 o | 1499 o |
| preact | 12,0 Ko | 5,2 Ko | 4,8 Ko | 1576 o | 2620 o |

aurora n'a pas de compilateur : le code qui lit les templates, et les contrôles qui empêchent une valeur de devenir du balisage, sont dans la page. Chargée sans bundler, ce qu'aurora permet, une page télécharge des modules entiers et pèse plus lourd que cela.

## Paires non mesurées

Paires écartées volontairement, avec la raison :

- `@c9up/bay` et `@adonisjs/queue` sur Redis : les pilotes en mémoire sont comparés plus haut ; sur Redis, l'essentiel du temps est l'aller-retour vers le serveur.
- `@c9up/rover` et `@adonisjs/mail` : les deux envoient par nodemailer ; le coût est le transport SMTP. Un envoi avec un faux transport ne mesurerait que la construction du message.
- `@c9up/quasar` et `@adonisjs/redis` : les deux utilisent ioredis 6 ; le temps est l'aller-retour réseau vers un serveur Valkey.
- `@c9up/transit` et `@adonisjs/ally` : le temps se passe à attendre le fournisseur d'identité.
- `@c9up/warden` et `@adonisjs/auth` : `@adonisjs/auth` ne tourne que dans une requête HTTP. Les jetons de `@c9up/warden` sont comparés plus haut aux bibliothèques Node usuelles.

Les autres paquets `@c9up` publiés n'ont pas de contrepartie AdonisJS (voir la matrice du chantier d'interopérabilité), donc pas de paire ici, en dehors des suites ci-dessus.
