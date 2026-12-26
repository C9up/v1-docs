# Émetteur

Ce guide couvre l'émetteur d'événements :

- L'Emitter
- Câblage
- Dans un handler — `ctx.events`
- Events de lifecycle du core
- Enregistrer des souscripteurs
- Configuration
- Livraison durable et outbox
- Tests
- Notes

Ream embarque un event bus comme **primitive du core** — au même titre que le
router, la couche HTTP et le scheduler, il fait partie de `@c9up/ream` lui-même
(adossé à une crate Rust native). Un emitter in-process de base fonctionne avec
**zéro infrastructure externe** ; un store durable adossé à Redis est une option
de build pour la production.

## L'Emitter

`Emitter` supporte à la fois les events nommés (string) et les events à base de
classe, plus les souscriptions wildcard et le request/reply — le tout via la
même instance.

```ts
import { Emitter } from '@c9up/ream'

// Events string
emitter.on('user:registered', (user) => sendWelcome(user))
await emitter.emit('user:registered', { id: 1 })

// Events à base de classe (typés)
class TaskDeclared extends BaseEvent {
  constructor(public task: Task) { super() }
}
emitter.on(TaskDeclared, [SendNotification])  // classe listener (résolue par DI)
await new TaskDeclared(task).emit()

// Souscriptions wildcard (moteur de pattern Rust)
const unsubscribe = await emitter.onAny('order.*', (name, data) => audit(name, data))

// Request / reply
const user = await emitter.request('query:user.find', { id: 1 })
```

### `emit` se résout quand les écouteurs ont fini

`emit()` renvoie une promesse qui se résout une fois **tous** les écouteurs
terminés — l'attendre, c'est ainsi qu'un handler s'assure que le travail qu'il a
déclenché a bien eu lieu avant de répondre. Les écouteurs tournent en
**parallèle** ; `emitSerial()` les enchaîne, pour quand l'un prépare ce que le
suivant lit.

```ts
await emitter.emit('order:placed', order)        // en parallèle
await emitter.emitSerial('order:placed', order)  // un à la fois
```

Ne pas l'attendre garde la forme « on tire et on oublie ». Un écouteur qui lève
est rapporté sur le canal d'erreur et **n'annule pas** les autres : un abonné
défaillant ne doit pas annuler en silence la réaction à un événement qu'il ne
possède pas.

### Gérer les écouteurs

```ts
emitter.once('boot:ready', run)         // la prochaine occurrence seulement
emitter.off('boot:ready', run)          // en retirer un
emitter.listenIf(config.audit, 'x', fn) // n'enregistre que si le drapeau tient ; rend le désabonnement
emitter.listenerCount('x')              // combien, ou tous sans argument
emitter.clearListeners('x')             // vide un événement
emitter.clearAllListeners()             // vide tout, listeners joker compris
emitter.onError((event, error) => report(event, error))
```

Chacune prend un event string ou une classe d'event
(`emitter.off(UserRegistered, listener)`, `emitter.listenerCount(UserRegistered)`).
Le même listener enregistré deux fois pour un event ne tourne qu'une fois.

### Formes de listener

Les deux sortes d'event acceptent les mêmes listeners :

```ts
const SendVerificationEmail = () => import('#listeners/send_verification_email.js')

emitter.on(UserRegistered, (event) => audit(event))          // une fonction
emitter.on(UserRegistered, [SendWelcome])                      // une classe, méthode `handle`
emitter.on('user:registered', [SendWelcome, 'onRegistered'])   // une classe et une méthode
emitter.on(UserRegistered, [SendVerificationEmail])            // paresseux : importé au premier emit
emitter.on('user:registered', SendWelcome)                     // raccourci de [SendWelcome]

emitter.listen(UserRegistered, [SendVerificationEmail, AuditLog]) // plusieurs, chacun en [listener, 'handle']
emitter.off(UserRegistered, [SendWelcome, 'onRegistered'])      // un tuple se retrouve par classe et méthode
```

