# Jobs, cache and notifications

These packages run background work, cache values, lock a section, send mail and
push messages, and read inbound mail.

## bay

**Replaces @adonisjs/queue.** Bay dispatches a job to a queue, and a worker runs
it. The test uses the memory adapter.

Wiring: `providers/c9up/bay_provider.ts` (the one-line bridge file). The adapter
is in `config/c9up.ts`:

```ts
import { defineConfig as defineQueue, drivers } from '@c9up/bay'

queue: defineQueue({ default: 'memory', adapters: { memory: drivers.memory() } }),
```

Usage:

```ts
import { Job, QueueManager } from '@c9up/bay'

const ran: string[] = []

class SendWelcome extends Job<{ to: string }> {
  async execute() {
    ran.push(this.payload.to)
  }
}

const queue = await app.container.make(QueueManager)
queue.registerJob(SendWelcome)
await queue.dispatch('SendWelcome', { to: 'ada@example.com' })
await queue.size()          // 1
await queue.processOne()    // true, the job ran
await queue.size()          // 0
```

Limit: the test uses the memory adapter, which keeps jobs in the process. Use a
persistent adapter in production.

## echo

**Replaces @adonisjs/cache.** Echo stores values under a key, with a time to
live, and can compute a value once with `getOrSet`.

Wiring: `providers/c9up/echo_provider.ts`. The driver is in `config/c9up.ts`:

```ts
cache: { driver: 'memory', prefix: 'interop', ttl: 60 },
```

Usage:

```ts
import { CacheManager } from '@c9up/echo'

const cache = await app.container.make(CacheManager)
await cache.set({ key: 'user:1', value: { name: 'Ada' } })
await cache.get({ key: 'user:1' })          // { name: 'Ada' }

let calls = 0
const factory = async () => {
  calls++
  return 'computed'
}
await cache.getOrSet({ key: 'k', factory }) // 'computed', the factory runs
await cache.getOrSet({ key: 'k', factory }) // 'computed', from the cache
```

Limit: the test uses the memory driver only.

## eclipse

**Replaces @adonisjs/lock.** Eclipse runs a critical section while a named lock is
held. A second attempt on the same name does not run.

Wiring: `providers/c9up/eclipse_provider.ts`, with the store in `config/c9up.ts`:

```ts
lock: defineLock({ default: 'memory', stores: { memory: stores.memory() } }),
```

Usage:

```ts
import { LockManager } from '@c9up/eclipse'

const locks = await app.container.make(LockManager)
let runs = 0
const outer = locks.createLock('invoices:nightly', '5s')
const [ranOuter] = await outer.runImmediately(async () => {
  runs++
  const [ranInner] = await locks.createLock('invoices:nightly', '5s').runImmediately(async () => {
    runs++
  })
  // ranInner is false: the lock is already held
})
// ranOuter is true, runs is 1
```

Limit: the memory store works inside one process only. Use a shared store when
several servers run the same job.

## rover

**Replaces @adonisjs/mail.** Rover sends messages through a named mailer. The
test registers its own transport, which keeps the messages in memory.

Wiring: `providers/c9up/rover_provider.ts`. The mailer and the custom transport
are in `config/c9up.ts`:

```ts
import { defineConfig as defineMail, registerTransport, type MailMessage } from '@c9up/rover'

export const sentMail: MailMessage[] = []

registerTransport('capture', () => ({
  async send(message: MailMessage) {
    sentMail.push(message)
  },
}))

mail: defineMail({
  default: 'capture',
  from: 'noreply@example.com',
  mailers: { capture: { transport: 'capture' } },
}),
```

Usage:

```ts
import { Mail } from '@c9up/rover'

const mail = await app.container.make(Mail)
await mail.send((message) => {
  message.to('user@example.com').subject('Welcome').text('Hello there')
})
// sentMail has one message with subject 'Welcome'
```

In a real app, replace `capture` with the SMTP or API transport you use.

## nova

**No AdonisJS counterpart** (Web Push). Nova signs a push message with VAPID keys
and hands it to the push service. The test injects the HTTP client, so no
request leaves the test.

```ts
import { generateVapidKeys, MemorySubscriptionDriver, Nova, type PushHttpClient } from '@c9up/nova'

const keys = generateVapidKeys()
const http: PushHttpClient = {
  async request(url) {
    return { status: 201, header: () => undefined }
  },
}
const nova = new Nova(
  new MemorySubscriptionDriver(),
  { publicKey: keys.publicKey, privateKey: keys.privateKey, subject: 'mailto:ops@example.com' },
  { http, allowHosts: ['push.example.com'], pushServices: ['push.example.com'] }
)
const subscription = {
  endpoint: 'https://push.example.com/send/abc',
  expirationTime: null,
  keys: {
    p256dh: keys.publicKey,
    auth: 'AAAAAAAAAAAAAAAAAAAAAA',
  },
}
const result = await nova.push(subscription, { title: 'Hello' })
// result.ok is true
```

Keep the VAPID private key out of the code and out of the repository.

## goldstone

**No AdonisJS counterpart** (inbound mail). Goldstone parses a raw RFC 5322
message with a native engine. This is the part an app needs to read mail it
receives.

```ts
import { isNativeAvailable, parseMessage } from '@c9up/goldstone'

const message = await parseMessage(Buffer.from(raw))
message.subject                  // 'Weekly report'
message.from[0]?.address         // 'ada@example.com'
message.text                     // contains 'All green.'
```

Limit: the test parses a message from a buffer. It does not connect to an IMAP
server.
