# Tâches, cache et notifications

Ces paquets lancent du travail en arrière-plan, mettent des valeurs en cache,
verrouillent une section, envoient du courrier et des notifications push, et
lisent le courrier entrant.

## bay

**Remplace @adonisjs/queue.** Bay envoie une tâche dans une file d'attente, et un
worker l'exécute. Le test utilise l'adaptateur mémoire.

Branchement : `providers/c9up/bay_provider.ts` (le fichier de pont d'une ligne).
L'adaptateur est dans `config/c9up.ts` :

```ts
import { defineConfig as defineQueue, drivers } from '@c9up/bay'

queue: defineQueue({ default: 'memory', adapters: { memory: drivers.memory() } }),
```

Usage :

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
await queue.processOne()    // true, la tâche a tourné
await queue.size()          // 0
```

Limite : le test utilise l'adaptateur mémoire, qui garde les tâches dans le
processus. En production, prenez un adaptateur persistant.

## echo

**Remplace @adonisjs/cache.** Echo range des valeurs sous une clé, avec une durée
de vie, et peut calculer une valeur une seule fois avec `getOrSet`.

Branchement : `providers/c9up/echo_provider.ts`. Le pilote est dans
`config/c9up.ts` :

```ts
cache: { driver: 'memory', prefix: 'interop', ttl: 60 },
```

Usage :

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
await cache.getOrSet({ key: 'k', factory }) // 'computed', la fabrique tourne
await cache.getOrSet({ key: 'k', factory }) // 'computed', depuis le cache
```

Limite : le test n'utilise que le pilote mémoire.

## eclipse

**Remplace @adonisjs/lock.** Eclipse exécute une section critique tant qu'un
verrou nommé est tenu. Une deuxième tentative sur le même nom ne s'exécute pas.

Branchement : `providers/c9up/eclipse_provider.ts`, avec le magasin dans
`config/c9up.ts` :

```ts
lock: defineLock({ default: 'memory', stores: { memory: stores.memory() } }),
```

Usage :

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
  // ranInner vaut false : le verrou est déjà tenu
})
// ranOuter vaut true, runs vaut 1
```

Limite : le magasin mémoire ne marche que dans un seul processus. Utilisez un
magasin partagé quand plusieurs serveurs lancent la même tâche.

## rover

**Remplace @adonisjs/mail.** Rover envoie des messages par un expéditeur nommé.
Le test enregistre son propre transport, qui garde les messages en mémoire.

Branchement : `providers/c9up/rover_provider.ts`. L'expéditeur et le transport
personnalisé sont dans `config/c9up.ts` :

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

Usage :

```ts
import { Mail } from '@c9up/rover'

const mail = await app.container.make(Mail)
await mail.send((message) => {
  message.to('user@example.com').subject('Welcome').text('Hello there')
})
// sentMail contient un message de sujet 'Welcome'
```

Dans une vraie app, remplacez `capture` par le transport SMTP ou API que vous
utilisez.

## nova

**Aucun équivalent AdonisJS** (Web Push). Nova signe un message push avec des clés
VAPID et le remet au service de push. Le test injecte le client HTTP : aucune
requête ne sort du test.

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
// result.ok vaut true
```

Gardez la clé privée VAPID hors du code et hors du dépôt.

## goldstone

**Aucun équivalent AdonisJS** (courrier entrant). Goldstone lit un message brut
RFC 5322 avec un moteur natif. C'est la partie dont une app a besoin pour lire le
courrier qu'elle reçoit.

```ts
import { isNativeAvailable, parseMessage } from '@c9up/goldstone'

const message = await parseMessage(Buffer.from(raw))
message.subject                  // 'Weekly report'
message.from[0]?.address         // 'ada@example.com'
message.text                     // contient 'All green.'
```

Limite : le test lit un message depuis un buffer. Il ne se connecte à aucun
serveur IMAP.