Les **classes** listener sont construites via le container IoC : elles
bénéficient donc de l'injection de dépendances ; sans container elles sont
construites avec `new`. Le module d'un listener paresseux — et ce qu'il importe,
un mailer ou une queue — est chargé au premier emit, pas au boot, puis gardé
pour les suivants ; son export par défaut est la classe listener. Une méthode
absente de l'instance est rapportée comme une erreur. Les listeners fonction
inline marchent toujours, même sans container.

La forme chaîne `'#listeners/x.method'` d'AdonisJS n'est pas acceptée : elle a
besoin de l'importeur de modules de l'application, que l'emitter n'a pas. Un
tuple paresseux dit la même chose.

### Souscriptions joker

`onAny()` rend une fonction de désabonnement ; `offAny()` prend le listener :

```ts
const unsubscribe = await emitter.onAny(audit)              // tous les events
const scoped = await emitter.onAny('order.*', audit)        // un motif

await unsubscribe()
await emitter.offAny(audit)                                 // ou par listener
```

Un listener joker reçoit le nom de l'event et la valeur émise, une fois par
event qui correspond, et tourne avec l'identifiant de corrélation actif là où
l'event a été émis (`emitter.getCorrelationId()`). L'identifiant voyage sur
l'enveloppe de l'event natif, pas dans le payload. Un listener qui lève ou
rejette est rapporté via `onError` comme tout autre listener ; il ne peut pas
faire tomber le process.

La valeur traverse le bus natif en JSON : un listener joker en reçoit une copie.
Un event de classe arrive comme un objet simple sous son `eventName`, une `Date`
comme sa chaîne ISO. Les listeners enregistrés avec `on()` reçoivent la valeur
elle-même.

::: tip Pourquoi des promesses
Les deux sont des promesses, et la fonction de désabonnement est
`() => Promise<void>` plutôt que `() => void`. S'abonner et se désabonner
traversent la frontière NAPI vers le bus Rust, et rendre la main avant que
l'appel n'atterrisse perdrait des events. Elle reste assignable partout où
un `() => void` est attendu — attendez-la quand l'assertion suivante
dépend de la souscription réellement disparue.
:::

### Requête et réponse

`onRequest()` enregistre le handler unique qui répond à un nom de requête. Il
reçoit l'enveloppe de la requête en JSON et une fonction `reply` ; `request()`
se résout avec ce qu'il répond, lu comme du JSON quand c'en est.

```ts
emitter.onRequest('query:user.find', (eventJson, reply) => {
  const { data } = JSON.parse(eventJson)
  reply(JSON.stringify(users.find(JSON.parse(data).id)))
})

const user = await emitter.request('query:user.find', { id: 1 }, 1000)
```

Un handler qui lève ou rejette termine cette requête tout de suite :
`request()` rejette avec `E_EVENTS_HANDLER_FAILED`, dont le message reprend
celui du handler, et l'échec est rapporté via `onError`. Le process continue
de tourner. Une requête à laquelle aucun handler ne répond rejette avec
`E_EVENTS_NO_REQUEST_HANDLER`, une requête sans réponse à temps avec
`E_EVENTS_TIMEOUT`.

## Câblage

`EventsProvider` binde le bus dans le container. Enregistrez-le (il fait partie du
set de providers recommandé), puis résolvez l'emitter via le token `events`.

```ts
// providers de reamrc.ts
() => import('@c9up/ream/events/provider')
```

```ts
const emitter = await app.container.make('events')   // ou 'emitter'
```

Le provider binde trois tokens vers le même emitter — `events` (principal),
`emitter` (un alias), et `bus` (le `EventBus` natif bas niveau).

Un listener ne garde pas le process en vie : une commande console se termine
quand son travail est fini, même avec un `onAny` ou un `onRequest` enregistré au
preload. Un serveur reste debout grâce à sa socket. À l'arrêt, le provider retire
tous les listeners, souscriptions joker et handlers de requête que le bus garde.

