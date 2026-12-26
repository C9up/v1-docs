# Migrating from AdonisJS

This guide covers moving an AdonisJS v7 application to Ream, one step at a time:

- The sample application
- Step 1: dependencies
- Step 2: environment and configuration
- Step 3: entrypoints, rc file and providers
- Step 4: kernel, routes and controllers
- Step 5: models and migrations
- Step 6: validators
- Step 7: authentication
- Step 8: tests
- What to expect

The steps were run for real. The starting point is a small AdonisJS v7 app with
routes and a controller, a Lucid model and migration on SQLite, a VineJS
validator, session authentication (login, logout, a protected route) and Japa
tests. It was moved to published `@c9up` packages in eight commits, one per
step, and its 16 tests pass at the end. Every difference met on the way is
either in [Coming from AdonisJS](/en/start/coming-from-adonisjs) or linked from
the step that hits it.

Do the steps in order and commit after each one. The application does not boot
between steps 1 and 7: it is half AdonisJS, half Ream. Only the last step ends
on a green test run.

## The sample application

The app comes from `npm init adonisjs@latest` with the `api` starter kit (the
default kit still scaffolds v6), trimmed to this shape:

```
app/controllers      new_account, session, profile, posts
app/models           user (auth finder), post (belongsTo user)
app/validators       user (signup, login), post
config/              auth, database, hash, session (+ app, bodyparser, cors, shield...)
database/migrations  users, posts
start/               routes, kernel, env, validator
tests/               functional (auth, posts), unit (post)
```

Routes live under `/api/v1`: `POST auth/signup`, `POST auth/login`, `GET account/profile`
and `POST account/logout` (signed in), `GET posts`, `GET posts/:id`, `POST posts` (signed in).

## Step 1: dependencies

Replace the `@adonisjs/*`, `@vinejs/vine`, `luxon` and `@japa/*` packages with
the Ream ones, and the `ace` scripts with the `ream` CLI:

```sh
npm install @c9up/ream @c9up/atlas @c9up/rune @c9up/warden @c9up/sigil @c9up/blackhole @c9up/chronos
npm install -D @c9up/ream-cli @c9up/helix @c9up/helix-plugin-ream @swc-node/register typescript@6 @types/node
```

| AdonisJS | Ream |
|---|---|
| `@adonisjs/core`, `bodyparser`, `session`, `events` | `@c9up/ream` |
| `@adonisjs/lucid` | `@c9up/atlas` (dates: `@c9up/chronos`) |
| `@vinejs/vine` | `@c9up/rune` |
| `@adonisjs/auth` | `@c9up/warden` |
| `@adonisjs/core/hash` | `@c9up/sigil` |
| `@adonisjs/cors`, `@adonisjs/shield` | `@c9up/blackhole` |
| `@japa/*` | `@c9up/helix`, `@c9up/helix-plugin-ream` |

In `package.json`, the scripts become `ream dev`, `ream build`, `ream start`
and `ream test`. The `imports` map keeps its aliases, but **without the `.js`
suffix** (`"#models/*": "./app/models/*"`); the code still imports with it
(`#models/user.js`). Drop `#generated/*` and `#transformers/*`: there is no
generated registry. Take `tsconfig.json` (it extends `@c9up/ream/tsconfig.app.json`)
and `.swcrc` (it extends `@c9up/ream/swcrc.app.json`) from a fresh `ream new`
and keep your aliases in `paths`.

Delete `.adonisjs/`, `eslint.config.js` and `.prettierignore` from the starter kit
once nothing reads them. Lint and format with the tools you prefer.

::: tip Scaffold a reference
`npx @c9up/ream-cli new reference --template api --db sqlite --pkg npm -y`
writes the layout you are moving to; copy from it rather than from memory.
:::

## Step 2: environment and configuration

`start/env.ts` imports `Env` from `@c9up/ream` and keeps the same schema API
(`Env.schema.string()`, `.number()`, `.enum()`, `.secret()`):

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

Each config file default-exports one object, read under the file's name.
`config/app.ts`, `bodyparser.ts`, `encryption.ts` and `logger.ts` are no longer
needed. The ones you keep change their import:

```ts
// config/session.ts
import env from '#start/env.js'
import { defineConfig } from '@c9up/ream/session/config'

export default defineConfig({
  store: env.get('SESSION_DRIVER'),
  secret: env.get('APP_KEY').release(), // required by the cookie store
  cookieName: 'adonis-session',
  age: '2h',
  cookie: { path: '/', httpOnly: true, sameSite: 'lax' },
})
```

`cors.ts` and `shield.ts` merge into `config/blackhole.ts` (copy the one a
`ream new` writes and set your CORS origins). `hash.ts` moves to sigil, with
argon2 where AdonisJS defaulted to scrypt:

```ts
import { defineConfig, drivers } from '@c9up/sigil'

export default defineConfig({ default: 'argon2', list: { argon2: drivers.argon2() } })
```

Passwords already hashed with scrypt need a driver that verifies them: keep one
in `list` while those accounts exist, and rehash at login.

