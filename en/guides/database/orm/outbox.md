# Durable events on PostgreSQL

This guide covers the PostgreSQL store of ream's outbox:

- What it gives you
- Create the tables
- Configure the events
- Record an event
- Several instances
- Multi-tenant apps
- Dead letters
- Limits

ream's [durable delivery](/en/guides/digging-deeper/emitter#durable-delivery-and-the-outbox)
needs two things: a store for the events waiting to be delivered, and a guard
that remembers which subscriber was served. `@c9up/atlas/outbox` keeps both in
your PostgreSQL database.

## What it gives you

- The event is written **in the same transaction** as your change. If the
  transaction rolls back, the event never existed.
- After the commit, the event is delivered right away.
- If a subscriber fails, or the process stops before the delivery, the event
  stays in the table. The relay delivers it again later.
- A subscriber that succeeded is never run again for the same event, even with
  several servers.
- Every time comes from the database clock (`now()`). Servers whose clocks
  drift apart still agree on when an event is due.

## Create the tables

```sh
node ream make:outbox-migration
node ream migration:run
```

The command writes a migration in your migrations directory. It creates two
tables:

| Table | Contents |
|---|---|
| `outbox` | One row per recorded event, until every subscriber has been served. |
| `event_deliveries` | One row per subscriber and event: in progress, then done. |

The migration is a normal file: you can read it and edit it before you run it.
Add `--tenant` for a `tenant_id` column (see [Multi-tenant apps](#multi-tenant-apps)),
and `--connection=name` to write it into another connection's directory.

## Configure the events

```ts
// config/events.ts
import { defineConfig } from '@c9up/ream/events/config'
import { deliveryGuards, outboxStores } from '@c9up/atlas/outbox'

export default defineConfig({
  outbox: {
    store: outboxStores.database(),
    guard: deliveryGuards.database(),
  },
})
```

Both helpers use the default connection of `config/database.ts`. To pick
another connection or another table name:

```ts
outboxStores.database({ connectionName: 'events', tableName: 'outbox' })
deliveryGuards.database({ connectionName: 'events', tableName: 'event_deliveries' })
```

The connection must be PostgreSQL. Another dialect is refused with
`E_ATLAS_OUTBOX_UNSUPPORTED`. A connection that is not open is refused with
`E_ATLAS_CONNECTION_UNAVAILABLE`.

The other settings (retries, relay pace, retention) are ream's. See
[Configuring the outbox](/en/guides/digging-deeper/emitter#configuring-the-outbox).

## Record an event

Pass the atlas transaction to `outbox.record`:

```ts
import db from '@c9up/atlas/services/db'

const outbox = await app.container.make('outbox')

await db.transaction(async (trx) => {
  await task.merge({ completedAt: now }).useTransaction(trx).save()
  await outbox.record(trx, {
    type: 'task.completed',
    eventId: task.uuid,
    taskId: task.id,
  })
})
```

- `record` outside an open transaction is refused with
  `E_EVENTS_OUTBOX_NO_TRANSACTION`.
- Inside a nested transaction (a savepoint), the event follows the savepoint:
  if the savepoint rolls back, the event goes with it.
- The first delivery runs once the outer transaction has committed.
- An `eventId` already waiting in the outbox is kept as it is. The id is the
  event's identity.

## Several instances

Each instance runs its own relay. Three rules keep them from stepping on each
other:

- The relay takes a batch with `FOR UPDATE SKIP LOCKED` and moves it forward
  by the lease (`lease`, 1 minute by default). Another instance skips these
  rows. If the instance dies, the rows are due again when the lease ends.
- Before running a subscriber, ream reserves it in `event_deliveries`. Only
  one instance gets the reservation. When the subscriber succeeds, the row is
  marked done, and every later attempt skips it.
- A subscriber that calls `delivery.markDone(trx)` has its row marked done
  inside its own transaction (see
  [Marking the work done in your transaction](/en/guides/digging-deeper/emitter#marking-the-work-done-in-your-transaction)).
  If two instances race after a lease ran out, the second one waits for the
  first one's transaction, then gets `E_EVENTS_ALREADY_DELIVERED` and rolls
  back.
- The event keeps the names of the subscribers the recording instance had.
  An instance that lacks one of them (an older version during a deploy, a
  worker that registers fewer) does not remove the event: it counts the
  missing subscriber as failed (`E_EVENTS_MISSING_SUBSCRIBER`), and an
  instance that has it serves it on a later attempt. If no instance serves
  it before the last attempt, the event becomes a dead letter.

## Multi-tenant apps

With `--tenant`, the outbox table has a nullable `tenant_id` column. Tell the
store how to read the current tenant:

```ts
outboxStores.database({
  tenant: () => currentCompanyId(),
})
```

The function runs when the event is recorded, inside the request that records
it. The column is for you: to filter the table, to purge one tenant's rows, or
to write a row-level security policy. The relay serves every tenant.

The subscriber does not receive the column. If it needs the tenant, put the
tenant in the event itself.

## Dead letters

After its last attempt, an event becomes a dead letter: it stays in the table
with `buried_at` set, and the relay leaves it alone. The atlas store has three
methods to handle them. Build a store on the same table, for example in a
command:

```ts
import { outboxStores } from '@c9up/atlas/outbox'

const makeStore = outboxStores.database() // same options as in config/events.ts
const store = makeStore()

await store.deadLetters(50)            // oldest first, with lastError and tenantId
await store.revive(eventId)            // due again now, attempts reset to 0
await store.purgeDeadLetters(30 * 24 * 3_600_000) // delete those older than 30 days
```

ream also emits `events:dead-letter` when an event is buried.

Done rows in `event_deliveries` are deleted by the relay after the retention
(`retention`, 7 days by default). Reservations left by an instance that died
are deleted after the same delay.

## Limits

- PostgreSQL only.
- `eventId`, `type` and subscriber names are 200 characters at most.
- The relay reads the outbox on the connection you configured, not inside your
  transaction. Record and relay must use the same database.
