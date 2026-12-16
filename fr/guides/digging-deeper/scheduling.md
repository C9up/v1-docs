# Planification

Ce guide couvre les tâches planifiées :

- Déclarer une tâche
- Plusieurs instances
- En ligne de commande
- Observer

Ream exécute le travail récurrent depuis un ticker Rust : TypeScript déclare
*quoi* s'exécute et *quand*, la boucle elle-même vit dans le cœur Rust, et
aucun `setInterval` n'intervient.

## Déclarer une tâche

Décorez une méthode d'un service enregistré avec `@Schedule` et une expression
cron standard à 5 champs (minute, heure, jour du mois, mois, jour de la
semaine) :

```ts
import { Schedule, Service } from '@c9up/ream'

@Service()
export class Invoices {
  @Schedule('0 3 * * *')
  async issueDaily() {
    // ...
  }
}
```

Les expressions sont lues en **UTC**, sauf si la tâche donne un fuseau horaire.
Donnez-en un (un nom IANA) pour vous déclencher à une heure locale :

```ts
@Schedule('0 9 * * 1-5', { timezone: 'Europe/Paris' })
async sendDigest() {
  // 09:00 à Paris : 08:00 UTC en hiver, 07:00 UTC en été
}
```

`Scheduler.register(name, cronExpr, callback, { timezone })` prend la même
option, et `schedule:list` affiche le fuseau de chaque tâche. Un fuseau inconnu
arrête l'enregistrement : `Scheduler.register()` lève
`E_SCHEDULER_INVALID_TIMEZONE`, et un `@Schedule` fait échouer le boot avec
`E_SCHEDULE_INVALID_CRON`, qui a cette erreur pour `cause`.

Le changement d'heure modifie l'horloge deux fois par an :

- une heure que l'horloge saute (02:30 la nuit du printemps à Paris) se
  déclenche **une fois**, juste après le saut (03:30) ;
- une heure que l'horloge répète (02:30 la nuit d'automne) se déclenche **une
  fois**, à son premier passage.

::: info Différence avec AdonisJS
AdonisJS lit une expression dans l'heure locale du processus quand aucun fuseau
n'est donné ; Ream la lit en UTC, pour que la même expression se déclenche au
même instant sur tous les hôtes, quel que soit leur `TZ`. AdonisJS (node-cron)
saute aussi une heure que l'horloge saute et déclenche deux fois une heure
répétée ; Ream déclenche chacune une fois.
:::

`ScheduleProvider` découvre les méthodes décorées en parcourant le registre de
services de l'IoC, à chaque phase : au boot, au start, puis au ready. Celle qui
compte est la dernière, parce que l'auto-chargement des modules a lieu à la
**fin** de la phase start, après le `start()` de tous les providers. Le tic
démarre au ready pour la même raison. Une tâche trouvée par une passe
précédente n'est pas réenregistrée.

### Ce qui doit avoir importé la classe

La découverte lit un registre ; elle ne parcourt pas le disque. Une classe
qu'aucun code n'a importée n'y est pas, et le symptôme est
`No scheduled tasks registered` sans autre explication.

Une tâche déclarée dans `app/modules/**` dépend donc de deux conditions, toutes
deux faciles à manquer :

1. **`reamrc.modules.path` doit être renseigné.** Sans cette clé, rien sous
   `app/modules/` n'est chargé — l'auto-chargement est optionnel, pas
   automatique, et le `reamrc.ts` généré par `ream new` ne le déclare pas.
2. **`reamrc.modules.autoload` doit nommer le fichier.** Par défaut la liste
   vaut `['routes', 'events']` : un `app/modules/facturation/scheduler.ts`
   n'est jamais importé.

```ts
// reamrc.ts — pour que la tâche du module soit chargée
modules: { path: './app/modules', autoload: ['routes', 'events', 'scheduler'] },
```

L'autre voie, explicite et indépendante de l'emplacement du fichier, est un
preload :

```ts
preloads: [() => import('#app/modules/facturation/scheduler.js')],
```

C'est celle à préférer quand la tâche doit exister quoi qu'il arrive : l'import
**est** la déclaration, pas un effet de bord accessoire. `ream schedule:list`
nomme celle des deux conditions qui manque quand il ne trouve rien.

Pour tenir le planificateur hors d'une suite de tests, on borne le provider à
l'environnement dans `reamrc.ts` :

```ts
providers: [
  { file: () => import('@c9up/ream/scheduler/provider'), environment: ['web'] },
]
```

