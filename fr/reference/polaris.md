# polaris

`@c9up/polaris` : une seule API pour les modèles de langage, quel que soit le fournisseur. Une application envoie une requête et lit une réponse de la même façon, d'un coup ou en flux, qu'elle parle à Claude, à un point d'accès compatible OpenAI (Groq, Cloudflare Workers AI, Infomaniak, un Ollama local, OpenAI) ou à un modèle sur son propre serveur : changer de fournisseur est une affaire de configuration. Appels d'outils, sortie structurée validée par un schéma, embeddings, coût de chaque requête, budgets, et un faux fournisseur pour les tests.

## Installation

```bash
pnpm add @c9up/polaris
```

Enregistrez le provider dans `reamrc.ts`, et écrivez `config/polaris.ts` (voir [Configuration](#configuration)) :

```ts
providers: [() => import('@c9up/polaris/provider')]
```

Parler à Claude demande le SDK officiel, dépendance pair optionnelle chargée la première fois que le fournisseur sert :

```bash
pnpm add @anthropic-ai/sdk
```

Le driver compatible OpenAI n'a besoin d'aucun SDK. polaris ne dépend d'aucune bibliothèque de validation : les outils et la sortie structurée prennent tout schéma qui implémente Standard Schema v1 et Standard JSON Schema v1, comme ceux de [rune](/fr/reference/rune).

## Points d'entrée

| Import | Contenu |
|---|---|
| `@c9up/polaris` | `Polaris`, `PolarisClient`, `defineConfig`, `providers`, `defineTool`, `jsonSchema`, `JSON_SCHEMA_KEYWORDS`, `ToolError`, `createResponse`, `addUsage`, `NO_USAGE`, `memoryBudgetStore`, `redisBudgetStore`, `ClientLeft`, `errors` et les types. |
| `@c9up/polaris/types` | Les types seuls. Le module qu'une application augmente pour typer `polaris.use(name)`. |
| `@c9up/polaris/provider` | `PolarisProvider` (export par défaut). |
| `@c9up/polaris/services/main` | Le gestionnaire de l'application (export par défaut), un `PolarisService`. S'en servir avant le démarrage du provider lève `E_POLARIS_NOT_BOOTED`. |
| `@c9up/polaris/testing` | `FakeProvider`, le fournisseur qui répond d'après un script. |
| `@c9up/polaris/mcp` | `connectMcp`, `McpClient`, `MCP_PROTOCOL_VERSIONS` et leurs types : les outils d'un [serveur MCP](#serveurs-mcp). `mcpEndpoint`, `writeToolsManifest`, `loadTools`, `runWorker`, `startWorker`, `WORKER_PROTOCOL`, `MAX_WORKER_LINE` et leurs types : les outils de l'application [offerts en MCP](#offrir-vos-outils-en-mcp). |
| `@c9up/polaris/skills` | `readSkill`, `readSkills`, `defineSkill`, `useSkills`, `isSkill`, `SkillFileError`, `MAX_SKILLS`, `MAX_SKILL_FILES`, `MAX_SKILL_NAME`, `MAX_SKILL_DESCRIPTION`, `MAX_SKILL_BYTES` et leurs types : les [skills](#skills). |
| `@c9up/polaris/catalog` | `Catalog`, `indexCatalog`, `writeCatalog`, `DEFAULT_TOOL_PATTERNS`, `DEFAULT_SKILL_PATTERNS`, `DEFAULT_MANIFEST` et leurs types : les [outils et skills dans des dossiers](#outils-et-skills-dans-des-dossiers). |
| `@c9up/polaris/services/catalog` | Le catalogue de l'application (export par défaut), lu dans `polaris.json` par le provider. S'en servir avant le démarrage du provider lève `E_POLARIS_NOT_BOOTED`. |
| `@c9up/polaris/commands` | `polaris:index`, `make:tool` et `make:skill`, pour `commands` dans `reamrc.ts` : [les commandes](#les-commandes). |

## Exports

### `@c9up/polaris`

| Export | Nature | Description |
|---|---|---|
| `Polaris` | classe | Le gestionnaire de fournisseurs : construit chaque fournisseur déclaré à sa première utilisation. Voir [`Polaris`](#polaris-1). |
| `PolarisClient` | classe | Un fournisseur, avec les bornes sous lesquelles tourne chaque appel. Voir [`PolarisClient`](#polarisclient). |
| `defineConfig` | fonction | `defineConfig<P extends Record<string, ProviderFactory>>(config: PolarisConfig<P>): PolarisConfig<P>`. Renvoie la config telle quelle. |
| `providers` | const | `providers.anthropic(config)` et `providers.openaiCompatible(config)`, les factories que nomme une config. Voir [Fournisseurs](#fournisseurs). |
| `defineTool` | fonction | `defineTool<S extends StandardSchema>(spec: ToolSpec<S>): PolarisTool`, ou `defineTool<I>(spec: JsonSchemaToolSpec<I>): PolarisTool` pour un JSON Schema brut. Voir [Outils](#outils). |
| `jsonSchema` | fonction | `jsonSchema<T>(schema: JsonSchema, label?: string): StandardSchema<T>` : un JSON Schema brut sous forme de Standard Schema. Voir [Un JSON Schema brut](#un-json-schema-brut). |
| `JSON_SCHEMA_KEYWORDS` | const | `ReadonlySet<string>` : les mots-clés que `jsonSchema` vérifie, et les annotations qu'il accepte. |
| `MAX_RUN_TOOLS` | const | `128` : le plus d'outils qu'une boucle peut tenir, actifs et inactifs. Voir [Outils ajoutés en cours de boucle](#outils-ajoutes-en-cours-de-boucle). |
| `ToolError` | classe | Une erreur dont le modèle peut lire le message. |
| `createResponse` | fonction | `createResponse(input: ResponseInput): ChatResponse` : construit une réponse, `text` et `toolCalls` tirés de `content`, les compteurs d'usage absents à 0. Pour les drivers. |
| `addUsage` | fonction | `addUsage(a: Usage, b: Usage): Usage`. |
| `NO_USAGE` | const | Un `Usage` à zéro, d'où part une somme. |
| `memoryBudgetStore` | fonction | `memoryBudgetStore(): BudgetStore` : les dépenses gardées en mémoire, pour un processus et sa durée de vie. |
| `redisBudgetStore` | fonction | `redisBudgetStore(client, options?): BudgetStore` : les dépenses gardées dans Redis, partagées par toutes les instances. Voir [Budgets](#budgets). |
| `ClientLeft` | classe | La raison avec laquelle polaris annule la requête au fournisseur quand le navigateur ferme le flux de `streamTo()` ou de `streamRunTo()`. |
| `errors` | namespace | Les erreurs du paquet, une classe par code, voir [Erreurs](#erreurs). |
| `PolarisConfig` | interface | Voir [Configuration](#configuration). |
| `PolarisOptions` | interface | La partie de la config qui borne chaque appel : `pricing`, `budget`, `log`, `timeout`, `maxResponseBytes`, `fetch`. |
| `ProvidersList` | interface | Vide ; l'application l'augmente avec `InferProviders<typeof config>`. |
| `InferProviders` | type | `InferProviders<T>` : les fournisseurs que déclare une config. |
| `DeclaredProviders` | type | Les fournisseurs de `ProvidersList`, sous la forme d'objet que prend `Polaris`. |
| `PolarisService` | type | `Polaris<DeclaredProviders>` : ce que donnent `services/main` et le conteneur. |
| `ProviderFactory` | type | `() => PolarisDriver`. Un driver est construit, et son SDK chargé, la première fois que son fournisseur sert. |
| `AnthropicConfig`, `OpenAICompatibleConfig` | interface | Les options des deux drivers, voir [Fournisseurs](#fournisseurs). |
| `CallOptions`, `RunOptions`, `ExtractOptions`, `StreamToOptions` | interface | Les options d'un appel, voir [Options des appels](#options-des-appels). |
| `RunRequest`, `RunResult`, `RunEvent` | type, interface | Voir [Outils](#outils) et [Diffuser une boucle d'outils](#diffuser-une-boucle-d-outils). |
| `ExtractRequest`, `ExtractResult` | type, interface | Voir [Sortie structurée](#sortie-structuree). |
| `SseSink`, `StreamToResult`, `StreamRunToResult`, `SseFailure`, `DoneEventData`, `RunDoneEventData`, `ToolResultEventData` | interface, type | Voir [Diffuser vers le navigateur](#diffuser-vers-le-navigateur) et [Diffuser une boucle d'outils](#diffuser-une-boucle-d-outils). |
| `PolarisTool`, `ToolSpec`, `JsonSchemaToolSpec`, `ToolContext`, `ExecuteContext`, `ToolOutcome` | interface, type | Voir [Outils](#outils). |
| `StandardSchema`, `SchemaOutput`, `SchemaResult`, `SchemaIssue` | interface, type | La part de Standard Schema dont se sert polaris, et la valeur que rend un schéma. |
| `Pricing`, `ModelPrice`, `Cost` | interface | Voir [Coût](#cout). |
| `BudgetConfig`, `BudgetStore`, `BudgetPeriod` | interface, type | Voir [Budgets](#budgets). |
| `RedisBudgetClient`, `RedisBudgetTransaction`, `RedisBudgetStoreOptions` | interface | Ce dont `redisBudgetStore` a besoin d'un client, et ses options. Voir [Budgets](#budgets). |
| `ExchangeLog`, `ExchangeEntry` | interface | Voir [Journal des échanges](#journal-des-echanges). |
| `FakeProvider`, `FakeReply`, `FakeOptions`, `FakeCall` | type | Les types du faux fournisseur ; la classe elle-même est exportée par `@c9up/polaris/testing`. |
| `PolarisDriver`, `DriverCall`, `DriverFeatures`, `DriverDefaults`, `Transport`, `ResponseInput` | interface, type | Voir [Écrire un driver](#ecrire-un-driver). |
| `Message`, `UserMessage`, `AssistantMessage`, les parties, `ChatRequest`, `ChatResponse`, `StreamEvent`, `StopReason`, `Usage`, `EmbedRequest`, `EmbedResponse`, `ToolDefinition`, `OutputFormat`, `Effort`, `JsonSchema`, `Origin` | interface, type | Voir [Messages et réponses](#messages-et-reponses). |

### `Polaris`

Le gestionnaire. `@c9up/polaris/services/main` et le conteneur tiennent celui de l'application.

| Membre | Signature | Description |
|---|---|---|
| constructeur | `new Polaris(config: PolarisConfig<P>)` | Vérifie la config : au moins un fournisseur, chacun une factory, `default` parmi eux, `timeout` et `maxResponseBytes` entiers positifs, des prix en chaînes décimales positives ou nulles, une table `pricing` quand il y a un `budget`. Sinon `E_POLARIS_INVALID_CONFIG`. |
| `use` | `use<K extends keyof P & string>(name?: K): PolarisClient` | Le fournisseur déclaré sous `name`, ou celui de `default`. Construit à la première utilisation, puis le même client à chaque fois. Un driver sans `provider`, `features` ou `chat()` lève `E_POLARIS_INVALID_CONFIG`. |
| `chat` | `chat(request: ChatRequest, options?: CallOptions): Promise<ChatResponse>` | `use().chat()` : le fournisseur par défaut. |
| `stream` | `stream(request: ChatRequest, options?: CallOptions): AsyncGenerator<StreamEvent, void, undefined>` | `use().stream()`. |
| `run` | `run(request: RunRequest, options?: RunOptions): Promise<RunResult>` | `use().run()`. |
| `streamRun` | `streamRun(request: RunRequest, options?: RunOptions): AsyncGenerator<RunEvent, void, undefined>` | `use().streamRun()`. |
| `extract` | `extract<S extends StandardSchema>(request: ExtractRequest<S>, options?: ExtractOptions): Promise<ExtractResult<SchemaOutput<S>>>` | `use().extract()`. |
| `streamTo` | `streamTo(sink: SseSink, request: ChatRequest, options?: StreamToOptions): Promise<StreamToResult>` | `use().streamTo()`. |
| `streamRunTo` | `streamRunTo(sink: SseSink, request: RunRequest, options?: RunOptions & StreamToOptions): Promise<StreamRunToResult>` | `use().streamRunTo()`. |
| `embed` | `embed(request: EmbedRequest, options?: CallOptions): Promise<EmbedResponse>` | `use().embed()`. |
| `fake` | `fake(options?: FakeOptions): FakeProvider` | Chaque fournisseur répond d'après un script jusqu'à `restore()`. Prix, budgets et journal s'appliquent comme d'habitude. Voir [Tests](#tests). |
| `restore` | `restore(): void` | Retour aux vrais fournisseurs. |

### `PolarisClient`

Un fournisseur. Chaque appel est confronté à ce que le fournisseur sait faire avant que rien ne parte, et tourne sous l'échéance et la limite de taille.

| Membre | Signature | Description |
|---|---|---|
| `name` | `get name(): string` | Le nom du fournisseur dans la config. |
| `provider` | `get provider(): string` | Le fournisseur derrière, tel que son driver se nomme (`anthropic`, `groq`…). |
| `features` | `get features(): DriverFeatures & { streaming: boolean; embeddings: boolean }` | Ce que le fournisseur sait servir. |
| `chat` | `chat(request: ChatRequest, options?: CallOptions): Promise<ChatResponse>` | Envoie une requête et attend la réponse entière. |
| `stream` | `stream(request: ChatRequest, options?: CallOptions): AsyncGenerator<StreamEvent, void, undefined>` | La réponse au fil de l'eau, terminée par un unique événement `done` qui porte la réponse entière. Quitter la boucle avant la fin annule la requête au fournisseur. Un flux qui finit sans `done` lève `E_POLARIS_STREAM_INCOMPLETE`. |
| `run` | `run(request: RunRequest, options?: RunOptions): Promise<RunResult>` | Envoie la requête, exécute les outils qu'appelle le modèle, renvoie leurs résultats, jusqu'à ce que le modèle réponde sans appeler d'outil. Voir [Outils](#outils). |
| `streamRun` | `streamRun(request: RunRequest, options?: RunOptions): AsyncGenerator<RunEvent, void, undefined>` | `run()`, lu au fil de l'écriture. Voir [Diffuser une boucle d'outils](#diffuser-une-boucle-d-outils). |
| `extract` | `extract<S extends StandardSchema>(request: ExtractRequest<S>, options?: ExtractOptions): Promise<ExtractResult<SchemaOutput<S>>>` | Une valeur JSON conforme à un schéma, validée. Voir [Sortie structurée](#sortie-structuree). |
| `streamTo` | `streamTo(sink: SseSink, request: ChatRequest, options?: StreamToOptions): Promise<StreamToResult>` | Diffuse la réponse vers le navigateur sur un flux SSE. Ne rejette jamais. Voir [Diffuser vers le navigateur](#diffuser-vers-le-navigateur). |
| `streamRunTo` | `streamRunTo(sink: SseSink, request: RunRequest, options?: RunOptions & StreamToOptions): Promise<StreamRunToResult>` | Diffuse une boucle d'outils vers le navigateur. Ne rejette jamais. Voir [Diffuser une boucle d'outils](#diffuser-une-boucle-d-outils). |
| `embed` | `embed(request: EmbedRequest, options?: CallOptions): Promise<EmbedResponse>` | Un vecteur par entrée, dans l'ordre des entrées. Voir [Embeddings](#embeddings). |

```ts
import polaris from '@c9up/polaris/services/main'

const reply = await polaris.use('claude').chat({
  system: 'Answer in one sentence.',
  messages: [{ role: 'user', content: 'What is a cross-border commuter?' }],
})

reply.text // les parties texte, mises bout à bout
reply.toolCalls // les outils que le modèle demande d'exécuter
reply.stopReason // 'end', 'max_tokens', 'tool_use', 'refusal'…
reply.usage // tokens d'entrée, de sortie et de cache
reply.cost // { amount, currency }, quand le modèle a un prix
```

### Options des appels

| `CallOptions` | Type | Description |
|---|---|---|
| `signal` | `AbortSignal` | Annule l'appel. Un appel annulé rejette avec la raison du signal. |
| `apiKey` | `string` | Une clé pour cet appel seulement (la clé propre d'un compte), à la place de celle de la config. Voir [Une clé par appel](#une-cle-par-appel). |
| `timeout` | `number` | Remplace l'échéance de la config pour cet appel, en ms. |
| `scope` | `string` | La portée de budget à laquelle l'appel est imputé (`user:42`, `tenant:7`). Voir [Budgets](#budgets). |
| `maxCost` | `string` | Le plus que cette requête peut coûter, en chaîne décimale dans la devise des prix. |

`RunOptions` ajoute `maxSteps` et `onToolError`, `ExtractOptions` ajoute `retries`, `StreamToOptions` ajoute `prefix` ; ils sont décrits avec leur méthode.

## Messages et réponses

Un seul modèle de messages pour tous les fournisseurs ; chaque driver le traduit.

| Type | Forme |
|---|---|
| `Message` | `UserMessage \| AssistantMessage`. |
| `UserMessage` | `{ role: 'user'; content: string \| UserPart[] }`, où `UserPart` est `TextPart \| ImagePart \| ToolResultPart`. |
| `AssistantMessage` | `{ role: 'assistant'; content: string \| AssistantPart[] }`, où `AssistantPart` est `TextPart \| ReasoningPart \| ToolCallPart \| ProviderPart`. |
| `TextPart` | `{ type: 'text'; text: string; origin?: Origin }`. |
| `ImagePart` | `{ type: 'image'; mediaType: 'image/png' \| 'image/jpeg' \| 'image/gif' \| 'image/webp'; data: string }` : les octets en base64, sans préfixe `data:`. |
| `ReasoningPart` | `{ type: 'reasoning'; text: string; origin?: Origin }`. Le texte peut être vide (raisonnement masqué ou chiffré). |
| `ToolCallPart` | `{ type: 'tool_call'; id: string; name: string; input: unknown; origin?: Origin }`. `input` est lu depuis le JSON, pas encore validé. |
| `ToolResultPart` | `{ type: 'tool_result'; toolCallId: string; content: string; isError?: boolean }`. |
| `ProviderPart` | `{ type: 'provider'; origin: Origin }` : un bloc sans équivalent neutre (le résultat d'un outil exécuté chez le fournisseur), gardé pour que la conversation reparte telle quelle vers son fournisseur. |
| `Origin` | `{ provider: string; block: unknown }` : le bloc d'où vient une partie, tel que son fournisseur l'a envoyé. |

Une réponse renvoyée dans la requête suivante atteint son fournisseur exactement comme il l'a écrite : un driver renvoie une partie dont l'`origin` est son propre fournisseur sous la forme de ce bloc, intact. Claude refuse un historique dont le raisonnement a été altéré. Un driver d'un autre fournisseur ignore l'origine et se sert des champs neutres ; les parties de raisonnement et `provider` d'un autre fournisseur sont laissées de côté.

| `ChatRequest` | Type | Description |
|---|---|---|
| `messages` | `Message[]` | Obligatoire, non vide. |
| `system` | `string` | |
| `model` | `string` | Remplace le modèle configuré du fournisseur. |
| `maxTokens` | `number` | La limite de sortie. Par défaut : celle du driver. |
| `tools` | `ToolDefinition[]` | `{ name, description, inputSchema }`. `run()` les construit depuis `defineTool()`. |
| `toolChoice` | `'auto' \| 'none'` | Il n'y a pas de « forcer cet outil » : les modèles Claude actuels le refusent, et la sortie structurée couvre ce à quoi il servait. |
| `output` | `OutputFormat` | `{ name, schema, description? }` : demander une valeur JSON. `extract()` le remplit. |
| `stopSequences` | `string[]` | |
| `effort` | `'low' \| 'medium' \| 'high' \| 'xhigh' \| 'max'` | L'effort du modèle, pour les fournisseurs qui laissent le choisir. |
| `cache` | `boolean` | Met en cache le début de la requête, pour que la suivante qui commence de même le lise au prix du cache. Voir [Cache de prompt](#cache-de-prompt). |
| `server` | `ServerTools` | Les outils que le fournisseur exécute de son côté : exécution de code, skills, serveurs MCP. Claude seulement ; voir [Outils côté serveur](#outils-cote-serveur-execution-de-code-skills-serveurs-mcp). |
| `providerOptions` | `{ [provider: string]: unknown }` | Les champs que polaris ne modélise pas, transmis par le driver qui les connaît, tels que les écrit l'API du fournisseur. |

| `ChatResponse` | Type | Description |
|---|---|---|
| `id` | `string` | L'identifiant de la réponse chez le fournisseur. |
| `provider` | `string` | Le fournisseur qui a répondu. |
| `model` | `string` | Le modèle qui a répondu, tel que le fournisseur le donne. |
| `message` | `AssistantMessage` | La réponse, son contenu toujours en parties. |
| `text` | `string` | Les parties texte, mises bout à bout. |
| `toolCalls` | `ToolCallPart[]` | Les appels d'outils, dans l'ordre. |
| `stopReason` | `StopReason` | Ci-dessous. |
| `usage` | `Usage` | Ci-dessous. |
| `usageUnknown` | `true` | Le fournisseur n'a donné aucun compte de tokens, a omis celui de l'entrée ou de la sortie, ou a donné des comptes impossibles (négatifs, fractionnaires, pas des nombres). `usage` vaut 0 là où rien n'était utilisable, la réponse n'a pas de `cost`, et un budget garde l'estimation de la requête au lieu de la compter comme gratuite. |
| `cost` | `Cost` | Ce qu'a coûté la requête, quand la config a un prix pour le modèle. |
| `container` | `{ id: string; expiresAt?: string }` | Le container où la réponse a exécuté du code, tant que le fournisseur le garde. |

| `StopReason` | Sens |
|---|---|
| `end` | Le modèle a fini sa réponse. |
| `max_tokens` | Il a atteint la limite de sortie ; la réponse est coupée. |
| `tool_use` | Il attend des résultats d'outils. |
| `stop_sequence` | Il a écrit une des séquences d'arrêt de la requête. |
| `refusal` | Le fournisseur a refusé de répondre ; le contenu peut être vide. |
| `pause` | Le fournisseur a mis en pause un long tour ; renvoyez la réponse pour le reprendre. |
| `content_filter` | Le fournisseur a filtré le contenu. |
| `other` | Une raison que polaris ne connaît pas encore. |

`Usage` vaut `{ inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens }`. Les trois comptes d'entrée ne se recouvrent jamais : `inputTokens` sont les tokens facturés au plein prix d'entrée, ni lus ni écrits dans un cache. Un compte que le fournisseur ne donne pas vaut 0. `serverToolUse`, quand le fournisseur le donne, compte les appels aux outils qu'il a exécutés lui-même, par outil : `{ codeExecutionRequests: 2 }`.

`StreamEvent` est l'un de `{ type: 'text'; text }`, `{ type: 'reasoning'; text }`, `{ type: 'tool_call'; call: ToolCallPart }` (une fois ses arguments complets) et `{ type: 'done'; response: ChatResponse }`, qui vient exactement une fois, en dernier.

```ts
for await (const event of polaris.stream({ messages })) {
  if (event.type === 'text') process.stdout.write(event.text)
  if (event.type === 'done') console.log(event.response.usage)
}
```

## Outils

Un outil est une fonction que le modèle peut demander à l'application d'exécuter. `defineTool()` le déclare avec un schéma pour son entrée ; `run()` mène les allers-retours.

```ts
import rune from '@c9up/rune'
import { defineTool, ToolError } from '@c9up/polaris'

const cantonRule = defineTool({
  name: 'canton_rule',
  description: 'Look up a tax rule for a Swiss canton',
  schema: rune.create({ canton: rune.string().minLength(2) }),
  async run({ canton }) {
    const rule = await rules.find(canton)
    if (!rule) throw new ToolError(`No canton named '${canton}'.`)
    return rule
  },
})

const { response, messages, steps, usage } = await polaris.run(
  { messages: [{ role: 'user', content: 'How is a cross-border commuter taxed in Geneva?' }], tools: [cantonRule] },
  { maxSteps: 5, onToolError: (error, call) => logger.warn({ error, tool: call.name }) },
)
```

| `ToolSpec` | Type | Description |
|---|---|---|
| `name` | `string` | 1 à 64 lettres, chiffres, `_` ou `-` ; sinon `E_POLARIS_INVALID_REQUEST`. |
| `description` | `string` | Envoyée au modèle. |
| `schema` | `StandardSchema` | Décrit un objet. Son JSON Schema part au modèle ; sa validation s'applique à l'entrée du modèle. |
| `run` | `(input: SchemaOutput<S>, context: ToolContext) => unknown` | S'exécute une fois l'entrée acceptée par le schéma. Une chaîne part au modèle telle quelle ; le reste en JSON. `context` vaut `{ toolCallId, signal, addTools }`, `signal` annulé quand l'exécution est annulée ou à court de temps, `addTools` décrit dans [Outils ajoutés en cours de boucle](#outils-ajoutes-en-cours-de-boucle). |

`defineTool()` rend un `PolarisTool` : `{ name, definition, execute(call, context): Promise<ToolOutcome> }`, où `execute` valide puis exécute, et ne lève jamais. Son `context` est un `ExecuteContext`, un `ToolContext` dont `addTools` peut manquer : appelé à la main, hors d'une boucle, le `addTools` du gestionnaire lève un `ToolError`. `ToolOutcome` vaut `{ ok: true; content }` ou `{ ok: false; content; error }`.

| `RunOptions` | Type | Défaut | Description |
|---|---|---|---|
| `maxSteps` | `number` | `8` | Requêtes envoyées au plus, la première comprise. Au-delà, si le modèle appelle encore des outils, `E_POLARIS_TOO_MANY_STEPS`. |
| `maxToolCalls` | `number` | `32` | Appels d'outils permis dans une réponse. Une réponse qui en fait plus lève `E_POLARIS_TOO_MANY_TOOL_CALLS`, et aucun de ses appels ne s'exécute : un modèle orienté par un document qu'il a lu ne peut pas lancer un outil des milliers de fois d'un coup. |
| `onToolError` | `(error: unknown, call: ToolCallPart) => void` | aucun | Prévenu de chaque appel d'outil en échec : entrée invalide, outil inconnu, handler qui a levé. |

| `RunResult` | Type | Description |
|---|---|---|
| `response` | `ChatResponse` | La dernière réponse, celle qui n'a appelé aucun outil. |
| `messages` | `Message[]` | Les messages de la requête, puis chaque tour de l'exécution. |
| `steps` | `number` | Requêtes envoyées. |
| `usage` | `Usage` | Les tokens de chaque requête, additionnés. |
| `usageUnknown` | `true` | Une requête de l'exécution n'avait pas d'usage utilisable ; l'exécution n'a alors pas de `cost`. |
| `cost` | `Cost` | Le coût de chaque requête, additionné, quand chacune a un prix. |

- Une entrée refusée par le schéma repart au modèle comme une erreur qu'il peut corriger ; le handler ne s'exécute pas.
- Les appels d'un même tour s'exécutent en même temps, et leurs résultats repartent dans un seul message.
- Le message d'une `ToolError` est montré au modèle. Toute autre erreur lui parvient comme « The tool failed. » : son message et sa pile restent sur le serveur, et `onToolError` la reçoit.
- Une réponse coupée à la limite de sortie, ou refusée, est rendue sans exécuter ses appels d'outils, qui peuvent être incomplets.

### Un JSON Schema brut

Un outil dont l'entrée est déjà décrite en JSON Schema (celui d'un serveur MCP, d'une skill, ou écrit à la main) prend `inputSchema` à la place de `schema` :

```ts
const weather = defineTool<{ city: string }>({
  name: 'weather',
  description: 'The weather in a city',
  inputSchema: {
    type: 'object',
    properties: { city: { type: 'string', minLength: 2 } },
    required: ['city'],
  },
  run: ({ city }) => forecasts.today(city),
})
```

| `JsonSchemaToolSpec<I>` | Type | Description |
|---|---|---|
| `name`, `description` | `string` | Comme dans `ToolSpec`. |
| `inputSchema` | `JsonSchema` | Un schéma d'objet. Envoyé au fournisseur tel quel, sans `$schema`. |
| `run` | `(input: I, context: ToolContext) => unknown` | Comme dans `ToolSpec`. `I` type l'entrée ; rien ne le confronte au schéma. |

Un outil prend `schema` ou `inputSchema`, pas les deux. Le schéma est vérifié à la définition de l'outil, et refusé avec `E_POLARIS_INVALID_REQUEST` quand polaris ne peut pas le vérifier en entier :

| Vérifié | Mots-clés |
|---|---|
| Toute valeur | `type` (un type ou une liste), `enum`, `const`, `anyOf`, `oneOf`, `allOf`, `not`, `$ref` (dans le schéma : `#`, `#/$defs/...`, `#/definitions/...`), avec les `$defs` et `definitions` vers lesquels il pointe |
| Objets | `properties`, `required`, `additionalProperties`, `patternProperties`, `propertyNames`, `minProperties`, `maxProperties` |
| Tableaux | `items` (un seul schéma), `prefixItems`, `minItems`, `maxItems`, `uniqueItems`, `contains` |
| Chaînes | `minLength`, `maxLength` (en caractères), `pattern` (une expression régulière `u`) |
| Nombres | `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum` (des nombres), `multipleOf` |
| Annotations, non vérifiées | `$schema`, `$id` (à la racine), `$comment`, `title`, `description`, `default`, `examples`, `deprecated`, `readOnly`, `writeOnly`, `format`, `contentMediaType`, `contentEncoding` |

- Tout autre mot-clé (`if`, `dependentRequired`, le `nullable` d'OpenAPI, `items` en tableau) est refusé : un schéma n'est jamais vérifié à moitié. `JSON_SCHEMA_KEYWORDS` en donne la liste.
- Un schéma fait au plus 256 Kio en JSON et 32 niveaux de profondeur. Une entrée imbriquée sur plus de 64 niveaux est refusée plutôt que parcourue ; au plus 20 problèmes sont signalés.
- Les valeurs par défaut ne sont pas remplies : le gestionnaire reçoit l'entrée telle que le modèle l'a écrite.

`jsonSchema(schema, label?)` présente un JSON Schema brut comme un Standard Schema, partout ailleurs où polaris en prend un.

### Outils ajoutés en cours de boucle

Un outil peut ajouter des outils à sa boucle : charger une skill ou les outils d'un serveur n'oblige plus à tout déclarer d'avance. Le gestionnaire appelle `context.addTools()` ; le modèle peut appeler les nouveaux outils dès la requête suivante de la boucle :

```ts
const rate = defineTool({ name: 'canton_rate', /* ... */ })

const loadTaxTools = defineTool({
  name: 'load_tax_tools',
  description: 'Make the tax tools available',
  inputSchema: { type: 'object', properties: {} },
  run: (_input, { addTools }) => {
    addTools([rate])
    return 'The tax tools are loaded.'
  },
})

// Tools added when loaded: the request after the load sends `canton_rate`.
await polaris.run({ messages, tools: [loadTaxTools] })

// Declared upfront: `canton_rate` is sent from the first request, and callable once loaded.
await polaris.run({ messages, tools: [loadTaxTools], inactiveTools: [rate], cache: true })
```

| `RunRequest` | Type | Description |
|---|---|---|
| `tools` | `PolarisTool[]` | Les outils que le modèle peut appeler dès la première requête. |
| `inactiveTools` | `PolarisTool[]` | Envoyés dès la première requête, mais appelables seulement une fois qu'un outil de la boucle les a ajoutés. Un appel avant reçoit « The tool '…' is not available yet. » |

`RunRequest` prend aussi tous les autres champs de `ChatRequest`.

- Les outils qu'un tour ajoute rejoignent la boucle une fois le tour répondu : les autres appels de ce tour ne les voient pas.
- Ajouter un outil déjà présent ne fait rien, si bien que charger deux fois est sans danger ; ajouter un outil inactif le rend appelable. Un autre outil sous un nom que la boucle a déjà est refusé avec un `ToolError`, que le modèle lit, et rien de ce lot n'est ajouté.
- Une boucle tient au plus `MAX_RUN_TOOLS` (128) outils, actifs et inactifs : davantage au départ donne `E_POLARIS_INVALID_REQUEST`, davantage par ajout un `ToolError`. Deux outils de la requête sous le même nom donnent `E_POLARIS_INVALID_REQUEST`.
- `addTools` appelé avec autre chose que des outils construits par `defineTool()` lève `E_POLARIS_INVALID_REQUEST` : le modèle lit « The tool failed. » et `onToolError` reçoit l'erreur.
- `maxSteps`, `maxToolCalls` et les budgets comptent les outils ajoutés comme les autres. `streamRun()` et `streamRunTo()` ajoutent les outils de la même façon.

Le bon mode dépend du [cache de prompt](#cache-de-prompt). Les outils envoyés ouvrent le préfixe mis en cache :

| Mode | Outils envoyés | Cache | Quand il est rentable |
|---|---|---|---|
| Ajoutés au chargement (`tools` seul) | Grandissent à chaque ajout | Chaque chargement fait réécrire le préfixe à la requête suivante | Peu de chargements, ou des outils rarement utiles : un outil non chargé ne coûte rien |
| Déclarés d'avance (`inactiveTools`) | Les mêmes de la première requête à la dernière | Le préfixe reste en cache toute la boucle | Longues boucles sur un ensemble d'outils connu, au prix de tous les envoyer dès le départ |

## Serveurs MCP

`@c9up/polaris/mcp` se connecte à un serveur [Model Context Protocol](https://modelcontextprotocol.io) et fait de ses outils des outils polaris. polaris parle lui-même le protocole : aucun SDK à installer, et le reste de polaris ne charge pas ce module.

```ts
import { connectMcp } from '@c9up/polaris/mcp'

const github = await connectMcp({
  name: 'github',
  server: {
    type: 'http',
    url: 'https://mcp.example.com/mcp',
    token: () => oauth.accessToken('github'),
  },
  allow: ['search_issues', 'get_issue'],
  prefix: 'github_',
})

const files = await connectMcp({
  name: 'files',
  server: { type: 'stdio', command: 'node', args: ['./mcp/files.js'] },
  allow: 'all',
})

try {
  await polaris.run({ messages, tools: [...github.tools, ...files.tools] })
} finally {
  await Promise.all([github.close(), files.close()])
}
```

| `connectMcp(options)` | Type | Description |
|---|---|---|
| `name` | `string` | Le nom du serveur dans les erreurs. |
| `server` | `StdioServer \| HttpServer` | Comment le joindre (tableaux ci-dessous). |
| `allow` | `string[] \| 'all'` | Obligatoire. Les outils que le modèle peut voir, sous les noms du serveur. |
| `prefix` | `string` | Placé devant le nom de chaque outil (`github_`), pour distinguer deux serveurs. Lettres, chiffres, `_` et `-`. Le serveur est toujours appelé avec son propre nom. |
| `timeout` | `number` | Millisecondes accordées à chaque requête, connexion comprise. 60 000 par défaut. |
| `maxResultBytes` | `number` | Octets d'un résultat, tel que le modèle le lirait. Au-delà, le modèle reçoit une erreur d'outil. 256 Kio par défaut. |
| `maxMessageBytes` | `number` | Octets d'un message du serveur. Au-delà, la connexion est coupée. 4 Mio par défaut. |
| `signal` | `AbortSignal` | Annule la connexion. |
| `onError` | `(error) => void` | Reçoit ce qui échoue en arrière-plan : la relecture d'une liste d'outils modifiée, le flux sur lequel un serveur HTTP envoie ses notifications. |

| `StdioServer` | Type | Description |
|---|---|---|
| `type` | `'stdio'` | |
| `command`, `args` | `string`, `string[]` | Le programme à lancer, sans shell. |
| `env` | `Record<string, string>` | S'ajoute aux quelques variables dont le serveur hérite : `PATH`, `HOME`, `USER`, `SHELL`, `TERM`, `LOGNAME` (leurs équivalents sous Windows). L'environnement de l'application, et ses secrets, ne sont pas transmis. |
| `cwd` | `string` | Le dossier de travail du serveur. |
| `stderr` | `'inherit' \| 'ignore'` | Où va le stderr du serveur. `inherit` par défaut. |

| `HttpServer` | Type | Description |
|---|---|---|
| `type` | `'http'` | |
| `url` | `string \| URL` | Le point d'accès Streamable HTTP du serveur. |
| `headers` | `Record<string, string>` | Envoyés avec chaque requête (`x-api-key`…). |
| `token` | `() => string \| Promise<string>` | Un jeton d'accès OAuth, envoyé en `Authorization: Bearer`. Demandé une fois, puis de nouveau quand le serveur répond 401. |
| `fetch` | `Transport` | Le `fetch` à utiliser. Le `fetch` global par défaut. |

`connectMcp()` rend un `McpClient` :

| `McpClient` | Description |
|---|---|
| `tools` | Les outils du serveur que le modèle peut appeler : autorisés, et utilisables par polaris. À passer à `run()`, `streamRun()` ou `chat()`. |
| `skipped` | Les outils autorisés que le modèle ne voit pas, sous la forme `{ name, reason }` : un nom que le serveur n'offre pas, un nom hors de `[a-zA-Z0-9_-]`, un mot-clé de schéma que polaris ne vérifie pas, pas de schéma d'entrée. |
| `server` | Ce que le serveur dit de lui-même : `name`, `version`, `instructions`, `protocolVersion`. Écrit par le serveur : contenu non fiable. |
| `close()` | Termine la session. Pour un serveur stdio, polaris ferme son stdin, puis envoie `SIGTERM`, puis `SIGKILL`, à 2 s d'intervalle. |

- polaris vérifie l'entrée d'un appel contre le schéma de l'outil, comme pour [un JSON Schema brut](#un-json-schema-brut), avant qu'elle n'atteigne le serveur.
- Ce que le modèle lit d'un résultat : le texte tel quel, une ressource intégrée sous forme de texte. Une image ou un extrait audio devient une mention (`[image: image/png, about 2048 bytes, not shown]`), une ressource liée son URI. `structuredContent` est envoyé en JSON quand le résultat n'a pas d'autre contenu. Un résultat que le serveur marque `isError` devient une erreur d'outil, que le modèle lit.
- Un appel qui dépasse `timeout`, ou dont la boucle est annulée, est aussi annulé chez le serveur (`notifications/cancelled`).
- Quand le serveur annonce que sa liste d'outils a changé, polaris la relit et `tools` change. Une boucle qui appelle un des outils du serveur reçoit les nouveaux dès sa requête suivante, comme des [outils ajoutés en cours de boucle](#outils-ajoutes-en-cours-de-boucle). Un outil que le serveur a retiré répond par une erreur, sans atteindre le serveur.
- En HTTP, l'identifiant de session donné par le serveur accompagne chaque requête ; les redirections sont refusées. Obtenir le jeton (le parcours OAuth, son renouvellement) revient à l'application : polaris ne fait que l'envoyer.
- Les valeurs des en-têtes, les jetons, les valeurs d'`env` et le mot de passe de l'URL sont retirés des messages d'erreur.
- polaris parle les versions 2024-11-05 à 2025-11-25 du protocole (`MCP_PROTOCOL_VERSIONS`), et n'utilise que les outils du serveur : ni ses ressources, ni ses prompts, ni le sampling. Une requête du serveur autre que `ping` reçoit « Method not found ».

::: warning Contenu non fiable
Tout ce qu'écrit un serveur MCP arrive au modèle : descriptions d'outils, schémas, résultats, instructions. Un résultat peut chercher à orienter le modèle. Ne vous connectez qu'à des serveurs de confiance, et n'autorisez que les outils nécessaires.
:::

## Offrir vos outils en MCP

Le même module sert les outils de l'application à des agents extérieurs (Claude Code, un IDE, un autre service), de deux façons : une route de l'application, en Streamable HTTP, et un serveur stdio, au moyen d'un manifeste et d'un worker.

Placez les outils offerts dans un seul module. Exportez-les en `default` ou en `tools` : une liste, ou une fonction (synchrone ou non) qui en rend une. C'est dans cette fonction que l'application démarre, une seule fois, ce dont ses outils ont besoin (un pool de base de données, un conteneur). Le module fait la liste : n'offrez que les outils qu'un agent doit avoir, de préférence des outils qui ne font que lire.

```ts
// app/mcp/tools.ts
import { app } from '#start/app.js'

export default async function tools() {
  await app.boot()
  const cantons = await app.container.make(CantonService)
  return [cantonRate(cantons), cantonHolidays(cantons)]
}
```

### Une route de l'application

`mcpEndpoint(options)` répond à une requête à la fois, sans session : chaque POST porte un message JSON-RPC (`initialize`, `ping`, `tools/list`, `tools/call`) et reçoit du JSON en retour. Montez-la derrière l'authentification de l'application.

```ts
import { mcpEndpoint } from '@c9up/polaris/mcp'
import tools from '#app/mcp/tools.js'

const mcp = mcpEndpoint({ tools: await tools(), name: 'cantons', version: '1.0.0' })

router.post('/mcp', async ({ request, response }) => {
  const answer = await mcp.handle({
    method: request.method(),
    header: (name) => request.header(name),
    body: request.rawBuffer(),
  })
  response.status(answer.status)
  for (const [name, value] of Object.entries(answer.headers)) response.header(name, value)
  response.send(answer.body)
}).use(middleware.auth())
```

| `mcpEndpoint(options)` | Type | Description |
|---|---|---|
| `tools` | `PolarisTool[]` | Obligatoire. Les outils que les agents peuvent lister et appeler. Deux outils du même nom lèvent `E_POLARIS_INVALID_REQUEST`. |
| `name`, `version` | `string` | Le nom que se donne le serveur à `initialize`. Par défaut `polaris`, `0.0.0`. |
| `instructions` | `string` | Dit à l'agent à `initialize` : comment se servir des outils. |
| `maxBodyBytes` | `number` | Octets du corps d'une requête. Au-delà, réponse 413. Par défaut 1 Mio. |
| `timeout` | `number` | Millisecondes accordées à un outil. Par défaut 60 000. |
| `allowedOrigins` | `string[]` | Les valeurs d'`Origin` qu'une requête peut porter. Par défaut aucune. |
| `onToolError` | `(error, { name, input }) => void` | Informé de chaque appel qui échoue, avec l'erreur que l'agent ne voit pas. |

Elle rend un `McpEndpoint` :

| `McpEndpoint` | Description |
|---|---|
| `handle(request)` | Répond à `{ method, header(name), body, signal? }` (`body` en texte ou en octets) par `{ status, headers, body }`. Ne rejette jamais. |
| `fetch(request)` | La même chose pour une `Request` de l'API Fetch, avec une `Response` en retour. Cesse de lire le corps au-delà de `maxBodyBytes`. |

| Requête | Réponse |
|---|---|
| Une méthode autre que POST | 405, avec `Allow: POST`. |
| Une `Origin` absente de `allowedOrigins` | 403. |
| Un `MCP-Protocol-Version` que la route ne parle pas | 400. |
| Un corps qui n'est pas `application/json` | 415. |
| Un corps au-delà de `maxBodyBytes` | 413. |
| Du JSON invalide, un lot, un message sans `jsonrpc: "2.0"` | 400 (`-32700`, `-32600`). |
| Une notification ou une réponse | 202, vide. |
| `tools/call` d'un outil inconnu | 200, erreur `-32602`. |
| Une autre méthode | 200, erreur `-32601`. |

- **L'authentification revient à l'application.** La route ne vérifie aucune identité : tout appelant qui l'atteint peut lister et appeler tous les outils de la liste.
- Un navigateur envoie une `Origin`, un agent non : refuser les origines inconnues empêche une page de piloter les outils avec les cookies d'un utilisateur connecté.
- polaris vérifie l'entrée selon le schéma de l'outil avant de le lancer.
- Un outil qui échoue répond à l'agent `The tool failed.` (ou le message d'une `ToolError`), dans un résultat marqué `isError` : ni stack trace, ni message d'erreur qui pourrait contenir un secret.
- Au-delà de `timeout`, ou quand le client s'en va (`signal`), l'exécution de l'outil est annulée et l'agent en est averti.
- Ni flux server-sent, ni notification : un agent lit la liste des outils en se connectant (`listChanged: false`).
- La route parle les versions du protocole de 2024-11-05 à 2025-11-25, et répond à `initialize` avec la version demandée par l'agent, ou la plus récente.

### Un serveur stdio : le manifeste et le worker

Un agent qui lance lui-même ses serveurs MCP parle en stdio. L'application écrit alors un manifeste, `tools.json`, au build, avec `writeToolsManifest({ module, output? })` :

```ts
import { writeToolsManifest } from '@c9up/polaris/mcp'

await writeToolsManifest({ module: 'build/app/mcp/tools.js', output: 'build/tools.json' })
```

| `ToolsManifest` | Description |
|---|---|
| `version` | `1`, le format du manifeste. |
| `protocol` | `1`, le protocole du worker (`WORKER_PROTOCOL`). |
| `module` | Le module des outils, relatif au manifeste. |
| `worker` | Le worker de polaris, relatif au manifeste. |
| `tools` | Les définitions des outils : `name`, `description`, `inputSchema`. |

`output` vaut par défaut `tools.json` à côté du module. Le serveur qui lit le manifeste, comme `ream mcp:serve`, répond à `initialize` et `tools/list` sans lancer Node, puis démarre le worker au premier appel : `node <worker> <tools.json>`. Le worker importe le module une fois et traite les appels jusqu'à la fin de son stdin.

Le worker échange un objet JSON par ligne, dans les deux sens :

| De | Ligne | Sens |
|---|---|---|
| worker | `{"type":"ready","protocol":1}` | Les outils sont chargés. Toujours la première ligne. |
| worker | `{"type":"failed","message":"..."}` | Le module n'a pas pu être chargé, ou le manifeste demande un autre protocole. Le worker sort avec le code 1. |
| parent | `{"type":"call","id":1,"name":"canton_rate","input":{...}}` | Lancer un outil. `id` est une chaîne ou un nombre. |
| parent | `{"type":"cancel","id":1}` | Annuler un appel en cours. |
| worker | `{"type":"result","id":1,"ok":true,"content":"..."}` | La réponse à l'appel. `ok: false` est un échec destiné à l'agent. |
| worker | `{"type":"error","id":null,"message":"..."}` | Une ligne que le worker n'a pas pu lire, ou un appel refusé (un `id` déjà en cours). |

- Les appels tournent en parallèle. Chacun reçoit une seule réponse, annulé ou non.
- Un outil inconnu, une entrée refusée par le schéma ou un outil qui échoue donnent un résultat `ok: false`, jamais un crash. Une ligne de plus de 4 Mio (`MAX_WORKER_LINE`) reçoit une `error` et est ignorée.
- stdout ne porte que le protocole : ce que l'application y écrit (`console.log`) part sur stderr, avec les erreurs des outils et leurs stacks.
- `runWorker({ tools, input, write })` sert le même protocole sur n'importe quel flux, pour héberger les outils ailleurs.

## Skills

`@c9up/polaris/skills` donne des skills à une boucle : des instructions que le modèle charge quand une tâche les demande, avec les fichiers auxquels elles renvoient et, si le skill en a besoin, ses propres outils. Seuls le nom et la description de chaque skill figurent dans le prompt système ; le reste ne coûte des tokens qu'une fois demandé par le modèle.

Un skill est un dossier dont le `SKILL.md` commence par un frontmatter (`name`, `description`), suivi des instructions :

```
resources/skills/payroll/
  SKILL.md              name, description, puis les instructions
  reference/avs.md      un fichier que le modèle peut lire
  scripts/compute.sh    du texte que le modèle peut lire : jamais exécuté
  tools/rates.ts        un module d'outils : exporte des outils
```

```md
---
name: payroll
description: Compute a Swiss payslip. Use it for any salary question.
---
# Payroll

1. Ask for the canton.
2. Read reference/avs.md, then call social_rate.
```

```ts
import { readSkills, useSkills } from '@c9up/polaris/skills'

const skills = useSkills(await readSkills('resources/skills'))

await polaris.run({
  system: `${prompt}\n\n${skills.system}`,
  messages,
  tools: [...tools, ...skills.tools],
  inactiveTools: skills.inactiveTools,
})
```

| Export | Rôle |
|---|---|
| `readSkill(dir, options?)` | Lit un dossier de skill. `importTools: false` n'importe aucun de ses modules d'outils ; `tools` ajoute au skill des outils de l'application (les `client.tools` d'un serveur MCP). |
| `readSkills(dir, options?)` | Lit chaque sous-dossier de `dir` qui contient un `SKILL.md`. Deux skills du même nom sont refusés. |
| `defineSkill({ name, description, instructions, tools?, files? })` | Déclare un skill dans le code ; `files` associe un chemin relatif à son texte. |
| `useSkills(skills, { sendTools? })` | Rend `{ system, tools, inactiveTools, skills }` pour 1 à `MAX_SKILLS` (64) skills. |

`useSkills()` donne deux outils à la boucle. `load_skill` rend les instructions d'un skill et la liste de ses fichiers, et fait entrer ses outils dès la requête suivante (au moyen de [`context.addTools()`](#outils-ajoutes-en-cours-de-boucle)). `read_skill_file` rend un des fichiers du skill. Un outil de skill appelé avant que son skill soit chargé reçoit une erreur que le modèle lit. Avec `sendTools: 'from-start'`, les outils des skills partent dès la première requête en `inactiveTools`, appelables une fois le skill chargé : les outils envoyés ne changent jamais, le préfixe du prompt reste donc en cache.

### Ce qui s'exécute, et ce qui ne s'exécute pas

- Les modules de `tools/` (`.js`, `.mjs`, `.ts`, `.mts`) sont importés dans le processus de l'application et s'exécutent comme son propre code. Chacun exporte un outil, une liste, ou une fonction (synchrone ou non) qui en rend une, en `default` ou en `tools`. Un fichier dont le nom commence par `_` ou `.`, un `.d.ts` et un test ne sont pas des modules d'outils : le code partagé va dans `tools/_shared.ts`. Passez `importTools: false` pour un skill que vous n'avez pas écrit.
- Rien d'autre du dossier ne s'exécute. Un script est du texte que le modèle peut lire ; `allowed-tools` et toute autre clé du frontmatter sont ignorés.
- Un serveur MCP est attaché par l'application, jamais par un `SKILL.md` : `readSkill(dir, { tools: github.tools })`.
- `read_skill_file` ne lit que dans le dossier du skill : ni `..`, ni chemin absolu, ni lien symbolique qui en sort. Il lit du texte UTF-8 jusqu'à `MAX_SKILL_BYTES` (256 Kio). `load_skill` liste au plus `MAX_SKILL_FILES` (500) fichiers, sur 8 niveaux de dossiers, sans les fichiers cachés ni `node_modules`.

### Limites

| Valeur | Règle |
|---|---|
| `name` | 1 à 64 lettres minuscules, chiffres et tirets simples (`MAX_SKILL_NAME`). |
| `description` | Non vide, au plus 1024 caractères (`MAX_SKILL_DESCRIPTION`). |
| Instructions, un fichier | Non vides pour les instructions ; au plus 256 Kio chacun (`MAX_SKILL_BYTES`). |
| Outils | Construits par `defineTool()`, un nom chacun dans un skill et entre les skills d'une boucle ; ni `load_skill` ni `read_skill_file`. |

Un dossier qui enfreint une règle lève [`E_POLARIS_INVALID_SKILL`](/fr/reference/errors#e-polaris-invalid-skill), qui le nomme ; `defineSkill()` et `useSkills()` lèvent `E_POLARIS_INVALID_REQUEST`.

## Outils et skills dans des dossiers

Les outils et les skills d'une application vivent dans des dossiers que polaris trouve seul : `app/tools/` et `resources/skills/` par défaut, ou là où l'indique `catalog` dans `config/polaris.ts`, dossiers d'un module compris.

```ts
const polarisConfig = defineConfig({
  providers: { /* ... */ },
  catalog: {
    tools: ['app/tools', 'app/modules/*/tools', 'app/modules/*/http/*_tool.ts'],
    skills: ['app/modules/*/skills'],
  },
})
```

| Option | Type | Défaut | Description |
|---|---|---|---|
| `tools` | `string[]` | `['app/tools']` | Des motifs glob de dossiers d'outils ou de modules d'outils. Un dossier donne ses modules d'outils (les règles du [`tools/` d'un skill](#ce-qui-s-execute-et-ce-qui-ne-s-execute-pas) s'appliquent) ; un fichier en est un. Un dossier qui contient aussi d'autre code, comme l'`infrastructure/` d'un module, se désigne par ses fichiers d'outils : `app/modules/*/infrastructure/*_tool.ts`. |
| `skills` | `string[]` | `['resources/skills']` | Des motifs glob de dossiers de skills. Un dossier qui contient un `SKILL.md` est un skill, de même que chaque sous-dossier d'un dossier trouvé qui en contient un. |
| `manifest` | `string` | `'polaris.json'` | Où `ream polaris:index` écrit la liste, et où le provider la lit. |

`catalog: false` ne lit aucun manifeste. Un motif est relatif à la racine de l'application : un motif absolu ou qui contient `..` est refusé. Deux outils, ou deux skills, du même nom sont refusés, et l'erreur nomme les deux fichiers.

### Le manifeste

`ream polaris:index` importe chaque module une fois et écrit chaque outil et chaque skill, nom, description et chemin, dans `polaris.json`. Lancez-la après en avoir ajouté ou renommé un, et au build ; listez le manifeste dans les [`metaFiles`](/fr/reference/ream) de `reamrc.ts` pour que le build le copie, et livrez les dossiers de skills avec l'application. Au démarrage, `PolarisProvider` le lit (un manifeste absent donne un catalogue vide), le lie comme `'polaris.catalog'` et le publie dans `@c9up/polaris/services/catalog` :

```ts
import catalog from '@c9up/polaris/services/catalog'
import { useSkills } from '@c9up/polaris/skills'

await polaris.run({
  messages,
  tools: await catalog.tools(['canton_rate', 'open_checklist']),
})

const skills = useSkills(await catalog.skills(['payroll']))
```

| Membre | Description |
|---|---|
| `tools(names?)` | Les outils nommés, dans cet ordre ; sans noms, tous. N'importe que les modules qui les exportent, une seule fois. Dans une application buildée, un module listé en `.ts` est importé depuis son `.js`. |
| `skills(names?, options?)` | Les skills nommés, lus dans leurs dossiers par [`readSkill()`](#skills) et ses options. |
| `toolList`, `skillList` | Ce que liste le manifeste, sans rien importer. |
| `Catalog.read(path)` | Lire un manifeste soi-même, hors du provider. |

Un nom que le manifeste ne liste pas, ou un module qui n'exporte plus son outil, lève [`E_POLARIS_INVALID_CATALOG`](/fr/reference/errors#e-polaris-invalid-catalog), qui dit de lancer `ream polaris:index`. `indexCatalog()` et `writeCatalog()` de `@c9up/polaris/catalog` font ce que fait la commande.

### Les commandes

Enregistrées une fois dans `reamrc.ts`, elles ne démarrent pas l'application : elles lisent `catalog` dans `config/polaris.ts` sur le disque.

```ts
commands: [() => import('@c9up/polaris/commands')]
```

```sh
ream polaris:index
ream make:tool canton_rate                         # app/tools/canton_rate.ts
ream make:tool open_checklist --module checklists  # app/modules/checklists/tools/open_checklist.ts
ream make:skill payroll --module hr                # app/modules/hr/skills/payroll/SKILL.md
```

`make:tool` et `make:skill` écrivent dans le premier motif qui convient : avec `--module`, le premier dont un dossier contient un `*`, que le module remplace ; sans, le premier qui n'en a pas. Un motif de fichier comme `http/*_tool.ts` donne le nom du fichier. `--dry-run` affiche le chemin et le contenu sans rien écrire ; `--force` écrase un fichier existant, qui sinon est laissé tel quel.

## Sortie structurée

`extract()` demande une valeur JSON conforme à un schéma, et la rend typée et validée.

```ts
const profile = rune.create({
  canton: rune.string().minLength(2),
  borderCommuter: rune.boolean(),
})

const { value, attempts, usage } = await polaris.extract({
  messages: conversation,
  schema: profile,
  name: 'profile',
  description: "The person's situation, as far as the conversation tells",
})
```

`ExtractRequest<S>` est une `ChatRequest` sans `output`, `tools` ni `toolChoice`, plus `schema: S`, `name?` (le nom de la réponse envoyé au fournisseur, `result` par défaut, 1 à 64 lettres, chiffres, `_` ou `-`) et `description?`. `ExtractOptions` ajoute `retries` (`1` par défaut) : les requêtes renvoyées après une réponse refusée par le schéma.

| `ExtractResult<T>` | Type | Description |
|---|---|---|
| `value` | `T` | La réponse, telle que le schéma l'a rendue. |
| `response` | `ChatResponse` | La dernière réponse du fournisseur. |
| `attempts` | `number` | Requêtes envoyées. |
| `usage` | `Usage` | Les tokens de chaque tentative, additionnés. |
| `cost` | `Cost` | Le coût de chaque tentative, additionné, quand chacune a un prix. |

- Le mode de sortie structurée du fournisseur sert quand il en a un ; sinon polaris donne au modèle un outil à appeler avec la réponse. Un fournisseur qui n'a ni l'un ni l'autre lève `E_POLARIS_UNSUPPORTED`.
- La réponse est toujours vérifiée par le schéma lui-même, y compris les contraintes que le fournisseur n'applique pas (`minLength`, `minimum`…).
- Une réponse refusée par le schéma, ou qui n'est pas du JSON, repart au modèle avec les problèmes relevés. Après les nouvelles tentatives, `E_POLARIS_INVALID_OUTPUT`, dont `cause.issues` liste ce qui n'allait pas.
- Une réponse refusée par le modèle, ou coupée à la limite de sortie, lève `E_POLARIS_INVALID_OUTPUT` tout de suite.

## Diffuser vers le navigateur

`streamTo()` écrit la réponse sur le flux SSE de la requête qui l'a demandée. Dans une route ream, répondez avec `response.sse()` et passez-lui le flux, sans l'attendre : ream commence à envoyer la réponse une fois le handler terminé, si bien qu'un flux attendu arriverait au navigateur d'un bloc, à la fin.

```ts
router.post('/chat', async ({ auth, request, response }) => {
  // The question comes from the browser; the history from your database.
  // Never take assistant turns or tool results from the client.
  const { question } = await request.validateUsing(chatValidator)
  const messages = [...(await conversations.history(auth.user)), { role: 'user', content: question }]

  const sse = await response.sse()
  void polaris.use('claude').streamTo(sse, { messages }).then((outcome) => {
    if (outcome.status === 'failed') logger.error(outcome.error)
  })
})
```

| Membre de `SseSink` | Signature | Description |
|---|---|---|
| `send` | `send(event: string, data: unknown): Promise<boolean> \| boolean` | Envoie un événement nommé ; `false` une fois le flux fermé. |
| `onClose` | `onClose(callback: () => void): void` | Appelé une fois, à la fermeture du flux. |
| `end` | `end(): Promise<void> \| void` | Ferme le flux côté serveur. |

Le `SseStream` de ream convient tel quel, comme celui de relay.

| Événement | Données |
|---|---|
| `text`, `reasoning` | `{ text }` |
| `tool_call` | `{ id, name, input }` |
| `done` | `DoneEventData` : `{ id, provider, model, text, stopReason, usage }`. Le flux se termine après. |
| `error` | `{ code }` : le code polaris, ou `null` pour une autre erreur. Jamais de message, qui peut porter des détails que la page ne doit pas voir. Le flux se termine après. |

`StreamToOptions` ajoute `prefix` : `'polaris.'` nomme les événements `polaris.text` et ainsi de suite.

`StreamToResult` vaut `{ status: 'done'; response }`, `{ status: 'client_left' }` ou `{ status: 'failed'; error }`. Quand le navigateur ferme le flux, la requête au fournisseur est annulée avec la raison `ClientLeft`, et personne ne paie une réponse que personne ne lit.

C'est le flux de la requête qui porte la réponse, pas un canal relay : il appartient au seul client qui attend, et sa fermeture dit à coup sûr que le client est parti, même avec plusieurs instances. Pour montrer la même réponse à d'autres personnes, diffusez les événements sur un canal [relay](/fr/reference/relay) à côté.

## Diffuser une boucle d'outils

`streamRun()`, c'est `run()` lu au fil de l'écriture. Il prend la même requête et les mêmes options, et produit des `RunEvent` :

| `RunEvent` | Données | Quand |
|---|---|---|
| `{ type: 'text' \| 'reasoning'; text }` | Un morceau de la réponse de l'étape en cours. | Comme `stream()` le donne. |
| `{ type: 'tool_call'; call }` | `ToolCallPart`. | Comme `stream()` le donne. |
| `{ type: 'tool_result'; call; result }` | L'appel et son `ToolResultPart` : `content` tel que le modèle le lit, `isError` en cas d'échec. | Dès que son outil a fini : les appels d'un tour tournent toujours en même temps, et leurs résultats repartent toujours dans l'ordre des appels. |
| `{ type: 'done'; result }` | `RunResult`, ce que renvoie `run()`. | Une fois, en dernier. |

```ts
for await (const event of polaris.streamRun({ messages, tools: [cantonRule] })) {
  if (event.type === 'text') write(event.text)
  if (event.type === 'tool_call') showLookup(event.call.name)
  if (event.type === 'tool_result') hideLookup(event.call.id, event.result.isError)
  if (event.type === 'done') save(event.result.messages, event.result.cost)
}
```

- Toutes les règles de `run()` tiennent : le schéma vérifie l'entrée d'abord, une erreur autre que `ToolError` arrive au modèle comme « The tool failed. », `onToolError` est prévenu, `maxSteps` lève `E_POLARIS_TOO_MANY_STEPS`, une réponse coupée ou refusée termine la boucle sans exécuter ses appels.
- Chaque étape est une requête diffusée à part entière : elle passe par le budget, s'inscrit au journal des échanges (`operation: 'stream'`) et reçoit son prix. Le `cost` de la boucle est leur somme.
- Quitter la boucle annule la requête en cours chez le fournisseur et le signal remis aux outils qui tournent encore. Le `signal` de l'appel fait de même, et la boucle cesse alors d'attendre un outil qui l'ignore.

`streamRunTo()` envoie une boucle au navigateur comme `streamTo()` envoie une réponse, avec le même `SseSink`, le même `prefix` et le même événement `error` :

| Événement | Données |
|---|---|
| `text`, `reasoning`, `tool_call` | Comme pour `streamTo()`. |
| `tool_result` | `ToolResultEventData` : `{ id, name, isError }`. Le résultat lui-même est une donnée de l'application, lue par le modèle : il reste sur le serveur. |
| `done` | `RunDoneEventData` : le `DoneEventData` de la dernière réponse, avec les `steps` de la boucle et un `usage` qui compte toutes les étapes. Le flux se termine après. |

`StreamRunToResult` vaut `{ status: 'done'; result }`, où `result` est le `RunResult`, ou `{ status: 'client_left' }` ou `{ status: 'failed'; error }`. Quand le navigateur part, la requête en cours chez le fournisseur est annulée, le signal des outils aussi.

```ts
router.post('/chat', async ({ response }) => {
  const sse = await response.sse()
  void polaris.use('claude').streamRunTo(sse, { messages, tools: [cantonRule] }).then((outcome) => {
    if (outcome.status === 'done') return conversations.save(outcome.result.messages)
    if (outcome.status === 'failed') logger.error(outcome.error)
  })
})
```

## Embeddings

```ts
const { vectors, model, dimensions } = await polaris.use('local').embed({ inputs: passages })
```

| `EmbedRequest` | Type | Description |
|---|---|---|
| `inputs` | `string[]` | Les textes. |
| `model` | `string` | Remplace l'`embeddingModel` du fournisseur. |
| `dimensions` | `number` | Demande cette longueur à un modèle qui sait raccourcir ses vecteurs. |

`EmbedResponse` vaut `{ provider, model, dimensions, vectors: Float32Array[], usage: { inputTokens }, usageUnknown?, cost? }` : un vecteur par entrée, dans l'ordre des entrées, chacun de `dimensions` nombres. Gardez `model` avec les vecteurs, pour qu'un index puisse refuser ceux d'un autre modèle, qui ne se comparent pas.

Une longue liste part par lots de `embeddingBatchSize` entrées, l'un après l'autre, dans l'ordre ; polaris vérifie que chaque lot a répondu avec des vecteurs d'une seule taille, et que le nombre correspond (sinon `E_POLARIS_INVALID_RESPONSE`). Claude n'a pas de modèle d'embeddings : son `features.embeddings` vaut `false`, et `embed()` lève `E_POLARIS_UNSUPPORTED`. Prenez un fournisseur compatible OpenAI avec un `embeddingModel` : un Ollama local (`bge-m3`, `nomic-embed-text`), Infomaniak (`bge_multilingual_gemma2`), Workers AI (`@cf/baai/bge-m3`), OpenAI (`text-embedding-3-small`).

## Fournisseurs

### `providers.anthropic(config)`

Claude, par le SDK officiel `@anthropic-ai/sdk`. Outils, sortie structurée, images et flux ; pas d'embeddings.

| Option | Type | Défaut | Description |
|---|---|---|---|
| `model` | `string` | obligatoire | Le modèle de chaque requête, sauf si elle en nomme un autre. |
| `apiKey` | `string` | `ANTHROPIC_API_KEY` | Sans elle, le SDK lit ses identifiants dans l'environnement. Une clé par appel la remplace. |
| `baseURL` | `string` | celle d'Anthropic | Un autre point d'accès qui parle l'API Anthropic. |
| `maxTokens` | `number` | `16000`, `64000` pour un flux | La limite de sortie quand une requête n'en fixe pas. |
| `maxRetries` | `number` | `2` | Nouvelles tentatives d'une requête limitée en débit, surchargée ou en échec, selon `retry-after`, toutes dans l'échéance de l'appel. |
| `fallbacks` | `'default' \| { model: string }[]` | aucun | Quand le modèle décline une requête, la relancer sur un modèle de repli : `'default'` laisse l'API choisir. Conseillé sur les modèles Opus, Sonnet et Fable actuels. |
| `betas` | `string[]` | aucun | D'autres drapeaux `anthropic-beta` envoyés avec chaque requête. |
| `server` | `ServerTools` sans `container` | aucun | Les outils côté serveur de chaque requête ; chaque clé que fixe le `server` d'une requête remplace celle-ci. |

Les champs que polaris ne modélise pas passent par `providerOptions.anthropic`, tels que l'API les écrit :

```ts
await polaris.chat({
  messages,
  providerOptions: { anthropic: { thinking: { type: 'adaptive', display: 'summarized' } } },
})
```

Le schéma d'une sortie structurée est réécrit en ce que Claude accepte (chaque objet fermé, les contraintes non prises en charge déplacées dans la description) par la réécriture du SDK lui-même ; polaris vérifie ensuite la réponse avec le schéma complet. Le raisonnement de Claude revient en parties `reasoning` ; les blocs sans équivalent neutre reviennent en parties `provider`.

### Outils côté serveur : exécution de code, skills, serveurs MCP

Claude peut exécuter certains outils chez Anthropic : du code dans un container isolé, les skills qui y sont chargés, et des serveurs MCP qu'il appelle par internet. Demandez-les avec le `server` de la requête, ou avec l'option `server` du fournisseur pour chaque requête :

```ts
const result = await polaris.run({
  messages: [{ role: 'user', content: 'Mets les factures du mois passé dans un tableur.' }],
  tools: [listInvoices],
  server: {
    skills: [{ source: 'anthropic', id: 'xlsx' }],
    mcpServers: [
      { name: 'crm', url: 'https://mcp.example.com/sse', authorizationToken: env.get('CRM_TOKEN'), tools: ['find_client'] },
    ],
  },
})
```

| `server` | Ce qu'il fait |
|---|---|
| `codeExecution` | Laisse Claude exécuter du code dans un container. Implicite avec `skills`. |
| `skills` | `{ source: 'anthropic' \| 'custom'; id: string; version?: string }[]`, 20 au plus : les skills d'Anthropic (`xlsx`, `pptx`, `docx`, `pdf`) ou un skill déposé sur votre compte (`skill_…`). Version par défaut `latest`. Ils sont chargés dans le container et amènent l'outil d'exécution de code. |
| `mcpServers` | `{ name: string; url: string; authorizationToken?: string; tools?: string[] }[]` : des serveurs `https://` en Streamable HTTP ou SSE, chacun sous un nom unique. `tools` ne garde que ceux-là ; par défaut, tous. Active la beta `mcp-client-2025-11-20`. |
| `container` | L'id d'un container où reprendre le travail (`response.container.id`), pour retrouver ses fichiers. |

Une clé que fixe le `server` de la requête remplace la même clé de celui du fournisseur ; `container` ne se donne que par requête. polaris n'exécute aucun de ces appels : ils reviennent en parties `provider` avec leurs résultats, `toolCalls` ne contient que les appels à vos outils, et `run()` renvoie tels quels à Claude les blocs du serveur. Un long tour que l'API met en pause (`stopReason: 'pause'`) reprend seul dans `run()`, dans le même container : `run()` reporte `response.container.id` d'une étape à la suivante. Les fichiers écrits par le code sont des ids de la Files API, dans les blocs de résultat ; téléchargez-les avec la Files API du SDK.

Les tokens que lisent et écrivent les skills et les résultats MCP sont dans `usage`, et chiffrés comme les autres. Les appels du serveur à ses outils sont comptés dans `usage.serverToolUse` (`{ codeExecutionRequests: 2 }`), comme l'API les compte, et additionnés sur une boucle. Le temps de container ne l'est pas : Anthropic facture l'exécution de code à l'heure de container (1 550 heures gratuites par mois et par organisation, puis 0,05 $ l'heure, 5 minutes au moins ; gratuite avec les outils actuels de recherche et de lecture web), et la réponse ne le donne pas : `cost` et les budgets ne le comptent pas. La page d'usage de la Console le montre.

Le token MCP part chez Anthropic, qui appelle le serveur avec ; polaris le tient hors des erreurs et du journal des échanges (`[redacted]`). Seul Claude prend `server` : un autre fournisseur refuse la requête avec `E_POLARIS_UNSUPPORTED` avant de l'envoyer.

#### Côté serveur ou côté client

polaris exécute aussi lui-même des skills et des serveurs MCP ([Skills](#skills), [Serveurs MCP](#serveurs-mcp)). La forme côté serveur est la meilleure quand :

- le skill doit exécuter du code et vous n'avez pas de bac à sable à lui donner : produire un tableur, une présentation ou un PDF, analyser un fichier en Python. Les skills de documents d'Anthropic sont prêts à l'emploi ;
- le serveur MCP est public en HTTPS et vous n'avez besoin que de ses outils : Claude l'appelle pendant son tour, sans étape ni historique renvoyé à chaque appel, et votre processus ne tient aucune connexion.

La forme côté client est la meilleure quand :

- les outils touchent votre application : sa base de données, ses services, la session de l'utilisateur, tout ce qui est derrière votre réseau ;
- le serveur MCP tourne en stdio ou sur un réseau privé, ou vous avez besoin de ses ressources et de ses prompts ;
- votre code doit vérifier, approuver, journaliser ou limiter chaque appel (`onToolError`, `maxToolCalls`, budgets par périmètre) ;
- les données ou le token ne doivent pas quitter votre infrastructure ;
- le même code doit marcher avec un autre fournisseur ;
- vous voulez savoir ce que coûte chaque appel : un outil client ne coûte que ses tokens, un container serveur coûte un temps que polaris ne voit pas.

Les deux se combinent : vos outils et ceux du serveur vont dans la même requête.

### `providers.openaiCompatible(config)`

Tout service qui parle l'API chat completions d'OpenAI. Aucun SDK.

| Option | Type | Défaut | Description |
|---|---|---|---|
| `baseURL` | `string` | obligatoire | L'URL de base de l'API, jusqu'à `/v1` compris. |
| `model` | `string` | obligatoire | Le modèle de chat de chaque requête, sauf si elle en nomme un autre. |
| `apiKey` | `string` | aucune | Envoyée en jeton bearer. À omettre pour un serveur qui n'en demande pas. |
| `name` | `string` | `'openai-compatible'` | Le nom du fournisseur dans les réponses et dans `providerOptions`. |
| `embeddingModel` | `string` | aucun | Sans lui, le fournisseur ne fait pas d'embeddings. |
| `embeddingBatchSize` | `number` | `128` | Entrées par requête d'embeddings. |
| `features` | `Partial<DriverFeatures>` | outils et sortie structurée activés, images non | Ce que le modèle sait faire. polaris refuse avant l'envoi une requête qui demande plus. `serverTools` reste désactivé : l'API n'a pas d'outils côté serveur où les envoyer. |
| `maxTokens` | `number` | `16000` | La limite de sortie quand une requête n'en fixe pas. |
| `maxTokensField` | `'max_tokens' \| 'max_completion_tokens'` | `'max_tokens'` | Le champ que lit le service : `max_completion_tokens` pour Infomaniak. |
| `streamUsage` | `boolean` | `true` | Demander à un flux son usage en tokens ; à désactiver pour un service qui refuse le champ. |
| `maxRetries` | `number` | `2` | Nouvelles tentatives d'une requête limitée en débit, surchargée ou en échec, selon `retry-after`. |
| `headers` | `Record<string, string>` | aucun | D'autres en-têtes envoyés avec chaque requête. |

```ts
providers: {
  // A local Ollama server: no key, data never leaves the machine.
  local: providers.openaiCompatible({
    name: 'ollama',
    baseURL: 'http://localhost:11434/v1',
    model: 'qwen3',
    embeddingModel: 'bge-m3',
  }),
  // Hosted in Switzerland.
  swiss: providers.openaiCompatible({
    name: 'infomaniak',
    baseURL: `https://api.infomaniak.com/2/ai/${env.get('INFOMANIAK_PRODUCT_ID')}/openai/v1`,
    apiKey: env.get('INFOMANIAK_TOKEN'),
    model: 'Qwen/Qwen3-VL-235B-A22B-Instruct',
    maxTokensField: 'max_completion_tokens',
  }),
}
```

Le raisonnement revient en parties `reasoning`, où que le service le mette (`reasoning` pour Groq et Ollama, `reasoning_content` pour Workers AI). Un appel d'outil dont les arguments ne sont pas du JSON valide garde la chaîne écrite par le modèle, si bien que le schéma de l'outil la refuse. Ollama ignore `toolChoice` et signale dans le flux une erreur survenue en cours de flux ; polaris la lève en `E_POLARIS_PROVIDER_UNAVAILABLE`.

## Coût

Déclarez les prix, et chaque réponse porte son coût, calculé exactement avec [atom](/fr/reference/atom) (des chaînes décimales, jamais de virgule flottante).

| `Pricing` | Type | Description |
|---|---|---|
| `currency` | `string` | La devise de chaque prix, écrite sur chaque coût : `USD`, `CHF`… Obligatoire. |
| `models` | `{ [model: string]: ModelPrice }` | Les prix par identifiant de modèle, tel que le fournisseur le nomme dans ses réponses. |

`ModelPrice` vaut `{ input: string; output?: string; cacheRead?: string; cacheWrite?: string }`, par million de tokens, en chaînes décimales. Les prix du cache valent par défaut le prix d'entrée. `Cost` vaut `{ amount: string; currency: string }`. `run()`, `streamRun()` et `extract()` additionnent le coût de leurs requêtes.

### Cache de prompt

Une requête qui commence comme la précédente (les mêmes outils, le même prompt système, les mêmes premiers messages) peut lire ce début dans le cache du fournisseur, pour une fraction du prix d'entrée. On le demande avec `cache: true` :

```ts
await polaris.chat({ system: longInstructions, messages, cache: true })
```

Claude ne met en cache que sur demande : écrire le début coûte plus cher qu'une entrée ordinaire (1,25 fois le prix d'entrée), et chaque lecture dans les 5 minutes qui suivent en coûte le dixième. C'est rentable quand le même long début revient en quelques minutes : un long prompt système ou un document, une conversation, chaque étape d'une boucle d'outils. Un début plus court que le minimum du modèle (de 512 à 4 096 tokens selon le modèle) n'est pas mis en cache, et un changement n'importe où dedans, même une date dans le prompt système, fait réécrire le cache à la requête suivante. Pour un cache d'une heure, ajouter `providerOptions: { anthropic: { cache_control: { type: 'ephemeral', ttl: '1h' } } }` et déclarer son prix d'écriture (deux fois le prix d'entrée) en `cacheWrite`.

Les services compatibles OpenAI mettent en cache d'eux-mêmes, ou pas du tout, et ignorent l'option. Dans tous les cas, `usage.cacheReadTokens` dit combien a été lu dans le cache et `usage.cacheWriteTokens` combien y a été écrit : si les lectures restent à 0 d'une requête à l'autre, le début change. Avec `cacheRead` et `cacheWrite` dans la table des prix, le coût suit, et l'estimation du budget compte l'entrée d'une requête mise en cache au prix d'écriture quand il est plus élevé.

### Budgets

Un budget limite ce qu'une portée (un utilisateur, un locataire) peut dépenser. Ici, 5 CHF par mois et par utilisateur, comptés sur toutes les instances de l'application :

```ts
import { defineConfig, redisBudgetStore } from '@c9up/polaris'
import redis from '@c9up/quasar/services/main'

export default defineConfig({
  // ...
  budget: {
    limit: (scope) => (scope.startsWith('user:') ? '5' : undefined),
    period: 'month',
    store: redisBudgetStore(() => redis.connection()),
  },
})
```

| `BudgetConfig` | Type | Description |
|---|---|---|
| `limit` | `{ [scope: string]: string } \| ((scope: string) => string \| undefined \| Promise<string \| undefined>)` | La limite d'une portée, en chaîne décimale dans la devise des prix ; `undefined` pour aucune. Une portée sans limite n'est ni refusée ni comptée. |
| `period` | `'day' \| 'month'` | Les dépenses comptent depuis le début du jour ou du mois en cours (UTC), et repartent de zéro au suivant. Par défaut : pas de période, les dépenses comptent tant que le store les garde. Une autre valeur : `E_POLARIS_INVALID_CONFIG`. |
| `store` | `BudgetStore` | Où les dépenses sont gardées. Par défaut `memoryBudgetStore()` : un processus, perdu au redémarrage. |

Une réservation reste sur la période où elle a été faite : une requête envoyée juste avant minuit se règle sur le jour où elle a réservé, et la réservation d'un processus mort avant de la régler part avec sa période au lieu de retenir pour toujours les dépenses de la portée.

#### Store partagé

`redisBudgetStore(client, options?)` garde les dépenses dans Redis, partagées par toutes les instances qui parlent au même serveur. `client` est une connexion `@c9up/quasar` ou un client ioredis, tels quels, ou une fonction qui en rend un, appelée à chaque ajout : une config lue avant le démarrage des connexions peut ainsi en nommer une.

| Option | Type | Défaut | Description |
|---|---|---|---|
| `prefix` | `string` | `'polaris:budget:'` | Placé devant chaque clé, pour partager une base avec d'autres. |

Les dépenses sont ajoutées avec `INCRBY`, exactement et atomiquement, en milliardièmes de la devise (les montants sont arrondis à neuf décimales, la moitié loin de zéro, si bien qu'une libération annule sa réservation) ; une clé compte exactement jusqu'à environ neuf millions d'unités. Avec une période, la clé (`polaris:budget:user:42@2026-12`) expire un jour après la fin de sa période, fixé dans le même `MULTI` que l'ajout.

#### Un autre store

`BudgetStore` vaut `{ add(key: string, amount: string, expiresAt?: number): Promise<string>; decimals?: number }` : ajouter un montant décimal, éventuellement négatif, à `key`, et rendre le nouveau total. `key` est la portée, suivie de sa période quand le budget en a une (`user:42@2026-12`). `add` doit être atomique (un `UPDATE … SET spent = spent + ?` SQL). `expiresAt`, donné avec une période, est l'instant en millisecondes epoch après lequel la clé peut disparaître : un store qui la garde compte juste, mais grossit à chaque période. Un store qui arrondit ce qu'il ajoute déclare combien de décimales il garde (`decimals` ; `redisBudgetStore` en déclare 9) : une réservation arrondit alors son estimation et le coût final une fois chacun, à la moitié supérieure, si bien qu'une requête laisse exactement son coût arrondi dans le store.

Avant l'envoi d'une requête, son issue la plus chère est estimée (son entrée d'après sa longueur, en surestimant ; sa sortie au `maxTokens` complet) et réservée sur la portée. Si le total dépasse la limite, la réservation est reprise et la requête refusée avec `E_POLARIS_BUDGET_EXCEEDED`, avant tout envoi. Une fois la réponse reçue, la réservation est remplacée par le coût réel. Une réponse sans usage utilisable (`usageUnknown`) garde sa réservation : un compte absent ne fait pas une requête gratuite. Une requête en échec rend sa réservation ; un flux que le client a quitté après son début la garde, car le fournisseur peut le facturer. Un budget demande un prix pour le modèle demandé : sinon `E_POLARIS_UNKNOWN_PRICE`.

```ts
await polaris.chat(request, { scope: `user:${user.id}` })
await polaris.chat(request, { maxCost: '0.50' }) // a ceiling for this one request
```

### Journal des échanges

| `ExchangeLog` | Type | Description |
|---|---|---|
| `handler` | `(entry: ExchangeEntry) => void \| Promise<void>` | Reçoit chaque échange. Un handler qui lève ne fait pas échouer l'appel. |
| `content` | `boolean` | Mettre la requête et la réponse dans l'entrée. `false` par défaut : les messages portent des données personnelles. |
| `redact` | `(entry: ExchangeEntry) => ExchangeEntry` | S'exécute sur chaque entrée avant le handler. |

`ExchangeEntry` porte `provider`, `model`, `operation` (`chat`, `stream`, `embed`), `status` (`ok`, `error`, `cancelled`), `errorCode` (le code polaris, ou `null`), `stopReason`, `usage`, `cost`, `durationMs`, `scope`, `responseId`, et avec `content: true`, `request` et `response`. Une clé par appel n'y figure jamais.

## Une clé par appel

Quand chaque compte apporte sa propre clé de fournisseur, passez-la avec l'appel :

```ts
await polaris.use('claude').chat(request, { apiKey: account.llmKey })
```

Elle remplace la clé de la config pour cet appel seulement. Si l'erreur du fournisseur mentionne la clé, polaris remplace l'erreur par `E_POLARIS_PROVIDER_FAILED`, dont le message a la clé retirée et qui ne garde aucune référence à l'erreur d'origine. Il en va de même pour la clé de la config, les valeurs des en-têtes configurés, et les clés que le SDK d'Anthropic lit dans l'environnement.

## Tests

`polaris.fake()` fait répondre chaque fournisseur d'après un script jusqu'à `restore()` : pas de réseau, pas de clé.

```ts
const fake = polaris.fake()
fake
  .reply('Bonjour')
  .callTool('canton_rule', { canton: 'GE' })
  .replyJson({ canton: 'VD', borderCommuter: true })
  .fail(new errors.E_POLARIS_RATE_LIMITED(['fake', 'slow down']))

await assistant.answer(question)

fake.assertSent((request) => request.system?.includes('newcomer'))
fake.assertSentCount(2)
polaris.restore()
```

### `FakeProvider`

Exporté par `@c9up/polaris/testing`.

| Membre | Signature | Description |
|---|---|---|
| constructeur | `new FakeProvider(options?: FakeOptions)` | |
| `reply` | `reply(reply: string \| FakeReply): this` | Répond à la prochaine requête par un texte ou une réponse scriptée. |
| `replyJson` | `replyJson(value: unknown, extra?: Omit<FakeReply, 'text' \| 'toolCalls'>): this` | Répond en sortie structurée, ou par l'outil de la réponse quand la requête passe par un outil. |
| `callTool` | `callTool(name: string, input: unknown, id?: string): this` | Répond par un appel d'outil. |
| `fail` | `fail(error: unknown): this` | Fait échouer la prochaine requête avec `error`. |
| `embedWith` | `embedWith(embed: (input: string) => readonly number[]): this` | Calcule le vecteur de chaque entrée. Par défaut, un même texte a un même vecteur. |
| `calls` | `get calls(): readonly FakeCall[]` | Chaque appel, dans l'ordre : `{ operation, provider, request, apiKey }`. |
| `requests` | `get requests(): readonly ChatRequest[]` | Les requêtes de chat et de flux, dans l'ordre. |
| `pending` | `get pending(): number` | Les réponses scriptées pas encore utilisées. |
| `assertSent` | `assertSent(matches?: (request: ChatRequest) => boolean): void` | Lève `E_POLARIS_ASSERTION_FAILED` si aucune requête ne correspond. |
| `assertNotSent` | `assertNotSent(matches?: (request: ChatRequest) => boolean): void` | Lève si une requête correspond. |
| `assertSentCount` | `assertSentCount(count: number): void` | Lève sauf si exactement `count` requêtes de chat et de flux ont été reçues. |
| `driver` | `driver(name: string): PolarisDriver` | Le driver sous lequel le faux se présente, pour le déclarer comme fournisseur : `providers: { main: () => fake.driver('main') }`. |

| `FakeReply` | Type | Description |
|---|---|---|
| `text` | `string` | |
| `reasoning` | `string` | |
| `toolCalls` | `{ name: string; input: unknown; id?: string }[]` | |
| `stopReason` | `StopReason` | `end` par défaut, ou `tool_use` avec des appels d'outils. |
| `usage` | `Partial<Usage>` | 10 tokens d'entrée et 10 de sortie par défaut. |
| `model` | `string` | |
| `chunks` | `string[]` | Les morceaux dans lesquels un flux envoie le texte. |

| `FakeOptions` | Type | Défaut | Description |
|---|---|---|---|
| `features` | `Partial<DriverFeatures>` | tout activé | `{ structuredOutput: false }` fait répondre `replyJson()` par l'outil. |
| `model` | `string` | `'fake-model'` | Le modèle avec lequel le faux répond, sauf si la requête en nomme un. Donnez-lui un prix pour tester le code de coût. |
| `embeddingModel` | `string` | `'fake-embedding'` | |
| `dimensions` | `number` | `8` | La longueur des vecteurs par défaut. |
| `maxTokens` | `number` | `1000` | La limite de sortie qu'utilise l'estimation d'un budget. |

Chaque requête prend la prochaine réponse scriptée, dans l'ordre ; une requête que le script n'a pas prévue lève `E_POLARIS_FAKE_NO_REPLY`. Les flux envoient les morceaux de la réponse, puis `done`. Le faux rapporte un usage, si bien que prix, budgets et journal tournent comme contre un fournisseur.

## Écrire un driver

Un driver est un objet simple : un nom de fournisseur, ses capacités, `chat()`, et quand le fournisseur les a, `stream()` et `embed()`.

| `PolarisDriver` | Type | Description |
|---|---|---|
| `provider` | `string` | Le nom du fournisseur, porté par chaque réponse. |
| `features` | `DriverFeatures` | `{ tools: boolean; structuredOutput: boolean; images: boolean; serverTools?: boolean }`. Sans `serverTools`, une requête avec `server` est refusée. |
| `defaults` | `DriverDefaults` | `{ model?, embeddingModel?, maxTokens?, streamMaxTokens? }` : ce qu'utilise une requête qui n'en fixe pas, pour que polaris puisse la chiffrer avant de l'envoyer. |
| `chat` | `(request: ChatRequest, call: DriverCall) => Promise<ChatResponse>` | Obligatoire. |
| `stream` | `(request: ChatRequest, call: DriverCall) => AsyncIterable<StreamEvent>` | Facultatif ; sans lui, `stream()` lève `E_POLARIS_UNSUPPORTED`. |
| `embed` | `(request: EmbedRequest, call: DriverCall) => Promise<EmbedResponse>` | Facultatif ; de même. |
| `secrets` | `readonly string[]` | Facultatif : les identifiants que le driver envoie de lui-même (sa clé configurée, des valeurs d'en-têtes). Une erreur qui en mentionne un devient `E_POLARIS_PROVIDER_FAILED`, comme celle qui mentionne la clé de l'appel. |

`DriverCall` vaut `{ fetch: Transport; signal: AbortSignal; apiKey: string \| undefined }`. Faites passer chaque requête HTTP par `call.fetch` avec `call.signal` : c'est ainsi que l'échéance, la limite de taille et l'annulation atteignent le réseau. `call.fetch` ne suit jamais une redirection : une réponse 3xx lève `E_POLARIS_PROVIDER_REJECTED`, et la clé comme le prompt n'atteignent jamais une autre origine. `apiKey` est la clé par appel, à prendre à la place de celle de la config.

```ts
import { createResponse, type PolarisDriver } from '@c9up/polaris'

export function myDriver(options: { apiKey: string }): PolarisDriver {
  return {
    provider: 'my-provider',
    features: { tools: false, structuredOutput: false, images: false },
    async chat(request, call) {
      const response = await call.fetch('https://llm.example/v1/chat', {
        method: 'POST',
        signal: call.signal,
        headers: { authorization: `Bearer ${call.apiKey ?? options.apiKey}` },
        body: JSON.stringify({ messages: request.messages }),
      })
      const body = await response.json()
      return createResponse({
        id: body.id,
        provider: 'my-provider',
        model: body.model,
        content: [{ type: 'text', text: body.text }],
        stopReason: 'end',
        usage: { inputTokens: body.input_tokens, outputTokens: body.output_tokens },
      })
    },
  }
}
```

Déclarez-le avec `providers: { mine: () => myDriver({ apiKey }) }`.

## Configuration

`config/polaris.ts` exporte `defineConfig({ … })`. Le bloc `declare module` type `polaris.use(name)` : un nom absent de `providers` ne compile pas.

```ts
import { defineConfig, type InferProviders, providers } from '@c9up/polaris'

const polarisConfig = defineConfig({
  default: 'claude',
  providers: {
    claude: providers.anthropic({ model: 'claude-opus-5-5', apiKey: env.get('ANTHROPIC_API_KEY') }),
  },
  pricing: {
    currency: 'USD',
    models: { 'claude-opus-5-5': { input: '4', output: '20', cacheRead: '0.2' } },
  },
})

export default polarisConfig

declare module '@c9up/polaris/types' {
  interface ProvidersList extends InferProviders<typeof polarisConfig> {}
}
```

| Option | Type | Défaut | Description |
|---|---|---|---|
| `providers` | `Record<string, ProviderFactory>` | obligatoire | Les fournisseurs, par nom. Au moins un. |
| `default` | `string` | aucun | Le fournisseur que rend `use()` sans nom. Sans lui, `use()` demande un nom. |
| `timeout` | `number` | `600000` | L'échéance d'un appel, flux et nouvelles tentatives compris, en ms. Réglable par appel. Un appel qui la dépasse lève `E_POLARIS_TIMEOUT`. |
| `maxResponseBytes` | `number` | `33554432` (32 Mio) | Le plus grand corps de réponse lu chez un fournisseur. Au-delà, `E_POLARIS_RESPONSE_TOO_LARGE`. Un seul événement server-sent de plus de 4 Mio est refusé avec `E_POLARIS_INVALID_RESPONSE`. |
| `pricing` | `Pricing` | aucun | Voir [Coût](#cout). |
| `budget` | `BudgetConfig` | aucun | Voir [Budgets](#budgets). Demande `pricing`. |
| `log` | `ExchangeLog` | aucun | Voir [Journal des échanges](#journal-des-echanges). |
| `fetch` | `Transport` | le `fetch` global | Ce par quoi passe chaque appel. |
| `catalog` | `CatalogConfig \| false` | `{}` | Où trouver les outils et les skills. Voir [Outils et skills dans des dossiers](#outils-et-skills-dans-des-dossiers). |

Chaque requête est confrontée à ce que son fournisseur sait faire avant que rien ne quitte le serveur : demander des outils, une sortie structurée, des images, un flux ou des embeddings à un fournisseur qui ne sait pas les servir lève `E_POLARIS_UNSUPPORTED` de la même façon partout.

## Liaisons du conteneur

| Jeton | Résout vers |
|---|---|
| `'polaris.manager'` | Le `Polaris` de l'application, construit depuis `config/polaris.ts`. |
| `'polaris.catalog'` | Le `Catalog` de l'application, lu dans `polaris.json` par `boot()`. Pas lié avec `catalog: false`. |

`'polaris.manager'` et `'polaris.catalog'` sont déclarés sur `ContainerBindings`. Le provider le lie dans `register()`, sauf si l'application a lié le sien avant, le construit dans `boot()`, où une config absente ou invalide fait échouer le démarrage, et le publie dans `@c9up/polaris/services/main`.

## Erreurs

Les erreurs levées pour une réponse du fournisseur finissent leur message par l'identifiant de requête du fournisseur, quand il en a donné un (`(request req_…)`). Leur statut HTTP est celui avec lequel répond le gestionnaire d'exceptions de l'application : le statut du fournisseur (un 401 pour une mauvaise clé de fournisseur) ne dit rien de vrai sur la requête de l'utilisateur final, il n'est donc jamais repris.

| Code | Levée quand |
|---|---|
| [`E_POLARIS_NOT_BOOTED`](/fr/reference/errors#e-polaris-not-booted) | `@c9up/polaris/services/main` ou `services/catalog` a servi avant le démarrage du provider. |
| [`E_POLARIS_MISSING_CONFIG`](/fr/reference/errors#e-polaris-missing-config) | L'application n'a pas de config `polaris`. |
| [`E_POLARIS_INVALID_CONFIG`](/fr/reference/errors#e-polaris-invalid-config) | Une valeur de config ou une option d'appel est hors limites. |
| [`E_POLARIS_NO_DEFAULT_PROVIDER`](/fr/reference/errors#e-polaris-no-default-provider) | `use()` sans nom, et la config ne fixe pas de `default`. |
| [`E_POLARIS_UNKNOWN_PROVIDER`](/fr/reference/errors#e-polaris-unknown-provider) | `use(name)` nomme un fournisseur que la config ne déclare pas. |
| [`E_POLARIS_INVALID_REQUEST`](/fr/reference/errors#e-polaris-invalid-request) | Pas de messages, une mauvaise limite de tokens, deux outils du même nom, un nom d'outil invalide… |
| [`E_POLARIS_UNSUPPORTED`](/fr/reference/errors#e-polaris-unsupported) | Le fournisseur ne sait pas servir ce que demande la requête. Rien n'a été envoyé. |
| [`E_POLARIS_TIMEOUT`](/fr/reference/errors#e-polaris-timeout) | L'appel a dépassé son échéance. |
| [`E_POLARIS_RESPONSE_TOO_LARGE`](/fr/reference/errors#e-polaris-response-too-large) | Le fournisseur a envoyé plus que `maxResponseBytes`. |
| [`E_POLARIS_STREAM_INCOMPLETE`](/fr/reference/errors#e-polaris-stream-incomplete) | Un flux s'est terminé sans sa réponse finale. |
| [`E_POLARIS_BUDGET_EXCEEDED`](/fr/reference/errors#e-polaris-budget-exceeded) | Une requête dépasserait son `maxCost` ou le budget de sa portée. Rien n'a été envoyé. |
| [`E_POLARIS_UNKNOWN_PRICE`](/fr/reference/errors#e-polaris-unknown-price) | Un budget s'applique, mais `pricing` n'a pas de prix pour le modèle. Rien n'a été envoyé. |
| [`E_POLARIS_INVALID_OUTPUT`](/fr/reference/errors#e-polaris-invalid-output) | `extract()` n'a obtenu aucune réponse conforme au schéma après ses nouvelles tentatives, ou la réponse a été refusée ou coupée. |
| [`E_POLARIS_TOO_MANY_STEPS`](/fr/reference/errors#e-polaris-too-many-steps) | `run()` ou `streamRun()` a atteint `maxSteps` alors que le modèle appelait encore des outils. |
| [`E_POLARIS_TOO_MANY_TOOL_CALLS`](/fr/reference/errors#e-polaris-too-many-tool-calls) | Une réponse a appelé plus d'outils que `maxToolCalls` ; aucun ne s'est exécuté. |
| [`E_POLARIS_INVALID_RESPONSE`](/fr/reference/errors#e-polaris-invalid-response) | Un driver a rompu le contrat (un mauvais nombre de vecteurs…), ou une réponse dépasse les bornes (un événement server-sent de plus de 4 Mio, plus de 256 appels d'outils). |
| [`E_POLARIS_AUTHENTICATION`](/fr/reference/errors#e-polaris-authentication) | Le fournisseur a refusé la clé (401, 403). |
| [`E_POLARIS_RATE_LIMITED`](/fr/reference/errors#e-polaris-rate-limited) | Le fournisseur limite le débit, après les nouvelles tentatives. |
| [`E_POLARIS_PROVIDER_UNAVAILABLE`](/fr/reference/errors#e-polaris-provider-unavailable) | Le fournisseur est surchargé ou en panne, après les nouvelles tentatives. |
| [`E_POLARIS_PROVIDER_REJECTED`](/fr/reference/errors#e-polaris-provider-rejected) | Le fournisseur a rejeté la requête elle-même (400, 404, 413, 422…), ou a répondu par une redirection, que polaris ne suit pas. |
| [`E_POLARIS_PROVIDER_UNREACHABLE`](/fr/reference/errors#e-polaris-provider-unreachable) | Le fournisseur était injoignable (DNS, connexion, TLS), après les nouvelles tentatives. |
| [`E_POLARIS_PROVIDER_FAILED`](/fr/reference/errors#e-polaris-provider-failed) | Une erreur du fournisseur mentionnait une clé envoyée par l'appel ; la clé est retirée du message. |
| [`E_POLARIS_INVALID_CATALOG`](/fr/reference/errors#e-polaris-invalid-catalog) | Un motif du catalogue sort de l'application, deux outils ou skills portent le même nom, un module n'exporte aucun outil, `polaris.json` n'est pas un manifeste, ou une boucle demande un nom qu'il ne liste pas. |
| [`E_POLARIS_INVALID_SKILL`](/fr/reference/errors#e-polaris-invalid-skill) | Un dossier de skill n'a pas de `SKILL.md`, a un frontmatter sans `name` ou `description`, une valeur hors limites, ou un module d'outils qui n'exporte aucun outil. |
| [`E_POLARIS_MCP`](/fr/reference/errors#e-polaris-mcp) | Un serveur MCP n'a pas pu être lancé ou joint, a refusé une requête, a enfreint le protocole ou a dépassé `timeout`. |
| [`E_POLARIS_FAKE_NO_REPLY`](/fr/reference/errors#e-polaris-fake-no-reply) | On a demandé au faux fournisseur une réponse qu'on ne lui avait pas donnée. |
| [`E_POLARIS_ASSERTION_FAILED`](/fr/reference/errors#e-polaris-assertion-failed) | Une assertion du faux fournisseur ne tient pas. |

## Voir aussi

- [rune](/fr/reference/rune) : les schémas des outils et de la sortie structurée.
- [relay](/fr/reference/relay) : pour montrer une réponse diffusée à d'autres personnes.
- [atom](/fr/reference/atom) : les décimaux avec lesquels les coûts sont calculés.
