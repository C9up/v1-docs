# Setup

This page wires the packages into an AdonisJS v7 app once. The other pages in
this section then assume this setup and show one package at a time.

## Install

The packages below are the exact versions the test app runs. Install them with
their versions so the code on the other pages matches what was tested:

```bash
npm install @c9up/rune@0.2.7 @c9up/chronos@0.1.19 @c9up/atom@0.1.19 @c9up/flare@0.1.1 @c9up/lumen@0.1.4 @c9up/ephemeris@0.1.5 @c9up/comet@0.1.7 @c9up/atlas@0.3.28 @c9up/sigil@0.1.22 @c9up/echo@0.2.7 @c9up/bay@0.2.9 @c9up/eclipse@0.1.8 @c9up/spectrum@0.1.22 @c9up/rover@0.1.25 @c9up/rosetta@0.3.13 @c9up/inker@0.1.26 @c9up/archive@0.1.23 @c9up/prism@0.1.9 @c9up/vellum@0.1.11 @c9up/parsec@0.1.7 @c9up/warden@0.2.9 @c9up/blackhole@0.1.32 @c9up/visa@0.1.6 @c9up/nova@0.1.25 @c9up/neutrino@0.1.1 @c9up/transit@0.1.9 @c9up/polaris@0.1.2 @c9up/aurora@0.1.57 @c9up/relay@0.1.30 @c9up/quasar@0.2.6 @c9up/goldstone@0.1.2 @c9up/robledo@0.1.3 @c9up/station@0.1.19 @c9up/photon@0.1.29 @c9up/eon@0.2.17 @c9up/ream@0.2.35 @bufbuild/protobuf@2.17.0
```

Some packages declare `@c9up/ream` as an optional peer. The test app installs
it, so it is in the command above. `@bufbuild/protobuf` is needed by the
neutrino test, which builds a protobuf message in the test.

## The bridge

None of the packages ships an AdonisJS provider. Each package's provider takes a
small host object with `container` and `config`. The file below adapts the
AdonisJS application to that object. Put it in `providers/ream_bridge.ts`:

```ts
import type { ApplicationService } from '@adonisjs/core/types'

/**
 * Every @c9up package that ships a provider types its host context as a duck:
 * `{ container: { singleton, resolve }, config: { get } }`. This file adapts
 * the AdonisJS application to that shape, which is the whole "wiring by hand".
 *
 * Config keys are read under `c9up.<key>` because several of them collide with
 * AdonisJS's own config files (`hash`, `logger`, `session`, `auth`, `database`).
 */

type Ctor = abstract new (...args: never[]) => unknown
type Token = string | Ctor

function isClass(value: unknown): value is Ctor {
  return typeof value === 'function'
}

function isToken(value: unknown): value is Token {
  return typeof value === 'string' || typeof value === 'function'
}

declare module '@adonisjs/core/types' {
  interface ContainerBindings {
    [token: string]: unknown
  }
}

interface HostContainer {
  singleton(token: unknown, factory: () => unknown): void
  resolve<T = unknown>(token: unknown): Promise<T>
  make<T = unknown>(token: unknown): Promise<T>
  has(token: unknown): boolean
}

export interface ReamHost {
  container: HostContainer
  config: { get<T = unknown>(key: string): T | undefined }
  makePath(...segments: string[]): string
}

export function reamHost(app: ApplicationService): ReamHost {
  // The packages declare `resolve<T>(token): Promise<T>`, which only an
  // overload can satisfy without a cast: the implementation returns unknown.
  function resolve<T = unknown>(token: unknown): Promise<T>
  async function resolve(token: unknown): Promise<unknown> {
    if (!isToken(token)) throw new TypeError('Unsupported container token')
    return app.container.make(token)
  }
  function get<T = unknown>(key: string): T | undefined
  function get(key: string): unknown {
    return app.config.get(`c9up.${key}`)
  }
  return {
    container: {
      singleton(token, factory) {
        if (typeof token === 'string') app.container.singleton(token, factory)
        else if (isClass(token)) app.container.singleton(token, factory)
        else throw new TypeError('Unsupported container token')
      },
      resolve,
      make: resolve,
      has(token) {
        return isToken(token) && app.container.hasBinding(token)
      },
    },
    config: { get },
    makePath: (...segments) => app.makePath(...segments),
  }
}

/** What every ream package provider exposes. */
export interface ReamProviderInstance {
  register?(): void | Promise<void>
  boot?(): void | Promise<void>
  start?(): void | Promise<void>
  ready?(): void | Promise<void>
  shutdown?(): void | Promise<void>
}

/** Turns a ream package provider into an AdonisJS provider class. */
export function bridge<Ctx>(
  create: (host: ReamHost) => ReamProviderInstance,
  ctx?: Ctx
) {
  return class BridgedProvider {
    #inner: ReamProviderInstance
    constructor(app: ApplicationService) {
      this.#inner = create(reamHost(app))
      void ctx
    }
    async register() {
      await this.#inner.register?.()
    }
    async boot() {
      await this.#inner.boot?.()
    }
    async start() {
      await this.#inner.start?.()
    }
    async ready() {
      await this.#inner.ready?.()
    }
    async shutdown() {
      await this.#inner.shutdown?.()
    }
  }
}
```

