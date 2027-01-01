# Emitter

This guide covers the event emitter:

- The Emitter
- Wiring
- In a request handler — `ctx.events`
- Core lifecycle events
- Registering subscribers
- Configuration
- Durable delivery and the outbox
- Testing
- Notes

Ream ships an event bus as a **core primitive** — like the router, the HTTP
layer, and the scheduler, it is part of `@c9up/ream` itself (backed by a native
Rust crate). A basic in-process emitter works with **zero external
infrastructure**; a durable Redis-backed store is an opt-in build feature for
production.

## The Emitter

`Emitter` supports both string-named and class-based events, plus wildcard
subscriptions and request/reply — all through the same instance.

```ts
import { Emitter } from '@c9up/ream'

// String events
emitter.on('user:registered', (user) => sendWelcome(user))
await emitter.emit('user:registered', { id: 1 })

// Class-based events (typed)
class TaskDeclared extends BaseEvent {
  constructor(public task: Task) { super() }
}
emitter.on(TaskDeclared, [SendNotification])  // listener class (DI-resolved)
await new TaskDeclared(task).emit()

// Wildcard subscriptions (Rust pattern engine)
const unsubscribe = await emitter.onAny('order.*', (name, data) => audit(name, data))

// Request / reply
const user = await emitter.request('query:user.find', { id: 1 })
```

### `emit` resolves once the listeners are done

`emit()` returns a promise and resolves after every listener has finished —
awaiting it is how a handler makes sure the work it triggered actually happened
before it answers. Listeners run in **parallel**; `emitSerial()` runs them one
after another, for when a listener seeds what the next one reads.

```ts
await emitter.emit('order:placed', order)        // in parallel
await emitter.emitSerial('order:placed', order)  // one at a time
```

Not awaiting it keeps the fire-and-forget shape. A listener that throws is
reported through the error channel and does **not** cancel the others: one
failing subscriber must not silently cancel the reaction to an event it does not
own.

### Managing listeners

```ts
emitter.once('boot:ready', run)         // the next occurrence only
emitter.off('boot:ready', run)          // remove one
emitter.listenIf(config.audit, 'x', fn) // register only when the flag holds; returns the unsubscribe
emitter.listenerCount('x')              // how many, or all of them with no arg
emitter.clearListeners('x')             // drop one event's listeners
emitter.clearAllListeners()             // drop everything, wildcard listeners included
emitter.onError((event, error) => report(event, error))
```

Every one of them takes a string event or an event class
(`emitter.off(UserRegistered, listener)`, `emitter.listenerCount(UserRegistered)`).
The same listener registered twice for one event runs once.

### Listener forms

Both kinds of event accept the same listeners:

```ts
const SendVerificationEmail = () => import('#listeners/send_verification_email.js')

emitter.on(UserRegistered, (event) => audit(event))          // a function
emitter.on(UserRegistered, [SendWelcome])                      // a class, method `handle`
emitter.on('user:registered', [SendWelcome, 'onRegistered'])   // a class and a method
emitter.on(UserRegistered, [SendVerificationEmail])            // lazy: imported on first emit
emitter.on('user:registered', SendWelcome)                     // shorthand for [SendWelcome]

emitter.listen(UserRegistered, [SendVerificationEmail, AuditLog]) // several, each as [listener, 'handle']
emitter.off(UserRegistered, [SendWelcome, 'onRegistered'])      // a tuple is found by class and method
```

Listener **classes** are built through the IoC container, so they get full
dependency injection; without a container they are built with `new`. A lazy
listener's module — and what it imports, a mailer or a queue — is loaded on the
first emit, not at boot, and kept for the next ones; its default export is the
listener class. A method the instance does not have is reported as an error.
Inline function listeners always work, even without a container.

The AdonisJS `'#listeners/x.method'` string form is not accepted: it needs the
application's module importer, which the emitter does not hold. A lazy tuple
says the same thing.

### Wildcard subscriptions

