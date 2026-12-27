# Micro-benchmarks

Twelve pairs, then three suites against the usual Node libraries and four against Solid and Preact. In each pair, one `@c9up` package is measured against the AdonisJS package that does the same job, on the same input, with the same expected result. The protocol and the machine are on the [overview](/en/benchmarks/).

The tables are generated from the committed summary, `labs/benchmarks/results/iapod/SUMMARY.md` (`results/iapod-78-15/SUMMARY.md` for images and PDF, `results/iapod-78-16/SUMMARY.md` for aurora, `results/iapod-78-17/SUMMARY.md` for inker), which is built from the two raw result files of each suite. Columns: **Pass A** and **Pass B** are the medians of the two passes (time per operation); **Gap** is the difference between the two passes; **Mean** is the mean of the two medians, which the ratio uses; **Result** gives each row's direction against the fastest row of its case.

Unfavourable results are in the tables, with the same weight as the others. Under each table, a line lists the cases where the `@c9up` package is slower and the cases where it is faster.

## Reproducing a suite

On iapod, `scripts/run-micro-on-host.sh iapod 100` runs the nineteen suites, two passes each, under the host's shared lock. For one suite, the same single run is:

```bash
taskset -c 2 npm run bench -- <suite> --samples 100 --max-load 2
```

It runs inside the `docker.io/library/node:25.2.1` container, from `labs/benchmarks` with `npm ci` already done, as described in the protocol. The `database` suite needs `BENCH_PG_URL` pointing to a PostgreSQL 17; the script starts one for it. Then `npm run compare -- <pass-a>.json <pass-b>.json` checks the gap, and `npm run summary` rebuilds `SUMMARY.md`.

## Validation: `@c9up/rune` vs `@vinejs/vine`

Suite `validation`. Compiled schemas, same payloads. A small schema (4 fields) and a nested schema of 50 lines, each with a valid and an invalid payload. Both sides return the same errors, compared after sorting the error paths.

```bash
taskset -c 2 npm run bench -- validation --samples 100 --max-load 2
```

<!-- table:validation -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| small schema (4 fields), valid payload | @c9up/rune | 10.05 µs | 9.73 µs | 3.2 % | 9.89 µs | 2.60x slower |
| small schema (4 fields), valid payload | @vinejs/vine | 3.90 µs | 3.73 µs | 4.5 % | 3.81 µs | fastest |
| small schema (4 fields), invalid payload | @c9up/rune | 18.27 µs | 18.57 µs | 1.7 % | 18.42 µs | fastest |
| small schema (4 fields), invalid payload | @vinejs/vine | 45.22 µs | 45.78 µs | 1.2 % | 45.50 µs | 2.47x slower |
| large schema (nested, 50 lines), valid payload | @c9up/rune | 592.33 µs | 566.78 µs | 4.5 % | 579.56 µs | 20.24x slower |
| large schema (nested, 50 lines), valid payload | @vinejs/vine | 28.51 µs | 28.76 µs | 0.9 % | 28.64 µs | fastest |
| large schema (nested, 50 lines), invalid payload | @c9up/rune | 595.17 µs | 562.71 µs | 5.8 % | 578.94 µs | 7.08x slower |
| large schema (nested, 50 lines), invalid payload | @vinejs/vine | 81.69 µs | 81.82 µs | 0.2 % | 81.76 µs | fastest |

Cases where the `@c9up` package is slower: small schema (4 fields), valid payload (2.60x slower); large schema (nested, 50 lines), valid payload (20.24x slower); large schema (nested, 50 lines), invalid payload (7.08x slower). Cases where the `@c9up` package is faster: small schema (4 fields), invalid payload.
<!-- /table:validation -->

## Cache: `@c9up/echo` vs `@adonisjs/cache`

Suite `cache`. Memory store. Read a cached object, write it with a one-hour TTL then read it back, read-or-compute on a hit and on a miss, read 1000 distinct keys, and the miss path (getOrSet on a missing key, then delete).

```bash
taskset -c 2 npm run bench -- cache --samples 100 --max-load 2
```

<!-- table:cache -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| get a cached object (hit) | @c9up/echo | 4.32 µs | 4.25 µs | 1.5 % | 4.28 µs | fastest |
| get a cached object (hit) | @adonisjs/cache | 4.70 µs | 4.70 µs | 0.0 % | 4.70 µs | 1.10x slower |
| set an object with a 1 h ttl | @c9up/echo | 8.40 µs | 8.49 µs | 1.0 % | 8.45 µs | fastest |
| set an object with a 1 h ttl | @adonisjs/cache | 8.44 µs | 8.49 µs | 0.6 % | 8.46 µs | 1.00x slower |
| getOrSet, value already cached | @c9up/echo | 4.41 µs | 4.38 µs | 0.7 % | 4.40 µs | fastest |
| getOrSet, value already cached | @adonisjs/cache | 5.21 µs | 5.35 µs | 2.6 % | 5.28 µs | 1.20x slower |
| read 1000 distinct keys (hits) | @c9up/echo | 3.03 ms | 2.93 ms | 3.3 % | 2.98 ms | fastest |
| read 1000 distinct keys (hits) | @adonisjs/cache | 4.88 ms | 4.78 ms | 2.2 % | 4.83 ms | 1.62x slower |
| getOrSet on a missing key, then delete it (miss path with factory) | @c9up/echo | 5.28 µs | 4.42 µs | 19.4 % | 4.85 µs | fastest |
| getOrSet on a missing key, then delete it (miss path with factory) | @adonisjs/cache | 16.82 µs | 16.42 µs | 2.5 % | 16.62 µs | 3.42x slower |

Cases where the `@c9up` package is slower: none. Cases where the `@c9up` package is faster: get a cached object (hit); set an object with a 1 h ttl; getOrSet, value already cached; read 1000 distinct keys (hits); getOrSet on a missing key, then delete it (miss path with factory).
<!-- /table:cache -->

## Database: `@c9up/atlas` vs `@adonisjs/lucid`

