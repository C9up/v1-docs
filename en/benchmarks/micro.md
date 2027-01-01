# Micro-benchmarks

Fifteen pairs, then five suites against the usual Node libraries and four against Solid and Preact. In each pair, one `@c9up` package is measured against the AdonisJS package that does the same job, or against the library that package is built on, on the same input, with the same expected result. The protocol and the machine are on the [overview](/en/benchmarks/).

The tables are generated from the committed summary, `labs/benchmarks/results/iapod/SUMMARY.md` (`results/iapod-78-26-release/SUMMARY.md` for the database, `results/iapod-78-15/SUMMARY.md` for images and PDF, `results/iapod-78-16/SUMMARY.md` for aurora, `results/iapod-78-17/SUMMARY.md` for inker, `results/iapod-78-21/SUMMARY.md` for logging, metrics, tokens, queues and server-sent events, `results/iapod-78-22/SUMMARY.md` for Inertia pages), which is built from the two raw result files of each suite. Columns: **Pass A** and **Pass B** are the medians of the two passes (time per operation); **Gap** is the difference between the two passes; **Mean** is the mean of the two medians, which the ratio uses; **Result** gives each row's direction against the fastest row of its case.

Unfavourable results are in the tables, with the same weight as the others. Under each table, a line lists the cases where the `@c9up` package is slower and the cases where it is faster.

## Reproducing a suite

On iapod, `scripts/run-micro-on-host.sh iapod 100` runs the twenty-four suites, two passes each, under the host's shared lock. For one suite, the same single run is:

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
| find one row by primary key | @c9up/atlas | 512.02 µs | 510.80 µs | 0.2 % | 511.41 µs | fastest |
| find one row by primary key | @adonisjs/lucid | 833.34 µs | 836.30 µs | 0.4 % | 834.82 µs | 1.63x slower |
| where + order + limit 50 (indexed filter, models hydrated) | @c9up/atlas | 3.00 ms | 2.94 ms | 2.0 % | 2.97 ms | fastest |
| where + order + limit 50 (indexed filter, models hydrated) | @adonisjs/lucid | 4.73 ms | 4.78 ms | 1.0 % | 4.75 ms | 1.60x slower |
| joined query (posts INNER JOIN authors), 50 rows | @c9up/atlas | 3.17 ms | 3.10 ms | 2.2 % | 3.14 ms | fastest |
| joined query (posts INNER JOIN authors), 50 rows | @adonisjs/lucid | 3.41 ms | 3.34 ms | 2.0 % | 3.38 ms | 1.08x slower |
| relation: 50 posts with preload(author) | @c9up/atlas | 4.28 ms | 4.30 ms | 0.5 % | 4.29 ms | fastest |
| relation: 50 posts with preload(author) | @adonisjs/lucid | 7.87 ms | 7.82 ms | 0.6 % | 7.84 ms | 1.83x slower |
| relation: 10 authors with preload(posts), 1000 posts | @c9up/atlas | 5.71 ms | 5.63 ms | 1.4 % | 5.67 ms | fastest |
| relation: 10 authors with preload(posts), 1000 posts | @adonisjs/lucid | 17.06 ms | 17.14 ms | 0.5 % | 17.10 ms | 3.02x slower |
| update one row (find, set, save) | @c9up/atlas | 8.32 ms | 8.33 ms | 0.2 % | 8.32 ms | fastest |
| update one row (find, set, save) | @adonisjs/lucid | 8.36 ms | 8.36 ms | 0.0 % | 8.36 ms | 1.00x slower |
| insert one row, then delete it | @c9up/atlas | 16.64 ms | 16.64 ms | 0.0 % | 16.64 ms | fastest |
| insert one row, then delete it | @adonisjs/lucid | 16.70 ms | 16.70 ms | 0.0 % | 16.70 ms | 1.00x slower |

Cases where the `@c9up` package is slower: none. Cases where it is faster: find one row by primary key; where + order + limit 50 (indexed filter, models hydrated); joined query (posts INNER JOIN authors), 50 rows; relation: 50 posts with preload(author); relation: 10 authors with preload(posts), 1000 posts; update one row (find, set, save); insert one row, then delete it. The gap on the update and on the insert and delete is under 1 %: PostgreSQL takes nearly all of that time.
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

