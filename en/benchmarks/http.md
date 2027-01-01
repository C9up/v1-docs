# HTTP application

The same small HTTP app is written for Ream, AdonisJS v7, Fastify, Express, NestJS (on Express and on Fastify) and bare `node:http`. All answer the same four endpoints, from the same PostgreSQL 17 table, under the same load. The numbers are requests per second and latency, measured with autocannon.

## The app

| Endpoint | What it does | Response size |
|---|---|---|
| `GET /json` | Returns a small JSON object. No database, no validation. | 17 bytes |
| `POST /validate` | Validates a JSON body with the validator of each app and echoes it back. | 72 bytes |
| `GET /posts/42` | Reads one row by its primary key. | 182 bytes |
| `GET /posts` | Reads 20 rows, `ORDER BY id DESC LIMIT 20`. | 3494 bytes |

Before any load, every endpoint is fetched on every server. The run stops unless the status and the body are byte-identical. Error responses (404, 422) are not compared: each framework answers them in its own shape.

The database is PostgreSQL 17 with a `posts` table of 100 rows (`db/init.sql`). Every app uses a connection pool of at most 10.

## Production mode and stacks

- **Ream** is built with `ream build` and started with `ream start`, which runs `node` on the compiled output. Its server middleware is `@c9up/blackhole` (security headers, CORS settings in `config/blackhole.ts`). Its router middleware is the body parser and `@c9up/blackhole`.
- **AdonisJS** is built with `node ace build` and run with `node bin/server.js` from `build/`, after `npm ci --omit=dev`. Its server middleware is `force_json_response`, `container_bindings` (both written for the test app) and `cors`. Its router middleware is the body parser, `session`, `shield`, the auth initialisation and `silent_auth` (written for the test app).
- **The five others** are built in the node image (`npm ci`, `npm run build`, `npm prune --omit=dev`) and run from the compiled output with `NODE_ENV=production`, set up as each framework's own documentation recommends:

| Server | Validation | Data access | Setup |
|---|---|---|---|
| Fastify | JSON schemas (built-in ajv) | `@fastify/postgres`, raw SQL, no ORM | response schemas, pino at level `warn`, `@fastify/helmet` |
| Express | zod | Prisma with `@prisma/adapter-pg` | Express 5, `helmet`, no request logger |
| NestJS (Express) | `ValidationPipe` with class-validator | TypeORM | default adapter, logger at `error` and `warn`, `helmet` |
| NestJS (Fastify) | the same | the same | the same app on `FastifyAdapter`, `@fastify/helmet` |
| `node:http` | checks written by hand | `pg`, raw SQL | no framework, no security headers: the reference for the ceiling |

Fastify and `node:http` read the database without an ORM. Ream, AdonisJS, Express and NestJS build models or objects through one.

Each server is one process. Ream's native engine adds its own threads inside that process.

The stacks are each framework's defaults or its documented setup. They are not equal: AdonisJS sets a session cookie and an `x-request-id` header on every response, Ream sets a different set of security headers. The differences are listed in each result file. This is the cost of each framework's defaults, not an attempt to make the features equal.

## Protocol