Suite `database`. Both ORMs on the same PostgreSQL 17 database, filled by the suite (20 000 posts, 200 authors), each with its own pool and one query at a time. Models are hydrated on both sides. Tasks: find one row by primary key, a filtered and ordered query limited to 50, a join, preload of the author (belongs-to) on 50 posts, preload of the posts (has-many) for 10 authors, update one row, insert then delete one row. The time of the update and of the insert/delete is mostly PostgreSQL.

```bash
BENCH_PG_URL=postgres://user:password@host:port/database taskset -c 2 npm run bench -- database --samples 100 --max-load 2
```

<!-- table:database -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| find one row by primary key | @c9up/atlas | 822.78 µs | 786.92 µs | 4.6 % | 804.85 µs | 1.25x slower |
| find one row by primary key | @adonisjs/lucid | 650.57 µs | 637.85 µs | 2.0 % | 644.21 µs | fastest |
| where + order + limit 50 (indexed filter, models hydrated) | @c9up/atlas | 4.09 ms | 3.98 ms | 2.8 % | 4.03 ms | fastest |
| where + order + limit 50 (indexed filter, models hydrated) | @adonisjs/lucid | 4.53 ms | 4.48 ms | 1.0 % | 4.51 ms | 1.12x slower |
| joined query (posts INNER JOIN authors), 50 rows | @c9up/atlas | 3.50 ms | 3.52 ms | 0.6 % | 3.51 ms | 1.05x slower |
| joined query (posts INNER JOIN authors), 50 rows | @adonisjs/lucid | 3.34 ms | 3.35 ms | 0.4 % | 3.34 ms | fastest |
| relation: 50 posts with preload(author) | @c9up/atlas | 5.51 ms | 5.30 ms | 3.9 % | 5.41 ms | fastest |
| relation: 50 posts with preload(author) | @adonisjs/lucid | 6.26 ms | 6.22 ms | 0.7 % | 6.24 ms | 1.15x slower |
| relation: 10 authors with preload(posts), 1000 posts | @c9up/atlas | 11.94 ms | 11.83 ms | 0.9 % | 11.88 ms | fastest |
| relation: 10 authors with preload(posts), 1000 posts | @adonisjs/lucid | 17.27 ms | 17.04 ms | 1.4 % | 17.15 ms | 1.44x slower |
| update one row (find, set, save) | @c9up/atlas | 8.36 ms | 8.32 ms | 0.5 % | 8.34 ms | fastest |
| update one row (find, set, save) | @adonisjs/lucid | 8.33 ms | 8.36 ms | 0.3 % | 8.35 ms | 1.00x slower |
| insert one row, then delete it | @c9up/atlas | 16.69 ms | 16.73 ms | 0.2 % | 16.71 ms | 1.00x slower |
| insert one row, then delete it | @adonisjs/lucid | 16.67 ms | 16.64 ms | 0.2 % | 16.65 ms | fastest |

Cases where the `@c9up` package is slower: find one row by primary key (1.25x slower); joined query (posts INNER JOIN authors), 50 rows (1.05x slower); insert one row, then delete it (1.00x slower). Cases where the `@c9up` package is faster: where + order + limit 50 (indexed filter, models hydrated); relation: 50 posts with preload(author); relation: 10 authors with preload(posts), 1000 posts; update one row (find, set, save).
<!-- /table:database -->

## Dates: `@c9up/chronos` vs `luxon`

Suite `date`. AdonisJS has no date module; Luxon is what AdonisJS applications use. Tasks: parse an ISO stamp and format it back, add one month, start of month, difference in days, format `dd/MM/yyyy HH:mm`, change zone to Europe/Zurich, 30 consecutive days formatted, and a batch of 200 stamps converted to Zurich and formatted.

```bash
taskset -c 2 npm run bench -- date --samples 100 --max-load 2
```

<!-- table:date -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| parse ISO + toISO | @c9up/chronos | 4.50 µs | 4.68 µs | 4.2 % | 4.59 µs | fastest |
| parse ISO + toISO | luxon | 5.76 µs | 6.06 µs | 5.2 % | 5.91 µs | 1.29x slower |
| plus 1 month | @c9up/chronos | 9.35 µs | 9.23 µs | 1.4 % | 9.29 µs | fastest |
| plus 1 month | luxon | 11.30 µs | 11.50 µs | 1.8 % | 11.40 µs | 1.23x slower |
| startOf month | @c9up/chronos | 8.91 µs | 8.77 µs | 1.6 % | 8.84 µs | 1.17x slower |
| startOf month | luxon | 7.54 µs | 7.60 µs | 0.8 % | 7.57 µs | fastest |
| diff in days | @c9up/chronos | 31.59 µs | 31.58 µs | 0.0 % | 31.59 µs | fastest |
| diff in days | luxon | 32.64 µs | 32.09 µs | 1.7 % | 32.37 µs | 1.02x slower |
| format dd/MM/yyyy HH:mm | @c9up/chronos | 13.99 µs | 14.18 µs | 1.4 % | 14.09 µs | 1.52x slower |
| format dd/MM/yyyy HH:mm | luxon | 9.32 µs | 9.24 µs | 0.9 % | 9.28 µs | fastest |
| setZone Europe/Zurich + toISO | @c9up/chronos | 21.13 µs | 21.32 µs | 0.9 % | 21.22 µs | 1.02x slower |
| setZone Europe/Zurich + toISO | luxon | 20.93 µs | 20.80 µs | 0.6 % | 20.87 µs | fastest |
| calendar: 30 consecutive days, formatted | @c9up/chronos | 375.89 µs | 375.94 µs | 0.0 % | 375.92 µs | 1.64x slower |
| calendar: 30 consecutive days, formatted | luxon | 236.66 µs | 220.96 µs | 7.1 % | 228.81 µs | fastest |
| batch: 200 ISO stamps to Europe/Zurich, formatted dd/MM/yyyy HH:mm | @c9up/chronos | 3.79 ms | 3.79 ms | 0.0 % | 3.79 ms | fastest |
| batch: 200 ISO stamps to Europe/Zurich, formatted dd/MM/yyyy HH:mm | luxon | 4.98 ms | 4.98 ms | 0.0 % | 4.98 ms | 1.32x slower |