Suite `logger`. JSON lines written to an in-memory sink, both at level info. Tasks: one info line with a message, one with a structured object, one from a child logger with bindings, three with `redact` paths (all present in the object, none present, and paths with wildcards), and 100 debug calls below the level (dropped). `@adonisjs/logger` is pino 10.4.0.

::: info Measured before the release
This table measures the sources of 0.1.23, before its release. The numbers of the version before, 0.1.22, are given under it.
:::

```bash
taskset -c 2 npm run bench -- logger --samples 40 --max-load 2
```

<!-- table:logger -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| info line, message only | @c9up/spectrum | 305 ns | 303 ns | 0.7 % | 304 ns | fastest |
| info line, message only | @adonisjs/logger | 449 ns | 454 ns | 1.1 % | 451 ns | 1.49x slower |
| info line with a structured object | @c9up/spectrum | 1.10 µs | 1.03 µs | 7.3 % | 1.06 µs | fastest |
| info line with a structured object | @adonisjs/logger | 1.49 µs | 1.40 µs | 6.4 % | 1.45 µs | 1.36x slower |
| line from a child logger with bindings | @c9up/spectrum | 488 ns | 476 ns | 2.6 % | 482 ns | fastest |
| line from a child logger with bindings | @adonisjs/logger | 640 ns | 639 ns | 0.1 % | 640 ns | 1.33x slower |
| redaction: 3 paths, all of them present | @c9up/spectrum | 2.35 µs | 2.25 µs | 4.5 % | 2.30 µs | fastest |
| redaction: 3 paths, all of them present | @adonisjs/logger | 5.07 µs | 4.41 µs | 15.1 % | 4.74 µs | 2.06x slower |
| redaction: 3 paths, none of them present | @c9up/spectrum | 1.12 µs | 1.15 µs | 2.9 % | 1.13 µs | fastest |
| redaction: 3 paths, none of them present | @adonisjs/logger | 1.70 µs | 1.62 µs | 4.8 % | 1.66 µs | 1.46x slower |
| redaction: 2 paths with wildcards | @c9up/spectrum | 3.66 µs | 3.31 µs | 10.7 % | 3.49 µs | fastest |
| redaction: 2 paths with wildcards | @adonisjs/logger | 5.49 µs | 5.51 µs | 0.3 % | 5.50 µs | 1.58x slower |
| 100 debug calls below the level (dropped) | @c9up/spectrum | 1.94 µs | 1.94 µs | 0.2 % | 1.94 µs | 1.05x slower |
| 100 debug calls below the level (dropped) | @adonisjs/logger | 1.84 µs | 1.84 µs | 0.2 % | 1.84 µs | fastest |

Cases where the `@c9up` package is slower: 100 debug calls below the level (dropped) (1.05x slower). Cases where the `@c9up` package is faster: info line, message only; info line with a structured object; line from a child logger with bindings; redaction: 3 paths, all of them present; redaction: 3 paths, none of them present; redaction: 2 paths with wildcards.
<!-- /table:logger -->

Above the 15 % tolerance, so approximate: redaction: 3 paths, all of them present, @adonisjs/logger: 15.1 %.

`@c9up/spectrum` 0.1.22, same order: 10.17 µs, 14.17 µs, 11.47 µs, 27.38 µs, 15.69 µs, 24.13 µs, 3.07 µs.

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

::: info Measured before the release
This table measures the sources of 0.1.27, before its release. The numbers of the version before, 0.1.26, are given under it. A template registered in memory or rendered from a string is not compiled, so it does not gain as much.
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

## Metrics: `@c9up/parsec` vs `prom-client`

Suite `metrics`. The Prometheus format, with the same three labels and the same eleven buckets on both sides. Tasks: count 40 requests, each with its own labels; time 40 requests in a histogram; and write the page that Prometheus reads, for 40 routes then for 1000, a counter and a histogram each. The suite checks first that both pages hold the same lines. `prom-client` 15.1.3 is marked deprecated on npm; it is still the library most Node applications use for this.

::: info Measured before the release
This table measures the sources of 0.1.8, before its release. The numbers of the version before, 0.1.7, are given under it.
:::