- **Machine.** iapod, the same host as the micro-benchmarks (see the [overview](/en/benchmarks/#machine)). Servers are pinned to CPUs 0, 1, 4 and 5 (two physical cores, both SMT threads), PostgreSQL to CPUs 2 and 6, and the load generator to CPUs 3 and 7. The load generator never shares a physical core with a server or the database. The affinity read from `/proc` is recorded in each result.
- **Memory.** Each container has `--memory 1g` and no swap.
- **Load generator.** autocannon 9.0.0, one process, 64 connections, keep-alive, no pipelining. A control run of a bare `node:http` server returning the same JSON reached about 21 700 requests per second on this setup. The fastest rows below, `node:http` and Ream on `GET /json`, come close to it (20 286 and 17 902), so their distance to the others may be larger than shown. The rows under 14 000 are far from it.
- **Runs.** For each endpoint and each server, the server starts cold, 10 s of load are discarded as warm-up, then 5 runs of 30 s are measured. The server is removed afterwards.
- **Statistic.** Per run: requests per second and the p50 and p99 latency from the autocannon histogram (1 ms resolution). The table shows the median of the five runs for each, and the IQR of the requests per second as a percentage of the median. A run with any error, timeout or non-2xx response fails the whole suite.
- **Software.** Node.js 25.2.1 in the `node:25.2.1` container (glibc), PostgreSQL 17 in the `postgres:17` container, both with a memory limit. Versions of every framework and library are in the version table of the [overview](/en/benchmarks/#versions).

Both passes were run with the same settings. The second pass reused the installed apps.

## Results

Each table is generated from the committed result file of its pass, in `labs/benchmarks/results/iapod-78-26-release/`. Ratios give each row's direction against the fastest row of the same endpoint. Ream was measured on the packages built from the release commits of the versions named in the overview, just before they went to npm.

### Pass 1, 2026-12-31 17:38 UTC

One-minute load average before the pass: 1.24. Command: `npm run bench -- http-app --host iapod --max-load 1.5`.

<!-- table:http-1 -->
| Endpoint | Server | Requests/s | IQR (%) | p50 (ms) | p99 (ms) | Result |
|---|---|---:|---:|---:|---:|---|
| GET /json (plain JSON) | Ream | 17902 | 0.1 | 3.00 | 5.00 | 1.13x slower |
| GET /json (plain JSON) | AdonisJS | 4911 | 0.4 | 12.00 | 25.00 | 4.13x slower |
| GET /json (plain JSON) | Fastify | 11518 | 2.6 | 5.00 | 10.00 | 1.76x slower |
| GET /json (plain JSON) | Express | 11888 | 0.6 | 5.00 | 10.00 | 1.71x slower |
| GET /json (plain JSON) | NestJS (Express) | 8963 | 0.1 | 6.00 | 15.00 | 2.26x slower |
| GET /json (plain JSON) | NestJS (Fastify) | 9807 | 0.4 | 5.00 | 14.00 | 2.07x slower |
| GET /json (plain JSON) | `node:http` | 20286 | 0.6 | 3.00 | 6.00 | fastest |
| POST /validate (validated JSON body) | Ream | 13283 | 1.8 | 4.00 | 6.00 | 1.04x slower |
| POST /validate (validated JSON body) | AdonisJS | 3931 | 0.2 | 15.00 | 31.00 | 3.50x slower |
| POST /validate (validated JSON body) | Fastify | 9258 | 1.3 | 6.00 | 13.00 | 1.49x slower |
| POST /validate (validated JSON body) | Express | 8837 | 0.2 | 7.00 | 14.00 | 1.56x slower |
| POST /validate (validated JSON body) | NestJS (Express) | 5649 | 0.5 | 10.00 | 22.00 | 2.44x slower |
| POST /validate (validated JSON body) | NestJS (Fastify) | 6219 | 0.5 | 9.00 | 21.00 | 2.21x slower |
| POST /validate (validated JSON body) | `node:http` | 13757 | 1.1 | 4.00 | 9.00 | fastest |
| GET /posts/42 (ORM read, one row) | Ream | 7893 | 0.8 | 8.00 | 10.00 | 1.17x slower |
| GET /posts/42 (ORM read, one row) | AdonisJS | 2522 | 0.1 | 25.00 | 27.00 | 3.66x slower |
| GET /posts/42 (ORM read, one row) | Fastify | 6292 | 0.5 | 10.00 | 11.00 | 1.47x slower |
| GET /posts/42 (ORM read, one row) | Express | 3511 | 0.2 | 18.00 | 22.00 | 2.63x slower |
| GET /posts/42 (ORM read, one row) | NestJS (Express) | 3607 | 0.2 | 17.00 | 31.00 | 2.56x slower |
| GET /posts/42 (ORM read, one row) | NestJS (Fastify) | 3862 | 0.2 | 15.00 | 30.00 | 2.39x slower |
| GET /posts/42 (ORM read, one row) | `node:http` | 9237 | 0.4 | 6.00 | 8.00 | fastest |
| GET /posts (ORM read, 20 rows) | Ream | 5622 | 0.8 | 12.00 | 12.00 | 1.37x slower |
| GET /posts (ORM read, 20 rows) | AdonisJS | 1405 | 0.2 | 45.00 | 47.00 | 5.48x slower |
| GET /posts (ORM read, 20 rows) | Fastify | 5393 | 1.6 | 11.00 | 12.00 | 1.43x slower |
| GET /posts (ORM read, 20 rows) | Express | 3347 | 0.2 | 18.00 | 28.00 | 2.30x slower |
| GET /posts (ORM read, 20 rows) | NestJS (Express) | 3167 | 0.4 | 18.00 | 34.00 | 2.43x slower |
| GET /posts (ORM read, 20 rows) | NestJS (Fastify) | 3277 | 0.3 | 17.00 | 35.00 | 2.35x slower |
| GET /posts (ORM read, 20 rows) | `node:http` | 7694 | 8.8 | 8.00 | 9.00 | fastest |
<!-- /table:http-1 -->

### Pass 2, 2026-12-31 19:10 UTC

One-minute load average before the pass: 1.53. Command: `npm run bench -- http-app --host iapod --skip-setup`.

<!-- table:http-2 -->
| Endpoint | Server | Requests/s | IQR (%) | p50 (ms) | p99 (ms) | Result |
|---|---|---:|---:|---:|---:|---|
| GET /json (plain JSON) | Ream | 17463 | 0.6 | 3.00 | 5.00 | 1.16x slower |
| GET /json (plain JSON) | AdonisJS | 4905 | 0.5 | 12.00 | 25.00 | 4.11x slower |
| GET /json (plain JSON) | Fastify | 11405 | 0.8 | 5.00 | 10.00 | 1.77x slower |
| GET /json (plain JSON) | Express | 11867 | 0.8 | 5.00 | 10.00 | 1.70x slower |
| GET /json (plain JSON) | NestJS (Express) | 8910 | 0.5 | 6.00 | 15.00 | 2.27x slower |
| GET /json (plain JSON) | NestJS (Fastify) | 9802 | 0.1 | 5.00 | 14.00 | 2.06x slower |
| GET /json (plain JSON) | `node:http` | 20185 | 1.4 | 3.00 | 6.00 | fastest |
| POST /validate (validated JSON body) | Ream | 13144 | 1.1 | 4.00 | 6.00 | 1.04x slower |
| POST /validate (validated JSON body) | AdonisJS | 3887 | 0.4 | 16.00 | 32.00 | 3.53x slower |
| POST /validate (validated JSON body) | Fastify | 9291 | 0.1 | 6.00 | 13.00 | 1.48x slower |
| POST /validate (validated JSON body) | Express | 8853 | 0.9 | 7.00 | 13.00 | 1.55x slower |
| POST /validate (validated JSON body) | NestJS (Express) | 5632 | 0.1 | 10.00 | 22.00 | 2.44x slower |
| POST /validate (validated JSON body) | NestJS (Fastify) | 6197 | 0.4 | 9.00 | 21.00 | 2.21x slower |
| POST /validate (validated JSON body) | `node:http` | 13718 | 0.7 | 4.00 | 9.00 | fastest |
| GET /posts/42 (ORM read, one row) | Ream | 7856 | 2.0 | 8.00 | 10.00 | 1.16x slower |
| GET /posts/42 (ORM read, one row) | AdonisJS | 2524 | 0.3 | 25.00 | 27.00 | 3.61x slower |
| GET /posts/42 (ORM read, one row) | Fastify | 6172 | 0.2 | 10.00 | 14.00 | 1.48x slower |
| GET /posts/42 (ORM read, one row) | Express | 3508 | 0.3 | 18.00 | 22.00 | 2.60x slower |
| GET /posts/42 (ORM read, one row) | NestJS (Express) | 3557 | 0.2 | 17.00 | 32.00 | 2.56x slower |
| GET /posts/42 (ORM read, one row) | NestJS (Fastify) | 3849 | 0.2 | 15.00 | 30.00 | 2.37x slower |
| GET /posts/42 (ORM read, one row) | `node:http` | 9108 | 10.9 | 6.00 | 8.00 | fastest |
| GET /posts (ORM read, 20 rows) | Ream | 5540 | 2.8 | 12.00 | 12.00 | 1.39x slower |
| GET /posts (ORM read, 20 rows) | AdonisJS | 1401 | 0.2 | 45.00 | 47.00 | 5.48x slower |
| GET /posts (ORM read, 20 rows) | Fastify | 5330 | 0.2 | 11.00 | 16.00 | 1.44x slower |
| GET /posts (ORM read, 20 rows) | Express | 3362 | 0.1 | 18.00 | 28.00 | 2.28x slower |
| GET /posts (ORM read, 20 rows) | NestJS (Express) | 3195 | 0.1 | 18.00 | 34.00 | 2.40x slower |
| GET /posts (ORM read, 20 rows) | NestJS (Fastify) | 3304 | 0.6 | 17.00 | 35.00 | 2.32x slower |
| GET /posts (ORM read, 20 rows) | `node:http` | 7674 | 8.9 | 8.00 | 9.00 | fastest |
<!-- /table:http-2 -->

### What the two passes say

- **Among the frameworks, Ream is the fastest on every endpoint, in both passes.** The next one is Express on `GET /json` (Ream answers 1.47 to 1.51 times as many requests), and Fastify on the three others (1.41 to 1.43 on the validated body, 1.25 to 1.27 on one row).
- **On 20 rows, Ream and Fastify are close:** 1.04 in both passes. Fastify sends raw SQL there, Ream goes through its ORM.
- **Against AdonisJS**, Ream answers 3.4 to 3.7 times as many requests without a database, 3.1 on one row and 4 on 20 rows.
- **Bare `node:http` stays ahead of Ream everywhere:** Ream reaches 96 to 97 % of it on the validated body, 87 to 88 % on `GET /json`, 85 to 86 % on one row and 72 to 73 % on 20 rows.
- **Latency.** Ream has the lowest p99 of the frameworks on every endpoint, level with Fastify on 20 rows in the first pass. `node:http` has a lower one on the two database endpoints.

The two passes differ by at most 2.5 % on any endpoint and server. Inside a pass, the IQR stays under 3 %, except for `node:http` on the database endpoints, where it goes up to 10.9 %: read these rows as approximate.

## Reproducing

```bash
cd labs/benchmarks
npm ci
npm run bench -- http-app --host iapod                        # first pass: installs and builds the apps
npm run bench -- http-app --host iapod --skip-setup           # second pass: reuses the installed apps
npm run compare -- results/http-app/<pass-1>.json results/http-app/<pass-2>.json
```

Options, with their defaults: `--node-image` (`docker.io/library/node:25.2.1`), `--pg-image` (`docker.io/library/postgres:17`), `--server-cpus` (`0,1,4,5`), `--db-cpus` (`2,6`), `--load-cpus` (`3,7`), `--memory` (`1g`), `--warmup` (10 s), `--duration` (30 s), `--runs` (5), `--out DIR`. The command copies the folder to the host, runs `npm ci` and the production build of each app inside the node image from their lockfiles, starts PostgreSQL in a uniquely named container, and removes every container it created when it ends.

## Not claimed

- Not representative of production hardware. This is an old 4-core desktop CPU, and the servers have 4 hardware threads.
- Not an idle dedicated machine: the one-minute load average was 1.24 before pass 1 and 1.53 before pass 2.
- Not the work done per CPU. Ream's native engine has its own threads and can use more of the 4 hardware threads than a server that runs on the JavaScript thread alone. The CPU use of the servers is not measured.
- Error responses are not compared.
- One load-generator process with exactly 64 connections. Only the ratios, with their environment, are offered.