Packages whose provider takes the host (sigil, echo, bay, eclipse, spectrum,
rover, rosetta) get a one-line file that wraps it. For sigil it is:

```ts
import SigilProvider from '@c9up/sigil/provider'
import { bridge } from '../ream_bridge.js'

export default bridge((host) => new SigilProvider(host))
```

The same shape is used for `providers/c9up/echo_provider.ts`,
`bay_provider.ts`, `eclipse_provider.ts`, `spectrum_provider.ts`,
`rover_provider.ts` and `rosetta_provider.ts`, with the package name changed.

## Config

The packages read their settings under the `c9up.` prefix, because several keys
collide with AdonisJS's own config files (`hash`, `logger`, `auth`, `database`).
Put these settings in `config/c9up.ts`. The mail transport and the logger
capture below are test helpers the test app uses; the other keys are what a
real app would write.

```ts
import { defineConfig as defineHash } from '@c9up/sigil'
import { defineConfig as defineQueue, drivers } from '@c9up/bay'
import { defineConfig as defineLock, stores } from '@c9up/eclipse'
import { defineConfig as defineLogger } from '@c9up/spectrum'
import { FakeLogger } from '@c9up/spectrum/testing'
import { defineConfig as defineMail, registerTransport, type MailMessage } from '@c9up/rover'
import { defineConfig as defineI18n, formatters } from '@c9up/rosetta'

/**
 * Keeps what the spectrum logger wrote, for the test of providers/c9up/spectrum.
 */
export const loggerCapture = new FakeLogger()

/**
 * Messages the `capture` mail transport received, for the rover test.
 */
export const sentMail: MailMessage[] = []

registerTransport('capture', () => ({
  async send(message: MailMessage) {
    sentMail.push(message)
  },
}))

/**
 * Config of the @c9up packages, read by providers/ream_bridge.ts under the
 * `c9up.` prefix (AdonisJS already owns `hash`, `logger`, `auth`, ...).
 */
export default {
  hash: defineHash({
    default: 'argon2',
    list: { argon2: { driver: 'argon2' }, bcrypt: { driver: 'bcrypt', rounds: 10 } },
  }),
  cache: { driver: 'memory', prefix: 'interop', ttl: 60 },
  queue: defineQueue({ default: 'memory', adapters: { memory: drivers.memory() } }),
  lock: defineLock({ default: 'memory', stores: { memory: stores.memory() } }),
  mail: defineMail({
    default: 'capture',
    from: 'noreply@example.com',
    mailers: { capture: { transport: 'capture' } },
  }),
  i18n: defineI18n({
    defaultLocale: 'en',
    formatter: formatters.icu(),
    fallbackLocale: 'en',
    messages: {
      en: { 'messages.greeting': 'Hello {name}', 'messages.items': '{count, plural, one {# item} other {# items}}' },
      fr: { 'messages.greeting': 'Bonjour {name}' },
    },
  }),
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
}
```

## Register the providers

List the bridged providers in `adonisrc.ts`, after the AdonisJS providers. The
test app registers the packages that have a bridge file like this:

```ts
providers: [
  // ...the AdonisJS providers
  () => import('#providers/c9up_provider'),
  () => import('#providers/c9up/sigil_provider'),
  () => import('#providers/c9up/echo_provider'),
  () => import('#providers/c9up/bay_provider'),
  () => import('#providers/c9up/eclipse_provider'),
  () => import('#providers/c9up/spectrum_provider'),
  () => import('#providers/c9up/rover_provider'),
  () => import('#providers/c9up/rosetta_provider'),
],
```