```bash
taskset -c 2 npm run bench -- metrics --samples 40 --max-load 2
```

<!-- table:metrics -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| count 40 requests, 3 labels | @c9up/parsec | 4.77 µs | 4.75 µs | 0.3 % | 4.76 µs | fastest |
| count 40 requests, 3 labels | prom-client | 13.82 µs | 13.80 µs | 0.1 % | 13.81 µs | 2.90x slower |
| time 40 requests in a histogram, 3 labels | @c9up/parsec | 5.30 µs | 5.69 µs | 7.4 % | 5.50 µs | fastest |
| time 40 requests in a histogram, 3 labels | prom-client | 26.43 µs | 26.49 µs | 0.2 % | 26.46 µs | 4.81x slower |
| metrics page, 40 routes | @c9up/parsec | 153.30 µs | 152.24 µs | 0.7 % | 152.77 µs | fastest |
| metrics page, 40 routes | prom-client | 611.82 µs | 582.32 µs | 5.1 % | 597.07 µs | 3.91x slower |
| metrics page, 1000 routes | @c9up/parsec | 4.94 ms | 4.80 ms | 2.8 % | 4.87 ms | fastest |
| metrics page, 1000 routes | prom-client | 17.22 ms | 17.26 ms | 0.3 % | 17.24 ms | 3.54x slower |

Cases where the `@c9up` package is slower: none. Cases where the `@c9up` package is faster: count 40 requests, 3 labels; time 40 requests in a histogram, 3 labels; metrics page, 40 routes; metrics page, 1000 routes.
<!-- /table:metrics -->

`@c9up/parsec` 0.1.7, same order: 26.31 µs, 28.54 µs, 1.55 ms, 41.37 ms.

Each series now takes about 450 bytes in the table that finds it, instead of about 200: the memory paid for not building a text key at every measurement.

## Tokens: `@c9up/warden` vs `fast-jwt`, `jsonwebtoken` and `jose`

Suite `tokens`. A JWT signed with HS256: check one, then sign one. `@c9up/warden` also loads the user of the token, here from memory. Caches of checked tokens, which `fast-jwt` offers as an option, are off. The published version, 0.2.9, is measured.

```bash
taskset -c 2 npm run bench -- tokens --samples 40 --max-load 2
```

<!-- table:tokens -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| check a token | @c9up/warden | 7.98 µs | 8.07 µs | 1.1 % | 8.03 µs | fastest |
| check a token | fast-jwt | 18.12 µs | 18.41 µs | 1.6 % | 18.27 µs | 2.27x slower |
| check a token | jsonwebtoken | 76.85 µs | 76.35 µs | 0.6 % | 76.60 µs | 9.54x slower |
| check a token | jose | 102.69 µs | 102.50 µs | 0.2 % | 102.60 µs | 12.78x slower |
| sign a token | @c9up/warden | 6.28 µs | 6.30 µs | 0.4 % | 6.29 µs | fastest |
| sign a token | fast-jwt | 11.19 µs | 11.52 µs | 3.0 % | 11.36 µs | 1.81x slower |
| sign a token | jsonwebtoken | 65.02 µs | 65.59 µs | 0.9 % | 65.31 µs | 10.38x slower |
| sign a token | jose | 102.42 µs | 102.86 µs | 0.4 % | 102.64 µs | 16.31x slower |

Cases where the `@c9up` package is slower: none. Cases where the `@c9up` package is faster: check a token; sign a token.
<!-- /table:tokens -->

## Queues: `@c9up/bay` vs `@boringnode/queue`

Suite `queue`. `@boringnode/queue` is the engine of `@adonisjs/queue`. Jobs are queued in memory, then taken and completed one by one, in order; no worker and no polling interval are involved. The memory driver is the one for development and tests. The Redis drivers are not in this suite.

::: info Measured before the release
This table measures the sources of 0.2.10, before its release. The numbers of the version before, 0.2.9, are given under it.
:::

```bash
taskset -c 2 npm run bench -- queue --samples 40 --max-load 2
```

