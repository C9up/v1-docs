# Files de tâches

Ce guide couvre les tâches en arrière-plan avec bay :

- Cas d'usage
- Un job est une classe
- Priorités et jobs uniques
- Contexte, dispatch fluide et suivi d'un job
- Workers
- Config
- Drivers
- L'enregistrement mis en file
- Retry actuel
- Limites actuelles (importantes)
- Checklist prod
- Bonnes pratiques
- Redis via Quasar

Bay est le module de file de jobs de l'écosystème Ream (`@c9up/bay`).

![La vie d'une tâche en file. await SendEmail.dispatch({ to }).toQueue('emails') la place en delayed quand elle a un délai ('10s'), sinon directement en pending. Un worker (ream queue:work --concurrency=10) la prend : active, où execute() s'exécute et un timeout ('1m') interrompt this.signal. Si elle se termine, la tâche est completed. Si elle lève une erreur ou dépasse son temps et qu'il reste des essais (maxRetries: 5), elle revient en pending après exponentialBackoff ; sinon elle est failed, failed(error) s'exécute une fois et queue.failedJobs() la liste.](/images/queues-fr.webp){width=640 height=640 loading=lazy}

## Cas d'usage

- traitement asynchrone de tâches lourdes
- retries, délais et timeouts par job
- files nommées, pour qu'une file lente n'affame pas une file rapide
- drivers interchangeables (`Memory`, `Redis`)

## Un job est une classe

```bash
ream make:job SendEmail            # app/jobs/send_email.ts
ream make:job emails/SendInvoice   # app/jobs/emails/send_invoice.ts
```

```ts
import { Job } from '@c9up/bay'
import type { JobOptions } from '@c9up/bay'

export default class SendEmail extends Job<{ to: string }> {
  static options: JobOptions = {
    queue: 'emails',   // la file où il attend            (défaut : 'default')
    maxRetries: 5,     // combien de fois le handler peut tourner  (défaut : 3)
    delay: '10s',      // le retenir avant qu'un worker le prenne
    timeout: '1m',     // le temps accordé au handler
  }

  async execute() {
    await mail.send(this.payload.to)
  }

  async failed(error: Error) {
    // Une fois la DERNIÈRE tentative échouée — l'alerte ou le nettoyage,
    // pas le retry.
  }
}
```

```ts
import queue from '@c9up/bay/services/main'

await queue.dispatch(SendEmail, { to: 'user@example.com' })
await queue.dispatch(SendEmail, { to: '…' }, { queue: 'critical' })  // surcharge
```

`execute()` ne prend aucun argument : la charge est sur l'instance, typée par le
paramètre de la classe — un champ que le handler lit ne peut donc pas être un
champ que l'appelant n'a jamais envoyé.

Le job est construit par le conteneur : il reçoit ses dépendances dans son
constructeur, comme un contrôleur :

```ts
@inject()
export default class SendInvoice extends Job<{ id: number }> {
  constructor(private mailer: Mailer, private invoices: InvoiceRepository) {
    super()
  }
}
```

`jobFactory` dans `config/queue.ts` remplace le conteneur quand un job doit être
construit autrement. Une fabrique qui lève une erreur compte comme une tentative
échouée, relancée comme les autres.

L'enregistrement par nom fonctionne toujours, et c'est ce qu'il faut à un job
dont le nom est calculé à l'exécution :

```ts
queue.register('mail.send', {
  async handle(payload) { /* … */ },
})
await queue.dispatch('mail.send', { to: '…' }, { maxAttempts: 5 })
```

## Priorités et jobs uniques

```ts
await queue.dispatch(SendAlert, payload, { priority: 1 })   // 1 passe en premier, 10 en dernier, 5 par défaut
await queue.dispatch(SendInvoice, { orderId: 42 }, { dedup: { id: 'order-42' } })
await queue.dispatch(SyncDraft, draft, { dedup: { id: 'draft-7', ttl: '2s', extend: true } })
```

Dans une même file, une `priority` plus basse passe d'abord ; les jobs d'une même
priorité gardent leur ordre d'arrivée. `dedup` ne met le job en file que si aucun
job du même nom ne tient cet id, et `dispatch` renvoie l'id de celui qui le tient.
Sans `ttl`, l'id est tenu jusqu'à ce que le job se termine ou échoue
définitivement (un job relancé le tient toujours) ; avec `ttl`, il l'est au plus
ce temps-là, et `extend` relance la fenêtre à chaque doublon.

## Contexte, dispatch fluide et suivi d'un job

`this.context` décrit la tentative en cours : `jobId`, `name`, `attempt` (1 au
premier passage), `queue`, `priority`, `acquiredAt` et `stalledCount`, figés. Un
handler enregistré par nom le reçoit en troisième argument de
`handle(payload, signal, context)`.

```ts
async execute() {
  if (this.context.attempt > 1) logger.info(`nouvelle tentative ${this.context.jobId}`)
}
```

Une classe de job se met elle-même en file via la queue liée à `services/main` ;
attendre le builder l'envoie :