## Dans un handler — `ctx.events`

Quand `EventsProvider` est enregistré, l'emitter est attaché à chaque
`HttpContext` : un handler peut émettre sans passer par le container :

```ts
router.post('/users', async (ctx) => {
  const user = await createUser(ctx.request.body())
  ctx.events?.emit('user:created', user)   // undefined si events non câblés
  ctx.response.json(user)
})
```

`ctx.events` est `undefined` quand aucun `EventsProvider` n'est enregistré — les
apps sans events ne paient rien (le bus natif n'est même pas chargé).

## Events de lifecycle du core

Le core ream émet lui-même quelques events de domaine via le bus (uniquement si
les events sont câblés). Souscrivez-y comme à n'importe quel event :

| Event | Quand | Payload |
|---|---|---|
| `app:ready` | une fois, après le `ready()` de chaque provider | `{ environment }` |
| `exception` | un handler a throw (chemin d'erreur uniquement) | `{ id, method, path, error }` |

Les events `http:request` / `http:response` par-requête ne sont **pas** émis par
défaut (ils taxeraient le hot path) ; ils pourront devenir un opt-in.

## Enregistrer des souscripteurs

Un souscripteur c'est juste du code qui appelle `emitter.on(...)`. On le câble au
boot en **preloadant** un fichier depuis `reamrc.ts` (le même mécanisme que les
routes) :

```ts
// start/events.ts
import emitter from '@c9up/ream/events/services/main'
const SendWelcome = () => import('#listeners/send_welcome.js')

emitter.on('user:created', [SendWelcome])   // importé au premier 'user:created'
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
  store: 'memory',   // le défaut, et le seul store de ce build
})
```

La clé `outbox` active l'outbox transactionnelle et son relais. Voir
[Livraison durable et outbox](#livraison-durable-et-outbox).

Le store est en mémoire. La crate native a un store Redis durable derrière la
feature cargo `redis-store` et une boucle de relivraison, mais aucun des deux
n'est encore atteignable depuis JavaScript : le provider les refuse au boot
plutôt que de les ignorer. Un `store` autre que `'memory'` échoue avec
`E_EVENTS_UNSUPPORTED_STORE`, toute autre option (`retries` comprise) avec
`E_EVENTS_UNSUPPORTED_OPTION`.

## Livraison durable et outbox

`emit` exécute les listeners une fois. Si un listener lève une erreur, elle est
journalisée et l'événement est perdu pour ce listener : rien ne le relance.
C'est acceptable pour une ligne de log ou un cache à rafraîchir. Ce ne l'est pas
quand le listener fait un travail qui doit avoir lieu : recalculer un score,
envoyer une facture, lancer l'étape suivante d'une chaîne.

Pour ce travail, utilisez un **abonné durable**. Ream vous dit alors, abonné par
abonné, si le travail a été fait, et ne relance que les abonnés qui ont échoué.

### Abonnés durables

Un abonné durable a un nom. Ce nom doit rester le même d'un déploiement à
l'autre : ream s'en sert, avec l'id de l'événement, pour se souvenir des abonnés
qui ont déjà fait leur travail.

```ts
emitter.subscribe(TaskCompleted, 'scoring.rescore', async (data, delivery) => {
  await scoring.rescore(data.taskId)
})

emitter.subscribe('invoice.paid', 'mail.receipt', [SendReceipt, 'handle'])
```

- Le listener reçoit les données de l'événement après un aller-retour en JSON :
  des champs simples, sans méthodes, les dates en chaînes ISO. Il reçoit les
  mêmes données à la première livraison et lors d'une relance.
- Le second argument lui donne le `type` de l'événement, son `eventId`,
  `occurredAt`, le `correlationId` et son propre nom (`subscriber`).
- Deux abonnés du même nom sur le même événement sont refusés avec
  `E_EVENTS_DUPLICATE_SUBSCRIBER`.
- Un abonné durable ne s'exécute pas sur `emit`. Il s'exécute sur `deliver` et
  sur les livraisons de l'outbox, parce qu'il peut s'exécuter plus d'une fois.

`deliver` exécute les abonnés et renvoie un rapport au lieu de lever une erreur :

```ts
const report = await emitter.deliver(new TaskCompleted(task.id))

report.succeeded  // ['scoring.rescore']
report.failed     // [{ subscriber: 'mail.receipt', error }]
report.complete   // false : au moins un abonné a encore du travail
```

Chaque abonné s'exécute seul : un abonné qui échoue n'arrête pas les autres. Son
erreur part aussi sur `emitter:error`.

Un événement est une instance de classe, ou un objet simple avec un `type` en
chaîne. Il garde son propre `eventId` s'il en a un ; sinon ream crée un UUID. Un
événement qui ne se convertit pas en JSON (un cycle, un `BigInt`) est refusé avec
`E_EVENTS_INVALID_ARGUMENT`.

### Exécuter un abonné dans un contexte

`aroundDelivery` enveloppe chaque appel d'un abonné durable. Servez-vous-en pour
exécuter l'abonné dans le bon tenant, une transaction ou un span de traçage :

```ts
emitter.aroundDelivery(async (delivery, next) => {
  const tenantId = Reflect.get(Object(delivery.data), 'tenantId')
  return tenancy.run(tenantId, next)
})
```

Le premier hook enregistré est le plus extérieur.

### Ne faire le travail qu'une fois

Une relance ne doit pas réexécuter un abonné qui a déjà réussi. Un
`DeliveryGuard` s'en souvient, par nom d'abonné et id d'événement :

```ts
import { MemoryDeliveryGuard } from '@c9up/ream/events'

const guard = new MemoryDeliveryGuard()
await emitter.deliver(event, { guard })  // 'mail.receipt' échoue
await emitter.deliver(event, { guard })  // seul 'mail.receipt' est relancé
```

Le garde empêche aussi deux livraisons d'exécuter le même abonné pour le même
événement en même temps. Si le garde est injoignable, l'abonné ne s'exécute
pas : il compte comme un échec et sera relancé plus tard.

`MemoryDeliveryGuard` vit dans la mémoire du processus. Avec plusieurs
instances, utilisez un garde adossé à votre base de données.

### Marquer le travail comme fait dans votre transaction

Le garde marque un abonné comme servi après son retour. Si le processus
s'arrête entre le commit de votre abonné et cette marque, l'abonné s'exécute de
nouveau à la relance. Quand l'abonné écrit dans la base du garde, écrivez la
marque dans la même transaction :

```ts
import db from '@c9up/atlas/services/db'

emitter.subscribe(TaskCompleted, 'scoring.rescore', async (data, delivery) => {
  await db.transaction(async (trx) => {
    await Score.create({ taskId: data.taskId }, { client: trx })
    await delivery.markDone(trx)
  })
})
```

- La marque est validée avec vos changements, ou annulée avec eux.
- Une fois `markDone` appelé, la livraison n'est faite que si cette transaction
  est validée. Annulée, ou encore ouverte au retour de l'abonné, la livraison
  échoue avec `E_EVENTS_DELIVERY_NOT_MARKED` et elle est relancée.
- Si l'abonné lève une erreur après la validation, l'erreur est signalée, mais
  l'abonné ne s'exécute plus.
- Si une autre livraison a déjà marqué le travail comme fait (son bail a expiré
  pendant que la vôtre tournait), `markDone` lève `E_EVENTS_ALREADY_DELIVERED`.
  Laissez l'erreur annuler la transaction : vos changements ne sont pas
  appliqués deux fois. Le rapport classe l'abonné comme sauté.
- `markDone` exige une transaction ouverte de la base du garde. Tout le reste
  est refusé avec `E_EVENTS_DELIVERY_NO_TRANSACTION`. Appelez-la une fois, avant
  le retour de l'abonné. Sans garde, elle ne fait rien.

### L'outbox

Un événement émis seulement après une modification est perdu si le processus
s'arrête entre les deux. L'outbox écrit l'événement **dans la même transaction**
que la modification :

- si la transaction est validée, l'événement est enregistré avec elle ;
- si elle est annulée, l'événement n'a jamais existé.

```ts
const outbox = await app.container.make('outbox')

await db.transaction(async (tx) => {
  await task.merge({ completedAt: now }).useTransaction(tx).save()
  await outbox.record(tx, { type: 'task.completed', eventId: task.uuid, taskId: task.id })
})
```

Votre code métier n'a pas besoin d'importer ream pour déclarer un événement : un
objet avec un `type` et un `eventId` suffit.

Après la validation, ream livre l'événement tout de suite. Quand tous les
abonnés réussissent, l'événement quitte l'outbox. Sinon il y reste et le relais
le relance.

`record` hors d'une transaction est refusé avec `E_EVENTS_OUTBOX_NO_TRANSACTION`.

### Le relais

Le relais tourne en arrière-plan. À chaque tour, il :

1. prend un lot d'événements arrivés à échéance ;
2. les livre de nouveau, aux abonnés qui n'ont pas encore réussi ;
3. attend un peu plus longtemps avant chaque nouvelle tentative (1 s, 2 s,
   4 s…, jusqu'à un plafond).

Après la dernière tentative, l'événement devient une **lettre morte**. Il reste
dans le store pour que vous puissiez le lire, et le relais ne le reprend plus.
Ream écrit une ligne sur stderr et émet `events:dead-letter` :

```ts
emitter.on('events:dead-letter', ({ type, eventId, attempts, failed }) => {
  alerts.notify(`${type} ${eventId} : ${failed.map((f) => f.subscriber).join(', ')}`)
})
```

Le relais démarre quand l'application est prête et s'arrête à l'extinction,
après le tour en cours. Il ne garde pas le processus en vie à lui seul.

Plusieurs instances peuvent faire tourner chacune un relais. Le store confie
chaque ligne à une seule instance à la fois, et le garde empêche un abonné de
s'exécuter deux fois.

### Configurer l'outbox

```ts
// config/events.ts
import { defineConfig } from '@c9up/ream/events/config'
import { MemoryDeliveryGuard, MemoryOutboxStore } from '@c9up/ream/events'

export default defineConfig({
  outbox: {
    store: () => new MemoryOutboxStore(),
    guard: () => new MemoryDeliveryGuard(),
    batchSize: 50,        // événements par tour du relais
    pollInterval: '1s',   // pause quand il n'y a rien à faire
    minDelay: '1s',       // délai de la première relance, doublé à chaque tentative
    maxDelay: '5m',       // plafond du délai de relance
    maxAttempts: 10,      // tentatives avant la lettre morte
    grace: '30s',         // temps laissé à la première livraison avant que le relais puisse prendre l'événement
    lease: '1m',          // durée de réservation d'un événement ou d'un abonné pris
    retention: '7d',      // durée pendant laquelle le garde se souvient d'un abonné servi
  },
})
```

`store` et `guard` sont obligatoires. Le store et le garde en mémoire servent
aux tests et aux applications à un seul processus : ils perdent tout au
redémarrage. En production, utilisez le store et le garde de votre paquet de
base de données : avec atlas, voir
[Événements durables sur PostgreSQL](/fr/guides/database/orm/outbox).

Les durées acceptent des millisecondes ou une chaîne comme `'30s'`. Un réglage
faux ou une clé inconnue fait échouer le boot avec `E_EVENTS_UNSUPPORTED_OPTION`.

Avec une outbox configurée, le conteneur la lie sous `'outbox'`, comme dans
l'exemple plus haut. Sans outbox, rien n'est lié.

### Écrire un store

Un store implémente `OutboxStore` : `isTransaction`, `enqueue`, `afterCommit`,
`claim`, `remove`, `reschedule`, `bury` et `deadLetters`. Un garde implémente
`DeliveryGuard` : `claim`, `commit`, `release` et `prune`. Le handle de
transaction passé à `record` n'est lu que par le store.

Pour prendre en charge `markDone`, un garde implémente aussi
`TransactionalDeliveryGuard` : `isTransaction`, `commitIn` et `isDone`.
`commitIn` écrit la marque dans la transaction, sauf si la clé est déjà faite,
et renvoie `'marked'` ou `'done'`. Un second `commitIn` de la même clé doit
attendre la transaction du premier (un verrou de ligne), pour voir la première
marque une fois validée. `isDone` ne répond oui que pour une marque validée.

L'outbox n'envoie jamais de date. Elle envoie des délais : « dû dans
30 secondes », « oubliez ce qui a été servi il y a plus de 7 jours ». Le store
les ajoute à sa propre horloge. Un store en base de données utilise le `now()`
de la base : deux serveurs dont les horloges divergent restent d'accord sur le
moment où une ligne est due.

## Tests

`FakeBus` est un bus en mémoire drop-in pour les tests — aucun binding natif
requis :

```ts
import { FakeBus } from '@c9up/ream/events/testing'

const bus = new FakeBus()
const emitter = new Emitter(bus)
emitter.emit('order.created', { id: 42 })
expect(bus.getEmitted()[0].name).toBe('order.created')
```

Pour des assertions contre le vrai bus Rust, `@c9up/helix` expose des helpers
observateurs (`collect`, `waitForEvent`, `assertEmitted`) via
`@c9up/ream/events/helix`.

### Simuler des events

`fake()` empêche les events nommés d'atteindre leurs écouteurs **et** le bus, et
les collecte à la place — un test vérifie donc ce qu'une action a annoncé sans
exécuter toute la réaction qui s'ensuit :

```ts
const events = emitter.fake(['user:registered'])

await register(payload)

events.assertEmitted('user:registered')
events.assertEmittedCount('user:registered', 1)
events.assertNotEmitted('user:deleted')

emitter.restore()
```

Sans argument, tous les events sont simulés. Rappeler `fake()` abandonne le
tampon précédent et en démarre un neuf.

Le tampon restaure l'emitter en sortant d'un bloc `using` : un test qui lève au
milieu ne peut pas laisser les events simulés pour le suivant.

```ts
{
  using events = emitter.fake()
  await register(payload)
  events.assertEmitted('user:registered')
}
// la livraison est de nouveau active ici, quelle que soit la sortie du bloc
```

Les events à base de classe se simulent par leur classe :

```ts
const events = emitter.fake([TaskDeclared])
await new TaskDeclared(task).emit()
events.assertEmitted(TaskDeclared)
```

Surface complète du tampon : `all()`, `size()`, `exists()`, `find()`,
`assertEmitted()`, `assertEmittedCount()`, `assertNotEmitted()`,
`assertNoneEmitted()`, `flush()`. `exists()`, `find()`, `assertEmitted()` et
`assertNotEmitted()` prennent un chercheur optionnel pour viser une émission
parmi plusieurs du même event :

```ts
events.assertEmitted<{ total: number }>('order:placed', ({ data }) => data.total === 99)
```

## Notes

- `import '@c9up/ream'` expose `Emitter` et `BaseEvent` **sans** charger le
  binaire natif (référencés via `import type`). Le `EventsProvider` et le
  `EventBus` (qui chargent le natif) vivent sur le sous-chemin
  `@c9up/ream/events`.
- Les listeners string et classe qui throw sont isolés ; les échecs remontent
  sur le canal `emitter:error` (ou stderr si aucun n'est câblé). Le `bus.emit`
  cross-service part quand même — l'event de domaine a déjà eu lieu.