<!-- table:queue -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| queue 100 jobs, then run them all | @c9up/bay | 253.20 µs | 250.70 µs | 1.0 % | 251.95 µs | fastest |
| queue 100 jobs, then run them all | @boringnode/queue | 329.82 µs | 336.40 µs | 2.0 % | 333.11 µs | 1.32x slower |
| queue 1000 jobs, then run them all | @c9up/bay | 2.48 ms | 2.44 ms | 1.6 % | 2.46 ms | fastest |
| queue 1000 jobs, then run them all | @boringnode/queue | 4.35 ms | 4.44 ms | 2.1 % | 4.40 ms | 1.79x slower |
| queue 5000 jobs, then run them all | @c9up/bay | 13.03 ms | 12.88 ms | 1.2 % | 12.95 ms | fastest |
| queue 5000 jobs, then run them all | @boringnode/queue | 56.89 ms | 57.45 ms | 1.0 % | 57.17 ms | 4.41x slower |

Cases where the `@c9up` package is slower: none. Cases where the `@c9up` package is faster: queue 100 jobs, then run them all; queue 1000 jobs, then run them all; queue 5000 jobs, then run them all.
<!-- /table:queue -->

`@c9up/bay` 0.2.9, same order: 280.42 µs, 4.65 ms, 70.34 ms.

## Server-sent events: `@c9up/relay` vs `@boringnode/transmit`

Suite `broadcast`. `@boringnode/transmit` is the engine of `@adonisjs/transmit`. One event is sent to every open stream, over real sockets; the clients live in another process, on other CPUs. Two times are given: until the last client has read the event, and the CPU time spent by the server, on all its threads.

::: info Measured before the release
This table measures `@c9up/relay` 0.1.30 on the sources of `@c9up/ream` 0.2.36, before its release. The numbers on `@c9up/ream` 0.2.35 are given under it.
:::

```bash
taskset -c 2 npm run bench -- broadcast --samples 40 --max-load 2
```

<!-- table:broadcast -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| 200 B to 1 client, until all have it | @c9up/relay | 87.10 µs | 171.58 µs | 97.0 % | 129.34 µs | 1.41x slower |
| 200 B to 1 client, until all have it | @boringnode/transmit | 75.59 µs | 108.20 µs | 43.1 % | 91.90 µs | fastest |
| 200 B to 1 client, CPU time of the server | @c9up/relay | 54.68 µs | 55.83 µs | 2.1 % | 55.25 µs | 1.12x slower |
| 200 B to 1 client, CPU time of the server | @boringnode/transmit | 48.99 µs | 49.33 µs | 0.7 % | 49.16 µs | fastest |
| 200 B to 1000 clients, until all have it | @c9up/relay | 21.88 ms | 21.55 ms | 1.5 % | 21.71 ms | 1.06x slower |
| 200 B to 1000 clients, until all have it | @boringnode/transmit | 20.11 ms | 20.70 ms | 2.9 % | 20.40 ms | fastest |
| 200 B to 1000 clients, CPU time of the server | @c9up/relay | 10.93 ms | 11.15 ms | 2.0 % | 11.04 ms | fastest |
| 200 B to 1000 clients, CPU time of the server | @boringnode/transmit | 15.84 ms | 15.64 ms | 1.3 % | 15.74 ms | 1.43x slower |
| 20 kB to 1000 clients, until all have it | @c9up/relay | 49.36 ms | 49.60 ms | 0.5 % | 49.48 ms | fastest |
| 20 kB to 1000 clients, until all have it | @boringnode/transmit | 72.48 ms | 72.32 ms | 0.2 % | 72.40 ms | 1.46x slower |
| 20 kB to 1000 clients, CPU time of the server | @c9up/relay | 44.23 ms | 44.31 ms | 0.2 % | 44.27 ms | fastest |
| 20 kB to 1000 clients, CPU time of the server | @boringnode/transmit | 67.38 ms | 67.53 ms | 0.2 % | 67.46 ms | 1.52x slower |

Cases where the `@c9up` package is slower: 200 B to 1 client, until all have it (1.41x slower); 200 B to 1 client, CPU time of the server (1.12x slower); 200 B to 1000 clients, until all have it (1.06x slower). Cases where the `@c9up` package is faster: 200 B to 1000 clients, CPU time of the server; 20 kB to 1000 clients, until all have it; 20 kB to 1000 clients, CPU time of the server.
<!-- /table:broadcast -->

