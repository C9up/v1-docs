# Logs, metrics and terminal

These packages write logs, expose metrics and draw tables in the terminal.

## spectrum

**Replaces @adonisjs/logger** (pino). Spectrum writes structured entries through
named loggers. Each logger has a transport, and a transport can be a target that
receives the entries.

Wiring: `providers/c9up/spectrum_provider.ts`. The logger is in `config/c9up.ts`:

```ts
import { defineConfig as defineLogger } from '@c9up/spectrum'

logger: defineLogger({
  default: 'app',
  loggers: {
    app: {
      enabled: true,
      name: 'interop',
      level: 'info',
      transport: { targets: [{ target: loggerCapture }] },
    },
  },
}),
```

`loggerCapture` is a `FakeLogger` from `@c9up/spectrum/testing`, which the test
uses to read back what was written.

Usage:

```ts
import { Logger } from '@c9up/spectrum'

const logger = await app.container.make(Logger)
logger.info('user signed in', { userId: 7 })
loggerCapture.assertLogged('info', { containing: 'signed in' })
```

## parsec

**Complements the OpenTelemetry module** for metrics. Parsec counts events and
exposes them in the Prometheus text format.

Wiring, in `providers/c9up_provider.ts`:

```ts
this.app.container.singleton('c9up.parsec', () => {
  return new MetricsManager(
    defineMetrics({ default: 'prometheus', exporters: { prometheus: drivers.prometheus() } })
  )
})
```

Usage:

```ts
const metrics = await app.container.make('c9up.parsec')
const counter = metrics.counter({ name: 'interop_signups_total', help: 'Signups' })
counter.increment(2)
counter.increment()
const text = await metrics.scrape()
// text contains: interop_signups_total 3
```

Limit: parsec produces the text. Serving it on a route, for Prometheus to scrape,
is left to the app.

## lumen

**Complements Ace's terminal UI** (cliui). Lumen draws tables and log lines in a
terminal. The test uses raw mode, which keeps the output in memory.

Wiring, in `providers/c9up_provider.ts`:

```ts
this.app.container.singleton('c9up.lumen', () => lumen({ mode: 'raw' }))
```

Usage:

```ts
import { lumen, type Ui } from '@c9up/lumen'

const ui = await app.container.make('c9up.lumen')
const table = ui.table()
table.head(['Package', 'Works'])
table.row(['lumen', 'yes'])
table.render()
ui.logger.success('done')
ui.getLogs().join('\n')   // contains 'lumen' and 'done'
```

