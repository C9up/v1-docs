# Migrer depuis AdonisJS

Ce guide couvre le passage d'une application AdonisJS v7 à Ream, une étape à la fois :

- L'application d'exemple
- Étape 1 : les dépendances
- Étape 2 : l'environnement et la configuration
- Étape 3 : les points d'entrée, le fichier rc et les providers
- Étape 4 : le kernel, les routes et les contrôleurs
- Étape 5 : les modèles et les migrations
- Étape 6 : les validateurs
- Étape 7 : l'authentification
- Étape 8 : les tests
- À quoi s'attendre

Les étapes ont été jouées pour de vrai. Le point de départ est une petite
application AdonisJS v7 avec des routes et un contrôleur, un modèle Lucid et sa
migration sur SQLite, un validateur VineJS, une authentification par session
(login, logout, une route protégée) et des tests Japa. Elle a été portée sur des
paquets `@c9up` publiés en huit commits, un par étape, et ses 16 tests passent
à la fin. Chaque différence rencontrée en route est soit dans
[Venir d'AdonisJS](/fr/start/coming-from-adonisjs), soit liée depuis l'étape qui
la rencontre.

Suivez les étapes dans l'ordre et commitez après chacune. L'application ne
démarre pas entre les étapes 1 et 7 : elle est moitié AdonisJS, moitié Ream.
Seule la dernière étape finit sur des tests verts.

## L'application d'exemple

L'app vient de `npm init adonisjs@latest` avec le kit `api` (le kit par défaut
génère encore du v6), réduite à cette forme :

```
app/controllers      new_account, session, profile, posts
app/models           user (auth finder), post (belongsTo user)
app/validators       user (signup, login), post
config/              auth, database, hash, session (+ app, bodyparser, cors, shield...)
database/migrations  users, posts
start/               routes, kernel, env, validator
tests/               functional (auth, posts), unit (post)
```

Les routes sont sous `/api/v1` : `POST auth/signup`, `POST auth/login`,
`GET account/profile` et `POST account/logout` (connecté), `GET posts`,
`GET posts/:id`, `POST posts` (connecté).

## Étape 1 : les dépendances

Remplacez les paquets `@adonisjs/*`, `@vinejs/vine`, `luxon` et `@japa/*` par
ceux de Ream, et les scripts `ace` par la CLI `ream` :

```sh
npm install @c9up/ream @c9up/atlas @c9up/rune @c9up/warden @c9up/sigil @c9up/blackhole @c9up/chronos
npm install -D @c9up/ream-cli @c9up/helix @c9up/helix-plugin-ream @swc-node/register typescript@6 @types/node
```

| AdonisJS | Ream |
|---|---|
| `@adonisjs/core`, `bodyparser`, `session`, `events` | `@c9up/ream` |
| `@adonisjs/lucid` | `@c9up/atlas` (dates : `@c9up/chronos`) |
| `@vinejs/vine` | `@c9up/rune` |
| `@adonisjs/auth` | `@c9up/warden` |
| `@adonisjs/core/hash` | `@c9up/sigil` |
| `@adonisjs/cors`, `@adonisjs/shield` | `@c9up/blackhole` |
| `@japa/*` | `@c9up/helix`, `@c9up/helix-plugin-ream` |

Dans `package.json`, les scripts deviennent `ream dev`, `ream build`,
`ream start` et `ream test`. La table `imports` garde ses alias, mais **sans le
suffixe `.js`** (`"#models/*": "./app/models/*"`) ; le code importe toujours avec
(`#models/user.js`). Retirez `#generated/*` et `#transformers/*` : il n'y a pas
de registre généré. Prenez `tsconfig.json` (il étend
`@c9up/ream/tsconfig.app.json`) et `.swcrc` (il étend
`@c9up/ream/swcrc.app.json`) d'un `ream new` tout neuf, et gardez vos alias dans
`paths`.

Supprimez `.adonisjs/`, `eslint.config.js` et `.prettierignore` du kit une fois
que plus rien ne les lit. Lintez et formatez avec les outils de votre choix.

::: tip Générer une référence
`npx @c9up/ream-cli new reference --template api --db sqlite --pkg npm -y`
écrit la structure vers laquelle vous allez ; copiez-la plutôt que de vous fier
à la mémoire.
:::

## Étape 2 : l'environnement et la configuration

`start/env.ts` importe `Env` depuis `@c9up/ream` et garde la même API de schéma
(`Env.schema.string()`, `.number()`, `.enum()`, `.secret()`) :

