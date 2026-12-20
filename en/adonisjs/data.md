# Data

These packages hold data: a database layer, a time-series store, a Redis-style
server, and admin screens for an entity. Two of them need a server running. The
test starts it in a container with podman.

## atlas

**An alternative to Lucid** for the data layer. Atlas uses decorated entities and
a repository, over a native SQLite connection in the test. The app's Lucid stays
as it is: the two can live side by side.

The entity is in `app/entities/note.ts`:

```ts
import { BaseEntity, Column, Entity, PrimaryKey } from '@c9up/atlas'

@Entity('notes')
export default class Note extends BaseEntity {
  @PrimaryKey() declare id: number
  @Column() declare title: string
}
```

Usage:

```ts
import { BaseRepository, createNapiConnection } from '@c9up/atlas'
import Note from '#entities/note'

const db = await createNapiConnection(`sqlite:${app.tmpPath('atlas.sqlite3')}?mode=rwc`)
await db.execute('CREATE TABLE notes (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL)', [])
const repo = new BaseRepository(Note, db)
await repo.create({ title: 'hello' })
const rows = await repo.query().where('title', 'hello').exec()
// rows[0].title === 'hello'
await db.close()
```

The test creates its table with raw SQL. In a real app you would use Atlas's
own migrations or your existing ones.

## eon

**No AdonisJS counterpart.** Lucid is for SQL. Eon writes and reads time series
in a TDengine super table, with child tables per tag set.

Eon needs a TDengine server. The test starts `docker.io/tdengine/tdengine:3.3.6.13`
with podman on a free port, and removes it afterwards. Your app needs a
TDengine server of its own.

The test sets the connection at run time, because the port is only known then.
In your app, put the same keys in `config/c9up.ts` under `eon`:

```ts
app.config.set('c9up.eon', {
  url: `ws://127.0.0.1:${port}`,
  user: 'root',
  password: 'taosdata',
  database: 'interop',
  createDatabase: true,
})
provider = new EonProvider(reamHost(app))
provider.register()
await provider.boot()
```

The provider takes the host from the bridge (`reamHost(app)`). The connection
then resolves from the container with `container.make('eon')`.

Usage, with a decorated class:

```ts
import { EonProvider, syncSuperTable, SuperTable, SuperTableRepository, Timestamp, Column, Tag } from '@c9up/eon'

@SuperTable('meters')
class Meter {
  @Timestamp() declare ts: bigint
  @Column({ type: 'float' }) declare current: number
  @Column({ type: 'int' }) declare voltage: number
  @Tag({ type: 'int' }) declare groupId: number
  @Tag({ type: 'nchar', length: 24 }) declare location: string
}

const connection = getConnection()
const meters = new SuperTableRepository(Meter, connection)
await syncSuperTable(connection, Meter)
await meters.ingest({ ts: 1700000000000n, current: 10.5, voltage: 219, groupId: 2, location: 'SF' })
const rows = await meters.query().orderBy('ts', 'asc')
```

`getConnection` comes from `@c9up/eon/services/connection`.

## quasar

**Replaces @adonisjs/redis** for pub/sub. Quasar connects to a Redis-compatible
server (the test uses Valkey) and sends and receives messages on a channel.

The test starts `docker.io/valkey/valkey:8.1-alpine` with podman on a free port
and removes it afterwards. Your app needs a Redis or Valkey server.

```ts
import { defineConfig, QuasarManager } from '@c9up/quasar'

const redis = new QuasarManager(
  defineConfig({
    connection: 'main',
    connections: { main: { host: '127.0.0.1', port } },
  })
)
const received: string[] = []
await redis.subscribed('interop', (message) => {
  received.push(message)
})
await redis.publish('interop', 'hello')
// received becomes ['hello'] once the message arrives
await redis.connection().quit()
```

Limit: the test covers pub/sub only. Quasar's other Redis commands are not
checked here.

## station

**No AdonisJS counterpart.** Station declares an admin resource for an entity
(here the `Note` entity from atlas) and mounts it.

```ts
import { defineResource, ResourceRegistry } from '@c9up/station'
import Note from '#entities/note'

const registry = new ResourceRegistry()
const mounted: string[] = []
registry.useMounter((resource) => {
  mounted.push(resource.name)
})
registry.register(defineResource({ entity: Note, label: 'Notes' }))
registry.count()   // 1
```

Limit: the test checks that the resource is declared and mounted. No admin
routes or screens are served by the test app.
