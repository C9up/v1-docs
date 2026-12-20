# Sécurité et identité

Ces paquets couvrent les mots de passe, les jetons, les limites de débit et la
connexion par un autre service. Chacun a été testé sur une tâche réelle. Quand un
paquet fait une partie d'un module AdonisJS, la page dit laquelle, et ce qui
reste dans l'app.

## sigil

**Remplace @adonisjs/hash.** Sigil hache et vérifie les mots de passe avec
argon2id et bcrypt, et choisit l'algorithme à chaque appel.

Branchement : le fichier de pont `providers/c9up/sigil_provider.ts` (voir la
[page d'installation](/fr/adonisjs/setup#le-pont)). Les réglages sont dans
`config/c9up.ts`, sous `hash`, avec `argon2` par défaut et une entrée `bcrypt`.

Usage, depuis le conteneur :

```ts
import { Hash } from '@c9up/sigil'

const hash = await app.container.make(Hash)
const stored = await hash.make('correct horse battery staple')
await hash.verify(stored, 'correct horse battery staple')   // true
await hash.verify(stored, 'wrong')                          // false

const bcrypt = await hash.use('bcrypt').make('pw')          // $2y$10$...
```

La valeur stockée commence par `$argon2id$` par défaut.

## warden

**Remplace la partie connexion de @adonisjs/auth pour un garde JWT, seul.**
Warden vérifie les identifiants, signe un jeton et le vérifie. Il est lié au
conteneur avec un garde JWT.

Branchement, dans `providers/c9up_provider.ts` :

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

Usage :

```ts
const warden = await app.container.make('c9up.warden')
const login = await warden.authenticate({ email: 'ada@example.com', password: 'secret' })
const token = await warden.generateToken({ id: '1' })
const verified = await warden.verify(token)     // authenticated, user.id === '1'
const tampered = await warden.verify(`${token}x`) // not authenticated
```

Limite, à lire avant de planifier une migration : le test prouve que le garde
JWT marche seul. Il ne monte pas les middlewares garde, session ou bouncer de
warden sur le routeur AdonisJS, parce qu'ils visent le contexte de requête de
Ream. Le middleware `@adonisjs/auth` de votre app reste en place. Utilisez warden
pour la partie jeton, pas comme remplacement du middleware.

## blackhole

**Remplace @adonisjs/limiter.** Le limiteur compte les appels par clé et refuse
ceux qui dépassent la limite avec le statut 429. Le test utilise son stockage en
mémoire.

```ts
import { Limiter, MemoryLimiterStore } from '@c9up/blackhole/limiter'

const limiter = new Limiter(new MemoryLimiterStore(), { requests: 2, duration: '1 minute' })
await limiter.consume('login_ada')
await limiter.consume('login_ada')
// un troisième appel lève une erreur de statut 429
await limiter.remaining('login_ada')   // 0
```

Limite : le test couvre le limiteur seul. Le middleware CSRF, XSS et d'en-têtes de
blackhole vise Ream, Express, Fastify et Hono ; il n'a pas été monté sur le
routeur AdonisJS. Gardez `@adonisjs/shield` pour cela dans une app AdonisJS.

## visa

**Aucun équivalent AdonisJS.** Ally est seulement un client OAuth, et AdonisJS
ne fournit pas de serveur OAuth. Visa en est un. Le test fait tout le flux
d'autorisation par code avec PKCE, via l'outil de test, puis vérifie le jeton
d'accès obtenu.

```ts
import { testVisa } from '@c9up/visa/testing'

const t = await testVisa({ scopes: ['profile', 'invoices:read'] })
const tokens = await t.tokensFor('user-7', 'invoices:read')
// tokens.token_type === 'Bearer'
const grant = await t.visa.verify(tokens.access_token)   // non null
```

Limite : `testVisa` fait le flux en mémoire. Un serveur en production a besoin de
son propre stockage pour les clients et les codes ; l'app de test n'en montre pas.

## transit

**Remplace @adonisjs/ally** (client OAuth). Transit construit la redirection vers
un fournisseur et garde la valeur `state` pour le retour (callback).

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
// redirect.url commence par https://github.com/login/oauth/authorize
// et son paramètre state est égal à redirect.state
```

Limite : le test s'arrête à la redirection. L'échange de jeton après le retour
demande le réseau et n'est pas exécuté.