Cases where the `@c9up` package is slower: startOf month (1.17x slower); format dd/MM/yyyy HH:mm (1.52x slower); setZone Europe/Zurich + toISO (1.02x slower); calendar: 30 consecutive days, formatted (1.64x slower). Cases where the `@c9up` package is faster: parse ISO + toISO; plus 1 month; diff in days; batch: 200 ISO stamps to Europe/Zurich, formatted dd/MM/yyyy HH:mm.
<!-- /table:date -->

## Decimals: `@c9up/atom` vs `big.js`

Suite `decimal`. Exact decimal arithmetic, the usual choice in AdonisJS applications (core has none). Tasks: total of an invoice of 100 lines (quantity times price, then 20 % VAT, to 2 decimals), the same total folded line by line, sum of 10 000 prices, valuation of 10 000 lines, and a 360-month loan schedule rounded to 2 decimals each month.

```bash
taskset -c 2 npm run bench -- decimal --samples 100 --max-load 2
```

<!-- table:decimal -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| invoice total, 100 lines (qty x price, then 20% VAT, 2 dp) | @c9up/atom | 184.24 µs | 187.70 µs | 1.9 % | 185.97 µs | 2.69x slower |
| invoice total, 100 lines (qty x price, then 20% VAT, 2 dp) | big.js | 69.06 µs | 69.28 µs | 0.3 % | 69.17 µs | fastest |
| invoice total, 100 lines, folded line by line | @c9up/atom | 829.54 µs | 865.48 µs | 4.3 % | 847.51 µs | 12.40x slower |
| invoice total, 100 lines, folded line by line | big.js | 69.06 µs | 67.65 µs | 2.1 % | 68.35 µs | fastest |
| sum of 10 000 prices | @c9up/atom | 9.47 ms | 9.96 ms | 5.2 % | 9.71 ms | 2.72x slower |
| sum of 10 000 prices | big.js | 3.65 ms | 3.48 ms | 4.7 % | 3.57 ms | fastest |
| quantity x price valuation, 10 000 lines | @c9up/atom | 16.93 ms | 16.94 ms | 0.0 % | 16.93 ms | 2.49x slower |
| quantity x price valuation, 10 000 lines | big.js | 6.96 ms | 6.63 ms | 4.8 % | 6.79 ms | fastest |
| loan schedule, 360 months (balance x rate, rounded to 2 dp each month) | @c9up/atom | 3.15 ms | 3.16 ms | 0.0 % | 3.15 ms | 16.23x slower |
| loan schedule, 360 months (balance x rate, rounded to 2 dp each month) | big.js | 193.41 µs | 195.29 µs | 1.0 % | 194.35 µs | fastest |

Cases where the `@c9up` package is slower: invoice total, 100 lines (qty x price, then 20% VAT, 2 dp) (2.69x slower); invoice total, 100 lines, folded line by line (12.40x slower); sum of 10 000 prices (2.72x slower); quantity x price valuation, 10 000 lines (2.49x slower); loan schedule, 360 months (balance x rate, rounded to 2 dp each month) (16.23x slower). Cases where the `@c9up` package is faster: none.
<!-- /table:decimal -->

## Hashing: `@c9up/sigil` vs `@adonisjs/hash`

Suite `hash`. Hash and verify one password with argon2id, bcrypt and scrypt. Both sides use the same parameters: argon2id with memory 65536, 3 iterations and parallelism 4; bcrypt with 10 rounds. Before timing, each library verifies the hashes of the other. These operations are dominated by the key derivation, which is deliberately slow.

```bash
taskset -c 2 npm run bench -- hash --samples 100 --max-load 2
```

<!-- table:hash -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| argon2: hash a password | @c9up/sigil | 201.70 ms | 201.21 ms | 0.2 % | 201.45 ms | 1.15x slower |
| argon2: hash a password | @adonisjs/hash | 175.02 ms | 175.15 ms | 0.1 % | 175.08 ms | fastest |
| bcrypt: hash a password | @c9up/sigil | 61.25 ms | 61.29 ms | 0.1 % | 61.27 ms | 1.08x slower |
| bcrypt: hash a password | @adonisjs/hash | 56.67 ms | 56.71 ms | 0.1 % | 56.69 ms | fastest |
| scrypt: hash a password | @c9up/sigil | 27.89 ms | 27.66 ms | 0.8 % | 27.78 ms | fastest |
| scrypt: hash a password | @adonisjs/hash | 37.66 ms | 37.36 ms | 0.8 % | 37.51 ms | 1.35x slower |
| argon2: verify a password | @c9up/sigil | 201.65 ms | 200.43 ms | 0.6 % | 201.04 ms | 1.15x slower |
| argon2: verify a password | @adonisjs/hash | 175.26 ms | 174.91 ms | 0.2 % | 175.08 ms | fastest |
| bcrypt: verify a password | @c9up/sigil | 61.25 ms | 66.69 ms | 8.9 % | 63.97 ms | 1.08x slower |
| bcrypt: verify a password | @adonisjs/hash | 56.65 ms | 61.69 ms | 8.9 % | 59.17 ms | fastest |
| scrypt: verify a password | @c9up/sigil | 27.91 ms | 29.06 ms | 4.1 % | 28.49 ms | fastest |
| scrypt: verify a password | @adonisjs/hash | 37.70 ms | 39.50 ms | 4.8 % | 38.60 ms | 1.36x slower |

Cases where the `@c9up` package is slower: argon2: hash a password (1.15x slower); bcrypt: hash a password (1.08x slower); argon2: verify a password (1.15x slower); bcrypt: verify a password (1.08x slower). Cases where the `@c9up` package is faster: scrypt: hash a password; scrypt: verify a password.
<!-- /table:hash -->

## i18n: `@c9up/rosetta` vs `@adonisjs/i18n`

Suite `i18n`. Same catalogues, ICU formatter, filesystem loader. Tasks: simple interpolation, plural (French locale), select, a message with plural, currency and date, and a page of 40 keys with plurals.

```bash
taskset -c 2 npm run bench -- i18n --samples 100 --max-load 2
```