Above the 15 % tolerance, so approximate: 200 B to 1 client, until all have it, @c9up/relay: 97.0 %; 200 B to 1 client, until all have it, @boringnode/transmit: 43.1 %.

`@c9up/ream` 0.2.35, same order: 111.90 µs, 105.15 µs, 25.14 ms, 21.60 ms, 67.60 ms, 62.88 ms.

With `@c9up/ream` up to 0.2.35, events sent in a burst, without waiting for each other, could reach a client in the wrong order. Since 0.2.36, the order is kept.

## Inertia pages: `@c9up/photon` vs `@adonisjs/inertia`

Suite `pages`. The server side of an Inertia visit, without rendering the component on the server. Tasks: the JSON of a visit and the whole HTML document of a first load, for a small page and for a page with 100 rows. Both answer the way an application does, from the request to the text (`render`); before, the JSON tasks called the function that only builds the page object. Both read the manifest of the same production build of 60 pages; `@adonisjs/inertia` renders its document with Edge and `@adonisjs/vite`. The suite checks first that the browser gets the same component, props, URL and version.

::: info Measured before the release
This table measures the sources of 0.1.30, before its release. The numbers of the version before, 0.1.29, are given under it.
:::

```bash
taskset -c 2 npm run bench -- pages --samples 40 --max-load 2
```

<!-- table:pages -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| small page, JSON of a visit | @c9up/photon | 7.29 µs | 7.35 µs | 0.7 % | 7.32 µs | 1.11x slower |
| small page, JSON of a visit | @adonisjs/inertia | 6.66 µs | 6.54 µs | 1.9 % | 6.60 µs | fastest |
| small page, whole document | @c9up/photon | 13.58 µs | 13.52 µs | 0.5 % | 13.55 µs | fastest |
| small page, whole document | @adonisjs/inertia | 22.98 µs | 23.35 µs | 1.6 % | 23.17 µs | 1.71x slower |
| page with 100 rows, JSON of a visit | @c9up/photon | 19.59 µs | 19.86 µs | 1.3 % | 19.72 µs | 1.03x slower |
| page with 100 rows, JSON of a visit | @adonisjs/inertia | 19.31 µs | 19.17 µs | 0.7 % | 19.24 µs | fastest |
| page with 100 rows, whole document | @c9up/photon | 26.15 µs | 26.47 µs | 1.2 % | 26.31 µs | fastest |
| page with 100 rows, whole document | @adonisjs/inertia | 37.18 µs | 37.73 µs | 1.5 % | 37.45 µs | 1.42x slower |

Cases where the `@c9up` package is slower: small page, JSON of a visit (1.11x slower); page with 100 rows, JSON of a visit (1.03x slower). Cases where the `@c9up` package is faster: small page, whole document; page with 100 rows, whole document.
<!-- /table:pages -->

`@c9up/photon` 0.1.29, same order: 14.68 µs, 107.73 µs, 81.09 µs, 171.19 µs.

`@c9up/photon` no longer copies the props before it writes them as JSON. It still does when a server component or a root view reads the page: these two cases are not in this suite.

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

::: info Measured before the release
This table and the next one measure the sources of `@c9up/prism` 0.1.10 and `@c9up/vellum` 0.1.12, before their release, built on Debian 12. The published linux-x64 binaries of the versions before, `@c9up/prism` 0.1.9 and `@c9up/vellum` 0.1.11, need glibc 2.43 and do not load on this machine. The sources of those versions, built the same way, are given under each table.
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

::: info Measured before the release
These four tables measure the sources of 0.1.58, before its release. The numbers of the version before, 0.1.57, are given under each table.
:::

### Server rendering

Suite `ssr`. One product card, a table of 1000 rows, and 100 products made of five components each. The three libraries give the same page, apart from the marks each one adds for hydration, and the time includes turning it into the bytes a server sends.

```bash
taskset -c 2 npm run bench -- ssr --samples 40 --max-load 2
```