```ts
const { jobId } = await SendEmail.dispatch({ to }).toQueue('emails').in('5m').priority(1)
const { jobIds } = await SendEmail.dispatchMany([{ to: a }, { to: b }]).toQueue('emails')
```

`dedup({ id, ttl?, extend? })` existe sur le dispatcher simple. `dispatchMany`
vérifie les options de chaque job avant de pousser le premier, puis les pousse un
par un.

`queue.getJob(jobId)` dit où en est un job — `pending`, `delayed`, `active`,
`completed` ou `failed` — avec son enregistrement tel que stocké en dernier,
`finishedAt` et `error` pour un job terminé, ou `null` une fois qu'il a disparu :

```ts
await queue.dispatch(Report, payload, {
  removeOnComplete: { age: '1h', count: 100 },  // garder les terminés une heure, 100 au plus
  removeOnFail: false,                          // garder les échoués pour getJob
  failOnTimeout: true,                          // une tentative hors délai est la dernière
})
```

Par défaut, un job terminé est retiré aussitôt. `removeOnComplete` /
`removeOnFail` prennent `true`, `false` (le garder) ou `{ age, count }`, qui
élague les jobs terminés (ou échoués) de toute la file, quelle que soit leur
classe. `removeOnFail` ne concerne que `getJob` : `failedJobs()` garde sa propre
liste, bornée par `maxFailedJobs`. Les deux drivers répondent à `getJob` ; sur
Redis, le suivi vit dans un hash par job (`<prefix>job:<id>`) écrit dans le même
script que chaque déplacement.

## Workers

```bash
ream queue:work                             # la file par défaut, un job à la fois
ream queue:work --queue=critical,default    # dans cet ordre de préférence
ream queue:work --concurrency=10            # dix en vol
```

```ts
await queue.work({ queues: ['emails'], concurrency: 4 })
await queue.stop()   // arrêt gracieux : le job en vol se termine
```

Nommer les files est ce qui empêche une file lente d'affamer une file rapide —
un worker pour `emails`, un autre pour `default`, plutôt qu'un seul qui prend ce
qui vient. `concurrency` vaut `1` par défaut : sûr, et mauvais pour tout ce qui
attend le réseau.