<!-- table:i18n -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| simple interpolation (1 key) | @c9up/rosetta | 3.73 µs | 3.82 µs | 2.4 % | 3.78 µs | fastest |
| simple interpolation (1 key) | @adonisjs/i18n | 16.88 µs | 15.63 µs | 8.0 % | 16.25 µs | 4.30x slower |
| plural, French locale | @c9up/rosetta | 16.62 µs | 15.75 µs | 5.5 % | 16.19 µs | fastest |
| plural, French locale | @adonisjs/i18n | 30.69 µs | 30.04 µs | 2.1 % | 30.37 µs | 1.88x slower |
| select | @c9up/rosetta | 4.26 µs | 4.32 µs | 1.3 % | 4.29 µs | fastest |
| select | @adonisjs/i18n | 27.62 µs | 25.33 µs | 9.1 % | 26.48 µs | 6.17x slower |
| plural + currency + date in one message | @c9up/rosetta | 40.56 µs | 40.82 µs | 0.6 % | 40.69 µs | fastest |
| plural + currency + date in one message | @adonisjs/i18n | 138.55 µs | 135.41 µs | 2.3 % | 136.98 µs | 3.37x slower |
| page of 40 keys with plurals | @c9up/rosetta | 696.75 µs | 686.81 µs | 1.4 % | 691.78 µs | fastest |
| page of 40 keys with plurals | @adonisjs/i18n | 1.33 ms | 1.42 ms | 7.1 % | 1.38 ms | 1.99x slower |

Cases where the `@c9up` package is slower: none. Cases where the `@c9up` package is faster: simple interpolation (1 key); plural, French locale; select; plural + currency + date in one message; page of 40 keys with plurals.
<!-- /table:i18n -->

## Rate limiting: `@c9up/blackhole` vs `@adonisjs/limiter`

Suite `limiter`. Memory store. Consume one point for a key that is allowed, consume on an exhausted key (refused, the 429 case), and read the remaining points.

```bash
taskset -c 2 npm run bench -- limiter --samples 100 --max-load 2
```

<!-- table:limiter -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| consume one point, request allowed | @c9up/blackhole | 733 ns | 693 ns | 5.8 % | 713 ns | fastest |
| consume one point, request allowed | @adonisjs/limiter | 1.11 µs | 1.07 µs | 3.1 % | 1.09 µs | 1.53x slower |
| consume on an exhausted key, request refused (429) | @c9up/blackhole | 18.56 µs | 18.93 µs | 2.0 % | 18.74 µs | fastest |
| consume on an exhausted key, request refused (429) | @adonisjs/limiter | 27.52 µs | 27.75 µs | 0.9 % | 27.64 µs | 1.47x slower |
| remaining points for a key | @c9up/blackhole | 673 ns | 622 ns | 8.2 % | 647 ns | 1.13x slower |
| remaining points for a key | @adonisjs/limiter | 578 ns | 564 ns | 2.5 % | 571 ns | fastest |

Cases where the `@c9up` package is slower: remaining points for a key (1.13x slower). Cases where the `@c9up` package is faster: consume one point, request allowed; consume on an exhausted key, request refused (429).
<!-- /table:limiter -->

## Locks: `@c9up/eclipse` vs `@adonisjs/lock`

Suite `lock`. Memory store, on `@verrou/core`. Acquire then release a free lock, run a critical section under the lock, and try a lock held by another holder, which is refused. For the last case the suite's name says "refused at once"; the AdonisJS side takes about 1.2 ms to refuse, which is what the 852x row measures. The cause is not confirmed here; it is measured as it is.

```bash
taskset -c 2 npm run bench -- lock --samples 100 --max-load 2
```

<!-- table:lock -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| acquire then release a free lock | @c9up/eclipse | 1.66 µs | 1.63 µs | 2.0 % | 1.65 µs | fastest |
| acquire then release a free lock | @adonisjs/lock | 9.20 µs | 8.95 µs | 2.8 % | 9.08 µs | 5.52x slower |
| run a critical section under the lock | @c9up/eclipse | 1.86 µs | 1.84 µs | 1.5 % | 1.85 µs | fastest |
| run a critical section under the lock | @adonisjs/lock | 9.38 µs | 9.43 µs | 0.5 % | 9.40 µs | 5.08x slower |
| try a lock another holder owns (refused at once) | @c9up/eclipse | 1.45 µs | 1.48 µs | 1.8 % | 1.47 µs | fastest |
| try a lock another holder owns (refused at once) | @adonisjs/lock | 1.33 ms | 1.17 ms | 13.4 % | 1.25 ms | 852.41x slower |

Cases where the `@c9up` package is slower: none. Cases where the `@c9up` package is faster: acquire then release a free lock; run a critical section under the lock; try a lock another holder owns (refused at once).
<!-- /table:lock -->

## Logging: `@c9up/spectrum` vs `@adonisjs/logger`

Suite `logger`. JSON lines written to an in-memory sink, both at level info. Tasks: one info line with a message, one with a structured object, one from a child logger with bindings, and 100 debug calls below the level (dropped). `@adonisjs/logger` is pino 10.4.0.

```bash
taskset -c 2 npm run bench -- logger --samples 100 --max-load 2
```

<!-- table:logger -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| info line, message only | @c9up/spectrum | 10.15 µs | 10.12 µs | 0.3 % | 10.14 µs | 28.37x slower |
| info line, message only | @adonisjs/logger | 364 ns | 351 ns | 3.7 % | 357 ns | fastest |
| info line with a structured object | @c9up/spectrum | 14.06 µs | 13.72 µs | 2.5 % | 13.89 µs | 9.63x slower |
| info line with a structured object | @adonisjs/logger | 1.43 µs | 1.45 µs | 1.4 % | 1.44 µs | fastest |
| line from a child logger with bindings | @c9up/spectrum | 11.39 µs | 11.27 µs | 1.1 % | 11.33 µs | 21.37x slower |
| line from a child logger with bindings | @adonisjs/logger | 546 ns | 514 ns | 6.1 % | 530 ns | fastest |
| 100 debug calls below the level (dropped) | @c9up/spectrum | 2.94 µs | 2.87 µs | 2.5 % | 2.91 µs | 1.59x slower |
| 100 debug calls below the level (dropped) | @adonisjs/logger | 1.85 µs | 1.81 µs | 2.2 % | 1.83 µs | fastest |

