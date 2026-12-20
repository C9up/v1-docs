# Journaux, métriques et terminal

Ces paquets écrivent des journaux, exposent des métriques et dessinent des tableaux
dans le terminal.

## spectrum

**Remplace @adonisjs/logger** (pino). Spectrum écrit des entrées structurées par
des loggers nommés. Chaque logger a un transport, et un transport peut être une
cible qui reçoit les entrées.

Branchement : `providers/c9up/spectrum_provider.ts`. Le logger est dans
`config/c9up.ts` :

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

`loggerCapture` est un `FakeLogger` de `@c9up/spectrum/testing`, que le test
utilise pour relire ce qui a été écrit. Dans une vraie app, la cible est celle
que vous voulez.

Usage :

```ts
import { Logger } from '@c9up/spectrum'

const logger = await app.container.make(Logger)
logger.info('user signed in', { userId: 7 })
loggerCapture.assertLogged('info', { containing: 'signed in' })
```

## parsec

**Complète le module OpenTelemetry** pour les métriques. Parsec compte les
événements et les expose au format texte de Prometheus.

Branchement, dans `providers/c9up_provider.ts` :

```ts
this.app.container.singleton('c9up.parsec', () => {
  return new MetricsManager(
    defineMetrics({ default: 'prometheus', exporters: { prometheus: drivers.prometheus() } })
  )
})
```

Usage :

```ts
const metrics = await app.container.make('c9up.parsec')
const counter = metrics.counter({ name: 'interop_signups_total', help: 'Signups' })
counter.increment(2)
counter.increment()
const text = await metrics.scrape()
// text contient : interop_signups_total 3
```

Limite : parsec produit le texte. Le servir sur une route, pour que Prometheus le
relève, reste à la charge de l'app.

## lumen

**Complète l'UI terminal d'Ace** (cliui). Lumen dessine des tableaux et des lignes
de journal dans un terminal. Le test utilise le mode brut, qui garde la sortie en
mémoire.

Branchement, dans `providers/c9up_provider.ts` :

```ts
this.app.container.singleton('c9up.lumen', () => lumen({ mode: 'raw' }))
```

Usage :

```ts
import { lumen, type Ui } from '@c9up/lumen'

const ui = await app.container.make('c9up.lumen')
const table = ui.table()
table.head(['Package', 'Works'])
table.row(['lumen', 'yes'])
table.render()
ui.logger.success('done')
ui.getLogs().join('\n')   // contient 'lumen' et 'done'
```