`onAny()` hands back an unsubscribe function; `offAny()` takes the listener:

```ts
const unsubscribe = await emitter.onAny(audit)              // every event
const scoped = await emitter.onAny('order.*', audit)        // one pattern

await unsubscribe()
await emitter.offAny(audit)                                 // or by listener
```

A wildcard listener receives the event's name and the emitted value, once per
matching event, and runs with the correlation id that was active where the
event was emitted (`emitter.getCorrelationId()`). The id travels on the native
event's envelope, not inside the payload. A listener that throws or rejects is
reported through `onError` like any other listener; it cannot crash the
process.

The value crosses the native bus as JSON, so a wildcard listener gets a copy: a
class event arrives as a plain object under its `eventName`, a `Date` as its ISO
string. Listeners registered with `on()` get the value itself.

::: tip Why they are promises
Both are promises, and the unsubscribe function is `() => Promise<void>` rather
than `() => void`. Subscribing and unsubscribing cross the NAPI boundary into
the Rust bus, and returning before the call lands would drop events. It is
assignable wherever a `() => void` is expected — await it when the
next assertion depends on the subscription actually being gone.
:::

### Request and reply

`onRequest()` registers the one handler that answers a request name. It gets
the request envelope as JSON and a `reply` function; `request()` resolves with
what it replies, parsed as JSON when it is JSON.

```ts
emitter.onRequest('query:user.find', (eventJson, reply) => {
  const { data } = JSON.parse(eventJson)
  reply(JSON.stringify(users.find(JSON.parse(data).id)))
})

const user = await emitter.request('query:user.find', { id: 1 }, 1000)
```

A handler that throws or rejects ends that request at once: `request()`
rejects with `E_EVENTS_HANDLER_FAILED`, whose message carries the handler's
message, and the failure is reported through `onError`. The process keeps
running. A request no handler answers rejects with
`E_EVENTS_NO_REQUEST_HANDLER`, one that gets no reply in time with
`E_EVENTS_TIMEOUT`.

## Wiring

`EventsProvider` binds the bus into the container. Register it (it ships in the
recommended provider set), then resolve the emitter via the `events` token.

```ts
// reamrc.ts providers
() => import('@c9up/ream/events/provider')
```

```ts
const emitter = await app.container.make('events')   // or 'emitter'
```

The provider binds three tokens to the same emitter — `events` (primary),
`emitter` (an alias), and `bus` (the low-level native `EventBus`).

A listener does not keep the process alive: a console command ends when its
work does, even with `onAny` or `onRequest` registered at preload. A server stays
up because of its socket. On shutdown the provider drops every listener,
wildcard subscription and request handler the bus holds.

## In a request handler — `ctx.events`

When `EventsProvider` is registered, the emitter is attached to every
`HttpContext`, so a handler can emit without resolving from the container:

```ts
router.post('/users', async (ctx) => {
  const user = await createUser(ctx.request.body())
  ctx.events?.emit('user:created', user)   // undefined when events aren't wired
  ctx.response.json(user)
})
```

`ctx.events` is `undefined` when no `EventsProvider` is registered — apps that
don't use events pay nothing (the native bus is never even loaded).

## Core lifecycle events

ream core emits a few domain events through the bus itself (only when events are
wired). Subscribe to them like any other event:

| Event | When | Payload |
|---|---|---|
| `app:ready` | once, after every provider's `ready()` | `{ environment }` |
| `exception` | a request handler threw (error path only) | `{ id, method, path, error }` |

Per-request `http:request` / `http:response` events are intentionally **not**
emitted by default (they would tax the hot path); they may become an opt-in.

## Registering subscribers

Subscribers are just code that calls `emitter.on(...)`. Wire them at boot by
**preloading** a file from `reamrc.ts` (the same mechanism as routes):

```ts
// start/events.ts
import emitter from '@c9up/ream/events/services/main'
const SendWelcome = () => import('#listeners/send_welcome.js')

emitter.on('user:created', [SendWelcome])   // imported on the first 'user:created'
emitter.on('app:ready', () => console.log('booted'))
```

