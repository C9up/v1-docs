# Authenticating a test client

This guide covers signing a test client in.

## Authenticating a test client

Every guard answers `authenticateAsClient(...)` with what a client must send to
be that user. The test client's `loginAs()` applies it:

```ts
await client.get('/dashboard').loginAs(sessionGuard, user)
await client.get('/api/me').loginAs(jwtGuard, user)
await client.get('/keys').loginAs(apiKeyGuard, user, ['orders:read'])
await client.get('/admin').loginAs(basicGuard, 'ada', 'secret')
```

The **guard** decides what to send, so the test never reproduces how that guard
authenticates — and the request travels the same verification path as
production. A test that forges its own header proves only that the forgery works.

| guard | answers with | takes |
|---|---|---|
| jwt | `authorization: Bearer <signed>` | the user |
| session | a session entry under the guard's key | the user |
| access_tokens | `authorization: Bearer oat_…` — a real token minted through the provider | the user, then optional abilities and token options |
| basic | `authorization: Basic <base64>` | uid + password |

A session guard returns session **values**, which only something holding the
session driver can persist — give `apiClient()` a `sessionSeeder`. It writes the
values and returns the cookie that names them. Without one, `loginAs()` throws
instead of sending the request unauthenticated.

```ts
// tests/bootstrap.ts, for the `file` store of config/session.ts
import { randomUUID } from 'node:crypto'
import { SessionFileDriver } from '@c9up/ream'
import encryption from '@c9up/ream/services/encryption'

const sessions = new SessionFileDriver({ location: 'tmp/sessions' })

export const plugins: Plugin[] = [
  apiClient({
    testUtils,
    async sessionSeeder(values) {
      const id = randomUUID()
      await sessions.write(id, values, 7200)
      return { ream_session: encryption.sign(id, undefined, 'ream_session') }
    },
  }),
]
```

Use the driver, the location and the cookie name of your `config/session.ts`. The
cookie is signed under its own name, as the session middleware signs it. The guard
comes from warden:

```ts
import auth from '@c9up/warden/services/main'

const guard = auth.createAuthenticatorClient().use('web')
await client.get('/dashboard').loginAs(guard, user)
```

---