<!-- table:ssr -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| one card | @c9up/aurora | 1.79 µs | 1.76 µs | 1.7 % | 1.77 µs | fastest |
| one card | solid-js | 3.36 µs | 3.51 µs | 4.4 % | 3.44 µs | 1.94x slower |
| one card | preact | 4.33 µs | 4.44 µs | 2.6 % | 4.39 µs | 2.48x slower |
| table of 1000 rows | @c9up/aurora | 1.24 ms | 1.24 ms | 0.0 % | 1.24 ms | 1.25x slower |
| table of 1000 rows | solid-js | 994.33 µs | 994.55 µs | 0.0 % | 994.44 µs | fastest |
| table of 1000 rows | preact | 2.62 ms | 2.59 ms | 1.2 % | 2.60 ms | 2.62x slower |
| 100 products, 5 components each | @c9up/aurora | 207.55 µs | 209.75 µs | 1.1 % | 208.65 µs | fastest |
| 100 products, 5 components each | solid-js | 355.59 µs | 350.46 µs | 1.5 % | 353.03 µs | 1.69x slower |
| 100 products, 5 components each | preact | 569.27 µs | 569.13 µs | 0.0 % | 569.20 µs | 2.73x slower |

Cases where the `@c9up` package is slower: table of 1000 rows (1.25x slower). Cases where the `@c9up` package is faster: one card; 100 products, 5 components each.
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
| create and read 1000 signals | @c9up/aurora | 949.25 µs | 1.03 ms | 8.6 % | 989.99 µs | 1.73x slower |
| create and read 1000 signals | solid-js | 530.08 µs | 615.18 µs | 16.1 % | 572.63 µs | fastest |
| create and read 1000 signals | @preact/signals-core | 948.79 µs | 948.21 µs | 0.1 % | 948.50 µs | 1.66x slower |
| start and end 1000 effects on one signal | @c9up/aurora | 159.45 µs | 137.34 µs | 16.1 % | 148.40 µs | 1.08x slower |
| start and end 1000 effects on one signal | solid-js | 231.66 µs | 202.38 µs | 14.5 % | 217.02 µs | 1.58x slower |
| start and end 1000 effects on one signal | @preact/signals-core | 157.08 µs | 117.80 µs | 33.3 % | 137.44 µs | fastest |
| write a signal read by 1000 effects | @c9up/aurora | 103.81 µs | 129.90 µs | 25.1 % | 116.85 µs | 2.22x slower |
| write a signal read by 1000 effects | solid-js | 160.70 µs | 188.02 µs | 17.0 % | 174.36 µs | 3.32x slower |
| write a signal read by 1000 effects | @preact/signals-core | 52.76 µs | 52.35 µs | 0.8 % | 52.56 µs | fastest |
| write one of 1000 signals, one effect each | @c9up/aurora | 167 ns | 192 ns | 14.6 % | 180 ns | 1.79x slower |
| write one of 1000 signals, one effect each | solid-js | 456 ns | 464 ns | 1.7 % | 460 ns | 4.58x slower |
| write one of 1000 signals, one effect each | @preact/signals-core | 104 ns | 97 ns | 6.3 % | 101 ns | fastest |
| write through a chain of 50 memos | @c9up/aurora | 5.84 µs | 7.76 µs | 33.0 % | 6.80 µs | 2.37x slower |
| write through a chain of 50 memos | solid-js | 14.17 µs | 14.59 µs | 3.0 % | 14.38 µs | 5.02x slower |
| write through a chain of 50 memos | @preact/signals-core | 2.96 µs | 2.76 µs | 7.2 % | 2.86 µs | fastest |
| write through 100 memos joined into one | @c9up/aurora | 14.57 µs | 18.36 µs | 26.0 % | 16.46 µs | 1.91x slower |
| write through 100 memos joined into one | solid-js | 31.79 µs | 34.42 µs | 8.3 % | 33.10 µs | 3.84x slower |
| write through 100 memos joined into one | @preact/signals-core | 8.41 µs | 8.81 µs | 4.7 % | 8.61 µs | fastest |

Cases where the `@c9up` package is slower: create and read 1000 signals (1.73x slower); start and end 1000 effects on one signal (1.08x slower); write a signal read by 1000 effects (2.22x slower); write one of 1000 signals, one effect each (1.79x slower); write through a chain of 50 memos (2.37x slower); write through 100 memos joined into one (1.91x slower). Cases where the `@c9up` package is faster: none.
<!-- /table:signals -->