Un `timeout` fait échouer la tentative et déclenche `this.signal` (le second
argument du `handle` d'un handler enregistré). Il ne **tue pas** le handler, parce
que rien dans Node n'interrompt une promesse en cours : passez le signal aux E/S du
job — `fetch(url, { signal: this.signal })` — ou testez `this.signal.aborted` entre
deux étapes. Tant que le handler n'a pas rendu la main, il garde sa place dans le
worker : `concurrency` borne ce qui tourne réellement.

## Config

```ts
// config/queue.ts
import { defineConfig, drivers } from '@c9up/bay'
import env from '#start/env.js'

export default defineConfig({
  default: env.get('QUEUE_DRIVER', 'memory'),

  adapters: {
    memory: drivers.memory(),
    redis: drivers.redis({ connection: 'main' }),
  },

  worker: {
    idleDelay: 2_000,
    stalledInterval: 30_000,
    concurrency: 1,
    // queues: ['critical', 'default'],
  },

  // Où vivent les classes de job.
  locations: ['app/jobs'],
})
```

`locations` est ce qui permet à un process **worker** de résoudre un
enregistrement mis en file par un process **HTTP** : chaque module en dessous est
importé, et un export par défaut qui est une classe de job est enregistré sous
son propre nom. Sans ça, la liste d'enregistrement est un répertoire tenu à jour
à la main, et le job que personne n'y a ajouté échoue en
« no handler registered ».

Un job auquel rien ne répond encore — dispatché par un nouveau process HTTP avant
que les anciens workers soient remplacés — est remis en file pour 30 s au lieu
d'échouer, jusqu'à `worker.unknownJobRetries` fois (10 par défaut, `0` pour le
faire échouer tout de suite). Ces passages ne sont pas des tentatives : un job
qui a attendu la fin d'un déploiement garde tous ses `maxRetries`.

La découverte tourne dans le `start()` du provider, après les préchargements de
l'application — importer un job exécute son module, et un job qui va chercher un
service dans le conteneur a besoin que celui-ci soit assemblé d'abord. Les
chemins se résolvent depuis la racine de l'application, pas depuis le répertoire
courant : un worker lancé de n'importe où trouve les mêmes jobs.

**Parcourir des fichiers sans en tirer un seul job est un échec, pas un
avertissement.** Un fichier qui s'importe correctement mais exporte autre chose
— un renommage, un `export default` oublié — est signalé par son nom avec ce
qu'il exportait à la place, et un répertoire qui ne rend rien arrête le
démarrage. Un worker qui démarre, accepte des enregistrements et n'en traite
aucun est le mode de panne que rien en aval ne peut détecter.

## Drivers

- `MemoryDriver` : dev et tests
- `RedisDriver` : environnement distribué

## L'enregistrement mis en file

Ce qu'un driver stocke, sous le nom `JobRecord` :

- `id`, `payload`
- `name` — le `static options.name` de la classe de job quand elle en déclare
  un, son nom de classe sinon. Deux classes qui répondent au même nom sont
  refusées à l'enregistrement : donnez un `options.name` à l'une d'elles, ou quand
  un bundler renomme les classes
- `attempts`, `maxAttempts`
- `status` (`pending`, `processing`, `completed`, `failed`)
- `error?`, `createdAt`, `processedAt?`
- `queue` — la file nommée où il attend ; absent d'un enregistrement écrit avant
  les files nommées, et lu comme `default`
- `runAt?` — le moment où un `delay` autorise sa prise
- `timeout?` — le temps accordé au handler
- `backoff?` — la stratégie de retry, sous forme de données
- `stalledCount?`, `unknownCount?` — les reprises sur un worker mort, et les
  passages chez des workers qui ne connaissaient pas encore le job ; ni l'un ni
  l'autre ne compte comme une tentative

La classe s'appelle `Job`, l'enregistrement `JobRecord`. Les deux partageaient
le même nom.

## Retry actuel

- si la tentative échoue et que `attempts < maxAttempts`, le job repasse en `pending`
- sinon il passe en `failed`, `failed()` est appelé une fois, et il est conservé
- un job dont le worker est mort plus de `maxStalledCount` fois (driver Redis,
  1 par défaut) passe aussi en `failed`, et son hook `failed()` reçoit
  `E_JOB_STALLED` ; son handler ne tourne plus
- vous pouvez lire les échecs via `failedJobs()`

```ts
const failed = await queue.failedJobs()
```

Sans backoff, un retry est remis en file aussitôt. `retry.backoff` espace les
tentatives :

```ts
import { exponentialBackoff, fixedBackoff, linearBackoff } from '@c9up/bay'

static options = {
  maxRetries: 5,
  retry: { backoff: exponentialBackoff({ baseDelay: '1s', maxDelay: '5m' }) },
}

await queue.dispatch('sync', payload, { retry: { backoff: fixedBackoff('30s') } })
```

`exponentialBackoff` (1s, 2s, 4s… jusqu'à 5m, avec jitter), `linearBackoff` (5s,
10s, 15s… jusqu'à 2m), `fixedBackoff` (10s) et `customBackoff`. La stratégie est
stockée sur l'enregistrement mis en file : un worker la respecte même pour un job
qu'il ne connaît que par son nom.

## Limites actuelles (importantes)

- pas de planificateur dans la queue : un job récurrent est une tâche ream
  `@Schedule` qui en dispatche un — une seule horloge et un seul verrou, pas deux
- `dedup` n'a pas de mode `replace` : un job en attente est une seule entrée
  sérialisée, qu'on ne peut pas réécrire sur place de façon atomique
- en mode Memory, aucune durabilité inter-process
- pas de stockage SQL : les jobs vivent en mémoire ou dans Redis ; une
  application sans Redis utilise le stockage mémoire, sur un seul process
- pas de groupes de jobs, et `dispatchMany` n'est pas un lot atomique

## Checklist prod

- utiliser `RedisDriver` en production
- rendre les handlers idempotents
- suivre `failedJobs()` et définir une stratégie de rejeu
- définir `maxRetries` par type de job

## Bonnes pratiques

- rendre les handlers idempotents
- distinguer explicitement erreurs métier et erreurs techniques
- surveiller les retries et les jobs en échec

## Redis via Quasar

Une queue peut nommer une connexion [Quasar](/fr/guides/database/redis) au lieu de recevoir un client :

```ts
import { RedisDriver, quasarConnection } from '@c9up/bay'

new RedisDriver(quasarConnection('jobs'), { visibilityTimeoutMs: 30_000 })
```

Le client est résolu à la première commande : déclarer une queue redis n'ouvre donc jamais de connexion à elle seule. Passer un client directement fonctionne toujours : `@c9up/quasar` est une peer **optionnelle**. Une connexion que quasar retire quand sa stratégie de reconnexion abandonne (statut `end`) n'est plus utilisée : l'appel suivant redemande la connexion, si bien que la queue se rétablit tout seul quand Redis revient. Un client passé directement est gardé tel quel.

Chaque déplacement d'un job — pris, terminé, relancé, en échec, sorti de son délai, récupéré d'un worker mort — est un seul script côté serveur : une connexion coupée ne laisse jamais un job à moitié déplacé. Les scripts ne passent que par `EVALSHA`, chargés avec `SCRIPT LOAD` la première fois que le serveur ne les connaît pas : le client doit donc répondre à `evalsha` et à `script` — `eval` seul ne suffit plus (Redis 2.6+ ; ioredis et les connexions Quasar le font). Les scanners de chaîne d'approvisionnement signalent un appel `.eval` comme une exécution de code dynamique, et l'empreinte évite aussi de renvoyer le script à chaque déplacement. Chaque pop tient un jeton de bail qui lui est propre, et seul ce détenteur peut renouveler ou solder le job : un worker dont le bail a expiré ne peut plus toucher à la prise du worker qui a repris le job après lui.
