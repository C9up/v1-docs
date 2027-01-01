# Benchmarks

These pages show what the benchmarks measure, how they are run, and the numbers they gave. Every number comes from a result file committed in `labs/benchmarks/results/`. Nothing is rounded by hand, and no number comes from a run that is not committed. A result that goes against Ream is shown like the others.

- [Micro-benchmarks](/en/benchmarks/micro): fifteen pairs, one `@c9up` package against the AdonisJS package that does the same job, then metrics, tokens, mail, images and PDF against the usual Node libraries, and aurora against Solid and Preact.
- [HTTP application](/en/benchmarks/http): the same small app written for Ream, AdonisJS v7, Fastify, Express, NestJS and bare `node:http`, under load.

## Status of the results

The results were taken on **iapod**, a dedicated host that was not fully idle. The one-minute load average before each run was between 0.70 and 1.88 for the micro-benchmarks (0.19 to 1.20 for images and PDF, 1.09 to 1.72 for logging, metrics, tokens, queues, server-sent events and Inertia pages, 1.18 and 1.45 for the database), and 1.24 and 1.53 for the HTTP runs. Each suite was run twice and both passes are shown, with the gap between them. A new pass on a machine with no other work is still to do. Until then, read differences of a few percent as approximate.

## How to read the numbers

- A micro-benchmark times one operation on one input. Most of these operations take a few microseconds. For the packages that have a native engine (installed next to the package as `@c9up/<name>-linux-x64-gnu`: atlas, atom, chronos, sigil, inker, rune and goldstone), a large part of that time is the cost of crossing from JavaScript to native code and back. A ratio on such an operation says how the two libraries compare on that call. It does not say how a whole request will behave.
- A ratio compares two medians. "1.10x slower" means the row takes 1.10 times as long as the fastest row of the same case. Each row says its direction in words.
- Micro-benchmark time is not application time. A library that is three times faster on one operation may not change the latency of a request.
- The HTTP numbers are for one app, one response size and one machine. They say nothing about other applications or other hardware.

## Machine

| | |
|---|---|
| CPU | Intel Core i7-3770, 3.40 GHz, 4 cores and 8 threads |
| Memory | 7.6 GiB (7614 MiB) |
| Host OS | Fedora Linux 45 Server, kernel 7.3.4-300.fc45.x86_64 |
| Containers | podman 6.2.0, rootless |
| Node.js | 25.2.1, V8 14.1.146.11-node.14, from the official `docker.io/library/node:25.2.1` image (Debian 12, glibc) |
| PostgreSQL | 17, from `docker.io/library/postgres:17` |
| Image digests | node `9fb1f6936059e09696ad4d0659bbf210707002be493dcf3a8196c3e888cdebe7`, postgres `4b444e65387d720c34e85ca9a6ae6b1c232d0d02d23f874dbaf8779a34c35359` |

Every result file records these values, read from the machine, not typed by hand.

## Protocol

The full contract is `labs/benchmarks/PROTOCOL.md`. In short:

1. **Sanity check first.** Both libraries compute the result on the same input before any timing. Results are normalised (for example, a float is rounded and a date is serialised) and compared with a deep strict equality. If they disagree, the run stops and nothing is timed.
2. **Warm-up.** Each library runs for 1000 ms before the first sample, so the JIT and the lazy initialisation of native code have settled.
3. **Samples.** 100 samples per library and per case, or the number in the command of the suite when it differs. A sample is a batch of calls lasting about 20 ms, divided by the number of calls. Synchronous cases are timed with the thread CPU time. Asynchronous cases (cache, database, validation, hash, lock, limiter, storage, templates, metrics, tokens, queues, events, Inertia pages) are timed with the wall clock, because their work runs on the libuv thread pool, on native threads or in PostgreSQL.
4. **Interleaving.** The samples are taken in turns: one sample of each library, then the next round. A slow drift of the machine hits every library equally.
5. **Statistic.** The median of the samples. The tables show the two medians (pass A and pass B), the gap between the two passes, and the mean of the two medians, which is the value the ratio uses. The raw files also hold every sample, the IQR, the MAD and the p99.
6. **Two passes.** Each suite runs twice with the same command. Two passes that differ by more than the tolerance are not published.

For the HTTP suite, the load tool is autocannon 9.0.0, the protocol is described on the [HTTP page](/en/benchmarks/http).

### Pinning and limits

- Every library is installed from npm at an exact published version. `package.json` has no `^` or `~`, `package-lock.json` is committed, and the install is `npm ci`.
- The benchmark process is pinned to one logical CPU with `taskset -c 2`. Its SMT sibling stays idle.
- The run refuses to start (exit code 2) when the one-minute load average is above 2.

### Gap between two passes

Over the 124 case and library pairs of the micro-benchmarks, 105 differ by 5 % or less between their two passes, 122 by 10 % or less, and 123 by 15 % or less. Images and PDF are counted apart: 1.5 % at most. So are the new inker numbers: 2.8 % at most. So are the 54 pairs of the aurora suites: 47 are at 15 % or less, and the seven others are named under their table. The suites `logger`, `metrics`, `tokens`, `queue`, `broadcast` and `pages`, taken later, hold 56 pairs: 48 at 5 % or less, 52 at 10 % or less, 53 at 15 % or less, and the three others are named under their table. The 14 pairs of `database`, taken again later, are at 2.2 % at most. The 124 pairs still count the first runs of `logger` and `database`, which the later ones replace in the tables.

The protocol sets the tolerance at 15 %. Among the 124 pairs, one is above it: the miss path of `@c9up/echo` (getOrSet on a missing key, then delete), with 19.4 %. The protocol says that a suite whose passes exceed the tolerance is not published. It is shown here with its spread, and a new pass is needed before the number can be considered firm. The held-lock case of `@adonisjs/lock` (13.4 %) is inside the tolerance.