`@c9up/aurora` 0.1.57, same order: 2.52 ms, 477.20 µs, 223.96 µs, 400 ns, 12.85 µs, 34.04 µs.

Above the 15 % tolerance between the two passes, so approximate: "create and read 1000 signals", solid-js (16.1 %); "start and end 1000 effects on one signal", @c9up/aurora (16.1 %); "start and end 1000 effects on one signal", @preact/signals-core (33.3 %); "write a signal read by 1000 effects", @c9up/aurora (25.1 %); "write a signal read by 1000 effects", solid-js (17.0 %); "write through a chain of 50 memos", @c9up/aurora (33.0 %); "write through 100 memos joined into one", @c9up/aurora (26.0 %). For version 0.1.57, "write one of 1000 signals" is approximate too: its two passes differ by 40.7 %.

### Updating a page

Suite `dom`. A table of 1000 rows in headless Chromium, timed by the page itself. Each operation can be repeated: rows that are removed are put back. The time is that of the script; layout and painting are not in it.

```bash
taskset -c 2 npm run bench -- dom --samples 40 --max-load 2
```

<!-- table:dom -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| clear 1000 rows, then create 1000 | @c9up/aurora | 15.90 ms | 16.15 ms | 1.6 % | 16.02 ms | 1.78x slower |
| clear 1000 rows, then create 1000 | solid-js | 8.97 ms | 9.07 ms | 1.1 % | 9.02 ms | fastest |
| clear 1000 rows, then create 1000 | preact | 29.30 ms | 29.40 ms | 0.3 % | 29.35 ms | 3.25x slower |
| append 1000 rows, then remove them | @c9up/aurora | 12.02 ms | 12.05 ms | 0.2 % | 12.04 ms | 1.95x slower |
| append 1000 rows, then remove them | solid-js | 6.07 ms | 6.28 ms | 3.6 % | 6.18 ms | fastest |
| append 1000 rows, then remove them | preact | 25.55 ms | 25.80 ms | 1.0 % | 25.67 ms | 4.16x slower |
| change 100 labels | @c9up/aurora | 71.80 µs | 71.14 µs | 0.9 % | 71.47 µs | fastest |
| change 100 labels | solid-js | 98.02 µs | 97.86 µs | 0.2 % | 97.94 µs | 1.37x slower |
| change 100 labels | preact | 802.17 µs | 880.00 µs | 9.7 % | 841.09 µs | 11.77x slower |
| swap two rows | @c9up/aurora | 133.77 µs | 143.00 µs | 6.9 % | 138.39 µs | 1.14x slower |
| swap two rows | solid-js | 120.48 µs | 122.01 µs | 1.3 % | 121.25 µs | fastest |
| swap two rows | preact | 365.00 µs | 333.33 µs | 9.5 % | 349.17 µs | 2.88x slower |
| remove a row, then put it back | @c9up/aurora | 211.00 µs | 209.41 µs | 0.8 % | 210.20 µs | 1.85x slower |
| remove a row, then put it back | solid-js | 113.66 µs | 113.51 µs | 0.1 % | 113.59 µs | fastest |
| remove a row, then put it back | preact | 645.16 µs | 653.23 µs | 1.3 % | 649.19 µs | 5.72x slower |
| reverse the rows | @c9up/aurora | 2.00 ms | 2.01 ms | 0.6 % | 2.01 ms | fastest |
| reverse the rows | solid-js | 2.13 ms | 1.99 ms | 7.0 % | 2.06 ms | 1.03x slower |
| reverse the rows | preact | 6.27 ms | 6.47 ms | 3.2 % | 6.37 ms | 3.17x slower |
| select a row | @c9up/aurora | 185.71 µs | 178.33 µs | 4.1 % | 182.02 µs | fastest |
| select a row | solid-js | 261.04 µs | 266.67 µs | 2.2 % | 263.85 µs | 1.45x slower |
| select a row | preact | 309.23 µs | 309.09 µs | 0.0 % | 309.16 µs | 1.70x slower |

