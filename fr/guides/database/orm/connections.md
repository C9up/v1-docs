# Connexions

Ce guide couvre les connexions et le gestionnaire de connexions :

- Connexions chiffrées (TLS)
- Points d'entrée du query builder
- SQL brut et références
- État de santé et cycle de vie
- LISTEN / NOTIFY (PostgreSQL)
- Troncature
- Verrous consultatifs (advisory locks)
- Le gestionnaire de connexions

Atlas expose un singleton `db` — le service `Database` — ainsi
qu'un `ConnectionManager` (`db.manager`) qui détient la table des connexions
nommées. Le singleton est peuplé par `AtlasProvider.boot()` à partir des connexions
de votre `config/database.ts`.

```ts
import db from '@c9up/atlas/services/db'

const rows = await db.rawQuery('SELECT * FROM users WHERE id = ?', [id])
```

> Le singleton `db` lève une erreur s'il est accédé avant que `AtlasProvider.boot()`
> n'ait été exécuté — vérifiez que `@c9up/atlas/provider` figure dans les providers
> de votre `reamrc.ts` et que `config/database.ts` définit au moins une connexion.

## Connexions chiffrées (TLS)

Une connexion est en clair tant que son URL ne demande pas TLS. Pour
PostgreSQL, on le demande avec `sslmode`, et on donne les fichiers avec
`sslrootcert`, `sslcert` et `sslkey` :

```ts
url: 'postgres://app@db.internal:5432/app?sslmode=verify-full'
  + '&sslrootcert=/run/secrets/ca.crt'
  + '&sslcert=/run/secrets/app.crt&sslkey=/run/secrets/app.key'
```

`verify-full` chiffre, vérifie le certificat du serveur contre `sslrootcert` et
son nom contre l'hôte, et présente le certificat client quand le serveur le
demande. Ce que fait chaque mode :

| `sslmode` | Résultat |
|---|---|
| absent (et pas de `PGSSLMODE`) | en clair, sans tentative TLS |
| `disable` | en clair |
| `verify-full` | TLS, certificat et nom du serveur vérifiés |
| `require`, `verify-ca` | TLS, nom du serveur non vérifié : accepté avec un avertissement |
| `prefer`, `allow` | refusé avec `E_ATLAS_INSECURE_SSLMODE` : ils repassent en clair sans le dire |

Les variables `PGSSLMODE`, `PGSSLROOTCERT`, `PGSSLCERT` et `PGSSLKEY`
s'appliquent quand l'URL ne donne pas la valeur. Les fichiers sont vérifiés
avant la première connexion, et une erreur nomme celui qui ne se lit pas. Ils
sont relus à chaque nouvelle connexion : un certificat renouvelé est pris sans
redémarrer. La clé client doit être un fichier PEM déchiffré : une clé chiffrée
est refusée, avec la commande `openssl pkey` qui la déchiffre.

MySQL suit le même défaut : en clair tant que l'URL ne donne pas de `ssl-mode`
(`REQUIRED`, `VERIFY_CA`, `VERIFY_IDENTITY`, avec `ssl-ca`, `ssl-cert`,
`ssl-key`).

## Points d'entrée du query builder

```ts
db.query()                    // un query builder au niveau de la connexion
db.from('users')              // builder avec la table présélectionnée
db.table('users')             // builder d'insertion/écriture sur une table
db.insertQuery()              // un builder d'insertion
db.modelQuery(User)           // builder pour un modèle résolu à l'exécution
```

- `query(options?)` renvoie un `DatabaseQueryBuilder`. Passez `{ client: trx }`
  pour le router à travers une transaction, ou `{ mode: 'read' }` pour rejeter les
  écritures sur ce builder.
- `from(table)` présélectionne la table. Elle accepte également une source de type
  table dérivée — un builder ou un callback qui en construit un — avec un alias
  optionnel : `db.from(subquery, 'recent')`.
- `table(table)` est le pendant écriture/insertion avec la table présélectionnée.
- `insertQuery(options?)` reflète `query` pour le chemin d'insertion (accepte les
  mêmes options `{ client }` / `{ mode }`).