Cookies written by AdonisJS cannot be decrypted by Ream: every user is signed
out once at deploy ([Coming from AdonisJS](/en/start/coming-from-adonisjs#it-logs-your-users-out-once)).

## Step 3: entrypoints, rc file and providers

`ace.js`, `adonisrc.ts` and `bin/test.ts` go away. `bin/server.ts` and
`bin/console.ts` start an `Ignitor` from `@c9up/ream` (copy them from the
scaffold), and `reamrc.ts` replaces `adonisrc.ts`:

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

`npx ream configure @c9up/atlas` (and `warden`, `sigil`) adds the provider for
you, but leaves a config file that already exists untouched, and appends
environment variables you may not use (`DB_HOST`, `JWT_SECRET`...): review
`.env` afterwards. Rune has no provider and nothing to configure.

`config/database.ts` takes a connection URL instead of Knex options:

```ts
import app from '@c9up/ream/services/app'
import { defineConfig } from '@c9up/atlas'
import env from '#start/env.js'

export default defineConfig({
  url: `sqlite:${app.tmpPath(env.get('DB_DATABASE'))}`,
  migrations: { paths: ['database/migrations'] },
})
```

## Step 4: kernel, routes and controllers

The kernel lists lazy imports from the packages. Hand-written middleware
(`container_bindings`, `force_json_response`, `silent_auth`, the exception
handler) is replaced by the framework's:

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

Silent auth only reads who is signed in. The refusing part moves to the routes:
`.use(middleware.auth())` becomes `.guard('web')`. Routes import their
controllers directly, and **every path starts with a slash**, prefixes included:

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

Controllers import `HttpContext` from `@c9up/ream` and answer through the
response, as in the Ream documentation:

```ts
import type { HttpContext } from '@c9up/ream'

export default class PostsController {
  async index({ response }: HttpContext) {
    response.json({ posts: await Post.query().orderBy('id', 'desc') })
  }
}
```

Imports of `#models/user` become `#models/user.js`. See [what the code must
say](/en/start/coming-from-adonisjs#it-changes-what-your-code-must-say) for the
routing, JSON and typing differences met here.

## Step 5: models and migrations

Lucid's generated `database/schema.ts` (and `schema_rules.ts`) disappear: a
model declares its columns itself.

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

Three things replace what `withAuthFinder(hash)` did: a `@beforeSave()` hook
hashes the password, `authFinder` from warden checks credentials in constant
time, and a static method keeps the `User.verifyCredentials()` call sites. The
`Relation<T>` alias is not decoration: with a bare `declare author: User` on
both sides, the compiler emits a reference to the class in decorator metadata
and the two modules fail with `Cannot access 'User' before initialization`.
Lucid's `BelongsTo<typeof User>` served the same purpose.

Migrations extend `BaseSchema` from `@c9up/atlas/schema`, the same name as
Lucid. Two details differ: a foreign key is written `references('users.id')`
(there is no `.inTable()` on a column), and the action is lowercase:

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

Run them with `npx ream migration:run`.

## Step 6: validators

A VineJS validator becomes a rune schema; `vine.create({...})` is `schema({...})`
and `vine.string()` is `rules.string()`. `minLength`/`maxLength` are
`min`/`max`:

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

`unique()` takes a callback that answers `true` when the value is free, so it
queries through your model; there is no `{ table, column }` form. A schema with
`unique` or `exists` is asynchronous: `request.validateUsing()` handles it.
`start/validator.ts` (the Luxon date transform) goes away; dates are
`@c9up/chronos` values. A failed validation answers 422 with the errors.

## Step 7: authentication

`config/auth.ts` declares the guards with warden. The session guard reads the
id stored at login and returns the user payload:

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
      // The cookie session store cannot delete a cookie at logout, so warden
      // lists the sign-in instead. Use a shared driver with several instances.
      blacklist: new TokenBlacklist(new MemoryBlacklistDriver()),
    }),
  },
})
```

Without `blacklist`, the first `login()` on the cookie store throws
`E_WARDEN_INVALID_CONFIG`. The payload's `id` is a **string**, so a numeric key
goes through `String(...)` on the way in and `Number(...)` on the way out.
`ctx.auth` types its methods as optional (Ream does not own an auth package),
so one small helper narrows it once:

```ts
// app/support/web_guard.ts
import type { HttpContext } from '@c9up/ream'

export function webGuard({ auth }: HttpContext) {
  if (!auth.use) throw new Error('The warden provider is not registered')
  return auth.use('web')
}
```

Controllers then read like their AdonisJS counterparts:
`await webGuard(ctx).login(user.toPayload())`, `await webGuard(ctx).logout()`,
`webGuard(ctx).getUserOrFail()`.

## Step 8: tests

Japa becomes helix, which is Vitest-shaped: `test`, `expect`, `beforeEach` from
`@c9up/helix`, files named `*.test.ts`. Copy `tests/bootstrap.ts` from the
scaffold: it boots the application through `createTestUtils` and gives each
functional test a `client`.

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

- `testUtils.db().migrate()` and `truncate()` have no counterpart: run
  `NODE_ENV=test ream migration:run` before the suite and empty the tables in a
  `beforeEach` through the models.
- `loginAs(user)` needs a [`sessionSeeder`](/en/guides/testing/auth) on `apiClient()`;
  or sign in through the login route and replay the cookie (`signIn` above).
- Files run in parallel workers by default; with one SQLite file, pass
  `--threads=1`.
- Send `accept: application/json` on requests that must answer 422 or 400:
  without it a failed request is answered the way a browser form is.

```json
{ "scripts": { "test": "NODE_ENV=test ream migration:run && ream test --threads=1" } }
```

## What to expect

On the sample app the baseline ran 15 Japa tests with `node ace test`; the
migrated app runs 16 helix tests with `npm test` (the model checks moved to the
functional suite, because they need the booted application, and a
password-hash check was added). The routes,
status codes and JSON shapes are unchanged except that the user `id` in the
session payload is a string.
