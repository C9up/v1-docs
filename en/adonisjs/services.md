# Other services

These packages do not replace one AdonisJS module. They are the services an app
can add next to it.

## polaris

**No AdonisJS counterpart** (LLM gateway). Polaris sends a chat request to a
model provider and returns the answer and the usage. The test uses the package's
fake provider, so no model is called.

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

Limit: a real call needs a real API key in your config. The test never makes one.

## robledo

**No AdonisJS counterpart** (over-the-air updates for a mobile app). Robledo
answers whether a newer version exists for a platform, from a directory of
published bundles.

```ts
import { Robledo } from '@c9up/robledo'

const robledo = new Robledo({ directory: app.tmpPath('robledo') })
await robledo.latest('android', '1.0.0')   // null: nothing published
```

Limit: the test checks only the "no update" answer. Signed bundles are
produced by the `ream` command-line tool, which this app does not use.

## neutrino

**No AdonisJS counterpart** (protobuf, gRPC). Neutrino encodes and decodes
protobuf messages from a descriptor set. The test builds the descriptor in code,
which is why it imports `@bufbuild/protobuf`.

```ts
import { Protobuf } from '@c9up/neutrino'

const proto = new Protobuf({ descriptorSets: [descriptorSet] })
const schema = proto.message('interop.Hello')
const bytes = proto.encode(schema, fromJson(schema, { name: 'Ada' }))
const decoded = proto.decode(schema, bytes)
toJson(schema, decoded)   // { name: 'Ada' }
```

Limit: the gRPC server is not started by the test. Only encoding and decoding
are checked.