- `modelQuery(Model)` construit une requête pour une classe de modèle résolue à
  l'exécution. Pour du code statique, préférez
  `Model.query()` directement.

## SQL brut et références

```ts
await db.rawQuery('SELECT * FROM users WHERE id = :id', { id })

t.uuid('id').defaultTo(db.raw('gen_random_uuid()'))

db.query().orderBy(db.ref('posts.created_at'), 'desc')

const { rowsAffected } = await db.execute('DELETE FROM sessions WHERE expired = ?', [1])
```

- `rawQuery(sql, bindings?)` renvoie une requête brute chaînable et « thenable ».
  Les liaisons peuvent être positionnelles (`?` / `??`) ou nommées (`:name` /
  `:name:`).
- `raw(sql, params?)` construit un fragment `RawSql` pour les fragments de requête
  et les valeurs par défaut de colonnes qui sont des expressions SQL.
- `ref(column)` produit une référence de colonne validée et échappée selon le
  dialecte — utilisez-la là où une position de valeur doit être lue comme une
  colonne. Ce n'est jamais une liaison de valeur.
- `execute(sql, params?)` exécute une instruction pour son effet et résout
  `{ rowsAffected }`.

Tous les points d'entrée bruts (`rawQuery`, `raw`, `whereRaw`, `havingRaw`,
`orderByRaw`, `groupByRaw`, `joinRaw`) lisent les mêmes paramètres :

- `?` lie la valeur suivante, `??` insère la liaison suivante comme
  identifiant échappé, et `\?` est un point d'interrogation littéral — les
  opérateurs jsonb de PostgreSQL `?`, `?|` et `?&` s'écrivent `\?`, `\?|` et
  `\?&`.
- `$1`, `$2`… désignent les liaisons par leur position, ce que produit
  `RawSql.sql`. Un fragment utilise l'une ou l'autre notation, jamais les deux.
- `:name` et `:name:` (liaisons nommées) deviennent `?` et `??`. Un `:mot` qui
  n'est pas une clé de l'objet de liaisons reste tel quel, un transtypage `::`
  n'est jamais une liaison, et `\:` échappe un deux-points. Un fragment à
  liaisons nommées ne peut pas contenir aussi un `?` nu : écrivez un `?`
  littéral `\?`.
- Un paramètre, nommé ou non, est du texte dans une chaîne littérale, un
  identifiant entre guillemets (`"…"`, `` `…` `` sur MySQL et SQLite, `[…]` sur
  SQLite), un commentaire ou un corps entre dollars Postgres :
  `rawQuery("SELECT ':id' AS label, :id AS value", { id: 7 })` ne lie que le
  second `:id`. `db.raw()` n'a besoin d'aucune connexion : ses liaisons nommées
  sont gardées telles quelles et lues avec le dialecte de la requête qui
  utilise le fragment.
- Le nombre de liaisons doit correspondre aux paramètres, et une liaison
  `undefined` est refusée : une valeur manquante est une erreur, jamais un
  `NULL` silencieux.