Cases where the `@c9up` package is slower: info line, message only (28.37x slower); info line with a structured object (9.63x slower); line from a child logger with bindings (21.37x slower); 100 debug calls below the level (dropped) (1.59x slower). Cases where the `@c9up` package is faster: none.
<!-- /table:logger -->

## Storage: `@c9up/archive` vs `@adonisjs/drive`

Suite `storage`. Local disk on a tmpfs (RAM), so the numbers measure the libraries and not the host disk; a first run on the disk varied by up to 580 % and was discarded. Tasks: put then get a 1 KiB file, read a 1 MiB file, write a 1 MiB file, check that a file exists, list a directory of 100 files, put then delete a 1 KiB file. `@adonisjs/drive` is flydrive 2.2.0.

```bash
taskset -c 2 npm run bench -- storage --samples 100 --max-load 2
```

<!-- table:storage -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| put then get a 1 KiB file | @c9up/archive | 368.98 µs | 359.72 µs | 2.6 % | 364.35 µs | 1.22x slower |
| put then get a 1 KiB file | @adonisjs/drive | 299.51 µs | 297.06 µs | 0.8 % | 298.29 µs | fastest |
| read a 1 MiB file | @c9up/archive | 589.81 µs | 595.31 µs | 0.9 % | 592.56 µs | fastest |
| read a 1 MiB file | @adonisjs/drive | 1.30 ms | 1.31 ms | 0.5 % | 1.30 ms | 2.20x slower |
| write a 1 MiB file | @c9up/archive | 498.54 µs | 507.84 µs | 1.9 % | 503.19 µs | 1.07x slower |
| write a 1 MiB file | @adonisjs/drive | 465.75 µs | 476.36 µs | 2.3 % | 471.05 µs | fastest |
| exists (present file) | @c9up/archive | 69.14 µs | 69.02 µs | 0.2 % | 69.08 µs | 1.90x slower |
| exists (present file) | @adonisjs/drive | 36.44 µs | 36.18 µs | 0.7 % | 36.31 µs | fastest |
| list a directory of 100 files | @c9up/archive | 15.32 ms | 15.30 ms | 0.1 % | 15.31 ms | 38.18x slower |
| list a directory of 100 files | @adonisjs/drive | 400.51 µs | 401.47 µs | 0.2 % | 400.99 µs | fastest |
| put, then delete, a 1 KiB file | @c9up/archive | 385.01 µs | 380.27 µs | 1.2 % | 382.64 µs | 1.82x slower |
| put, then delete, a 1 KiB file | @adonisjs/drive | 210.96 µs | 209.29 µs | 0.8 % | 210.13 µs | fastest |

Cases where the `@c9up` package is slower: put then get a 1 KiB file (1.22x slower); write a 1 MiB file (1.07x slower); exists (present file) (1.90x slower); list a directory of 100 files (38.18x slower); put, then delete, a 1 KiB file (1.82x slower). Cases where the `@c9up` package is faster: read a 1 MiB file.
<!-- /table:storage -->

## Templates: `@c9up/inker` vs `edge.js`

Suite `templates`. Same templates, compiled and cached, HTML escaping on. Inker runs with `cacheMode: 'never'` (parse once, production mode); Edge with `cache: true`, the same setting. Tasks: a card with three escaped interpolations, an invoice page of 5 lines, and an invoice page of 200 lines, both with `@if` and `@each`. 50 samples per case. The first render of a template is not in these times: inker walks the parsed template that once, and compiles it to JavaScript for the next ones.

::: warning Not the published version
This table measures the code of the **next** release. The numbers of the published version, 0.1.26, are given under it. A template registered in memory or rendered from a string is not compiled, so it does not gain as much.
:::

```bash
taskset -c 2 npm run bench -- templates --samples 50 --max-load 2
```

<!-- table:templates -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| card: 3 interpolations, escaped input | @c9up/inker | 4.44 µs | 4.44 µs | 0.1 % | 4.44 µs | fastest |
| card: 3 interpolations, escaped input | edge.js | 5.44 µs | 5.59 µs | 2.8 % | 5.51 µs | 1.24x slower |
| invoice page: 5 lines, @if, @each | @c9up/inker | 8.59 µs | 8.74 µs | 1.8 % | 8.66 µs | fastest |
| invoice page: 5 lines, @if, @each | edge.js | 13.05 µs | 13.07 µs | 0.1 % | 13.06 µs | 1.51x slower |
| invoice page: 200 lines, @if, @each | @c9up/inker | 110.77 µs | 112.70 µs | 1.7 % | 111.73 µs | fastest |
| invoice page: 200 lines, @if, @each | edge.js | 227.91 µs | 232.41 µs | 2.0 % | 230.16 µs | 2.06x slower |

Cases where the `@c9up` package is slower: none. Cases where the `@c9up` package is faster: card: 3 interpolations, escaped input; invoice page: 5 lines, @if, @each; invoice page: 200 lines, @if, @each.
<!-- /table:templates -->

`@c9up/inker` 0.1.26, same order: 29.06 µs, 106.51 µs, 2.55 ms, that is 5.09x, 8.58x, 10.99x slower than Edge on the same day.

## Mail, images and PDF: against the usual Node libraries

AdonisJS has no package for these three tasks, so the `@c9up` package is measured against the library a Node application would use. The three suites were taken with 40 samples per case instead of 100, two passes each, on the same machine.

### Received mail: `@c9up/goldstone` vs `mailparser`

Suite `mail`. Parse a short text message, a message with 20 KiB of HTML, and a message with a 2 MiB attachment. Sender, subject, attachment names and sizes are compared. The two do not do the same work on the HTML case: goldstone also sanitises the HTML (scripts, remote images), which `mailparser` leaves to the caller, and that work is in its time.

```bash
taskset -c 2 npm run bench -- mail --samples 40 --max-load 2
```

