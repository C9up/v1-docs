# Autres services

Ces paquets ne remplacent pas un seul module AdonisJS. Ce sont les services qu'une
app peut ajouter à côté.

## polaris

**Aucun équivalent AdonisJS** (passerelle LLM). Polaris envoie une requête de
conversation à un fournisseur de modèle et renvoie la réponse et la
consommation. Le test utilise le faux fournisseur du paquet : aucun modèle n'est
appelé.

```ts
import { defineConfig, Polaris, providers } from '@c9up/polaris'

const polaris = new Polaris(
  defineConfig({
    default: 'anthropic',
    providers: { anthropic: providers.anthropic({ apiKey: 'sk-test-not-used', model: 'claude-test' }) },
  })
)
const fake = polaris.fake()
fake.reply({ text: 'Bonjour' })
const response = await polaris.chat({ messages: [{ role: 'user', content: 'Hi' }] })
// response.text === 'Bonjour'
polaris.restore()
```

Limite : un vrai appel demande une vraie clé d'API dans votre config. Le test
n'en fait aucun.

## robledo

**Aucun équivalent AdonisJS** (mises à jour à distance pour une app mobile).
Robledo répond si une version plus récente existe pour une plateforme, à partir
d'un dossier de paquets publiés.

```ts
import { Robledo } from '@c9up/robledo'

const robledo = new Robledo({ directory: app.tmpPath('robledo') })
await robledo.latest('android', '1.0.0')   // null : rien n'est publié
```

Limite : le test vérifie seulement la réponse « pas de mise à jour ». Les paquets
signés sont produits par l'outil en ligne de commande `ream`, que cette app
n'utilise pas.

## neutrino

**Aucun équivalent AdonisJS** (protobuf, gRPC). Neutrino encode et décode des
messages protobuf à partir d'un jeu de descripteurs. Le test construit le
descripteur dans le code, ce qui explique l'import de `@bufbuild/protobuf`.

```ts
import { Protobuf } from '@c9up/neutrino'

const proto = new Protobuf({ descriptorSets: [descriptorSet] })
const schema = proto.message('interop.Hello')
const bytes = proto.encode(schema, fromJson(schema, { name: 'Ada' }))
const decoded = proto.decode(schema, bytes)
toJson(schema, decoded)   // { name: 'Ada' }
```

Limite : le test ne lance pas de serveur gRPC. Seuls l'encodage et le décodage
sont vérifiés.
