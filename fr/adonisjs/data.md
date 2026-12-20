# Données

Ces paquets gardent des données : une couche base de données, un stockage de
séries temporelles, un serveur de type Redis, et des écrans d'administration
pour une entité. Deux d'entre eux ont besoin d'un serveur lancé. Le test le
démarre dans un conteneur avec podman.

## atlas

**Une alternative à Lucid** pour la couche données. Atlas utilise des entités
décorées et un dépôt (repository), sur une connexion SQLite native dans le test.
Lucid de votre app reste tel quel : les deux peuvent coexister.

L'entité est dans `app/entities/note.ts` :

```ts
import { BaseEntity, Column, Entity, PrimaryKey } from '@c9up/atlas'

@Entity('notes')
export default class Note extends BaseEntity {
  @PrimaryKey() declare id: number
  @Column() declare title: string
}
```

Usage :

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

Le test crée sa table en SQL brut. Dans une vraie app, vous utiliseriez les
migrations d'Atlas ou les vôtres.

## eon

**Aucun équivalent AdonisJS.** Lucid sert au SQL. Eon écrit et lit des séries
temporelles dans une super table TDengine, avec des tables enfants par jeu de
tags.

Eon a besoin d'un serveur TDengine. Le test lance
`docker.io/tdengine/tdengine:3.3.6.13` avec podman sur un port libre, puis le
supprime. Votre app a besoin de son propre serveur TDengine.

Le test règle la connexion à l'exécution, parce que le port n'est connu qu'à ce
moment-là. Dans votre app, mettez les mêmes clés dans `config/c9up.ts`, sous
`eon` :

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

Le provider prend l'hôte du pont (`reamHost(app)`). La connexion se résout ensuite
depuis le conteneur avec `container.make('eon')`.

Usage, avec une classe décorée :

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

`getConnection` vient de `@c9up/eon/services/connection`.

## quasar

**Remplace @adonisjs/redis** pour le pub/sub. Quasar se connecte à un serveur
compatible Redis (le test utilise Valkey) et envoie ou reçoit des messages sur un
canal.

Le test lance `docker.io/valkey/valkey:8.1-alpine` avec podman sur un port libre,
puis le supprime. Votre app a besoin d'un serveur Redis ou Valkey.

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
// received vaut ['hello'] dès que le message arrive
await redis.connection().quit()
```

Limite : le test couvre seulement le pub/sub. Les autres commandes Redis de
quasar ne sont pas vérifiées ici.

## station

**Aucun équivalent AdonisJS.** Station déclare une ressource d'administration pour
une entité (ici l'entité `Note` d'atlas) et la monte.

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

Limite : le test vérifie que la ressource est déclarée et montée. L'app de test
ne sert aucune route ni écran d'administration.