<!-- table:mail -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| a short text message | @c9up/goldstone | 76.94 µs | 76.75 µs | 0.3 % | 76.84 µs | fastest |
| a short text message | mailparser | 259.14 µs | 242.62 µs | 6.8 % | 250.88 µs | 3.26x slower |
| a 20 KiB HTML newsletter | @c9up/goldstone | 2.87 ms | 2.86 ms | 0.6 % | 2.87 ms | 7.60x slower |
| a 20 KiB HTML newsletter | mailparser | 383.29 µs | 370.58 µs | 3.4 % | 376.93 µs | fastest |
| a message with a 2 MiB attachment | @c9up/goldstone | 16.83 ms | 16.58 ms | 1.5 % | 16.70 ms | fastest |
| a message with a 2 MiB attachment | mailparser | 43.17 ms | 40.98 ms | 5.3 % | 42.07 ms | 2.52x slower |

Cases where the `@c9up` package is slower: a 20 KiB HTML newsletter (7.60x slower). Cases where the `@c9up` package is faster: a short text message; a message with a 2 MiB attachment.
<!-- /table:mail -->

### Images: `@c9up/prism` vs `sharp`

Suite `images`. Decode, resize with Lanczos3 and encode at quality 82: a 12-megapixel JPEG to a thumbnail and to 1600 px, a PNG to 400 px, a JPEG to AVIF. The encoders differ, so format and size in pixels are compared, not the bytes. Both write JPEG with a libjpeg-turbo-style encoder, but prism keeps colour at full resolution (4:4:4) where sharp halves it by default (4:2:0): prism writes twice as many samples.

::: warning Not the published version
This table and the next one measure the code of the **next** release, built from source on Debian 12. The published linux-x64 binaries of `@c9up/prism` 0.1.9 and `@c9up/vellum` 0.1.11 need glibc 2.43 and do not load on this machine. The sources of those versions, built the same way, are given under each table.
:::

```bash
taskset -c 2 npm run bench -- images --samples 40 --max-load 2
```

<!-- table:images -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| 12 Mpx JPEG to a 300x300 WebP thumbnail | @c9up/prism | 58.61 ms | 59.07 ms | 0.8 % | 58.84 ms | 1.55x slower |
| 12 Mpx JPEG to a 300x300 WebP thumbnail | sharp | 37.93 ms | 37.91 ms | 0.0 % | 37.92 ms | fastest |
| 12 Mpx JPEG to a 1600 px JPEG | @c9up/prism | 157.64 ms | 158.48 ms | 0.5 % | 158.06 ms | 1.27x slower |
| 12 Mpx JPEG to a 1600 px JPEG | sharp | 124.00 ms | 124.05 ms | 0.0 % | 124.03 ms | fastest |
| 1600 px PNG to a 400 px PNG | @c9up/prism | 26.04 ms | 26.05 ms | 0.0 % | 26.04 ms | fastest |
| 1600 px PNG to a 400 px PNG | sharp | 40.82 ms | 40.32 ms | 1.2 % | 40.57 ms | 1.56x slower |
| 1600 px JPEG to an 800 px AVIF | @c9up/prism | 1260.74 ms | 1259.76 ms | 0.1 % | 1260.25 ms | fastest |
| 1600 px JPEG to an 800 px AVIF | sharp | 2133.92 ms | 2134.64 ms | 0.0 % | 2134.28 ms | 1.69x slower |

Cases where the `@c9up` package is slower: 12 Mpx JPEG to a 300x300 WebP thumbnail (1.55x slower); 12 Mpx JPEG to a 1600 px JPEG (1.27x slower). Cases where the `@c9up` package is faster: 1600 px PNG to a 400 px PNG; 1600 px JPEG to an 800 px AVIF.
<!-- /table:images -->

The thumbnail reads the JPEG at a quarter of its size, as sharp does with its own reduced decode; the 1600 px case reads it whole.

Sources of `@c9up/prism` 0.1.9, same order: 342.14 ms, 543.42 ms, 58.38 ms, 2068.32 ms.

### PDF: `@c9up/vellum` vs `pdfkit`

Suite `pdf`. The same document written through the same calls, with the same embedded fonts: a one-page invoice, and a report of 90 paragraphs. The text read back from the two files is the same.

```bash
taskset -c 2 npm run bench -- pdf --samples 40 --max-load 2
```

<!-- table:pdf -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| a one-page invoice, two fonts | @c9up/vellum | 3.81 ms | 3.83 ms | 0.4 % | 3.82 ms | fastest |
| a one-page invoice, two fonts | pdfkit | 66.33 ms | 66.45 ms | 0.2 % | 66.39 ms | 17.38x slower |
| a report of 90 paragraphs | @c9up/vellum | 39.05 ms | 39.28 ms | 0.6 % | 39.17 ms | fastest |
| a report of 90 paragraphs | pdfkit | 70.18 ms | 69.12 ms | 1.5 % | 69.65 ms | 1.78x slower |

Cases where the `@c9up` package is slower: none. Cases where the `@c9up` package is faster: a one-page invoice, two fonts; a report of 90 paragraphs.
<!-- /table:pdf -->

Sources of `@c9up/vellum` 0.1.11, same order: 6.49 ms, 161.70 ms.

## User interface: `@c9up/aurora` vs Solid and Preact

AdonisJS has no user interface runtime, so aurora is measured against two libraries that update the page the same way (Solid) or from a virtual tree (Preact). The four suites were taken with 40 samples per case, two passes each, on the same machine. Solid compiles its templates ahead of time; aurora has no build step and prepares each template the first time it is rendered.

::: warning Not the published version
These four tables measure the code of the **next** release. The numbers of the published version, 0.1.57, are given under each table.
:::

### Server rendering

Suite `ssr`. One product card, a table of 1000 rows, and 100 products made of five components each. The three libraries give the same page, apart from the marks each one adds for hydration, and the time includes turning it into the bytes a server sends.

```bash
taskset -c 2 npm run bench -- ssr --samples 40 --max-load 2
```

