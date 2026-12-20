# HTTP application

The same small HTTP app is written once for Ream and once for AdonisJS v7. Both answer the same four endpoints, from the same PostgreSQL 17 table, under the same load. The numbers are requests per second and latency, measured with autocannon.

## The app

| Endpoint | What it does | Response size |
|---|---|---|
| `GET /json` | Returns a small JSON object. No database, no validation. | 17 bytes |
| `POST /validate` | Validates a JSON body (rune on Ream, VineJS on AdonisJS) and echoes it back. | 72 bytes |
| `GET /posts/42` | Reads one row through the ORM (atlas on Ream, Lucid on AdonisJS), `findOrFail`. | 182 bytes |
| `GET /posts` | Reads 20 rows, `ORDER BY id DESC LIMIT 20`. | 3494 bytes |

Before any load, every endpoint is fetched on both servers. The run stops unless the status and the body are byte-identical. Error responses (404, 422) are not compared: Ream answers HTML without `Accept: application/json`, AdonisJS answers JSON.

The database is PostgreSQL 17 with a `posts` table of 100 rows (`db/init.sql`). Both apps use a connection pool of at most 10.

## Production mode and stacks

- **Ream** is built with `ream build` and started with `ream start`, which runs `node` on the compiled output. Its server middleware is `@c9up/blackhole` (security headers, CORS settings in `config/blackhole.ts`). Its router middleware is the body parser and `@c9up/blackhole`.
- **AdonisJS** is built with `node ace build` and run with `node bin/server.js` from `build/`, after `npm ci --omit=dev`. Its server middleware is `force_json_response`, `container_bindings` (both written for the test app) and `cors`. Its router middleware is the body parser, `session`, `shield`, the auth initialisation and `silent_auth` (written for the test app).

Each server is one process. Ream's native engine adds its own threads inside that process.

The two stacks are each framework's defaults. They are not equal: AdonisJS sets a session cookie and an `x-request-id` header on every response, Ream sets a different set of security headers. The differences are listed in each result file. This is the cost of each framework's defaults, not an attempt to make the features equal.

## Protocol

- **Machine.** iapod, the same host as the micro-benchmarks (see the [overview](/en/benchmarks/#machine)). Servers are pinned to CPUs 0, 1, 4 and 5 (two physical cores, both SMT threads), PostgreSQL to CPUs 2 and 6, and the load generator to CPUs 3 and 7. The load generator never shares a physical core with a server or the database. The affinity read from `/proc` is recorded in each result.
- **Memory.** Each container has `--memory 1g` and no swap.
- **Load generator.** autocannon 9.0.0, one process, 64 connections, keep-alive, no pipelining. A control run of a bare `node:http` server returning the same JSON reaches about 21 700 requests per second on this setup, so the generator is not the limit for the two servers, which reach at most 4 870 requests per second on the endpoints above.
- **Runs.** For each endpoint and each server, the server starts cold, 10 s of load are discarded as warm-up, then 5 runs of 30 s are measured. The server is removed afterwards.
- **Statistic.** Per run: requests per second and the p50 and p99 latency from the autocannon histogram (1 ms resolution). The table shows the median of the five runs for each, and the IQR of the requests per second as a percentage of the median. A run with any error, timeout or non-2xx response fails the whole suite.
- **Software.** Node.js 25.2.1 in the `node:25.2.1` container (glibc), PostgreSQL 17 in the `postgres:17` container, both with a memory limit. Versions of every framework and library are in the table below.

Both passes were run with the same settings. The second pass reused the installed apps.

## Results

Each table is generated from the committed result file of its pass. Ratios give each row's direction against the fastest row of the same endpoint.

### Pass 1, 2026-12-20 12:49 UTC

Load average one minute before the pass: 2.13. Command: `npm run bench -- http-app --host iapod`.

<!-- table:http-1 -->
| Endpoint | Server | Requests/s | IQR (%) | p50 (ms) | p99 (ms) | Result |
|---|---|---:|---:|---:|---:|---|
| GET /json (plain JSON) | Ream | 4237 | 0.7 | 13.00 | 29.00 | 1.15x slower |
| GET /json (plain JSON) | AdonisJS | 4888 | 0.6 | 12.00 | 25.00 | fastest |
| POST /validate (validated JSON body) | Ream | 3647 | 0.2 | 16.00 | 36.00 | 1.07x slower |
| POST /validate (validated JSON body) | AdonisJS | 3913 | 0.6 | 15.00 | 31.00 | fastest |
| GET /posts/42 (ORM read, one row) | Ream | 2441 | 0.2 | 25.00 | 44.00 | 1.03x slower |
| GET /posts/42 (ORM read, one row) | AdonisJS | 2518 | 0.2 | 25.00 | 27.00 | fastest |
| GET /posts (ORM read, 20 rows) | Ream | 1640 | 0.2 | 38.00 | 58.00 | fastest |
| GET /posts (ORM read, 20 rows) | AdonisJS | 1389 | 0.2 | 45.00 | 48.00 | 1.18x slower |
<!-- /table:http-1 -->

In this pass, Ream is slower on the plain JSON endpoint (1.15x), on the validated body (1.07x) and on one row (1.03x), and faster on 20 rows (1.18x slower for AdonisJS).

### Pass 2, 2026-12-20 13:21 UTC

Load average one minute before the pass: 1.71. Command: `npm run bench -- http-app --host iapod --skip-setup`.

<!-- table:http-2 -->
| Endpoint | Server | Requests/s | IQR (%) | p50 (ms) | p99 (ms) | Result |
|---|---|---:|---:|---:|---:|---|
| GET /json (plain JSON) | Ream | 4285 | 0.5 | 13.00 | 27.00 | 1.14x slower |
| GET /json (plain JSON) | AdonisJS | 4870 | 0.5 | 12.00 | 25.00 | fastest |
| POST /validate (validated JSON body) | Ream | 3650 | 0.3 | 16.00 | 36.00 | 1.08x slower |
| POST /validate (validated JSON body) | AdonisJS | 3924 | 0.4 | 15.00 | 31.00 | fastest |
| GET /posts/42 (ORM read, one row) | Ream | 2431 | 0.2 | 26.00 | 43.00 | 1.04x slower |
| GET /posts/42 (ORM read, one row) | AdonisJS | 2531 | 0.2 | 25.00 | 27.00 | fastest |
| GET /posts (ORM read, 20 rows) | Ream | 1660 | 0.2 | 38.00 | 57.00 | fastest |
| GET /posts (ORM read, 20 rows) | AdonisJS | 1396 | 0.3 | 45.00 | 48.00 | 1.19x slower |
<!-- /table:http-2 -->

In this pass, Ream is slower on the plain JSON endpoint (1.14x), on the validated body (1.08x) and on one row (1.04x), and faster on 20 rows (1.19x slower for AdonisJS).

AdonisJS has the lower p99 latency on every endpoint in both passes. The two passes differ by at most 1.2 % on any endpoint and server.

## Other frameworks

<!-- 77-07 -->
> **Not measured yet.** Fastify, Express, NestJS (Express and Fastify adapters) and bare `node:http` are the subject of a separate measurement. This section will be filled with their results, with the same four endpoints, database, cores and protocol. Until then, the only results on this page are the Ream and AdonisJS ones above.
<!-- /77-07 -->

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
- Not an idle dedicated machine: the one-minute load average was 2.13 before pass 1 and 1.71 before pass 2.
- Error responses are not compared.
- One load-generator process with exactly 64 connections. Only the ratios, with their environment, are offered.