```ts
import { Env } from '@c9up/ream'

export default await Env.create(new URL('../', import.meta.url), {
  NODE_ENV: Env.schema.enum(['development', 'production', 'test'] as const),
  PORT: Env.schema.number(),
  HOST: Env.schema.string({ format: 'host' }),
  APP_KEY: Env.schema.secret(),
  APP_URL: Env.schema.string({ format: 'url', tld: false }),
  SESSION_DRIVER: Env.schema.enum(['cookie', 'memory'] as const),
  DB_DATABASE: Env.schema.string(),
})
```

Chaque fichier de config exporte par défaut un objet, lu sous le nom du
fichier. `config/app.ts`, `bodyparser.ts`, `encryption.ts` et `logger.ts` ne
sont plus nécessaires. Ceux que vous gardez changent d'import :

```ts
// config/session.ts
import env from '#start/env.js'
import { defineConfig } from '@c9up/ream/session/config'

export default defineConfig({
  store: env.get('SESSION_DRIVER'),
  secret: env.get('APP_KEY').release(), // exigé par le store cookie
  cookieName: 'adonis-session',
  age: '2h',
  cookie: { path: '/', httpOnly: true, sameSite: 'lax' },
})
```

`cors.ts` et `shield.ts` fusionnent dans `config/blackhole.ts` (copiez celui
qu'écrit `ream new` et réglez vos origines CORS). `hash.ts` passe à sigil, avec
argon2 là où AdonisJS prenait scrypt par défaut :

```ts
import { defineConfig, drivers } from '@c9up/sigil'

export default defineConfig({ default: 'argon2', list: { argon2: drivers.argon2() } })
```

Les mots de passe déjà hachés en scrypt ont besoin d'un driver qui les vérifie :
gardez-en un dans `list` tant que ces comptes existent, et rehachez au login.

Les cookies écrits par AdonisJS ne peuvent pas être déchiffrés par Ream :
chaque utilisateur est déconnecté une fois au déploiement
([Venir d'AdonisJS](/fr/start/coming-from-adonisjs#ca-deconnecte-vos-utilisateurs-une-fois)).

## Étape 3 : les points d'entrée, le fichier rc et les providers

`ace.js`, `adonisrc.ts` et `bin/test.ts` disparaissent. `bin/server.ts` et
`bin/console.ts` démarrent un `Ignitor` de `@c9up/ream` (copiez-les depuis le
scaffold), et `reamrc.ts` remplace `adonisrc.ts` :

```ts
import { defineConfig } from '@c9up/ream'

export default defineConfig({
  providers: [
    () => import('@c9up/sigil/provider'),
    () => import('@c9up/warden/provider'),
    () => import('@c9up/atlas/provider'),
    () => import('@c9up/blackhole/provider'),
    () => import('@c9up/ream/events/provider'),
    () => import('#providers/AppProvider.js'),
  ],
  commands: [() => import('@c9up/atlas/commands')],
  preloads: [() => import('#start/routes.js'), () => import('#start/kernel.js')],
  tests: {
    suites: [
      { name: 'unit', files: ['tests/unit/**/*.test.ts'], timeout: 2000 },
      { name: 'functional', files: ['tests/functional/**/*.test.ts'], timeout: 30000 },
    ],
  },
})
```

`npx ream configure @c9up/atlas` (et `warden`, `sigil`) ajoute le provider pour
vous, mais laisse intact un fichier de config déjà présent, et ajoute à `.env`
des variables dont vous n'avez peut-être pas besoin (`DB_HOST`, `JWT_SECRET`...) :
relisez `.env` ensuite. Rune n'a ni provider ni rien à configurer.

`config/database.ts` prend une URL de connexion au lieu des options Knex :

```ts
import app from '@c9up/ream/services/app'
import { defineConfig } from '@c9up/atlas'
import env from '#start/env.js'

export default defineConfig({
  url: `sqlite:${app.tmpPath(env.get('DB_DATABASE'))}`,
  migrations: { paths: ['database/migrations'] },
})
```

## Étape 4 : le kernel, les routes et les contrôleurs

Le kernel liste des imports paresseux venant des paquets. Les middlewares écrits
à la main (`container_bindings`, `force_json_response`, `silent_auth`, le
gestionnaire d'exceptions) sont remplacés par ceux du framework :

```ts
import router from '@c9up/ream/services/router'
import server from '@c9up/ream/services/server'

server.use([() => import('@c9up/blackhole/server_middleware')])

router.use([
  () => import('@c9up/ream/bodyparser_middleware'),
  () => import('@c9up/ream/session_middleware'),
  () => import('@c9up/blackhole/middleware'),
  () => import('@c9up/warden/silent-auth'),
])
```

Silent auth ne fait que lire qui est connecté. La partie qui refuse passe sur
les routes : `.use(middleware.auth())` devient `.guard('web')`. Les routes
importent directement leurs contrôleurs, et **chaque chemin commence par un
slash**, préfixes compris :

```ts
router
  .group(() => {
    router.group(() => {
      router.post('/signup', [NewAccountController, 'store'])
      router.post('/login', [SessionController, 'store'])
    }).prefix('/auth')

    router.group(() => {
      router.get('/profile', [ProfileController, 'show'])
      router.post('/logout', [SessionController, 'destroy'])
    }).prefix('/account').guard('web')

    router.get('/posts', [PostsController, 'index'])
    router.get('/posts/:id', [PostsController, 'show'])
    router.post('/posts', [PostsController, 'store']).guard('web')
  })
  .prefix('/api/v1')
```

Les contrôleurs importent `HttpContext` depuis `@c9up/ream` et répondent par la
response, comme dans la documentation de Ream :

```ts
import type { HttpContext } from '@c9up/ream'

export default class PostsController {
  async index({ response }: HttpContext) {
    response.json({ posts: await Post.query().orderBy('id', 'desc') })
  }
}
```

Les imports `#models/user` deviennent `#models/user.js`. Voir [ce que le code
doit écrire](/fr/start/coming-from-adonisjs#ca-change-ce-que-votre-code-doit-ecrire)
pour les différences de routage, de JSON et de typage rencontrées ici.

## Étape 5 : les modèles et les migrations

Le `database/schema.ts` généré par Lucid (et `schema_rules.ts`) disparaît : un
modèle déclare lui-même ses colonnes.

```ts
import { BaseModel, Column, HasMany, PrimaryKey, beforeSave, column } from '@c9up/atlas'
import { authFinder } from '@c9up/warden'
import type { DateTime } from '@c9up/chronos'
import hash from '@c9up/sigil/services/main'
import Post from '#models/post.js'

type Relation<T> = T

const users = authFinder<User>({ hash, findForAuth: (email) => User.findBy('email', email) })

export default class User extends BaseModel {
  @PrimaryKey() declare id: number
  @Column() declare fullName: string | null
  @Column() declare email: string
  @Column() declare password: string
  @column.dateTime({ autoCreate: true }) declare createdAt: DateTime | null
  @column.dateTime({ autoCreate: true, autoUpdate: true }) declare updatedAt: DateTime | null
  @HasMany(() => Post) declare posts: Relation<Post[]>

  @beforeSave()
  static async hashPassword(user: User) {
    if (user.isDirty('password')) user.password = await hash.make(user.password)
  }

  static verifyCredentials(email: string, password: string) {
    return users.verifyCredentials(email, password)
  }
}
```

Trois éléments remplacent ce que faisait `withAuthFinder(hash)` : un hook
`@beforeSave()` hache le mot de passe, `authFinder` de warden vérifie les
identifiants en temps constant, et une méthode statique garde les appels
`User.verifyCredentials()`. L'alias `Relation<T>` n'est pas décoratif : avec un
`declare author: User` nu des deux côtés, le compilateur émet une référence à la
classe dans les métadonnées de décorateur et les deux modules échouent avec
`Cannot access 'User' before initialization`. Le `BelongsTo<typeof User>` de
Lucid servait à la même chose.

Les migrations étendent `BaseSchema` de `@c9up/atlas/schema`, le même nom que
Lucid. Deux détails changent : une clé étrangère s'écrit `references('users.id')`
(une colonne n'a pas de `.inTable()`), et l'action est en minuscules :

```ts
import { BaseSchema } from '@c9up/atlas/schema'

export default class extends BaseSchema {
  protected tableName = 'posts'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.integer('user_id').notNullable().unsigned()
        .references('users.id').onDelete('cascade')
      table.string('title', 120).notNullable()
      table.text('body').notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
```

Lancez-les avec `npx ream migration:run`.

## Étape 6 : les validateurs

Un validateur VineJS devient un schéma rune ; `vine.create({...})` est
`schema({...})` et `vine.string()` est `rules.string()`. `minLength`/`maxLength`
sont `min`/`max` :

```ts
import { rules, schema } from '@c9up/rune'
import User from '#models/user.js'

export const signupValidator = schema({
  fullName: rules.string().nullable(),
  email: rules.string().email().max(254).unique(async (value) => {
    return !(await User.findBy('email', String(value)))
  }, 'The email has already been taken'),
  password: rules.string().min(8).max(32),
  passwordConfirmation: rules.string().min(8).max(32).sameAs('password'),
})
```

`unique()` prend un callback qui répond `true` quand la valeur est libre : il
interroge donc votre modèle ; la forme `{ table, column }` n'existe pas. Un
schéma avec `unique` ou `exists` est asynchrone : `request.validateUsing()` s'en
charge. `start/validator.ts` (la transformation de dates Luxon) disparaît ; les
dates sont des valeurs `@c9up/chronos`. Une validation en échec répond 422 avec
les erreurs.

## Étape 7 : l'authentification

`config/auth.ts` déclare les guards avec warden. Le guard de session lit l'id
stocké au login et renvoie le payload de l'utilisateur :

```ts
import { MemoryBlacklistDriver, TokenBlacklist, defineConfig, sessionGuard } from '@c9up/warden'
import User from '#models/user.js'

export default defineConfig({
  default: 'web',
  guards: {
    web: sessionGuard({
      findUser: async (id) => {
        const user = await User.find(Number(id))
        return user ? user.toPayload() : null
      },
      // Le store de session par cookie ne peut pas supprimer un cookie au
      // logout : warden liste donc la connexion. Prenez un driver partagé dès
      // que vous avez plusieurs instances.
      blacklist: new TokenBlacklist(new MemoryBlacklistDriver()),
    }),
  },
})
```

Sans `blacklist`, le premier `login()` sur le store cookie lève
`E_WARDEN_INVALID_CONFIG`. L'`id` du payload est une **chaîne** : une clé
numérique passe par `String(...)` à l'aller et `Number(...)` au retour.
`ctx.auth` type ses méthodes comme optionnelles (Ream ne possède pas de paquet
d'auth), donc un petit helper les restreint une fois :

```ts
// app/support/web_guard.ts
import type { HttpContext } from '@c9up/ream'

export function webGuard({ auth }: HttpContext) {
  if (!auth.use) throw new Error('The warden provider is not registered')
  return auth.use('web')
}
```

Les contrôleurs se lisent alors comme leurs équivalents AdonisJS :
`await webGuard(ctx).login(user.toPayload())`, `await webGuard(ctx).logout()`,
`webGuard(ctx).getUserOrFail()`.

## Étape 8 : les tests

Japa devient helix, qui a la forme de Vitest : `test`, `expect`, `beforeEach`
depuis `@c9up/helix`, des fichiers nommés `*.test.ts`. Copiez
`tests/bootstrap.ts` depuis le scaffold : il démarre l'application avec
`createTestUtils` et donne un `client` à chaque test fonctionnel.

```ts
import { beforeEach, expect, test } from '@c9up/helix'
import { createUser, signIn, truncate } from '../helpers.js'

beforeEach(truncate)

test('profile answers for a signed-in user', async ({ client }) => {
  const user = await createUser()
  const session = await signIn(client, user.email)
  const response = await client.get('/api/v1/account/profile').cookie('adonis-session', session)

  response.assertStatus(200)
  expect(response.body()).toMatchObject({ user: { email: user.email } })
})
```

- `testUtils.db().migrate()` et `truncate()` n'ont pas d'équivalent : lancez
  `NODE_ENV=test ream migration:run` avant la suite et videz les tables dans un
  `beforeEach` via les modèles.
- `loginAs(user)` demande un [`sessionSeeder`](/fr/guides/testing/auth) sur
  `apiClient()` ; sinon, connectez-vous par la route de login et rejouez le cookie (`signIn` ci-dessus).
- Les fichiers tournent par défaut dans des workers parallèles ; avec un seul
  fichier SQLite, passez `--threads=1`.
- Envoyez `accept: application/json` sur les requêtes qui doivent répondre 422 ou
  400 : sans lui, une requête en échec reçoit la réponse d'un formulaire de
  navigateur.

```json
{ "scripts": { "test": "NODE_ENV=test ream migration:run && ream test --threads=1" } }
```

## À quoi s'attendre

Sur l'application d'exemple, la base tournait 15 tests Japa avec
`node ace test` ; l'application migrée lance 16 tests helix avec `npm test` (les
vérifications de modèle sont passées dans la suite fonctionnelle, car elles ont
besoin de l'application démarrée, et un test de hachage du mot de passe s'y
ajoute). Les routes, les codes de statut et les formes JSON sont inchangés, sauf
que l'`id` de l'utilisateur dans le payload de session est une chaîne.