## The app provider

`providers/c9up_provider.ts` binds the packages that expose plain classes or
functions, and a few the AdonisJS container needs under a name. Each binding is
the one line an application author would write. The pages of this section show
the lines for each package. Here is the file as a whole:

```ts
import type { ApplicationService } from '@adonisjs/core/types'
import rune from '@c9up/rune'
import * as chronos from '@c9up/chronos'
import * as atom from '@c9up/atom'
import { lumen, type Ui } from '@c9up/lumen'
import { SchemaGraph } from '@c9up/ephemeris'
import { Templates } from '@c9up/inker'
import { LocalDriver, StorageManager } from '@c9up/archive'
import { Prism } from '@c9up/prism'
import { Vellum } from '@c9up/vellum'
import { defineConfig as defineMetrics, drivers, MetricsManager } from '@c9up/parsec'
import { jwtGuard } from '@c9up/warden'
import { createWarden, type Warden } from '@c9up/warden/standalone'
import { createRpcClient, type RpcClient } from '@c9up/comet/client'

const signupSchema = rune.create({
  email: rune.string().email().normalizeEmail(),
  age: rune.number().min(18),
  name: rune.string().trim().minLength(2),
})

declare module '@adonisjs/core/types' {
  interface ContainerBindings {
    'c9up.rune.signup': typeof signupSchema
    'c9up.chronos': typeof chronos
    'c9up.atom': typeof atom
    'c9up.lumen': Ui
    'c9up.ephemeris.graph': (url: string) => SchemaGraph
    'c9up.comet.client': (url: string) => RpcClient
    'c9up.inker': Templates
    'c9up.archive': StorageManager
    'c9up.prism': Prism
    'c9up.vellum': Vellum
    'c9up.parsec': MetricsManager
    'c9up.warden': Warden
  }
}

/**
 * Wires the published @c9up packages into the AdonisJS container by hand.
 * None of them ships an AdonisJS provider, so each binding below is what an
 * application author would write.
 */
export default class C9upProvider {
  constructor(protected app: ApplicationService) {}

  register() {
    this.app.container.singleton('c9up.inker', () => {
      return new Templates({ root: this.app.makePath('resources/inker') })
    })
    this.app.container.singleton('c9up.archive', () => {
      return new StorageManager(new LocalDriver(this.app.tmpPath('archive')))
    })
    this.app.container.singleton('c9up.prism', () => new Prism())
    this.app.container.singleton('c9up.vellum', () => new Vellum())
    this.app.container.singleton('c9up.parsec', () => {
      return new MetricsManager(
        defineMetrics({ default: 'prometheus', exporters: { prometheus: drivers.prometheus() } })
      )
    })
    this.app.container.singleton('c9up.warden', () => {
      return createWarden({
        default: 'jwt',
        guards: {
          jwt: jwtGuard({
            secret: 'interop-jwt-secret-interop-jwt-secret-0123',
            expiresIn: '1h',
            findUser: async (id) => (id === '1' ? { id: '1', roles: ['admin'] } : null),
            verifyCredentials: async (email, password) => {
              return email === 'ada@example.com' && password === 'secret' ? { id: '1' } : null
            },
          }),
        },
      })
    })
    this.app.container.singleton('c9up.rune.signup', () => signupSchema)
    this.app.container.singleton('c9up.chronos', () => chronos)
    this.app.container.singleton('c9up.atom', () => atom)
    this.app.container.singleton('c9up.lumen', () => lumen({ mode: 'raw' }))
    this.app.container.bind('c9up.ephemeris.graph', () => (url: string) => new SchemaGraph({ url }))
    this.app.container.bind('c9up.comet.client', () => (url: string) => {
      // The transport is injected: here it goes through the global fetch.
      return createRpcClient({
        url,
        transport: async (target, body) => {
          const response = await fetch(target, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(body),
          })
          return response.status === 204 ? undefined : response.json()
        },
      })
    })
  }
}
```

Register it with `() => import('#providers/c9up_provider')` in `adonisrc.ts`,
as shown above.

## Check the wiring

Once the setup is in place, a test that resolves a package from the container
proves the wiring. The test app's specs follow the same pattern on every page:

```ts
import app from '@adonisjs/core/services/app'
import { Hash } from '@c9up/sigil'

const hash = await app.container.make(Hash)
```

Next: pick the group of packages you need from the [overview](/en/adonisjs/).