Un fragment `raw()` garde ses liaisons où qu'il soit placé : dans `select()`,
comme valeur de `where()`/`having()` (`whereNot('role', db.raw("'admin'"))`
compare à l'expression, il ne la lie pas comme texte), dans `orderBy()`, et comme
valeur écrite : `insert()`, `multiInsert()`, `update()`, le `merge()` d'un upsert,
et `create()`, `createMany()` et `save()` d'un modèle :

```ts
await db.table('users').insert({ id: 1, email: db.raw('lower(?)', [input]) })
await User.create({ id: 2, createdAt: db.raw('CURRENT_TIMESTAMP') })
```

Sur PostgreSQL, une liaison n'a besoin d'aucun transtypage `::type` : atlas
demande à Postgres le type qu'il infère pour chaque paramètre et y convertit la
valeur, si bien que
`rawQuery('SELECT * FROM users WHERE company_id = ?', [uuid])` fonctionne sur
une colonne `uuid` à partir d'une simple chaîne JS. Une valeur qui ne convient
pas est signalée par sa position — `parameter $1: 'abc' is not a valid uuid` —
plutôt que par une erreur d'opérateur. Là où Postgres ne peut pas inférer le
type (un `SELECT ?` isolé), la liaison retombe sur `text`, comme avant.

Une liaison temporelle accepte toutes les formes que Postgres accepte : un
instant complet (`2026-03-10T00:00:00.000Z`) convient donc à une colonne `date`
et n'en garde que la date. atlas n'est jamais plus strict que la base qu'il
pilote.

## État de santé et cycle de vie

```ts
await db.ping()   // vérification de disponibilité de la connexion liée
await db.close()  // ferme le pool de la connexion liée
```

`ping()` fait un aller-retour vers le serveur à chaque appel. Une requête ne teste
pas sa connexion au préalable quand celle-ci a servi avec succès dans la dernière
seconde : une requête réussie coûte donc un seul aller-retour. Une connexion
inactive depuis plus longtemps est testée avant usage, et remplacée si elle est
morte.

`db.dialect` expose le dialecte de la connexion liée (`'sqlite'` | `'postgres'`
| `'mysql'`).

## LISTEN / NOTIFY (PostgreSQL)

```ts
const stop = await db.listen('jobs', (payload, notification) => {
  wake(payload)   // notification : { channel, payload, processId }
}, {
  onReconnect: () => catchUp(),         // les notifications envoyées pendant la coupure sont perdues
  onError: (error) => log.warn(error),  // par défaut : un avertissement du processus
})

await db.execute("SELECT pg_notify('jobs', ?)", [jobId])
await stop()
```

`listen()` se résout une fois que le serveur a confirmé le `LISTEN` : un
`NOTIFY` envoyé ensuite est bien livré. `NOTIFY` lui-même passe par `execute`
comme n'importe quelle instruction.

Tous les abonnements d'une connexion partagent **une seule** connexion dédiée,
ouverte hors du pool au premier `listen()` (avec les options de connexion du
pool, TLS compris) et fermée quand le dernier abonnement s'arrête ou que la
connexion se ferme — un processus à l'écoute ne monopolise aucune connexion du
pool et ne reste pas en vie une fois qu'il a cessé d'écouter. Quand cette
connexion tombe, atlas la rétablit et se réabonne à chaque canal, en
réessayant avec un délai croissant (jusqu'à 30 secondes) ; `onError` signale
chaque tentative échouée, et `onReconnect` se déclenche une fois la connexion
revenue. Un handler qui lève une erreur est lui aussi signalé via `onError`.

Un nom de canal fait de 1 à 63 octets, sans NUL — le serveur tronquerait un nom
plus long, et deux noms deviendraient un seul canal. `listen()` est rejeté avec
`E_ATLAS_LISTEN_UNSUPPORTED` sur SQLite et MySQL.

## Troncature

```ts
await db.truncate('sessions')          // vide une table
await db.truncate('posts', true)       // CASCADE sur Postgres
await db.truncateAllTables()           // vide toutes les tables utilisateur
await db.truncateAllTables(['audit_log'])
```

- `truncate(table, cascade?)` émet `TRUNCATE TABLE` sur Postgres/MySQL (avec
  `CASCADE` lorsque `cascade` est défini, Postgres uniquement) et `DELETE FROM`
  sur SQLite, qui n'a pas de `TRUNCATE`.
- `truncateAllTables(ignoreTables?)` vide toutes les tables utilisateur. Les tables
  du framework (`ream_*`) et les internes du dialecte sont laissées intactes ; les
  clés étrangères sont suspendues afin que l'ordre de suppression n'importe pas.
  C'est avant tout un utilitaire pour les suites de tests.

## Verrous consultatifs (advisory locks)

`getAdvisoryLock` / `releaseAdvisoryLock` prennent et libèrent un verrou
consultatif de session de la base. Ce sont des outils de bas niveau : lisez ce
qu'ils font avant de vous appuyer dessus.

- **Le verrou appartient à une connexion.** Les deux appels passent par le pool,
  sur la connexion qui répond. Le verrou est tenu par la connexion qui l'a pris.
- **Ce n'est pas un mutex entre deux requêtes d'un même processus.** Le verrou
  est réentrant sur sa connexion : un second `getAdvisoryLock(key)` qui tombe sur
  la même connexion du pool renvoie `true` alors que le premier détenteur est
  encore dans la section.
- **Une libération sur une autre connexion ne libère rien.** Quand
  `releaseAdvisoryLock(key)` tombe sur une autre connexion du pool, il renvoie
  `false`, et la clé reste verrouillée jusqu'à la fermeture de la connexion qui
  la tient. Les autres processus restent bloqués sur cette clé jusque-là.

Ce schéma ne tient que si les deux appels passent par une seule connexion : une
connexion enregistrée avec un pool d'une connexion (`pool: { min: 1, max: 1 }`),
qui ne sert à rien d'autre tant que le verrou est tenu. Même alors, le verrou
écarte les autres processus, pas les autres appels de celui-ci : deux exécutions
concurrentes du code ci-dessous dans un même processus partagent cette connexion,
reçoivent toutes deux `true`, et chaque acquisition demande sa propre libération
avant qu'un autre processus puisse prendre la clé. Lancez-le d'un seul endroit du
processus à la fois, une tâche planifiée par exemple.

```ts
// 'locks' est une connexion enregistrée avec pool: { min: 1, max: 1 }
const locks = db.connection('locks')

if (await locks.getAdvisoryLock('nightly-report')) {
  try {
    // produire le rapport
  } finally {
    await locks.releaseAdvisoryLock('nightly-report')
  }
}
```

Pour une section critique dans le code applicatif (un paiement, l'utilisation
d'un coupon, une tâche qui ne doit tourner qu'une fois), utilisez plutôt
[`@c9up/eclipse`](/fr/reference/eclipse) : ses verrous ont un propriétaire et une
expiration, et fonctionnent entre processus et entre machines. Voir
[Verrous](/fr/guides/digging-deeper/locks).

- Les deux appels sont **non bloquants** : `getAdvisoryLock` renvoie si le verrou a
  été acquis (Postgres `pg_try_advisory_lock`, MySQL `GET_LOCK(key, 0)`), et
  `releaseAdvisoryLock` renvoie s'il a été libéré.
- La clé peut être une `string` ou un `number`. Sur Postgres, une clé de type
  chaîne est hachée (FNV-1a, 32 bits) vers l'entier que demande la base. Le hachage
  est le même dans tous les processus, qui s'accordent donc sur la clé, mais deux
  noms différents peuvent tomber sur le même entier et partager alors un seul
  verrou. Sur MySQL, la chaîne est le nom du verrou lui-même.
- **Les deux lèvent une erreur sur SQLite** — SQLite n'a pas de verrous consultatifs.
  Protégez-vous par dialecte si votre code s'exécute aussi sur
  SQLite.

## Le gestionnaire de connexions

`db.manager` est l'unique propriétaire des connexions nommées. `AtlasProvider`
enregistre les connexions qu'il ouvre au démarrage, et votre code peut ajouter,
ouvrir, modifier ou libérer des connexions à l'exécution.

### Enregistrer et utiliser une seconde connexion

```ts
// Enregistre une config sans encore l'ouvrir.
db.manager.add('analytics', {
  url: 'postgres://user:pass@analytics-db:5432/reports',
  pool: { min: 1, max: 5 },
})

// Ouvre-la (idempotent — renvoie le handle vivant si déjà ouverte).
await db.manager.connect('analytics')

// Scope le service db sur cette connexion.
const rows = await db.connection('analytics').rawQuery('SELECT count(*) AS n FROM events')
```

`db.connection(name, options?)` renvoie un `DbService` scopé sur la connexion
nommée. Appelée sans nom, elle renvoie le service de la connexion par défaut ;
passez `{ mode: 'read' }` pour rejeter les écritures sur le service renvoyé. Elle
lève une erreur si aucune connexion n'est enregistrée sous `name`.

Un modèle peut aussi se lier à une connexion non par défaut depuis un simple import
via `static connection = 'analytics'`, ce qui se résout à travers le même
gestionnaire.

### Configuration et ouverture

```ts
db.manager.add('reports', config)           // enregistre la config, N'ouvre PAS
await db.manager.connect('reports')         // ouvre (ou renvoie le handle vivant)
await db.manager.connect('reports', config) // ouvre avec une config en ligne
db.manager.patch('reports', newConfig)      // remplace la config ; le pool vivant se draine en arrière-plan
```

- `add(name, config)` enregistre une config de connexion sans l'ouvrir. C'est un
  no-op si le nom est déjà enregistré — utilisez `patch` pour remplacer une config
  existante.
- `connect(name, config?)` ouvre la connexion et est idempotente. La connexion doit
  avoir été `add`ée au préalable, ou vous passez sa config en ligne.
- `patch(name, config)` remplace la config d'une connexion. Si elle est actuellement
  ouverte, le pool vivant est déconnecté en arrière-plan (les requêtes en cours se
  drainent) et le nœud revient à `registered`, de sorte que le prochain `connect`
  ouvre un pool neuf.

### Résolution et inspection

```ts
db.manager.has('analytics')          // une connexion est-elle enregistrée ?
db.manager.isConnected('analytics')  // le pool est-il actif (open ou migrating) ?
db.manager.connection('analytics')   // le handle vivant, ou undefined si inactif
db.manager.connections               // ReadonlyMap<string, ConnectionNode>
db.manager.get('analytics')          // le ConnectionNode, ou undefined
```

- `has(name)` indique si une connexion est enregistrée (dans n'importe quel état).
- `isConnected(name)` vaut `true` uniquement lorsque le pool est actif — `open` ou
  `migrating`.
- `connection(name)` renvoie le handle vivant `AsyncDatabaseConnection`, ou
  `undefined` lorsque le pool n'est pas actif.

Chaque connexion gérée est un `ConnectionNode` — `{ name, config, connection?, state }`
— dont le `state` vaut `registered` | `open` | `migrating` | `closing` | `closed`.

### Fermeture et libération

```ts
await db.manager.close('analytics')        // ferme le pool, conserve le nœud (state → closed)
await db.manager.close('analytics', true)  // ferme ET retire le nœud
await db.manager.release('analytics')      // ferme et retire entièrement le nœud
await db.manager.closeAll()                // ferme tous les pools, conserve les nœuds
await db.manager.closeAll(true)            // ferme tous les pools ET retire tous les nœuds
```

- `close(name, release?)` ferme le pool de la connexion et conserve le nœud (state
  → `closed`) afin qu'il puisse être rouvert. Passez `release: true` pour aussi
  retirer le nœud.
- `closeAll(release?)` ferme le pool de chaque connexion ; `release: true` retire
  aussi chaque nœud.
- `release(name)` ferme et retire entièrement un nœud unique (équivalent à
  `close(name, true)`).

### État de migration

```ts
db.manager.markMigrating('analytics')  // open → migrating (le pool reste actif)
db.manager.endMigrating('analytics')   // migrating → open
```

`markMigrating` déplace une connexion ouverte vers l'état `migrating` — le pool
reste actif, de sorte que `isConnected` et `connection` continuent de résoudre.
`endMigrating` la restaure à `open`. C'est le runner de migrations qui pilote ces
transitions.

### Événements de cycle de vie

Le gestionnaire est un `EventEmitter` Node. Abonnez-vous avec `on` / `once` et
désabonnez-vous avec `off` :

```ts
db.manager.on('connect', (node) => log.info(`ouverte ${node.name}`))
db.manager.on('disconnect', (node) => log.info(`fermée ${node.name}`))
db.manager.on('error', (node, err) => log.error(`échec de connexion pour ${node.name}`, err))
```

- `connect` se déclenche à l'ouverture d'un pool ; `disconnect` à sa fermeture ;
  les deux appellent le listener avec le `ConnectionNode`.
- `error` se déclenche lorsque l'ouverture d'une connexion échoue et appelle le
  listener avec `(node, error)`.

### Enregistrement interne

`register(name, config, connection)` et `deregister(name, connection?)` enregistrent
et retirent une connexion déjà ouverte sans l'ouvrir ni la fermer — elles servent de
socle à `AtlasProvider`, qui ouvre lui-même les pools de démarrage avec sa propre
logique de retry/rollback. Dans le code applicatif, préférez `add` + `connect` (et
`close` / `release`).