Cases where the `@c9up` package is slower: clear 1000 rows, then create 1000 (1.78x slower); append 1000 rows, then remove them (1.95x slower); swap two rows (1.14x slower); remove a row, then put it back (1.85x slower). Cases where the `@c9up` package is faster: change 100 labels; reverse the rows; select a row.
<!-- /table:dom -->

`@c9up/aurora` 0.1.57, same order: 43.63 ms, 37.20 ms, 102.03 µs, 3.49 ms, 708.04 µs, 3.58 ms, 489.78 µs.

### Taking over a page from the server

Suite `hydrate`. The page rendered by the server is already in headless Chromium; the time is that of the call that makes it interactive. The suite checks first that the elements of the server are kept and that a click answers.

```bash
taskset -c 2 npm run bench -- hydrate --samples 40 --max-load 2
```

<!-- table:hydrate -->
| Case | Library | Pass A | Pass B | Gap | Mean | Result |
|---|---|---:|---:|---:|---:|---|
| table of 1000 rows | @c9up/aurora | 13.00 ms | 14.30 ms | 10.0 % | 13.65 ms | 1.97x slower |
| table of 1000 rows | solid-js | 6.97 ms | 6.92 ms | 0.7 % | 6.94 ms | fastest |
| table of 1000 rows | preact | 21.70 ms | 22.70 ms | 4.6 % | 22.20 ms | 3.20x slower |
| 100 products, 5 components each | @c9up/aurora | 1.36 ms | 1.37 ms | 0.8 % | 1.36 ms | fastest |
| 100 products, 5 components each | solid-js | 1.85 ms | 1.92 ms | 4.0 % | 1.88 ms | 1.38x slower |
| 100 products, 5 components each | preact | 3.20 ms | 3.22 ms | 0.5 % | 3.21 ms | 2.35x slower |

Cases where the `@c9up` package is slower: table of 1000 rows (1.97x slower). Cases where the `@c9up` package is faster: 100 products, 5 components each.
<!-- /table:hydrate -->

`@c9up/aurora` 0.1.57, same order: 34.75 ms, 4.43 ms.

### Weight and memory

Not a duration: what the table of the `dom` suite costs the browser. The weight is that of the page's only script, bundled for production, the few lines of the table included. The memory is the JavaScript heap: what each of 10,000 rows keeps once shown, and what creating a row allocates, most of it freed later. The elements themselves, the same for the three libraries, and the data of the rows are not counted. Median of five pages.

```bash
taskset -c 2 npm run footprint -- --out results/footprint
```

| Library | Minified | gzip | brotli | Held per row | Allocated per row |
|---|---:|---:|---:|---:|---:|
| @c9up/aurora | 58.4 kB | 20.9 kB | 18.8 kB | 1436 B | 2064 B |
| @c9up/aurora 0.1.57 | 88.3 kB | 29.7 kB | 26.4 kB | 2653 B | 5885 B |
| solid-js | 15.5 kB | 6.3 kB | 5.7 kB | 955 B | 1499 B |
| preact | 12.0 kB | 5.2 kB | 4.8 kB | 1576 B | 2620 B |

aurora has no compiler: the code that reads templates, and the checks that keep a value from becoming markup, are in the page. Loaded without a bundler, as aurora allows, a page downloads whole modules and weighs more than this.

## Pairs not measured

Pairs skipped on purpose, with the reason:

- `@c9up/bay` and `@adonisjs/queue` on Redis: the in-memory drivers are compared above; on Redis, most of the time is the round trip to the server.
- `@c9up/rover` and `@adonisjs/mail`: both send through nodemailer; the cost is the SMTP transport. A send with a fake transport would measure only message building.
- `@c9up/quasar` and `@adonisjs/redis`: both use ioredis 6; the time is the network round trip to a Valkey server.
- `@c9up/transit` and `@adonisjs/ally`: the time is spent waiting for the identity provider.
- `@c9up/warden` and `@adonisjs/auth`: `@adonisjs/auth` only runs inside an HTTP request. The tokens of `@c9up/warden` are compared above with the usual Node libraries.

The other published `@c9up` packages have no AdonisJS counterpart (see the matrix of the interop work), so they have no pair here, apart from the suites above.