<!-- table:ssr -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| one card | @c9up/aurora | 1.75 µs | 1.72 µs | 1.9 % | 1.74 µs | fastest |
| one card | solid-js | 3.34 µs | 3.40 µs | 1.6 % | 3.37 µs | 1.94x slower |
| one card | preact | 4.54 µs | 4.38 µs | 3.8 % | 4.46 µs | 2.57x slower |
| table of 1000 rows | @c9up/aurora | 1.24 ms | 1.24 ms | 0.0 % | 1.24 ms | 1.28x slower |
| table of 1000 rows | solid-js | 993.79 µs | 947.43 µs | 4.9 % | 970.61 µs | fastest |
| table of 1000 rows | preact | 2.61 ms | 2.61 ms | 0.0 % | 2.61 ms | 2.69x slower |
| 100 products, 5 components each | @c9up/aurora | 208.84 µs | 207.86 µs | 0.5 % | 208.35 µs | fastest |
| 100 products, 5 components each | solid-js | 343.32 µs | 343.49 µs | 0.1 % | 343.41 µs | 1.65x slower |
| 100 products, 5 components each | preact | 596.04 µs | 569.31 µs | 4.7 % | 582.68 µs | 2.80x slower |

Cases where the `@c9up` package is slower: table of 1000 rows (1.28x slower). Cases where the `@c9up` package is faster: one card; 100 products, 5 components each.
<!-- /table:ssr -->

`@c9up/aurora` 0.1.57, same order: 10.60 µs, 10.93 ms, 2.56 ms.

### Signals

Suite `signals`, against `solid-js` and `@preact/signals-core`: signals, computed values and effects alone, without a page.

```bash
taskset -c 2 npm run bench -- signals --samples 40 --max-load 2
```

<!-- table:signals -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| create and read 1000 signals | @c9up/aurora | 996.33 µs | 1.05 ms | 5.3 % | 1.02 ms | 1.94x slower |
| create and read 1000 signals | solid-js | 512.17 µs | 540.31 µs | 5.5 % | 526.24 µs | fastest |
| create and read 1000 signals | @preact/signals-core | 906.02 µs | 951.14 µs | 5.0 % | 928.58 µs | 1.76x slower |
| start and end 1000 effects on one signal | @c9up/aurora | 155.63 µs | 184.04 µs | 18.3 % | 169.83 µs | 1.29x slower |
| start and end 1000 effects on one signal | solid-js | 207.01 µs | 212.65 µs | 2.7 % | 209.83 µs | 1.60x slower |
| start and end 1000 effects on one signal | @preact/signals-core | 117.34 µs | 145.21 µs | 23.8 % | 131.27 µs | fastest |
| write a signal read by 1000 effects | @c9up/aurora | 140.39 µs | 147.04 µs | 4.7 % | 143.72 µs | 2.63x slower |
| write a signal read by 1000 effects | solid-js | 159.48 µs | 160.71 µs | 0.8 % | 160.09 µs | 2.93x slower |
| write a signal read by 1000 effects | @preact/signals-core | 52.77 µs | 56.50 µs | 7.1 % | 54.64 µs | fastest |
| write one of 1000 signals, one effect each | @c9up/aurora | 210 ns | 244 ns | 15.9 % | 227 ns | 2.25x slower |
| write one of 1000 signals, one effect each | solid-js | 428 ns | 397 ns | 7.8 % | 413 ns | 4.10x slower |
| write one of 1000 signals, one effect each | @preact/signals-core | 101 ns | 100 ns | 0.5 % | 101 ns | fastest |
| write through a chain of 50 memos | @c9up/aurora | 7.29 µs | 7.27 µs | 0.3 % | 7.28 µs | 2.49x slower |
| write through a chain of 50 memos | solid-js | 13.55 µs | 14.18 µs | 4.6 % | 13.86 µs | 4.75x slower |
| write through a chain of 50 memos | @preact/signals-core | 3.10 µs | 2.74 µs | 13.0 % | 2.92 µs | fastest |
| write through 100 memos joined into one | @c9up/aurora | 19.06 µs | 19.07 µs | 0.1 % | 19.07 µs | 2.10x slower |
| write through 100 memos joined into one | solid-js | 30.76 µs | 33.24 µs | 8.1 % | 32.00 µs | 3.53x slower |
| write through 100 memos joined into one | @preact/signals-core | 9.07 µs | 9.05 µs | 0.2 % | 9.06 µs | fastest |

Cases where the `@c9up` package is slower: create and read 1000 signals (1.94x slower); start and end 1000 effects on one signal (1.29x slower); write a signal read by 1000 effects (2.63x slower); write one of 1000 signals, one effect each (2.25x slower); write through a chain of 50 memos (2.49x slower); write through 100 memos joined into one (2.10x slower). Cases where the `@c9up` package is faster: none.
<!-- /table:signals -->

`@c9up/aurora` 0.1.57, same order: 2.52 ms, 477.20 µs, 223.96 µs, 400 ns, 12.85 µs, 34.04 µs.

Above the 15 % tolerance between the two passes, so approximate: "start and end 1000 effects on one signal", @c9up/aurora (18.3 %); "start and end 1000 effects on one signal", @preact/signals-core (23.8 %); "write one of 1000 signals, one effect each", @c9up/aurora (15.9 %). For version 0.1.57, "write one of 1000 signals" is approximate too: its two passes differ by 40.7 %.

### Updating a page

Suite `dom`. A table of 1000 rows in headless Chromium, timed by the page itself. Each operation can be repeated: rows that are removed are put back. The time is that of the script; layout and painting are not in it.

```bash
taskset -c 2 npm run bench -- dom --samples 40 --max-load 2
```

