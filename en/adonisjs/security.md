# Security and identity

These packages cover passwords, tokens, rate limits and sign-in with another
service. Each one was tested with a real task. Where a package does part of an
AdonisJS module, the page says which part, and what stays in the app.

## sigil

**Replaces @adonisjs/hash.** Sigil hashes and verifies passwords with argon2id
and bcrypt, and picks the algorithm per call.

Wiring: the bridge file `providers/c9up/sigil_provider.ts` (see the
[setup page](/en/adonisjs/setup#the-bridge)). The settings are in `config/c9up.ts`
under `hash`, with `argon2` as default and a `bcrypt` entry.

Usage, from the container:

```ts
import { Hash } from '@c9up/sigil'

const hash = await app.container.make(Hash)
const stored = await hash.make('correct horse battery staple')
await hash.verify(stored, 'correct horse battery staple')   // true
await hash.verify(stored, 'wrong')                          // false

const bcrypt = await hash.use('bcrypt').make('pw')          // $2y$10$...
```

The stored value starts with `$argon2id$` by default.

## warden

**Replaces the sign-in part of @adonisjs/auth for a JWT guard, standalone.**
Warden checks credentials, signs a token, and verifies it. It is bound in the
container with a JWT guard.

Wiring, in `providers/c9up_provider.ts`:

```ts
this.app.container.singleton('c9up.warden', () => {
  return createWarden({
    default: 'jwt',
    guards: {
      jwt: jwtGuard({
        secret: 'interop-jwt-secret-interop-jwt-secret-0123',
        expiresIn: '1h',
        findUser: async (id) => (id === '1' ? { id: '1', roles: ['admin'] } : null),
        verifyCredentials: async (email, password) => {
          return email === 'ada@example.com' && password === 'secret' ? { id: '1' } : null
        },
      }),
    },
  })
})
```

Usage:

```ts
const warden = await app.container.make('c9up.warden')
const login = await warden.authenticate({ email: 'ada@example.com', password: 'secret' })
const token = await warden.generateToken({ id: '1' })
const verified = await warden.verify(token)     // authenticated, user.id === '1'
const tampered = await warden.verify(`${token}x`) // not authenticated
```

Limit, read this before you plan a migration: the test proves the JWT guard
works on its own. It does not mount warden's guard, session or bouncer
middlewares on the AdonisJS router, because they target Ream's own request
context. The `@adonisjs/auth` middleware of your app stays where it is. Use
warden for the token part, not as a replacement for the middleware.

## blackhole

**Replaces @adonisjs/limiter.** The limiter counts calls per key and refuses
the ones over the limit with status 429. Its memory store is what the test uses.

```ts
import { Limiter, MemoryLimiterStore } from '@c9up/blackhole/limiter'

const limiter = new Limiter(new MemoryLimiterStore(), { requests: 2, duration: '1 minute' })
await limiter.consume('login_ada')
await limiter.consume('login_ada')
// a third call throws an error with status 429
await limiter.remaining('login_ada')   // 0
```

Limit: the test covers the limiter only. Blackhole's CSRF, XSS and headers
middleware targets Ream, Express, Fastify and Hono, and was not mounted on the
AdonisJS router. Keep `@adonisjs/shield` for those in an AdonisJS app.

## visa

**No AdonisJS counterpart.** Ally is only an OAuth client, and AdonisJS ships no
OAuth server. Visa is one. The test runs the whole authorization-code flow with
PKCE through the test helper, then verifies the access token it got.

```ts
import { testVisa } from '@c9up/visa/testing'

const t = await testVisa({ scopes: ['profile', 'invoices:read'] })
const tokens = await t.tokensFor('user-7', 'invoices:read')
// tokens.token_type === 'Bearer'
const grant = await t.visa.verify(tokens.access_token)   // not null
```

Limit: `testVisa` runs the flow in memory. A production server needs its own
storage for clients and codes; the test app does not show one.

## transit

**Replaces @adonisjs/ally** (OAuth client). Transit builds the redirect to a
provider and keeps the `state` value for the callback.

```ts
import { defineConfig, socials, TransitManager } from '@c9up/transit'

const transit = new TransitManager()
const config = defineConfig({
  github: socials.github({
    clientId: 'client-1',
    clientSecret: 'secret-1',
    callbackUrl: 'http://localhost:3333/auth/github/callback',
  }),
})
for (const [name, entry] of Object.entries(config)) {
  transit.register(name, typeof entry === 'function' ? entry() : entry)
}
const redirect = await transit.begin('github')
// redirect.url starts with https://github.com/login/oauth/authorize
// and its state parameter equals redirect.state
```

Limit: the test stops at the redirect. The token exchange after the callback
needs the network and is not run.