```ts
// reamrc.ts
export default defineConfig({
  providers: [() => import('@c9up/ream/events/provider')],
  preloads: [() => import('./start/events.js')],
})
```

## Configuration

```ts
// config/events.ts
import { defineConfig } from '@c9up/ream/events/config'

export default defineConfig({
  store: 'memory',   // the default, and the only store this build has
})
```

The `outbox` key turns on the transactional outbox and its relay. See
[Durable delivery and the outbox](#durable-delivery-and-the-outbox).

The store is in-memory. The native crate has a durable Redis store behind the
`redis-store` cargo feature and a delivery-retry loop, but neither is reachable
from JavaScript yet, so the provider refuses them at boot rather than ignoring
them: `store` other than `'memory'` fails with `E_EVENTS_UNSUPPORTED_STORE`, any
other option (`retries` included) with `E_EVENTS_UNSUPPORTED_OPTION`.

## Durable delivery and the outbox

`emit` runs the listeners once. If a listener throws, the error is logged and
the event is gone for that listener: nothing runs it again. That is fine for a
log line or a cache refresh. It is not fine when a listener does work that must
happen, such as updating a score, sending an invoice or starting the next step
of a chain.

For that work, use a **durable subscriber**. Ream then tells you, subscriber by
subscriber, whether the work was done, and runs again only the subscribers that
failed.

### Durable subscribers

A durable subscriber has a name. The name must stay the same across deploys:
ream uses it, with the event id, to remember which subscriber has already done
its work.

```ts
emitter.subscribe(TaskCompleted, 'scoring.rescore', async (data, delivery) => {
  await scoring.rescore(data.taskId)
})

emitter.subscribe('invoice.paid', 'mail.receipt', [SendReceipt, 'handle'])
```

- The listener receives the event's data after a round trip through JSON: plain
  fields, no methods, dates as ISO strings. It receives the same data on the
  first delivery and on a retry.
- The second argument tells it the event `type`, the `eventId`, `occurredAt`,
  the `correlationId` and its own `subscriber` name.
- Two subscribers with the same name on the same event are refused with
  `E_EVENTS_DUPLICATE_SUBSCRIBER`.
- A durable subscriber does not run on `emit`. It runs on `deliver` and on the
  outbox's deliveries, because it may run more than once.

`deliver` runs the subscribers and returns a report instead of throwing:

```ts
const report = await emitter.deliver(new TaskCompleted(task.id))

report.succeeded  // ['scoring.rescore']
report.failed     // [{ subscriber: 'mail.receipt', error }]
report.complete   // false: at least one subscriber still has work to do
```

Each subscriber runs on its own: one that fails does not stop the others. Its
error also goes to `emitter:error`.

An event is a class instance, or a plain object with a string `type`. It keeps
its own `eventId` when it has one; otherwise ream makes a UUID. An event that
does not convert to JSON (a cycle, a `BigInt`) is refused with
`E_EVENTS_INVALID_ARGUMENT`.

### Running a subscriber in a context

`aroundDelivery` wraps every durable subscriber call. Use it to run the
subscriber inside the right tenant, a transaction or a tracing span:

```ts
emitter.aroundDelivery(async (delivery, next) => {
  const tenantId = Reflect.get(Object(delivery.data), 'tenantId')
  return tenancy.run(tenantId, next)
})
```

The first hook registered is the outermost one.

### Doing the work only once

A retry must not run again a subscriber that already succeeded. A
`DeliveryGuard` remembers it, per subscriber name and event id:

```ts
import { MemoryDeliveryGuard } from '@c9up/ream/events'

const guard = new MemoryDeliveryGuard()
await emitter.deliver(event, { guard })  // 'mail.receipt' fails
await emitter.deliver(event, { guard })  // only 'mail.receipt' runs again
```

The guard also keeps two deliveries from running the same subscriber for the
same event at the same time. If the guard cannot be reached, the subscriber does
not run: it is counted as failed and retried later.

`MemoryDeliveryGuard` lives in the process memory. With several instances, use
a guard backed by your database.

### Marking the work done in your transaction

The guard marks a subscriber done after it returns. If the process stops
between your subscriber's commit and that mark, the subscriber runs again on
the retry. When the subscriber writes to the guard's database, write the mark
in the same transaction:

```ts
import db from '@c9up/atlas/services/db'

emitter.subscribe(TaskCompleted, 'scoring.rescore', async (data, delivery) => {
  await db.transaction(async (trx) => {
    await Score.create({ taskId: data.taskId }, { client: trx })
    await delivery.markDone(trx)
  })
})
```

- The mark commits with your changes, or rolls back with them.
- Once you call `markDone`, the delivery is done only if that transaction
  commits. If it rolls back, or is still open when the subscriber returns, the
  delivery fails with `E_EVENTS_DELIVERY_NOT_MARKED` and is retried.
- If the subscriber throws after the transaction committed, the error is
  reported, but the subscriber does not run again.
- If another delivery already marked the work done (its lease ran out while
  yours ran), `markDone` throws `E_EVENTS_ALREADY_DELIVERED`. Let the error
  roll the transaction back: your changes are not applied twice. The report
  lists the subscriber as skipped.
- `markDone` needs an open transaction of the guard's database. Anything else
  is refused with `E_EVENTS_DELIVERY_NO_TRANSACTION`. Call it once, before the
  subscriber returns. Without a guard it does nothing.

### The outbox

An event that is only emitted after a change is lost if the process stops
between the two. The outbox writes the event **in the same transaction** as the
change:

- if the transaction commits, the event is saved with it;
- if it rolls back, the event never existed.

```ts
const outbox = await app.container.make('outbox')

await db.transaction(async (tx) => {
  await task.merge({ completedAt: now }).useTransaction(tx).save()
  await outbox.record(tx, { type: 'task.completed', eventId: task.uuid, taskId: task.id })
})
```

Your domain code does not need to import ream to declare an event: an object
with a `type` and an `eventId` is enough.

After the commit, ream delivers the event right away. When every subscriber
succeeds, the event leaves the outbox. Otherwise it stays there and the relay
retries it.

`record` outside a transaction is refused with `E_EVENTS_OUTBOX_NO_TRANSACTION`.

### The relay

The relay runs in the background. In each round it:

1. takes a batch of events that are due;
2. delivers them again, to the subscribers that have not succeeded yet;
3. waits a little longer before each new attempt (1 s, 2 s, 4 s…, up to a
   ceiling).

After the last attempt, the event becomes a **dead letter**. It stays in the
store so you can read it, and the relay does not pick it up again. Ream writes a
line on stderr and emits `events:dead-letter`:

```ts
emitter.on('events:dead-letter', ({ type, eventId, attempts, failed }) => {
  alerts.notify(`${type} ${eventId}: ${failed.map((f) => f.subscriber).join(', ')}`)
})
```

The relay starts when the app is ready and stops at shutdown, after the round in
progress. It does not keep the process alive on its own.

Several instances can each run a relay. The store gives each row to one
instance at a time, and the guard stops a subscriber from running twice.

### Configuring the outbox

```ts
// config/events.ts
import { defineConfig } from '@c9up/ream/events/config'
import { MemoryDeliveryGuard, MemoryOutboxStore } from '@c9up/ream/events'

export default defineConfig({
  outbox: {
    store: () => new MemoryOutboxStore(),
    guard: () => new MemoryDeliveryGuard(),
    batchSize: 50,        // events per relay round
    pollInterval: '1s',   // pause when there is nothing to do
    minDelay: '1s',       // first retry delay, doubled at each attempt
    maxDelay: '5m',       // ceiling of the retry delay
    maxAttempts: 10,      // attempts before the dead letter
    grace: '30s',         // time left to the first delivery before the relay may take the event
    lease: '1m',          // how long a taken event or subscriber stays reserved
    retention: '7d',      // how long the guard remembers a done subscriber
  },
})
```

`store` and `guard` are required. The memory store and guard are for tests and
single-process apps: they lose everything on restart. In production, use the
store and guard of your database package: with atlas, see
[Durable events on PostgreSQL](/en/guides/database/orm/outbox).

Durations take milliseconds or a string such as `'30s'`. A wrong setting or an
unknown key fails the boot with `E_EVENTS_UNSUPPORTED_OPTION`.

With an outbox configured, the container binds it under `'outbox'`, as in the
example above. Without one, nothing is bound.

### Writing a store

A store implements `OutboxStore`: `isTransaction`, `enqueue`, `afterCommit`,
`claim`, `remove`, `reschedule`, `bury` and `deadLetters`. A guard implements
`DeliveryGuard`: `claim`, `commit`, `release` and `prune`. The transaction
handle passed to `record` is only read by the store.

To support `markDone`, a guard also implements `TransactionalDeliveryGuard`:
`isTransaction`, `commitIn` and `isDone`. `commitIn` writes the done mark inside
the transaction unless the key is already done, and returns `'marked'` or
`'done'`. A second `commitIn` of the same key must wait for the first one's
transaction (a row lock), so that it sees the first mark once it commits.
`isDone` answers only for a committed mark.

The outbox never sends a date. It sends delays: "due in 30 seconds",
"forget what was served more than 7 days ago". The store adds them to its own
clock. A database store uses the database's `now()`, so two servers whose
clocks drift apart still agree on when a row is due.

## Testing

`FakeBus` is a drop-in in-memory bus for tests — no native binding required:

```ts
import { FakeBus } from '@c9up/ream/events/testing'

const bus = new FakeBus()
const emitter = new Emitter(bus)
emitter.emit('order.created', { id: 42 })
expect(bus.getEmitted()[0].name).toBe('order.created')
```

For assertions against the real Rust-backed bus, `@c9up/helix` exposes observer
helpers (`collect`, `waitForEvent`, `assertEmitted`) via `@c9up/ream/events/helix`.

### Faking events

`fake()` stops the named events reaching their listeners **and** the bus, and
collects them instead — so a test asserts what an action announced without also
running every reaction to it:

```ts
const events = emitter.fake(['user:registered'])

await register(payload)

events.assertEmitted('user:registered')
events.assertEmittedCount('user:registered', 1)
events.assertNotEmitted('user:deleted')

emitter.restore()
```

With no argument every event is faked. Calling `fake()` again drops the previous
buffer and starts a fresh one.

The buffer restores the emitter when it leaves a `using` block, so a test that
throws mid-way cannot leave events faked for the next one:

```ts
{
  using events = emitter.fake()
  await register(payload)
  events.assertEmitted('user:registered')
}
// delivery is live again here, however the block ended
```

Class-based events are faked by their class:

```ts
const events = emitter.fake([TaskDeclared])
await new TaskDeclared(task).emit()
events.assertEmitted(TaskDeclared)
```

The full buffer surface: `all()`, `size()`, `exists()`, `find()`,
`assertEmitted()`, `assertEmittedCount()`, `assertNotEmitted()`,
`assertNoneEmitted()`, `flush()`. `exists()`, `find()`, `assertEmitted()` and
`assertNotEmitted()` take an optional finder to narrow to one emission among
several of the same event:

```ts
events.assertEmitted<{ total: number }>('order:placed', ({ data }) => data.total === 99)
```

## Notes

- `import '@c9up/ream'` exposes `Emitter` and `BaseEvent` **without** loading the
  native binary (they reference it via `import type`). The eager-loading
  `EventsProvider` and `EventBus` live on the `@c9up/ream/events` subpath.
- String and class listeners that throw are isolated; failures surface on the
  `emitter:error` channel (or stderr if none is wired). The cross-service
  `bus.emit` still fires — the domain event already happened.