For the HTTP app, the two passes differ by at most 2.5 % on any endpoint and server.

## Versions

Only published versions are named. The images, PDF, aurora, inker, logging, metrics, queues, server-sent events and Inertia pages tables are the exception: they measure the sources of the release that followed, before it was out, as the [micro-benchmarks page](/en/benchmarks/micro) says. The database table and the HTTP tables were measured on the packages built from the release commits of the versions below. The other versions are those of the committed lockfiles.

| Role | Package | Version |
|---|---|---|
| Ream, micro | `@c9up/echo`, `@c9up/atlas`, `@c9up/chronos`, `@c9up/atom`, `@c9up/sigil`, `@c9up/rosetta`, `@c9up/blackhole`, `@c9up/eclipse`, `@c9up/spectrum`, `@c9up/archive`, `@c9up/inker`, `@c9up/rune` | 0.2.7, 0.3.30, 0.1.19, 0.1.19, 0.1.22, 0.3.13, 0.1.32, 0.1.8, sources after 0.1.22, 0.1.23, sources after 0.1.26, 0.2.7 (same order) |
| AdonisJS, micro | `@adonisjs/cache` (with `bentocache` 1.6.1), `@adonisjs/lucid`, `luxon`, `big.js`, `@adonisjs/hash` (with `argon2` 0.44.0, `bcrypt` 6.0.0), `@adonisjs/i18n` (with `@adonisjs/core` 7.7.2), `@adonisjs/limiter`, `@adonisjs/lock` (with `@verrou/core` 0.5.2), `@adonisjs/logger` (with `pino` 10.4.0), `@adonisjs/drive` (with `flydrive` 2.2.0), `edge.js`, `@vinejs/vine` | 2.1.0, 22.5.1, 3.7.2, 7.0.1, 10.1.1, 3.0.2, 3.1.0, 2.1.1, 7.1.1, 4.0.0, 6.5.3, 4.4.0 (same order) |
| Ream, mail, images and PDF | `@c9up/goldstone`, `@c9up/prism`, `@c9up/vellum` | 0.1.2, source after 0.1.9, source after 0.1.11 (same order) |
| Ream, metrics to Inertia pages | `@c9up/parsec`, `@c9up/warden`, `@c9up/bay`, `@c9up/relay`, `@c9up/ream`, `@c9up/photon` | sources after 0.1.7, 0.2.9, sources after 0.2.9, 0.1.30, sources after 0.2.35, sources after 0.1.29 (same order) |
| Compared with them | `prom-client`, `fast-jwt`, `jsonwebtoken`, `jose`, `@boringnode/queue`, `@boringnode/transmit`, `@adonisjs/inertia`, `@adonisjs/vite` | 15.1.3, 6.3.8, 9.0.3, 6.3.1, 0.10.1, 0.4.4, 5.0.6, 6.0.5 (same order) |
| Interface suites | `@c9up/aurora`, `solid-js`, `preact`, `preact-render-to-string`, `@preact/signals-core` | sources after 0.1.57, 1.9.21, 11.3.0, 6.8.4, 1.15.0 (same order), Chromium of Playwright 1.63.0 |
| Node libraries | `mailparser`, `sharp`, `pdfkit` | 3.15.6, 0.35.6, 0.21.0 (same order) |
| Database driver | `pg` | 8.23.1 |
| HTTP, Ream | `@c9up/ream`, `@c9up/atlas`, `@c9up/rune`, `@c9up/blackhole`, `@c9up/ream-cli` | 0.2.37, 0.3.30, 0.2.8, 0.1.33, 0.3.25 |
| HTTP, AdonisJS | `@adonisjs/core`, `@adonisjs/http-server`, `@adonisjs/lucid`, `@vinejs/vine` | 7.7.2, 9.4.1, 22.5.1, 4.4.0 |
| HTTP, Fastify | `fastify`, `@fastify/postgres`, `@fastify/helmet`, `ajv` | 5.12.10, 6.1.3, 13.2.1, 8.20.0 |
| HTTP, Express | `express`, `helmet`, `zod`, `@prisma/client` | 5.3.0, 9.0.0, 4.6.7, 7.10.1 |
| HTTP, NestJS | `@nestjs/core` (both adapters at the same version), `@nestjs/typeorm`, `typeorm`, `class-validator`, `class-transformer` | 12.7.3, 12.0.3, 1.1.4, 0.15.1, 0.5.1 |
| HTTP, load generator | `autocannon` | 9.0.0 |

The native engines of `@c9up/atlas`, `@c9up/atom`, `@c9up/chronos`, `@c9up/sigil`, `@c9up/inker`, `@c9up/rune` and `@c9up/goldstone` are installed at the same version as their package (for example `@c9up/rune-linux-x64-gnu` 0.2.7).

## Not claimed

- Not a statement about every workload. A result is for one operation, one input size and one library version.
- Not portable. Absolute numbers belong to this machine. Another CPU, OS or Node version can change them, even reverse a ratio.
- No memory, startup or bundle-size claim, except where the text gives one with its number.
- Libraries are used with their default configuration and the documented API for the operation. Nothing is tuned on either side.

## Reproduce

From `labs/benchmarks` on the development machine, with `ssh` and `podman` access to iapod:

```bash
scripts/run-micro-on-host.sh iapod 100   # the twenty-four micro suites, two passes each
```

For the HTTP app:

```bash
cd labs/benchmarks
npm ci
npm run bench -- http-app --host iapod
```

Each suite has its own command on the [micro-benchmarks page](/en/benchmarks/micro) and on the [HTTP page](/en/benchmarks/http).
