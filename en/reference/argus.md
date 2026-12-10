# argus <Badge type="warning" text="paid" />

`@c9up/argus`: watch web pages, PDFs and PDF forms, and know what changed in them. The noise of a page is filtered out, each change is summarised by section and by form field, and an `argus:change` event goes out once per change.

::: warning Paid package
Argus is a paid, private package: using it needs a licence, and it is never on npm. It works on top of `@c9up/voyager`, also paid and private, and its voyager-service workers. The full reference, every setting with its default, is in the package's README, in the [private repository](https://github.com/C9up/argus#readme).
:::

## What it does

- **Sources.** One URL each, a `page`, a `pdf` or a `pdf_form`. Each has its schedule (an RRULE read in a time zone), its content area, its noise filters and free tags.
- **Checks through voyager.** Argus reads nothing itself: each check is one `voyager.survey()`. Politeness (robots.txt, pace per host) belongs to voyager. Argus sends back the last `ETag` and `Last-Modified`, so an unchanged page costs a `304`.
- **Noise filtered.** A "last updated" stamp, a relative time, a counter, a cookie banner or a session token is not a change. A deadline, an amount or opening hours stay content.
- **PDF forms.** A `pdf_form` source is compared on its fields too, read by `@c9up/vellum`: added, removed, renamed, or with other options.
- **Events.** `argus:change` is delivered at least once to each durable subscriber of the ream emitter. `argus:source_unhealthy` and `argus:source_recovered` follow a source's health.
- **History.** Snapshots, checks and changes to review, with retention rules that never drop a change not yet read or announced.
- **Testing.** `@c9up/argus/testing` gives a full argus with scripted versions, no network and no worker.

## Installation

Argus and voyager are installed from their private repositories, which the licence lets you read, with your git credentials. Each release is a `dist-v<version>` tag that holds the compiled package:

```bash
pnpm add "github:C9up/voyager#dist-v0.1.0" "github:C9up/argus#dist-v0.1.0"
ream configure @c9up/voyager
ream configure @c9up/argus
ream migration:run
```

`ream configure @c9up/argus` registers the provider after voyager's, writes `config/argus.ts` with every default, and the migration of argus's tables.

## Example

```ts
import argus from '@c9up/argus/services/main'
import emitter from '@c9up/ream/services/emitter'

await argus.addSource({
  id: 'ofas-cotisations',
  url: 'https://www.bsv.admin.ch/fr/cotisations-et-prestations',
  schedule: 'FREQ=DAILY;BYHOUR=6;BYMINUTE=0',
  tags: { owner: 'legal' },
})

emitter.subscribe('argus:change', 'notify-legal', async ({ sourceId, url, summary }) => {
  // summary.text.sectionsModified, summary.fields…
})
```

## Entry points

| Import | Contents |
|---|---|
| `@c9up/argus` | `Argus`, `defineConfig`, the stores, `VoyagerSurveyor`, `VellumFormReader`, the comparison functions, the types and `errors`. |
| `@c9up/argus/provider` | `ArgusProvider` (default export). |
| `@c9up/argus/services/main` | The application's `Argus`, once the provider booted. |
| `@c9up/argus/configure` | `configure(codemods)`, run by `ream configure @c9up/argus`. |
| `@c9up/argus/testing` | `FakeArgus`, `page`, `pdf`, `field`, `notModified`, `blocked`, `failed`, `RecordingEmitter`. |