<!-- table:dom -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| clear 1000 rows, then create 1000 | @c9up/aurora | 16.80 ms | 16.60 ms | 1.2 % | 16.70 ms | 1.90x slower |
| clear 1000 rows, then create 1000 | solid-js | 8.95 ms | 8.60 ms | 4.1 % | 8.78 ms | fastest |
| clear 1000 rows, then create 1000 | preact | 30.40 ms | 29.65 ms | 2.5 % | 30.02 ms | 3.42x slower |
| append 1000 rows, then remove them | @c9up/aurora | 12.90 ms | 12.70 ms | 1.6 % | 12.80 ms | 2.09x slower |
| append 1000 rows, then remove them | solid-js | 6.20 ms | 6.03 ms | 2.8 % | 6.12 ms | fastest |
| append 1000 rows, then remove them | preact | 26.80 ms | 26.10 ms | 2.7 % | 26.45 ms | 4.32x slower |
| change 100 labels | @c9up/aurora | 70.80 µs | 71.38 µs | 0.8 % | 71.09 µs | fastest |
| change 100 labels | solid-js | 97.58 µs | 112.78 µs | 15.6 % | 105.18 µs | 1.48x slower |
| change 100 labels | preact | 826.32 µs | 790.91 µs | 4.5 % | 808.61 µs | 11.37x slower |
| swap two rows | @c9up/aurora | 407.14 µs | 383.65 µs | 6.1 % | 395.40 µs | 3.24x slower |
| swap two rows | solid-js | 121.34 µs | 122.56 µs | 1.0 % | 121.95 µs | fastest |
| swap two rows | preact | 348.15 µs | 344.07 µs | 1.2 % | 346.11 µs | 2.84x slower |
| remove a row, then put it back | @c9up/aurora | 213.27 µs | 220.53 µs | 3.4 % | 216.90 µs | 1.90x slower |
| remove a row, then put it back | solid-js | 113.98 µs | 114.09 µs | 0.1 % | 114.03 µs | fastest |
| remove a row, then put it back | preact | 672.41 µs | 656.45 µs | 2.4 % | 664.43 µs | 5.83x slower |
| reverse the rows | @c9up/aurora | 2.21 ms | 2.17 ms | 1.7 % | 2.19 ms | 1.13x slower |
| reverse the rows | solid-js | 1.96 ms | 1.92 ms | 1.7 % | 1.94 ms | fastest |
| reverse the rows | preact | 6.27 ms | 6.37 ms | 1.6 % | 6.32 ms | 3.26x slower |
| select a row | @c9up/aurora | 180.58 µs | 174.51 µs | 3.5 % | 177.55 µs | fastest |
| select a row | solid-js | 257.69 µs | 254.43 µs | 1.3 % | 256.06 µs | 1.44x slower |
| select a row | preact | 319.05 µs | 303.03 µs | 5.3 % | 311.04 µs | 1.75x slower |

Cases where the `@c9up` package is slower: clear 1000 rows, then create 1000 (1.90x slower); append 1000 rows, then remove them (2.09x slower); swap two rows (3.24x slower); remove a row, then put it back (1.90x slower); reverse the rows (1.13x slower). Cases where the `@c9up` package is faster: change 100 labels; select a row.
<!-- /table:dom -->

`@c9up/aurora` 0.1.57, same order: 43.63 ms, 37.20 ms, 102.03 µs, 3.49 ms, 708.04 µs, 3.58 ms, 489.78 µs.

Just above the 15 % tolerance between the two passes, so approximate: "change 100 labels", solid-js (15.6 %).

### Taking over a page from the server

Suite `hydrate`. The page rendered by the server is already in headless Chromium; the time is that of the call that makes it interactive. The suite checks first that the elements of the server are kept and that a click answers.

```bash
taskset -c 2 npm run bench -- hydrate --samples 40 --max-load 2
```

<!-- table:hydrate -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| table of 1000 rows | @c9up/aurora | 15.25 ms | 12.60 ms | 21.0 % | 13.92 ms | 2.01x slower |
| table of 1000 rows | solid-js | 6.83 ms | 7.02 ms | 2.7 % | 6.93 ms | fastest |
| table of 1000 rows | preact | 23.30 ms | 22.90 ms | 1.7 % | 23.10 ms | 3.34x slower |
| 100 products, 5 components each | @c9up/aurora | 1.39 ms | 1.36 ms | 2.1 % | 1.37 ms | fastest |
| 100 products, 5 components each | solid-js | 1.89 ms | 1.97 ms | 4.1 % | 1.93 ms | 1.41x slower |
| 100 products, 5 components each | preact | 3.35 ms | 3.34 ms | 0.2 % | 3.35 ms | 2.44x slower |

Cases where the `@c9up` package is slower: table of 1000 rows (2.01x slower). Cases where the `@c9up` package is faster: 100 products, 5 components each.
<!-- /table:hydrate -->

`@c9up/aurora` 0.1.57, same order: 34.75 ms, 4.43 ms.

Above the 15 % tolerance between the two passes, so approximate: "table of 1000 rows", @c9up/aurora (21.0 %).

### Weight and memory

Not a duration: what the table of the `dom` suite costs the browser. The weight is that of the page's only script, bundled for production, the few lines of the table included. The memory is the JavaScript heap: what each of 10,000 rows keeps once shown, and what creating a row allocates, most of it freed later. The elements themselves, the same for the three libraries, and the data of the rows are not counted. Median of five pages.

```bash
taskset -c 2 npm run footprint -- --out results/footprint
```

| Library | Minified | gzip | brotli | Held per row | Allocated per row |
|---|---:|---:|---:|---:|---:|
| @c9up/aurora | 58.2 kB | 20.8 kB | 18.7 kB | 1432 B | 2241 B |
| @c9up/aurora 0.1.57 | 88.3 kB | 29.7 kB | 26.4 kB | 2653 B | 5885 B |
| solid-js | 15.5 kB | 6.3 kB | 5.7 kB | 955 B | 1478 B |
| preact | 12.0 kB | 5.2 kB | 4.8 kB | 1576 B | 2610 B |

aurora has no compiler: the code that reads templates, and the checks that keep a value from becoming markup, are in the page. Loaded without a bundler, as aurora allows, a page downloads whole modules and weighs more than this.

## Pairs not measured

Pairs skipped on purpose, with the reason:

- `@c9up/bay` and `@adonisjs/queue` (`@boringnode/queue`): a job's latency is the polling interval of the worker, not library CPU. A micro task would measure a timer.
- `@c9up/rover` and `@adonisjs/mail`: both send through nodemailer; the cost is the SMTP transport. A send with a fake transport would measure only message building.
- `@c9up/quasar` and `@adonisjs/redis`: both use ioredis 6; the time is the network round trip to a Valkey server.
- `@c9up/relay` and `@adonisjs/transmit`, `@c9up/transit` and `@adonisjs/ally`, `@c9up/warden` and `@adonisjs/auth`: their AdonisJS counterparts only run inside an HTTP request. They belong to HTTP suites, not to a micro suite. No HTTP suite of this kind is measured yet.

The other published `@c9up` packages have no AdonisJS counterpart (see the matrix of the interop work), so they have no pair here, apart from the suites above.