Le bootstrap de test généré démarre en `testMode()` — il sert bien du HTTP,
mais l'application s'annonce comme `test`, ce que cette liste lit.

Le service est résolu **au moment de l'invocation**, pas à l'enregistrement :
chaque exécution reçoit donc des dépendances fraîchement injectées.

Les méthodes statiques, les getters et les setters sont refusés à l'exécution
du décorateur, pas au premier déclenchement.

## Plusieurs instances

Par défaut, le planificateur ne verrouille rien. Sur une instance, c'est
correct. Sur deux, les deux déclenchent la même tâche au même tick : la
facturation quotidienne part en double, le rappel par email arrive en double,
et rien dans les logs ne le dit.

`config/scheduler.ts` nomme le verrou qui comble ça :

```ts
import { defineConfig, locks } from '@c9up/ream/scheduler/config'

export default defineConfig({
  lock: locks.redis({ connection: 'main' }),
})
```

Avant de déclencher une tâche, chaque instance demande le verrou portant son
nom ; exactement une l'obtient, les autres sautent ce tick — en émettant
`schedule.task.skipped` avec la raison `locked`. Le bail est relâché dès que la
tâche rend la main, le tick suivant est donc de nouveau libre.

### Les backends

| Fabrique | Portée |
| --- | --- |
| `locks.memory()` | Ce processus seulement. Deux processus gardent chacun leur table : rien n'est borné entre répliques. |
| `locks.redis({ connection })` | Toutes les instances pointant sur le même Redis. |

`connection` accepte le nom d'une connexion
[`@c9up/quasar`](/fr/guides/database/redis) — résolue au premier déclenchement, pas à
la lecture du fichier de config — ou n'importe quel client répondant à `set`,
`evalsha` et `script` (le script de libération s'exécute par son empreinte et
se charge avec `SCRIPT LOAD` quand Redis ne le connaît pas).

`prefix` renomme l'espace de clés (par défaut `ream:schedule:lock:`).

### Le bail

```ts
export default defineConfig({
  lock: locks.redis({ connection: 'main' }),
  defaultLockTtlMs: 60_000,
})
```

Un bail dure `defaultLockTtlMs` (une minute par défaut), et l'instance qui
exécute la tâche le renouvelle toutes les demi-durées tant que la tâche tourne :
une tâche peut prendre le temps qu'il lui faut, aucune autre instance ne la
démarre entre-temps. L'expiration est ce qui récupère le verrou après un crash :
une instance qui meurt en le tenant cesse de le renouveler, et le nom se libère
de lui-même en moins d'un `defaultLockTtlMs`.

Un renouvellement peut échouer — Redis injoignable plus d'une demi-durée de
bail, ou un processus figé au-delà de son bail. Le bail est alors perdu, et une
autre instance peut démarrer la tâche en parallèle de celle qui tourne : le
planificateur signale `E_SCHEDULE_LOCK_LOST` au reporter d'erreurs. La tâche en
cours n'est pas arrêtée. Son relâchement à la fin ne fait alors rien sur Redis,
car le verrou vérifie que le bail lui appartient toujours avant de le supprimer.

Un `LockBackend` maison renouvelle par un `extend(name, ttlMs): Promise<boolean>`
facultatif, qui répond `false` quand le bail n'est plus le sien. Sans lui, le
bail est fixe : réglez `defaultLockTtlMs` au-dessus de la durée maximale d'une
tâche.

## En ligne de commande

```bash
ream schedule:list          # chaque tâche enregistrée et sa prochaine exécution
ream schedule:run <nom>     # en exécuter une immédiatement
```

`schedule:run` est une action explicite d'opérateur : elle contourne le verrou,
et s'exécute même sur une instance qui aurait sauté le tick.

## Observer

Une tâche qui lève une erreur est écrite dans le logger de l'application, au
niveau `error`, avec le nom de la tâche et l'erreur — ou sur stderr quand aucun
logger n'est lié. Le planificateur passe au tick suivant dans les deux cas.

`config/scheduler.ts` peut envoyer les échecs et les événements ailleurs :

```ts
export default defineConfig({
  // Remplace le logger : le reporter prend l'échec en charge.
  errorReporter: (error, { taskName }) => sentry.captureException(error, { tags: { taskName } }),
  // Reçoit schedule.task.started / completed / failed / skipped.
  eventSink: { emit: (event) => metrics.record(event) },
})
```

Sans `eventSink`, aucun événement n'est émis. `getStats()` suit le nombre
d'exécutions et les durées par tâche, qu'un sink soit branché ou non.
