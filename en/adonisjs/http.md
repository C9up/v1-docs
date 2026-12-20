# HTTP and realtime

These packages work with AdonisJS's router, its errors and its views, or on the
wire next to them. Each one has a test that runs against an AdonisJS route, or
does its job in the test directly.

Routes used below are in the test app's `start/interop_routes.ts`, under the
`/interop` prefix. The setup page shows how the container is wired.

## rune

**Replaces VineJS** for validation. Rune normalises the input (trims, lower-cases
the email) and checks it. The schema is bound in the container.

Wiring, in `providers/c9up_provider.ts`:

```ts
const signupSchema = rune.create({
  email: rune.string().email().normalizeEmail(),
  age: rune.number().min(18),
  name: rune.string().trim().minLength(2),
})

this.app.container.singleton('c9up.rune.signup', () => signupSchema)
```

Usage, in a route:

```ts
router.post('rune/signup', async ({ request }) => {
  const signup = await app.container.make('c9up.rune.signup')
  return signup.validate(request.all())
})
```

A valid body answers with the normalised values (`email: 'a@example.com'`,
`age: 30`, `name: 'Ada'`). An invalid one throws, and the AdonisJS error handler
renders it with status 422.

The test checks the status and the body.

## flare

**Complements the core exceptions.** Flare creates error classes with a code and
an HTTP status. The AdonisJS error handler renders them.

```ts
import { createError } from '@c9up/flare'

const E_RESOURCE_NOT_FOUND = createError<[number]>(
  'Unable to find resource with id %d',
  'E_RESOURCE_NOT_FOUND',
  404
)

router.get('flare/missing/:id', ({ params }) => {
  throw new E_RESOURCE_NOT_FOUND([Number(params.id)])
})
```

A request for `/interop/flare/missing/42` with `accept: application/json` answers
404. Flare is a plain import: it needs no provider.

## comet

**No AdonisJS counterpart.** The closest thing in AdonisJS is the Tuyau typed
client. Comet speaks JSON-RPC 2.0: a server parses and answers the requests, and
a client calls methods and batches them.

Wiring, in `providers/c9up_provider.ts`. The transport is injected, here it uses
the global `fetch`:

```ts
this.app.container.bind('c9up.comet.client', () => (url: string) => {
  // The transport is injected: here it goes through the global fetch.
  return createRpcClient({
    url,
    transport: async (target, body) => {
      const response = await fetch(target, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      })
      return response.status === 204 ? undefined : response.json()
    },
  })
})
```

Server side, a route answers JSON-RPC with `parseRequest` and `buildSuccess`:

```ts
import { parseRequest, buildSuccess, buildError, RpcErrorCode } from '@c9up/comet/protocol'

router.post('rpc', ({ request }) => {
  const handlers: Record<string, (params: unknown) => unknown> = {
    sum: (params) => (Array.isArray(params) ? params.reduce((a, b) => a + b, 0) : 0),
  }
  const answer = (body: unknown) => {
    const parsed = parseRequest(body)
    if (!parsed.ok) return parsed.response
    const handler = handlers[parsed.method]
    if (!handler) return buildError(RpcErrorCode.MethodNotFound, 'Method not found', parsed.id)
    return buildSuccess(handler(parsed.params), parsed.id)
  }
  const raw = request.raw()
  const body: unknown = raw ? JSON.parse(raw) : null
  return Array.isArray(body) ? body.map(answer) : answer(body)
})
```

Client side, from the container:

```ts
const client = (await app.container.make('c9up.comet.client'))(url)
await client.call('sum', [2, 3])                     // 5
await client.batch([{ method: 'sum', params: [1, 1] }, { method: 'nope' }])
```

The batch answers one result per call; the unknown method comes back as an
error with code `-32601`.

## ephemeris

**No AdonisJS counterpart.** It builds a JSON-LD graph (organisation, website,
and so on) and escapes it so it cannot close its `<script>` tag.

Wiring, in `providers/c9up_provider.ts`:

```ts
this.app.container.bind('c9up.ephemeris.graph', () => (url: string) => new SchemaGraph({ url }))
```

Usage:

```ts
const makeGraph = await app.container.make('c9up.ephemeris.graph')
const graph = makeGraph('https://example.com/about')
  .identity(organization({ '@type': 'Organization', name: 'Acme </script>', url: 'https://example.com' }, quiet))
  .website(website({ '@type': 'WebSite', url: 'https://example.com', name: 'Acme' }, quiet))
const tag = jsonLdScriptTag(graph.toJsonLd())
```

A name containing `</script>` stays inside the JSON; the tag has one closing
`</script>`.

## aurora

**Complements Edge and Inertia** on the UI side. Aurora renders tagged-template
components to an HTML string on the server, and escapes the values it inserts.

Usage, no wiring needed:

```ts
import { html } from '@c9up/aurora'
import { renderToString } from '@c9up/aurora/ssr'

const name = '<b>Ada</b>'
const out = renderToString(html`<p class="greeting">Hello ${name}</p>`)
// the <b> tag is escaped, not rendered
```

Limit: the test renders one component. Aurora's browser runtime and the
`nebula` components are not part of this check.

## relay

**Replaces @adonisjs/transmit** for realtime messages. A Hub is a class whose
methods are the handlers a client can call. The test dispatches a client call
to one.

```ts
import { Hub, type ConnectedHubClient, type HubContext } from '@c9up/relay'

class MathHub extends Hub {
  async onSum(_ctx: HubContext, a: number, b: number, c: number) {
    return a + b + c
  }
}

const hub = new MathHub()
const client: ConnectedHubClient = {
  id: 'client-1',
  groups: new Set<string>(),
  auth: { isAuthenticated: false },
  send: () => {},
}
hub.registerClient(client)
const result = await hub.dispatch('client-1', 'Sum', 1, 2, 3)
// { ok: true, result: 6 }
```

Limit: the SSE and WebSocket routes of relay were not mounted on the AdonisJS
router. The test covers the Hub dispatch only.

## photon

**Complements @adonisjs/inertia.** Photon builds the Inertia-style page object
(component, props, URL, version) that a route would answer with.

```ts
import { buildPageObject } from '@c9up/photon'

const { page } = await buildPageObject(
  'Posts/Index',
  { posts: [{ id: 1 }] },
  { url: '/posts', version: 'v1', framework: 'aurora' }
)
// page.component === 'Posts/Index', page.props.posts is the array
```

Limit: photon builds the object. The adapter that sends it to a browser is not
part of this test.
