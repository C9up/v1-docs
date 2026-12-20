# HTTP et temps réel

Ces paquets travaillent avec le routeur, les erreurs et les vues d'AdonisJS, ou
sur le fil à côté d'eux. Chacun a un test qui passe par une route AdonisJS, ou
qui fait son travail directement dans le test.

Les routes utilisées ci-dessous sont dans `start/interop_routes.ts` de l'app de
test, sous le préfixe `/interop`. La page d'installation montre comment le
conteneur est branché.

## rune

**Remplace VineJS** pour la validation. Rune normalise l'entrée (supprime les
espaces, met l'email en minuscules) puis la vérifie. Le schéma est lié dans le
conteneur.

Branchement, dans `providers/c9up_provider.ts` :

```ts
const signupSchema = rune.create({
  email: rune.string().email().normalizeEmail(),
  age: rune.number().min(18),
  name: rune.string().trim().minLength(2),
})

this.app.container.singleton('c9up.rune.signup', () => signupSchema)
```

Usage, dans une route :

```ts
router.post('rune/signup', async ({ request }) => {
  const signup = await app.container.make('c9up.rune.signup')
  return signup.validate(request.all())
})
```

Un corps valide répond avec les valeurs normalisées (`email: 'a@example.com'`,
`age: 30`, `name: 'Ada'`). Un corps invalide lève une erreur, et le gestionnaire
d'erreurs d'AdonisJS la rend avec le statut 422.

Le test vérifie le statut et le corps de la réponse.

## flare

**Complète les exceptions du cœur.** Flare crée des classes d'erreur avec un
code et un statut HTTP. Le gestionnaire d'erreurs d'AdonisJS les rend.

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

Une requête sur `/interop/flare/missing/42` avec `accept: application/json`
répond 404. Flare est un simple import : il n'a pas besoin de provider.

## comet

**Aucun équivalent AdonisJS.** Le plus proche est le client typé Tuyau. Comet
parle JSON-RPC 2.0 : un serveur lit et répond aux requêtes, un client appelle des
méthodes et les regroupe en lots.

Branchement, dans `providers/c9up_provider.ts`. Le transport est injecté, ici il
passe par le `fetch` global :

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

Côté serveur, une route répond en JSON-RPC avec `parseRequest` et `buildSuccess` :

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

Côté client, depuis le conteneur :

```ts
const client = (await app.container.make('c9up.comet.client'))(url)
await client.call('sum', [2, 3])                     // 5
await client.batch([{ method: 'sum', params: [1, 1] }, { method: 'nope' }])
```

Le lot donne un résultat par appel ; la méthode inconnue revient comme une
erreur de code `-32601`.

## ephemeris

**Aucun équivalent AdonisJS.** Il construit un graphe JSON-LD (organisation, site
web, etc.) et l'échappe pour qu'il ne puisse pas fermer sa balise `<script>`.

Branchement, dans `providers/c9up_provider.ts` :

```ts
this.app.container.bind('c9up.ephemeris.graph', () => (url: string) => new SchemaGraph({ url }))
```

Usage :

```ts
const makeGraph = await app.container.make('c9up.ephemeris.graph')
const graph = makeGraph('https://example.com/about')
  .identity(organization({ '@type': 'Organization', name: 'Acme </script>', url: 'https://example.com' }, quiet))
  .website(website({ '@type': 'WebSite', url: 'https://example.com', name: 'Acme' }, quiet))
const tag = jsonLdScriptTag(graph.toJsonLd())
```

Un nom qui contient `</script>` reste dans le JSON ; la balise ne contient qu'une
seule fermeture `</script>`.

## aurora

**Complète Edge et Inertia** côté interface. Aurora rend des composants en
gabarit étiqueté vers une chaîne HTML, côté serveur, et échappe les valeurs
insérées.

Usage, sans branchement :

```ts
import { html } from '@c9up/aurora'
import { renderToString } from '@c9up/aurora/ssr'

const name = '<b>Ada</b>'
const out = renderToString(html`<p class="greeting">Hello ${name}</p>`)
// la balise <b> est échappée, elle n'est pas rendue
```

Le test rend un seul composant. Le runtime navigateur d'aurora et les composants
`nebula` ne sont pas vérifiés ici.

## relay

**Remplace @adonisjs/transmit** pour les messages temps réel. Un Hub est une
classe dont les méthodes sont les handlers qu'un client peut appeler. Le test
envoie un appel client vers l'un d'eux.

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

Limite : les routes SSE et WebSocket de relay n'ont pas été montées sur le
routeur AdonisJS. Le test couvre seulement l'envoi vers le Hub.

## photon

**Complète @adonisjs/inertia.** Photon construit l'objet de page de style Inertia
(composant, props, URL, version) qu'une route répondrait.

```ts
import { buildPageObject } from '@c9up/photon'

const { page } = await buildPageObject(
  'Posts/Index',
  { posts: [{ id: 1 }] },
  { url: '/posts', version: 'v1', framework: 'aurora' }
)
// page.component === 'Posts/Index', page.props.posts est le tableau
```

Limite : photon construit l'objet. L'adaptateur qui l'envoie à un navigateur
n'est pas dans ce test.
