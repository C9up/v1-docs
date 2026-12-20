# Ream packages in an AdonisJS app

Every published `@c9up` package can be installed in an AdonisJS v7 application
and used from its container. This section says which ones work, which part of
AdonisJS each one replaces or complements, and how to wire it.

The claims come from a test app, not from reading the packages. It is an
AdonisJS v7 app installed from npm. For each package it has one test that uses
the package for a real task, through the AdonisJS container, a provider of the
app, or an HTTP route. A package is listed as working only when its test passes.

- [Setup](/en/adonisjs/setup): install the packages and wire them once
- [HTTP and realtime](/en/adonisjs/http): rune, flare, comet, relay, aurora, photon, ephemeris
- [Security and identity](/en/adonisjs/security): sigil, warden, blackhole, visa, transit
- [Data](/en/adonisjs/data): atlas, eon, quasar, station
- [Files and templates](/en/adonisjs/files): archive, prism, vellum, inker
- [Jobs, cache and notifications](/en/adonisjs/jobs): bay, echo, eclipse, rover, nova, goldstone
- [Logs, metrics and terminal](/en/adonisjs/observability): spectrum, parsec, lumen
- [Dates, money and translations](/en/adonisjs/values): chronos, atom, rosetta
- [Other services](/en/adonisjs/services): polaris, robledo, neutrino

If you move a whole application, read the [migration guide](/en/start/migrating-from-adonisjs)
first. The [list of differences](/en/start/coming-from-adonisjs) names what Ream
answers differently from AdonisJS, and that applies whether you use one package
or all of them.

## Status of the 45 published packages

Thirty-five packages work in the test app. Ten are not AdonisJS libraries at
all, so they are not wired here.

No package fails in the test app. If one does, it gets a bug in its own
project and this section says so before anyone tries to use it.

| Package | Version | Works | Replaces or complements in AdonisJS | Page |
|---|---|---|---|---|
| rune | 0.2.7 | yes | replaces VineJS (validation) | [HTTP](/en/adonisjs/http#rune) |
| chronos | 0.1.19 | yes | complements Luxon (dates) | [Values](/en/adonisjs/values#chronos) |
| atom | 0.1.19 | yes | none (exact decimal and money) | [Values](/en/adonisjs/values#atom) |
| flare | 0.1.1 | yes | complements the core exceptions | [HTTP](/en/adonisjs/http#flare) |
| lumen | 0.1.4 | yes | complements Ace's terminal UI (cliui) | [Observability](/en/adonisjs/observability#lumen) |
| ephemeris | 0.1.5 | yes | none (JSON-LD graphs) | [HTTP](/en/adonisjs/http#ephemeris) |
| comet | 0.1.7 | yes | none (closest: Tuyau typed client) | [HTTP](/en/adonisjs/http#comet) |
| atlas | 0.3.28 | yes | alternative to Lucid (ORM) | [Data](/en/adonisjs/data#atlas) |
| sigil | 0.1.22 | yes | replaces @adonisjs/hash | [Security](/en/adonisjs/security#sigil) |
| echo | 0.2.7 | yes | replaces @adonisjs/cache | [Jobs](/en/adonisjs/jobs#echo) |
| bay | 0.2.9 | yes | replaces @adonisjs/queue | [Jobs](/en/adonisjs/jobs#bay) |
| eclipse | 0.1.8 | yes | replaces @adonisjs/lock | [Jobs](/en/adonisjs/jobs#eclipse) |
| spectrum | 0.1.22 | yes | replaces @adonisjs/logger (pino) | [Observability](/en/adonisjs/observability#spectrum) |
| rover | 0.1.25 | yes | replaces @adonisjs/mail | [Jobs](/en/adonisjs/jobs#rover) |
| rosetta | 0.3.13 | yes | replaces @adonisjs/i18n | [Values](/en/adonisjs/values#rosetta) |
| inker | 0.1.26 | yes | replaces Edge templates | [Files](/en/adonisjs/files#inker) |
| archive | 0.1.23 | yes | replaces @adonisjs/drive | [Files](/en/adonisjs/files#archive) |
| prism | 0.1.9 | yes | none (image processing) | [Files](/en/adonisjs/files#prism) |
| vellum | 0.1.11 | yes | none (PDF) | [Files](/en/adonisjs/files#vellum) |
| parsec | 0.1.7 | yes | complements the OpenTelemetry module (metrics) | [Observability](/en/adonisjs/observability#parsec) |
| warden | 0.2.9 | yes | JWT guard; the AdonisJS auth middleware stays | [Security](/en/adonisjs/security#warden) |
| blackhole | 0.1.32 | yes | rate limiter, next to @adonisjs/limiter | [Security](/en/adonisjs/security#blackhole) |
| visa | 0.1.6 | yes | none (OAuth authorization server) | [Security](/en/adonisjs/security#visa) |
| nova | 0.1.25 | yes | none (Web Push) | [Jobs](/en/adonisjs/jobs#nova) |
| neutrino | 0.1.1 | yes | none (protobuf and gRPC) | [Other](/en/adonisjs/services#neutrino) |
| transit | 0.1.9 | yes | replaces @adonisjs/ally (OAuth client) | [Security](/en/adonisjs/security#transit) |
| polaris | 0.1.2 | yes | none (LLM gateway) | [Other](/en/adonisjs/services#polaris) |
| aurora | 0.1.57 | yes | complements Edge and Inertia (server rendering) | [HTTP](/en/adonisjs/http#aurora) |
| relay | 0.1.30 | yes | Hub handlers; no SSE route mounted | [HTTP](/en/adonisjs/http#relay) |
| quasar | 0.2.6 | yes | replaces @adonisjs/redis (pub/sub) | [Data](/en/adonisjs/data#quasar) |
| goldstone | 0.1.2 | yes | none (inbound mail) | [Jobs](/en/adonisjs/jobs#goldstone) |
| robledo | 0.1.3 | yes | none (over-the-air updates) | [Other](/en/adonisjs/services#robledo) |
| station | 0.1.19 | yes | none (admin resources for an entity) | [Data](/en/adonisjs/data#station) |
| photon | 0.1.29 | yes | complements @adonisjs/inertia (page object) | [HTTP](/en/adonisjs/http#photon) |
| eon | 0.2.17 | yes | none (time series) | [Data](/en/adonisjs/data#eon) |

Not AdonisJS libraries, so not listed as working: `ream` (the framework itself),
`ream-cli` and `ream-mcp` (development tools), `helix` and `helix-plugin-ream`
(test runner), `nebula` (browser components for aurora), and `orbit`,
`orbit-camera`, `orbit-clipboard` and `orbit-secure-store` (mobile only).

## What "works" means

A package works when its server-side code runs inside an AdonisJS app and does
one real task there, checked by a test. Some pages say more:

- Several packages were tested as services only. Their middlewares or routes
  target Ream's own request context, so they were not mounted on the AdonisJS
  router. Those pages say so.
- Some packages need a server of their own. The pages for eon and quasar say
  which one, and the test starts it in a container.
- The tests do not reach the network. Where a package talks to an outside
  service (a push service, an OAuth provider, an LLM), the test uses an
  injected client or a fake provider.
