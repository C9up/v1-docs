# Événements durables sur PostgreSQL

Ce guide présente le store PostgreSQL de l'outbox de ream :

- Ce que vous obtenez
- Créer les tables
- Configurer les événements
- Enregistrer un événement
- Plusieurs instances
- Applications multi-tenant
- Lettres mortes
- Limites

La [livraison durable](/fr/guides/digging-deeper/emitter#livraison-durable-et-outbox)
de ream a besoin de deux choses : un store pour les événements en attente de
livraison, et un garde qui retient quel abonné a déjà été servi.
`@c9up/atlas/outbox` garde les deux dans votre base PostgreSQL.

## Ce que vous obtenez

- L'événement est écrit **dans la même transaction** que votre modification.
  Si la transaction est annulée, l'événement n'a jamais existé.
- Après le commit, l'événement est livré tout de suite.
- Si un abonné échoue, ou si le processus s'arrête avant la livraison,
  l'événement reste dans la table. Le relais le livre à nouveau plus tard.
- Un abonné qui a réussi ne s'exécute plus jamais pour le même événement, même
  avec plusieurs serveurs.
- Toutes les heures viennent de l'horloge de la base (`now()`). Des serveurs
  dont les horloges divergent restent d'accord sur le moment où un événement
  est dû.

## Créer les tables

```sh
node ream make:outbox-migration
node ream migration:run
```

La commande écrit une migration dans votre dossier de migrations. Elle crée
deux tables :

| Table | Contenu |
|---|---|
| `outbox` | Une ligne par événement enregistré, jusqu'à ce que tous les abonnés soient servis. |
| `event_deliveries` | Une ligne par abonné et par événement : en cours, puis fait. |

La migration est un fichier normal : vous pouvez la lire et la modifier avant de
la lancer. Ajoutez `--tenant` pour une colonne `tenant_id` (voir
[Applications multi-tenant](#applications-multi-tenant)), et `--connection=nom`
pour l'écrire dans le dossier d'une autre connexion.

## Configurer les événements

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

Les deux helpers utilisent la connexion par défaut de `config/database.ts`.
Pour choisir une autre connexion ou un autre nom de table :

```ts
outboxStores.database({ connectionName: 'events', tableName: 'outbox' })
deliveryGuards.database({ connectionName: 'events', tableName: 'event_deliveries' })
```

La connexion doit être PostgreSQL. Un autre dialecte est refusé avec
`E_ATLAS_OUTBOX_UNSUPPORTED`. Une connexion qui n'est pas ouverte est refusée
avec `E_ATLAS_CONNECTION_UNAVAILABLE`.

Les autres réglages (nouvelles tentatives, rythme du relais, rétention) sont
ceux de ream. Voir
[Configurer l'outbox](/fr/guides/digging-deeper/emitter#configurer-l-outbox).

## Enregistrer un événement

Passez la transaction atlas à `outbox.record` :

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

- `record` hors d'une transaction ouverte est refusé avec
  `E_EVENTS_OUTBOX_NO_TRANSACTION`.
- Dans une transaction imbriquée (un savepoint), l'événement suit le savepoint :
  si le savepoint est annulé, l'événement disparaît avec lui.
- La première livraison part une fois la transaction extérieure validée.
- Un `eventId` déjà en attente dans l'outbox est gardé tel quel. L'identifiant
  est l'identité de l'événement.

## Plusieurs instances

Chaque instance fait tourner son propre relais. Trois règles les empêchent de se
marcher dessus :

- Le relais prend un lot avec `FOR UPDATE SKIP LOCKED` et le repousse de la
  durée du bail (`lease`, 1 minute par défaut). Une autre instance saute ces
  lignes. Si l'instance meurt, les lignes redeviennent dues à la fin du bail.
- Avant d'exécuter un abonné, ream le réserve dans `event_deliveries`. Une seule
  instance obtient la réservation. Quand l'abonné réussit, la ligne est marquée
  comme faite, et toutes les tentatives suivantes la sautent.
- L'événement garde les noms des abonnés qu'avait l'instance qui l'a
  enregistré. Une instance à qui il en manque un (une ancienne version pendant
  un déploiement, un worker qui en enregistre moins) ne retire pas
  l'événement : elle compte l'abonné manquant comme en échec
  (`E_EVENTS_MISSING_SUBSCRIBER`), et une instance qui l'a le sert à une
  tentative suivante. Si aucune instance ne le sert avant la dernière
  tentative, l'événement devient une lettre morte.

## Applications multi-tenant

Avec `--tenant`, la table outbox a une colonne `tenant_id` qui peut être vide.
Indiquez au store comment lire le tenant courant :

```ts
outboxStores.database({
  tenant: () => currentCompanyId(),
})
```

La fonction s'exécute quand l'événement est enregistré, dans la requête qui
l'enregistre. La colonne est pour vous : filtrer la table, purger les lignes
d'un tenant, ou écrire une politique de sécurité au niveau des lignes (RLS). Le
relais sert tous les tenants.

L'abonné ne reçoit pas cette colonne. S'il a besoin du tenant, mettez le tenant
dans l'événement lui-même.

## Lettres mortes

Après sa dernière tentative, un événement devient une lettre morte : il reste
dans la table avec `buried_at` rempli, et le relais ne le reprend plus. Le store
atlas a trois méthodes pour les traiter. Construisez un store sur la même table,
par exemple dans une commande :

```ts
import { outboxStores } from '@c9up/atlas/outbox'

const makeStore = outboxStores.database() // mêmes options que dans config/events.ts
const store = makeStore()

await store.deadLetters(50)            // les plus anciennes d'abord, avec lastError et tenantId
await store.revive(eventId)            // de nouveau due tout de suite, tentatives remises à 0
await store.purgeDeadLetters(30 * 24 * 3_600_000) // supprime celles de plus de 30 jours
```

ream émet aussi `events:dead-letter` quand un événement est enterré.

Le relais supprime les lignes faites de `event_deliveries` après la rétention
(`retention`, 7 jours par défaut). Les réservations laissées par une instance
morte sont supprimées après le même délai.

## Limites

- PostgreSQL uniquement.
- `eventId`, `type` et les noms d'abonnés font 200 caractères au plus.
- Le relais lit l'outbox sur la connexion que vous avez configurée, pas dans
  votre transaction. L'enregistrement et le relais doivent utiliser la même base.
