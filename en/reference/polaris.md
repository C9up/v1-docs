# polaris

`@c9up/polaris`: one API for language models, whatever the provider. An application sends a request and reads a reply the same way, in one piece or streamed, whether it talks to Claude, to an OpenAI-compatible endpoint (Groq, Cloudflare Workers AI, Infomaniak, a local Ollama, OpenAI) or to a model on its own server: switching provider is a config change. Tool calls, structured output validated by a schema, embeddings, the cost of every request, budgets, and a fake for tests.

## Installation

```bash
pnpm add @c9up/polaris
```

Register the provider in `reamrc.ts`, and write `config/polaris.ts` (see [Configuration](#configuration)):

```ts
providers: [() => import('@c9up/polaris/provider')]
```

Talking to Claude needs the official SDK, an optional peer dependency loaded the first time the provider is used:

```bash
pnpm add @anthropic-ai/sdk
```

The OpenAI-compatible driver needs no SDK. polaris itself depends on no validation library: tools and structured output take any schema that implements Standard Schema v1 and Standard JSON Schema v1, as [rune](/en/reference/rune)'s schemas do.

## Entry points

| Import | Contents |
|---|---|
| `@c9up/polaris` | `Polaris`, `PolarisClient`, `defineConfig`, `providers`, `defineTool`, `jsonSchema`, `JSON_SCHEMA_KEYWORDS`, `ToolError`, `createResponse`, `addUsage`, `NO_USAGE`, `memoryBudgetStore`, `redisBudgetStore`, `ClientLeft`, `errors` and the types. |
| `@c9up/polaris/types` | The types only. The module an application augments to type `polaris.use(name)`. |
| `@c9up/polaris/provider` | `PolarisProvider` (default export). |
| `@c9up/polaris/services/main` | The application's manager (default export), a `PolarisService`. Using it before the provider booted raises `E_POLARIS_NOT_BOOTED`. |
| `@c9up/polaris/testing` | `FakeProvider`, the provider that answers from a script. |
| `@c9up/polaris/mcp` | `connectMcp`, `McpClient`, `MCP_PROTOCOL_VERSIONS` and their types: the tools of an [MCP server](#mcp-servers). `mcpEndpoint`, `writeToolsManifest`, `loadTools`, `runWorker`, `startWorker`, `WORKER_PROTOCOL`, `MAX_WORKER_LINE` and their types: the application's tools [offered over MCP](#offering-your-tools-over-mcp). |
| `@c9up/polaris/skills` | `readSkill`, `readSkills`, `defineSkill`, `useSkills`, `isSkill`, `SkillFileError`, `MAX_SKILLS`, `MAX_SKILL_FILES`, `MAX_SKILL_NAME`, `MAX_SKILL_DESCRIPTION`, `MAX_SKILL_BYTES` and their types: [skills](#skills). |
| `@c9up/polaris/catalog` | `Catalog`, `indexCatalog`, `writeCatalog`, `DEFAULT_TOOL_PATTERNS`, `DEFAULT_SKILL_PATTERNS`, `DEFAULT_MANIFEST` and their types: [tools and skills in folders](#tools-and-skills-in-folders). |
| `@c9up/polaris/services/catalog` | The application's catalog (default export), read from `polaris.json` by the provider. Using it before the provider booted raises `E_POLARIS_NOT_BOOTED`. |
| `@c9up/polaris/commands` | `polaris:index`, `make:tool` and `make:skill`, for `commands` in `reamrc.ts`: [the commands](#the-commands). |

## Exports

### `@c9up/polaris`

| Export | Kind | Description |
|---|---|---|
| `Polaris` | class | The provider manager: builds each declared provider on first use. See [`Polaris`](#polaris-1). |
| `PolarisClient` | class | One provider, with the bounds every call runs under. See [`PolarisClient`](#polarisclient). |
| `defineConfig` | function | `defineConfig<P extends Record<string, ProviderFactory>>(config: PolarisConfig<P>): PolarisConfig<P>`. Returns the config unchanged. |
| `providers` | const | `providers.anthropic(config)` and `providers.openaiCompatible(config)`, the factories a config names. See [Providers](#providers). |
| `defineTool` | function | `defineTool<S extends StandardSchema>(spec: ToolSpec<S>): PolarisTool`, or `defineTool<I>(spec: JsonSchemaToolSpec<I>): PolarisTool` for a plain JSON Schema. See [Tools](#tools). |
| `jsonSchema` | function | `jsonSchema<T>(schema: JsonSchema, label?: string): StandardSchema<T>`: a plain JSON Schema as a Standard Schema. See [A plain JSON Schema](#a-plain-json-schema). |
| `JSON_SCHEMA_KEYWORDS` | const | `ReadonlySet<string>`: the keywords `jsonSchema` checks, and the annotations it accepts. |
| `MAX_RUN_TOOLS` | const | `128`: the most tools one run holds, active and inactive. See [Tools added during a run](#tools-added-during-a-run). |
| `ToolError` | class | An error whose message the model may read. |
| `createResponse` | function | `createResponse(input: ResponseInput): ChatResponse`: builds a response, `text` and `toolCalls` derived from `content`, missing usage counts at 0. For drivers. |
| `addUsage` | function | `addUsage(a: Usage, b: Usage): Usage`. |
| `NO_USAGE` | const | A `Usage` of zeros, what a sum starts from. |
| `memoryBudgetStore` | function | `memoryBudgetStore(): BudgetStore`: spend kept in memory, for one process and its lifetime. |
| `redisBudgetStore` | function | `redisBudgetStore(client, options?): BudgetStore`: spend kept in Redis, shared by every instance. See [Budgets](#budgets). |
| `ClientLeft` | class | The reason polaris aborts a provider request when the browser closes the stream of `streamTo()` or `streamRunTo()`. |
| `errors` | namespace | The package's errors, one class per code, see [Errors](#errors). |
| `PolarisConfig` | interface | See [Configuration](#configuration). |
| `PolarisOptions` | interface | The part of the config that bounds every call: `pricing`, `budget`, `log`, `timeout`, `maxResponseBytes`, `fetch`. |
| `ProvidersList` | interface | Empty; the application augments it with `InferProviders<typeof config>`. |
| `InferProviders` | type | `InferProviders<T>`: the providers a config declares. |
| `DeclaredProviders` | type | The providers of `ProvidersList`, as an object type `Polaris` takes. |
| `PolarisService` | type | `Polaris<DeclaredProviders>`: what `services/main` and the container hand out. |
| `ProviderFactory` | type | `() => PolarisDriver`. A driver is built, and its SDK loaded, the first time its provider is used. |
| `AnthropicConfig`, `OpenAICompatibleConfig` | interface | The options of the two drivers, see [Providers](#providers). |
| `CallOptions`, `RunOptions`, `ExtractOptions`, `StreamToOptions` | interface | Options of one call, see [Call options](#call-options). |
| `RunRequest`, `RunResult`, `RunEvent` | type, interface | See [Tools](#tools) and [Streaming a tool run](#streaming-a-tool-run). |
| `ExtractRequest`, `ExtractResult` | type, interface | See [Structured output](#structured-output). |
| `SseSink`, `StreamToResult`, `StreamRunToResult`, `SseFailure`, `DoneEventData`, `RunDoneEventData`, `ToolResultEventData` | interface, type | See [Streaming to the browser](#streaming-to-the-browser) and [Streaming a tool run](#streaming-a-tool-run). |
| `PolarisTool`, `ToolSpec`, `JsonSchemaToolSpec`, `ToolContext`, `ExecuteContext`, `ToolOutcome` | interface, type | See [Tools](#tools). |
| `StandardSchema`, `SchemaOutput`, `SchemaResult`, `SchemaIssue` | interface, type | The slice of Standard Schema polaris uses, and the value a schema returns. |
| `Pricing`, `ModelPrice`, `Cost` | interface | See [Cost](#cost). |
| `BudgetConfig`, `BudgetStore`, `BudgetPeriod` | interface, type | See [Budgets](#budgets). |
| `RedisBudgetClient`, `RedisBudgetTransaction`, `RedisBudgetStoreOptions` | interface | What `redisBudgetStore` needs of a client, and its options. See [Budgets](#budgets). |
| `ExchangeLog`, `ExchangeEntry` | interface | See [Exchange log](#exchange-log). |
| `FakeProvider`, `FakeReply`, `FakeOptions`, `FakeCall` | type | The test fake's types; the class itself is exported by `@c9up/polaris/testing`. |
| `PolarisDriver`, `DriverCall`, `DriverFeatures`, `DriverDefaults`, `Transport`, `ResponseInput` | interface, type | See [Writing a driver](#writing-a-driver). |
| `Message`, `UserMessage`, `AssistantMessage`, the parts, `ChatRequest`, `ChatResponse`, `StreamEvent`, `StopReason`, `Usage`, `EmbedRequest`, `EmbedResponse`, `ToolDefinition`, `OutputFormat`, `Effort`, `JsonSchema`, `Origin` | interface, type | See [Messages and responses](#messages-and-responses). |

### `Polaris`

The manager. `@c9up/polaris/services/main` and the container hold the application's.

| Member | Signature | Description |
|---|---|---|
| constructor | `new Polaris(config: PolarisConfig<P>)` | Checks the config: at least one provider, every one a factory, `default` among them, `timeout` and `maxResponseBytes` positive integers, prices that are non-negative decimal strings, a `pricing` table when there is a `budget`. `E_POLARIS_INVALID_CONFIG` otherwise. |
| `use` | `use<K extends keyof P & string>(name?: K): PolarisClient` | The provider declared under `name`, or the `default` one. Built on first use, then the same client every time. A driver that lacks `provider`, `features` or `chat()` raises `E_POLARIS_INVALID_CONFIG`. |
| `chat` | `chat(request: ChatRequest, options?: CallOptions): Promise<ChatResponse>` | `use().chat()`: the default provider. |
| `stream` | `stream(request: ChatRequest, options?: CallOptions): AsyncGenerator<StreamEvent, void, undefined>` | `use().stream()`. |
| `run` | `run(request: RunRequest, options?: RunOptions): Promise<RunResult>` | `use().run()`. |
| `streamRun` | `streamRun(request: RunRequest, options?: RunOptions): AsyncGenerator<RunEvent, void, undefined>` | `use().streamRun()`. |
| `extract` | `extract<S extends StandardSchema>(request: ExtractRequest<S>, options?: ExtractOptions): Promise<ExtractResult<SchemaOutput<S>>>` | `use().extract()`. |
| `streamTo` | `streamTo(sink: SseSink, request: ChatRequest, options?: StreamToOptions): Promise<StreamToResult>` | `use().streamTo()`. |
| `streamRunTo` | `streamRunTo(sink: SseSink, request: RunRequest, options?: RunOptions & StreamToOptions): Promise<StreamRunToResult>` | `use().streamRunTo()`. |
| `embed` | `embed(request: EmbedRequest, options?: CallOptions): Promise<EmbedResponse>` | `use().embed()`. |
| `fake` | `fake(options?: FakeOptions): FakeProvider` | Every provider answers from a script until `restore()`. Prices, budgets and the log apply as usual. See [Testing](#testing). |
| `restore` | `restore(): void` | Back to the real providers. |

### `PolarisClient`

One provider. Every call is checked against what the provider supports before anything is sent, and runs under the deadline and the size limit.

| Member | Signature | Description |
|---|---|---|
| `name` | `get name(): string` | The provider's name in the config. |
| `provider` | `get provider(): string` | The provider behind it, as its driver names itself (`anthropic`, `groq`…). |
| `features` | `get features(): DriverFeatures & { streaming: boolean; embeddings: boolean }` | What the provider can serve. |
| `chat` | `chat(request: ChatRequest, options?: CallOptions): Promise<ChatResponse>` | Sends a request and waits for the whole reply. |
| `stream` | `stream(request: ChatRequest, options?: CallOptions): AsyncGenerator<StreamEvent, void, undefined>` | The reply as it arrives, ending with one `done` event that holds the whole response. Leaving the loop early cancels the provider request. A stream that ends without `done` raises `E_POLARIS_STREAM_INCOMPLETE`. |
| `run` | `run(request: RunRequest, options?: RunOptions): Promise<RunResult>` | Sends the request, runs the tools the model calls, sends their results back, until the model answers without calling a tool. See [Tools](#tools). |
| `streamRun` | `streamRun(request: RunRequest, options?: RunOptions): AsyncGenerator<RunEvent, void, undefined>` | `run()`, read as it is written. See [Streaming a tool run](#streaming-a-tool-run). |
| `extract` | `extract<S extends StandardSchema>(request: ExtractRequest<S>, options?: ExtractOptions): Promise<ExtractResult<SchemaOutput<S>>>` | One JSON value matching a schema, validated. See [Structured output](#structured-output). |
| `streamTo` | `streamTo(sink: SseSink, request: ChatRequest, options?: StreamToOptions): Promise<StreamToResult>` | Streams the reply to the browser over an SSE stream. Never rejects. See [Streaming to the browser](#streaming-to-the-browser). |
| `streamRunTo` | `streamRunTo(sink: SseSink, request: RunRequest, options?: RunOptions & StreamToOptions): Promise<StreamRunToResult>` | Streams a tool run to the browser. Never rejects. See [Streaming a tool run](#streaming-a-tool-run). |
| `embed` | `embed(request: EmbedRequest, options?: CallOptions): Promise<EmbedResponse>` | One vector per input, in input order. See [Embeddings](#embeddings). |

```ts
import polaris from '@c9up/polaris/services/main'

const reply = await polaris.use('claude').chat({
  system: 'Answer in one sentence.',
  messages: [{ role: 'user', content: 'What is a cross-border commuter?' }],
})

reply.text // the text parts, joined
reply.toolCalls // the tools the model asks to run
reply.stopReason // 'end', 'max_tokens', 'tool_use', 'refusal'…
reply.usage // input, output and cache tokens
reply.cost // { amount, currency }, when the model has a price
```

### Call options

| `CallOptions` | Type | Description |
|---|---|---|
| `signal` | `AbortSignal` | Cancels the call. A cancelled call rejects with the signal's reason. |
| `apiKey` | `string` | A key for this call only (an account's own key), instead of the configured one. See [A key per call](#a-key-per-call). |
| `timeout` | `number` | Overrides the configured deadline for this call, in ms. |
| `scope` | `string` | The budget scope the call is charged to (`user:42`, `tenant:7`). See [Budgets](#budgets). |
| `maxCost` | `string` | The most this one request may cost, a decimal string in the pricing currency. |

`RunOptions` adds `maxSteps` and `onToolError`, `ExtractOptions` adds `retries`, `StreamToOptions` adds `prefix`; they are described with their method.

## Messages and responses

One message model for every provider; each driver translates it.

| Type | Shape |
|---|---|
| `Message` | `UserMessage \| AssistantMessage`. |
| `UserMessage` | `{ role: 'user'; content: string \| UserPart[] }`, where `UserPart` is `TextPart \| ImagePart \| ToolResultPart`. |
| `AssistantMessage` | `{ role: 'assistant'; content: string \| AssistantPart[] }`, where `AssistantPart` is `TextPart \| ReasoningPart \| ToolCallPart \| ProviderPart`. |
| `TextPart` | `{ type: 'text'; text: string; origin?: Origin }`. |
| `ImagePart` | `{ type: 'image'; mediaType: 'image/png' \| 'image/jpeg' \| 'image/gif' \| 'image/webp'; data: string }`: the bytes base64-encoded, without a `data:` prefix. |
| `ReasoningPart` | `{ type: 'reasoning'; text: string; origin?: Origin }`. The text may be empty (hidden or encrypted reasoning). |
| `ToolCallPart` | `{ type: 'tool_call'; id: string; name: string; input: unknown; origin?: Origin }`. `input` is parsed from JSON, not yet validated. |
| `ToolResultPart` | `{ type: 'tool_result'; toolCallId: string; content: string; isError?: boolean }`. |
| `ProviderPart` | `{ type: 'provider'; origin: Origin }`: a block with no neutral equivalent (a server-side tool's result), kept so the conversation goes back to its provider unchanged. |
| `Origin` | `{ provider: string; block: unknown }`: the block a part was read from, as its provider sent it. |

A reply passed back in the next request reaches its provider exactly as the provider wrote it: a driver sends a part whose `origin` is its own provider as that block, untouched. Claude rejects a history whose reasoning was altered. A driver for another provider ignores the origin and uses the neutral fields; reasoning and `provider` parts from another provider are left out.

| `ChatRequest` | Type | Description |
|---|---|---|
| `messages` | `Message[]` | Required, not empty. |
| `system` | `string` | |
| `model` | `string` | Overrides the provider's configured model. |
| `maxTokens` | `number` | The output limit. Default: the driver's. |
| `tools` | `ToolDefinition[]` | `{ name, description, inputSchema }`. `run()` builds them from `defineTool()`. |
| `toolChoice` | `'auto' \| 'none'` | There is no "force this tool": the current Claude models refuse it, and structured output covers what forcing was used for. |
| `output` | `OutputFormat` | `{ name, schema, description? }`: ask for one JSON value. `extract()` sets it. |
| `stopSequences` | `string[]` | |
| `effort` | `'low' \| 'medium' \| 'high' \| 'xhigh' \| 'max'` | How hard the model works, for providers that let you choose. |
| `cache` | `boolean` | Cache the request's prefix, so the next request that starts the same way reads it at the cache price. See [Prompt caching](#prompt-caching). |
| `server` | `ServerTools` | Tools the provider runs on its side: code execution, skills, MCP servers. Claude only; see [Server-side tools](#server-side-tools-code-execution-skills-mcp-servers). |
| `providerOptions` | `{ [provider: string]: unknown }` | Fields polaris does not model, passed through by the driver that knows them, as the provider's API writes them. |

| `ChatResponse` | Type | Description |
|---|---|---|
| `id` | `string` | The provider's id for the response. |
| `provider` | `string` | The provider that answered. |
| `model` | `string` | The model that answered, as the provider reports it. |
| `message` | `AssistantMessage` | The reply, its content always as parts. |
| `text` | `string` | The text parts, joined. |
| `toolCalls` | `ToolCallPart[]` | The tool calls, in order. |
| `stopReason` | `StopReason` | Below. |
| `usage` | `Usage` | Below. |
| `usageUnknown` | `true` | The provider reported no token counts, left out the input or the output count, or reported counts that cannot be right (negative, fractional, not a number). `usage` holds 0 where it had nothing usable, the response has no `cost`, and a budget keeps the request's estimate rather than counting it as free. |
| `cost` | `Cost` | What the request cost, when the config has a price for the model. |
| `container` | `{ id: string; expiresAt?: string }` | The container the reply ran code in, while the provider keeps it. |

| `StopReason` | Meaning |
|---|---|
| `end` | The model finished its reply. |
| `max_tokens` | It hit the output limit; the reply is cut. |
| `tool_use` | It waits for tool results. |
| `stop_sequence` | It wrote one of the request's stop sequences. |
| `refusal` | The provider declined to answer; the content may be empty. |
| `pause` | The provider paused a long turn; send the reply back to resume it. |
| `content_filter` | The provider filtered the content. |
| `other` | A reason polaris does not know yet. |

`Usage` is `{ inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens }`. The three input counts never overlap: `inputTokens` are the tokens billed at the full input price, neither read from nor written to a cache. A count the provider does not report is 0. `serverToolUse`, when the provider reports it, counts the calls to tools it ran itself, by tool: `{ codeExecutionRequests: 2 }`.

`StreamEvent` is one of `{ type: 'text'; text }`, `{ type: 'reasoning'; text }`, `{ type: 'tool_call'; call: ToolCallPart }` (once its arguments are complete) and `{ type: 'done'; response: ChatResponse }`, which comes exactly once, last.

```ts
for await (const event of polaris.stream({ messages })) {
  if (event.type === 'text') process.stdout.write(event.text)
  if (event.type === 'done') console.log(event.response.usage)
}
```

## Tools

A tool is a function the model may ask the application to run. `defineTool()` declares it with a schema for its input; `run()` handles the back and forth.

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
| `name` | `string` | 1 to 64 letters, digits, `_` or `-`; `E_POLARIS_INVALID_REQUEST` otherwise. |
| `description` | `string` | Sent to the model. |
| `schema` | `StandardSchema` | Describes an object. Its JSON Schema goes to the model; its validation runs on the model's input. |
| `run` | `(input: SchemaOutput<S>, context: ToolContext) => unknown` | Runs once the input passed the schema. A string goes to the model as it is; anything else as JSON. `context` is `{ toolCallId, signal, addTools }`, `signal` aborted when the run is cancelled or out of time, `addTools` described in [Tools added during a run](#tools-added-during-a-run). |

`defineTool()` returns a `PolarisTool`: `{ name, definition, execute(call, context): Promise<ToolOutcome> }`, where `execute` validates then runs, and never throws. Its `context` is an `ExecuteContext`, a `ToolContext` whose `addTools` may be left out: called by hand, outside a run, the handler's `addTools` throws a `ToolError`. `ToolOutcome` is `{ ok: true; content }` or `{ ok: false; content; error }`.

| `RunOptions` | Type | Default | Description |
|---|---|---|---|
| `maxSteps` | `number` | `8` | Requests sent at most, the first included. Past it, with the model still calling tools, `E_POLARIS_TOO_MANY_STEPS`. |
| `maxToolCalls` | `number` | `32` | Tool calls one reply may make. A reply with more raises `E_POLARIS_TOO_MANY_TOOL_CALLS`, and none of its calls runs: a model steered by a document it read cannot fire a tool thousands of times at once. |
| `onToolError` | `(error: unknown, call: ToolCallPart) => void` | none | Told of every failed tool call: invalid input, an unknown tool, a handler that threw. |

| `RunResult` | Type | Description |
|---|---|---|
| `response` | `ChatResponse` | The last reply, the one that called no tool. |
| `messages` | `Message[]` | The request's messages, then every turn of the run. |
| `steps` | `number` | Requests sent. |
| `usage` | `Usage` | Every request's tokens, added up. |
| `usageUnknown` | `true` | A request of the run had no usable usage; the run then has no `cost`. |
| `cost` | `Cost` | Every request's cost, added up, when each one is priced. |

- Input that fails the schema goes back to the model as an error it can correct; the handler does not run.
- The calls of one turn run at the same time, and their results go back in one message.
- A `ToolError`'s message is shown to the model. Any other error reaches it as "The tool failed.": its message and stack stay on the server, and `onToolError` receives it.
- A reply cut at the output limit, or refused, is returned without running its tool calls, which may be incomplete.

### A plain JSON Schema

A tool whose input is already described by JSON Schema (one from an MCP server, from a skill, or written by hand) takes `inputSchema` in place of `schema`:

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
| `name`, `description` | `string` | As in `ToolSpec`. |
| `inputSchema` | `JsonSchema` | An object schema. Sent to the provider as it was given, without `$schema`. |
| `run` | `(input: I, context: ToolContext) => unknown` | As in `ToolSpec`. `I` types the input; nothing checks it against the schema. |

A tool takes `schema` or `inputSchema`, not both. The schema is checked when the tool is defined, and refused with `E_POLARIS_INVALID_REQUEST` when polaris cannot check all of it:

| Checked | Keywords |
|---|---|
| Any value | `type` (one type or a list), `enum`, `const`, `anyOf`, `oneOf`, `allOf`, `not`, `$ref` (inside the schema: `#`, `#/$defs/...`, `#/definitions/...`), with the `$defs` and `definitions` it points into |
| Objects | `properties`, `required`, `additionalProperties`, `patternProperties`, `propertyNames`, `minProperties`, `maxProperties` |
| Arrays | `items` (one schema), `prefixItems`, `minItems`, `maxItems`, `uniqueItems`, `contains` |
| Strings | `minLength`, `maxLength` (in characters), `pattern` (a `u` regular expression) |
| Numbers | `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum` (numbers), `multipleOf` |
| Annotations, not checked | `$schema`, `$id` (at the root), `$comment`, `title`, `description`, `default`, `examples`, `deprecated`, `readOnly`, `writeOnly`, `format`, `contentMediaType`, `contentEncoding` |

- Any other keyword (`if`, `dependentRequired`, OpenAPI's `nullable`, `items` as an array) is refused: a schema is never half-checked. `JSON_SCHEMA_KEYWORDS` holds the list.
- A schema is at most 256 KiB as JSON and 32 levels deep. Input nested deeper than 64 levels is refused rather than walked; at most 20 issues are reported.
- Defaults are not filled in: the handler gets the input as the model wrote it.

`jsonSchema(schema, label?)` wraps a plain JSON Schema as a Standard Schema, for anywhere else polaris takes one.

### Tools added during a run

A tool can add tools to its run, so loading a skill or a server's tools does not mean declaring every tool upfront. The handler calls `context.addTools()`; the model can call the new tools from the run's next request:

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
| `tools` | `PolarisTool[]` | The tools the model may call from the first request. |
| `inactiveTools` | `PolarisTool[]` | Sent from the first request, but callable only once a tool of the run adds them. A call before then is answered with "The tool '…' is not available yet." |

`RunRequest` takes every other field of `ChatRequest` as well.

- The tools a turn adds join the run once the turn is answered: the other calls of that turn do not see them.
- Adding a tool already in the run does nothing, so loading twice is harmless; adding an inactive tool makes it callable. Another tool under a name the run has is refused with a `ToolError`, which the model reads, and nothing of that batch is added.
- A run holds at most `MAX_RUN_TOOLS` (128) tools, active and inactive: more when the run starts is `E_POLARIS_INVALID_REQUEST`, more added is a `ToolError`. Two tools of the request under the same name are `E_POLARIS_INVALID_REQUEST`.
- `addTools` given something other than tools built by `defineTool()` throws `E_POLARIS_INVALID_REQUEST`: the model reads "The tool failed.", and `onToolError` gets the error.
- `maxSteps`, `maxToolCalls` and budgets count added tools as the others. `streamRun()` and `streamRunTo()` add tools the same way.

Which mode pays off depends on [prompt caching](#prompt-caching). The tools sent are the start of the cached prefix:

| Mode | Tools sent | Cache | When it pays off |
|---|---|---|---|
| Added when loaded (`tools` only) | Grow as tools are added | Each load makes the next request write the prefix again | Few loads, or tools seldom needed: a tool not loaded costs nothing |
| Declared upfront (`inactiveTools`) | The same from the first request to the last | The prefix stays cached through the run | Long runs over a known set of tools, at the price of sending them all from the start |

## MCP servers

`@c9up/polaris/mcp` connects to a [Model Context Protocol](https://modelcontextprotocol.io) server and turns its tools into polaris tools. polaris speaks the protocol itself: there is no SDK to install, and the rest of polaris does not load this module.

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
| `name` | `string` | What the server is called in errors. |
| `server` | `StdioServer \| HttpServer` | How to reach it (tables below). |
| `allow` | `string[] \| 'all'` | Required. The tools the model may see, by the server's names. |
| `prefix` | `string` | Put before every tool name (`github_`), to keep two servers apart. Letters, digits, `_` and `-`. The server is still called with its own name. |
| `timeout` | `number` | Milliseconds each request may take, connecting included. Default 60 000. |
| `maxResultBytes` | `number` | Bytes of a result, as the model would read it. A larger one becomes a tool error. Default 256 KiB. |
| `maxMessageBytes` | `number` | Bytes of one message from the server. A larger one ends the connection. Default 4 MiB. |
| `signal` | `AbortSignal` | Cancels connecting. |
| `onError` | `(error) => void` | Told of what fails in the background: reading a tool list that changed, the stream an HTTP server sends notifications on. |

| `StdioServer` | Type | Description |
|---|---|---|
| `type` | `'stdio'` | |
| `command`, `args` | `string`, `string[]` | The program to run, without a shell. |
| `env` | `Record<string, string>` | Added to the few variables the server inherits: `PATH`, `HOME`, `USER`, `SHELL`, `TERM`, `LOGNAME` (their counterparts on Windows). The application's own environment, and its secrets, are not passed on. |
| `cwd` | `string` | The server's working directory. |
| `stderr` | `'inherit' \| 'ignore'` | Where the server's stderr goes. Default `inherit`. |

| `HttpServer` | Type | Description |
|---|---|---|
| `type` | `'http'` | |
| `url` | `string \| URL` | The server's Streamable HTTP endpoint. |
| `headers` | `Record<string, string>` | Sent with every request (`x-api-key`…). |
| `token` | `() => string \| Promise<string>` | An OAuth access token, sent as `Authorization: Bearer`. Asked once, and again when the server answers 401. |
| `fetch` | `Transport` | The `fetch` to use. Default the global one. |

`connectMcp()` returns an `McpClient`:

| `McpClient` | Description |
|---|---|
| `tools` | The server's tools the model may call: allowed, and usable by polaris. Give them to `run()`, `streamRun()` or `chat()`. |
| `skipped` | The allowed tools the model does not see, as `{ name, reason }`: a name the server does not offer, a name outside `[a-zA-Z0-9_-]`, a schema keyword polaris does not check, no input schema. |
| `server` | What the server says of itself: `name`, `version`, `instructions`, `protocolVersion`. Written by the server: untrusted. |
| `close()` | Ends the session. A stdio server has its stdin closed, then gets `SIGTERM`, then `SIGKILL`, 2 s apart. |

- polaris checks a call's input against the tool's schema, as for [a plain JSON Schema](#a-plain-json-schema), before it reaches the server.
- What the model reads of a result: text as it is, and an embedded resource as its text. An image or audio clip becomes a mention (`[image: image/png, about 2048 bytes, not shown]`), and a linked resource its URI. `structuredContent` is sent as JSON when the result has no other content. A result the server flags `isError` is a tool error, which the model reads.
- A call that runs past `timeout`, or whose run is cancelled, is cancelled at the server too (`notifications/cancelled`).
- When the server says its tool list changed, polaris reads the list again and `tools` changes. A run that calls one of the server's tools gets the new ones from its next request, as [tools added during a run](#tools-added-during-a-run). A tool the server dropped answers with an error, without reaching the server.
- Over HTTP, the session id the server gives goes with every request; redirects are refused. Getting the token (the OAuth flow, its refresh) is up to the application: polaris only sends it.
- Header values, tokens, `env` values and the URL's password are taken out of error messages.
- polaris speaks the protocol versions 2024-11-05 to 2025-11-25 (`MCP_PROTOCOL_VERSIONS`), and uses only the server's tools: not its resources, prompts or sampling. A request from the server other than `ping` is answered "Method not found".

::: warning Untrusted content
Everything an MCP server writes reaches the model: tool descriptions, schemas, results, instructions. A result can try to steer the model. Connect to servers you trust, and allow only the tools you need.
:::

## Offering your tools over MCP

The same module serves the application's own tools to outside agents (Claude Code, an IDE, another service), in two ways: a route of the application, over Streamable HTTP, and a stdio server, through a manifest and a worker.

Put the tools you offer in one module. Export them as `default` or `tools`: a list, or a function (sync or async) that returns one. A function is where the application boots what its tools need (a database pool, a container), once. The module is the list: offer only the tools an agent should have, and prefer tools that only read.

```ts
// app/mcp/tools.ts
import { app } from '#start/app.js'

export default async function tools() {
  await app.boot()
  const cantons = await app.container.make(CantonService)
  return [cantonRate(cantons), cantonHolidays(cantons)]
}
```

### A route of the application

`mcpEndpoint(options)` answers one request at a time, with no session: each POST carries one JSON-RPC message (`initialize`, `ping`, `tools/list`, `tools/call`) and gets JSON back. Mount it behind the application's authentication.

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
| `tools` | `PolarisTool[]` | Required. The tools agents may list and call. Two tools with one name raise `E_POLARIS_INVALID_REQUEST`. |
| `name`, `version` | `string` | What the server calls itself at `initialize`. Default `polaris`, `0.0.0`. |
| `instructions` | `string` | Told to the agent at `initialize`: how to use the tools. |
| `maxBodyBytes` | `number` | Bytes of a request body. A larger one is answered 413. Default 1 MiB. |
| `timeout` | `number` | Milliseconds a tool may take. Default 60 000. |
| `allowedOrigins` | `string[]` | The `Origin` values a request may carry. Default none. |
| `onToolError` | `(error, { name, input }) => void` | Told of every failed call, with the error the agent does not see. |

It returns an `McpEndpoint`:

| `McpEndpoint` | Description |
|---|---|
| `handle(request)` | Answers `{ method, header(name), body, signal? }` (`body` a string or bytes) with `{ status, headers, body }`. Never rejects. |
| `fetch(request)` | The same for a Fetch API `Request`, answered with a `Response`. Stops reading the body past `maxBodyBytes`. |

| Request | Answer |
|---|---|
| A method other than POST | 405, with `Allow: POST`. |
| An `Origin` that `allowedOrigins` does not list | 403. |
| An `MCP-Protocol-Version` the endpoint does not speak | 400. |
| A body that is not `application/json` | 415. |
| A body over `maxBodyBytes` | 413. |
| Invalid JSON, a batch, a message without `jsonrpc: "2.0"` | 400 (`-32700`, `-32600`). |
| A notification or a response | 202, empty. |
| `tools/call` of an unknown tool | 200, error `-32602`. |
| Another method | 200, error `-32601`. |

- **Authentication is the application's.** The endpoint checks no identity: every caller that reaches it can list and call every tool of the list.
- A browser sends an `Origin`, agents do not: refusing unknown origins keeps a page from driving the tools with a logged-in user's cookies.
- polaris checks the input against the tool's schema before running it.
- A tool that fails answers the agent `The tool failed.` (or the message of a `ToolError`), as a result flagged `isError`: no stack trace, no error message that might hold a secret.
- Past `timeout`, or when the client leaves (`signal`), the tool's run is cancelled and the agent told so.
- No server-sent stream, no notification: an agent reads the tool list when it connects (`listChanged: false`).
- The endpoint speaks the protocol versions 2024-11-05 to 2025-11-25, and answers `initialize` with the version the agent asked for, or the newest.

### A stdio server: the manifest and the worker

An agent that starts its MCP servers itself talks over stdio. The application writes a manifest, `tools.json`, at build time, with `writeToolsManifest({ module, output? })`:

```ts
import { writeToolsManifest } from '@c9up/polaris/mcp'

await writeToolsManifest({ module: 'build/app/mcp/tools.js', output: 'build/tools.json' })
```

| `ToolsManifest` | Description |
|---|---|
| `version` | `1`, the manifest's format. |
| `protocol` | `1`, the worker protocol (`WORKER_PROTOCOL`). |
| `module` | The tools module, relative to the manifest. |
| `worker` | The polaris worker, relative to the manifest. |
| `tools` | The tools' definitions: `name`, `description`, `inputSchema`. |

`output` defaults to `tools.json` beside the module. The server that reads the manifest, such as `ream mcp:serve`, answers `initialize` and `tools/list` from it, without starting Node, and starts the worker for the first call: `node <worker> <tools.json>`. The worker imports the module once and runs the calls until its stdin ends.

The worker speaks one JSON object per line, both ways:

| From | Line | Meaning |
|---|---|---|
| worker | `{"type":"ready","protocol":1}` | The tools are loaded. Always the first line. |
| worker | `{"type":"failed","message":"..."}` | The module could not be loaded, or the manifest asks for another protocol. The worker exits with code 1. |
| parent | `{"type":"call","id":1,"name":"canton_rate","input":{...}}` | Run a tool. `id` is a string or a number. |
| parent | `{"type":"cancel","id":1}` | Cancel a running call. |
| worker | `{"type":"result","id":1,"ok":true,"content":"..."}` | The call's answer. `ok: false` is a failure meant for the agent. |
| worker | `{"type":"error","id":null,"message":"..."}` | A line the worker could not read, or a call it refused (an `id` already running). |

- Calls run side by side. Each is answered once, cancelled or not.
- An unknown tool, an input the schema refuses or a failing tool is a result with `ok: false`, never a crash. A line over 4 MiB (`MAX_WORKER_LINE`) is answered with an `error` and skipped.
- stdout carries only the protocol: what the application writes there (`console.log`) goes to stderr, with the tools' errors and their stacks.
- `runWorker({ tools, input, write })` serves the same protocol on any stream, to host the tools elsewhere.

## Skills

`@c9up/polaris/skills` gives a run skills: instructions the model loads when a task calls for them, with the files they refer to and, when a skill needs them, its own tools. Only each skill's name and description sit in the system prompt; the rest costs tokens once the model asks for it.

A skill is a folder whose `SKILL.md` starts with a frontmatter (`name`, `description`), followed by the instructions:

```
resources/skills/payroll/
  SKILL.md              name, description, then the instructions
  reference/avs.md      a file the model may read
  scripts/compute.sh    text the model may read: never run
  tools/rates.ts        a tool module: exports tools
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

| Export | Role |
|---|---|
| `readSkill(dir, options?)` | Reads one skill folder. `importTools: false` imports none of its tool modules; `tools` adds the application's tools to the skill (an MCP server's `client.tools`). |
| `readSkills(dir, options?)` | Reads each sub-folder of `dir` that holds a `SKILL.md`. Two skills under one name are refused. |
| `defineSkill({ name, description, instructions, tools?, files? })` | Declares a skill in code; `files` maps a relative path to its text. |
| `useSkills(skills, { sendTools? })` | Returns `{ system, tools, inactiveTools, skills }` for 1 to `MAX_SKILLS` (64) skills. |

`useSkills()` gives the run two tools. `load_skill` returns a skill's instructions and the list of its files, and lets its tools in from the next request (through [`context.addTools()`](#tools-added-during-a-run)). `read_skill_file` returns one of the skill's files. A skill's tool called before its skill is loaded is answered with an error the model reads. With `sendTools: 'from-start'`, the skills' tools are sent from the first request as `inactiveTools`, callable once loaded: the tools sent never change, so the cached prompt prefix holds.

### What runs and what does not

- The modules of `tools/` (`.js`, `.mjs`, `.ts`, `.mts`) are imported in the application's process and run like its own code. Each exports a tool, a list, or a function (sync or async) that returns one, as `default` or `tools`. A file whose name starts with `_` or `.`, a `.d.ts` and a test are not tool modules: shared code goes in `tools/_shared.ts`. Pass `importTools: false` for a skill you did not write.
- Nothing else in the folder runs. A script is text the model can read; `allowed-tools` and any other frontmatter key are ignored.
- An MCP server is attached by the application, never by a `SKILL.md`: `readSkill(dir, { tools: github.tools })`.
- `read_skill_file` reads within the skill's folder only: no `..`, no absolute path, no symbolic link leading out. It reads UTF-8 text up to `MAX_SKILL_BYTES` (256 KiB). `load_skill` lists at most `MAX_SKILL_FILES` (500) files, 8 folders deep, without hidden files and `node_modules`.

### Limits

| Value | Rule |
|---|---|
| `name` | 1 to 64 lower-case letters, digits and single hyphens (`MAX_SKILL_NAME`). |
| `description` | Not empty, at most 1024 characters (`MAX_SKILL_DESCRIPTION`). |
| Instructions, a file | Not empty for the instructions; at most 256 KiB each (`MAX_SKILL_BYTES`). |
| Tools | Built by `defineTool()`, one name each within a skill and across the skills of a run; not `load_skill` nor `read_skill_file`. |

A folder that breaks a rule raises [`E_POLARIS_INVALID_SKILL`](/en/reference/errors#e-polaris-invalid-skill), which names it; `defineSkill()` and `useSkills()` raise `E_POLARIS_INVALID_REQUEST`.

## Tools and skills in folders

An application's tools and skills live in folders polaris finds by itself: `app/tools/` and `resources/skills/` by default, or wherever `catalog` in `config/polaris.ts` says, a module's own folders included.

```ts
const polarisConfig = defineConfig({
  providers: { /* ... */ },
  catalog: {
    tools: ['app/tools', 'app/modules/*/tools', 'app/modules/*/http/*_tool.ts'],
    skills: ['app/modules/*/skills'],
  },
})
```

| Option | Type | Default | Description |
|---|---|---|---|
| `tools` | `string[]` | `['app/tools']` | Glob patterns of tool folders or tool modules. A folder gives its tool modules (the rules of a [skill's `tools/`](#what-runs-and-what-does-not) apply); a file is one. A folder that holds other code as well, such as a module's `infrastructure/`, is named by its tool files: `app/modules/*/infrastructure/*_tool.ts`. |
| `skills` | `string[]` | `['resources/skills']` | Glob patterns of skill folders. A folder that holds a `SKILL.md` is a skill, and so is each sub-folder of a matched folder that holds one. |
| `manifest` | `string` | `'polaris.json'` | Where `ream polaris:index` writes the list and where the provider reads it. |

`catalog: false` reads no manifest. A pattern is relative to the application's root: an absolute one or one with `..` is refused. Two tools, or two skills, under one name are refused, and the error names both files.

### The manifest

`ream polaris:index` imports each module once and writes every tool and skill, name, description and path, to `polaris.json`. Run it after adding or renaming one, and in the build; list the manifest in [`metaFiles`](/en/reference/ream) of `reamrc.ts` so the build copies it, and ship the skill folders with the application. At boot, `PolarisProvider` reads it (a manifest that does not exist is an empty catalog), binds it as `'polaris.catalog'` and publishes it to `@c9up/polaris/services/catalog`:

```ts
import catalog from '@c9up/polaris/services/catalog'
import { useSkills } from '@c9up/polaris/skills'

await polaris.run({
  messages,
  tools: await catalog.tools(['canton_rate', 'open_checklist']),
})

const skills = useSkills(await catalog.skills(['payroll']))
```

| Member | Description |
|---|---|
| `tools(names?)` | The tools named, in that order; without names, all of them. Imports only the modules that export them, once. In a built application, a module listed as `.ts` is imported from its `.js`. |
| `skills(names?, options?)` | The skills named, read from their folders with [`readSkill()`](#skills) and its options. |
| `toolList`, `skillList` | What the manifest lists, without importing anything. |
| `Catalog.read(path)` | Read a manifest yourself, outside the provider. |

A name the manifest does not list, or a module that no longer exports its tool, raises [`E_POLARIS_INVALID_CATALOG`](/en/reference/errors#e-polaris-invalid-catalog), which says to run `ream polaris:index`. `indexCatalog()` and `writeCatalog()` of `@c9up/polaris/catalog` do what the command does.

### The commands

Registered once in `reamrc.ts`, they do not start the application: they read `catalog` from `config/polaris.ts` on disk.

```ts
commands: [() => import('@c9up/polaris/commands')]
```

```sh
ream polaris:index
ream make:tool canton_rate                         # app/tools/canton_rate.ts
ream make:tool open_checklist --module checklists  # app/modules/checklists/tools/open_checklist.ts
ream make:skill payroll --module hr                # app/modules/hr/skills/payroll/SKILL.md
```

`make:tool` and `make:skill` write in the first pattern that fits: with `--module`, the first whose folder has a `*`, which the module replaces; without, the first with none. A file pattern such as `http/*_tool.ts` names the file. `--dry-run` shows the path and the content and writes nothing; `--force` overwrites a file that exists, which is otherwise left alone.

## Structured output

`extract()` asks for one JSON value matching a schema, and returns it typed and validated.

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

`ExtractRequest<S>` is a `ChatRequest` without `output`, `tools` and `toolChoice`, plus `schema: S`, `name?` (the answer's name sent to the provider, default `result`, 1 to 64 letters, digits, `_` or `-`) and `description?`. `ExtractOptions` adds `retries` (default `1`): requests sent again after an answer that failed the schema.

| `ExtractResult<T>` | Type | Description |
|---|---|---|
| `value` | `T` | The answer, as the schema returned it. |
| `response` | `ChatResponse` | The provider's last reply. |
| `attempts` | `number` | Requests sent. |
| `usage` | `Usage` | Every attempt's tokens, added up. |
| `cost` | `Cost` | Every attempt's cost, added up, when each one is priced. |

- The provider's own structured-output mode is used when it has one; otherwise polaris gives the model a tool to call with the answer. A provider with neither raises `E_POLARIS_UNSUPPORTED`.
- The answer is always checked against the schema itself, constraints the provider does not enforce included (`minLength`, `minimum`…).
- An answer that fails the schema, or is not JSON, goes back to the model with the schema's issues. After the retries, `E_POLARIS_INVALID_OUTPUT`, whose `cause.issues` lists what was wrong.
- A refused answer, or one cut at the output limit, raises `E_POLARIS_INVALID_OUTPUT` at once.

## Streaming to the browser

`streamTo()` writes the reply to the SSE stream of the request that asked for it. In a ream route, answer with `response.sse()` and hand the stream over, without awaiting it: ream starts sending the response once the handler has returned, so an awaited stream would reach the browser all at once, at the end.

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

| `SseSink` member | Signature | Description |
|---|---|---|
| `send` | `send(event: string, data: unknown): Promise<boolean> \| boolean` | Sends one named event; `false` once the stream is closed. |
| `onClose` | `onClose(callback: () => void): void` | Called once when the stream closes. |
| `end` | `end(): Promise<void> \| void` | Closes the stream from the server. |

ream's `SseStream` fits as it is, and so does relay's.

| Event | Data |
|---|---|
| `text`, `reasoning` | `{ text }` |
| `tool_call` | `{ id, name, input }` |
| `done` | `DoneEventData`: `{ id, provider, model, text, stopReason, usage }`. The stream ends after it. |
| `error` | `{ code }`: the polaris code, or `null` for another error. Never a message, which can carry details the page must not see. The stream ends after it. |

`StreamToOptions` adds `prefix`: `'polaris.'` names the events `polaris.text` and so on.

`StreamToResult` is `{ status: 'done'; response }`, `{ status: 'client_left' }` or `{ status: 'failed'; error }`. When the browser closes the stream, the provider request is aborted with a `ClientLeft` reason, and nobody pays for a reply nobody reads.

The request's own stream carries the reply, not a relay channel: it belongs to the one client waiting, and its close tells for sure that the client left, even with several instances. To show the same reply to other people as well, broadcast the events on a [relay](/en/reference/relay) channel next to it.

## Streaming a tool run

`streamRun()` is `run()` read as it is written. It takes the same request and options, and yields a `RunEvent`:

| `RunEvent` | Data | When |
|---|---|---|
| `{ type: 'text' \| 'reasoning'; text }` | A piece of the current step's reply. | As `stream()` gives it. |
| `{ type: 'tool_call'; call }` | `ToolCallPart`. | As `stream()` gives it. |
| `{ type: 'tool_result'; call; result }` | The call and its `ToolResultPart`: `content` as the model reads it, `isError` when it failed. | As soon as its tool is done: the calls of a turn still run at the same time, and their results still go back in the order of the calls. |
| `{ type: 'done'; result }` | `RunResult`, what `run()` returns. | Once, last. |

```ts
for await (const event of polaris.streamRun({ messages, tools: [cantonRule] })) {
  if (event.type === 'text') write(event.text)
  if (event.type === 'tool_call') showLookup(event.call.name)
  if (event.type === 'tool_result') hideLookup(event.call.id, event.result.isError)
  if (event.type === 'done') save(event.result.messages, event.result.cost)
}
```

- Every rule of `run()` holds: the schema checks the input first, errors other than `ToolError` reach the model as "The tool failed.", `onToolError` is told, `maxSteps` raises `E_POLARIS_TOO_MANY_STEPS`, a reply cut or refused ends the run without running its calls.
- Each step is a streamed request of its own: it is checked against the budget, written to the exchange log (`operation: 'stream'`), and priced. The run's `cost` is their sum.
- Leaving the loop cancels the provider request in flight and aborts the signal handed to the tools still running. The call's `signal` does the same, and the run then stops waiting for a tool that ignores it.

`streamRunTo()` sends a run to the browser as `streamTo()` sends one reply, with the same `SseSink`, `prefix` and `error` event:

| Event | Data |
|---|---|
| `text`, `reasoning`, `tool_call` | As for `streamTo()`. |
| `tool_result` | `ToolResultEventData`: `{ id, name, isError }`. The result itself is the application's data, read by the model: it stays on the server. |
| `done` | `RunDoneEventData`: the last reply's `DoneEventData`, with the run's `steps`, and a `usage` that counts every step. The stream ends after it. |

`StreamRunToResult` is `{ status: 'done'; result }`, where `result` is the `RunResult`, or `{ status: 'client_left' }` or `{ status: 'failed'; error }`. When the browser leaves, the provider request in flight is aborted and so is the tools' signal.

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
| `inputs` | `string[]` | The texts. |
| `model` | `string` | Overrides the provider's `embeddingModel`. |
| `dimensions` | `number` | Asks a model that can shorten its vectors for that length. |

`EmbedResponse` is `{ provider, model, dimensions, vectors: Float32Array[], usage: { inputTokens }, usageUnknown?, cost? }`: one vector per input, in input order, every one of `dimensions` numbers. Keep `model` with the vectors, so an index can refuse vectors from another model, which would not compare.

A long list is sent in batches of `embeddingBatchSize` inputs, one after the other, in order; polaris checks every batch answered with vectors of one size, and that the count matches (`E_POLARIS_INVALID_RESPONSE` otherwise). Claude has no embedding model: its `features.embeddings` is `false`, and `embed()` raises `E_POLARIS_UNSUPPORTED`. Use an OpenAI-compatible provider with an `embeddingModel`: a local Ollama (`bge-m3`, `nomic-embed-text`), Infomaniak (`bge_multilingual_gemma2`), Workers AI (`@cf/baai/bge-m3`), OpenAI (`text-embedding-3-small`).

## Providers

### `providers.anthropic(config)`

Claude, through the official SDK `@anthropic-ai/sdk`. Tools, structured output, images and streaming; no embeddings.

| Option | Type | Default | Description |
|---|---|---|---|
| `model` | `string` | required | The model every request uses, unless it names another. |
| `apiKey` | `string` | `ANTHROPIC_API_KEY` | Without it, the SDK reads its credentials from the environment. A per-call key overrides it. |
| `baseURL` | `string` | Anthropic's | Another endpoint that speaks the Anthropic API. |
| `maxTokens` | `number` | `16000`, `64000` for a stream | The output limit when a request sets none. |
| `maxRetries` | `number` | `2` | Retries of a rate-limited, overloaded or failed request, following `retry-after`, all within the call's deadline. |
| `fallbacks` | `'default' \| { model: string }[]` | none | When the model declines a request, run it again on a fallback model: `'default'` lets the API choose. Recommended on the current Opus, Sonnet and Fable models. |
| `betas` | `string[]` | none | Further `anthropic-beta` flags sent with every request. |
| `server` | `ServerTools` without `container` | none | Server-side tools every request gets; each key a request's `server` sets replaces this one's. |

Fields polaris does not model go through `providerOptions.anthropic`, as the API writes them:

```ts
await polaris.chat({
  messages,
  providerOptions: { anthropic: { thinking: { type: 'adaptive', display: 'summarized' } } },
})
```

A structured output's schema is rewritten into what Claude accepts (every object closed, unsupported constraints moved into the description) with the SDK's own rewrite; polaris then checks the answer against the full schema. Claude's reasoning comes back as `reasoning` parts; blocks with no neutral equivalent come back as `provider` parts.

### Server-side tools: code execution, skills, MCP servers

Claude can run some tools on Anthropic's side: code in a sandboxed container,
the skills loaded into it, and MCP servers it connects to over the internet.
Ask for them with the request's `server`, or with the provider's `server`
option for every request:

```ts
const result = await polaris.run({
  messages: [{ role: 'user', content: "Put last month's invoices in a spreadsheet." }],
  tools: [listInvoices],
  server: {
    skills: [{ source: 'anthropic', id: 'xlsx' }],
    mcpServers: [
      { name: 'crm', url: 'https://mcp.example.com/sse', authorizationToken: env.get('CRM_TOKEN'), tools: ['find_client'] },
    ],
  },
})
```

| `server` | What it does |
|---|---|
| `codeExecution` | Let Claude run code in a container. Implied by `skills`. |
| `skills` | `{ source: 'anthropic' \| 'custom'; id: string; version?: string }[]`, at most 20: Anthropic's skills (`xlsx`, `pptx`, `docx`, `pdf`) or one uploaded to your account (`skill_…`). Default version `latest`. They are loaded into the container and bring the code execution tool. |
| `mcpServers` | `{ name: string; url: string; authorizationToken?: string; tools?: string[] }[]`: `https://` servers speaking Streamable HTTP or SSE, each name unique. `tools` keeps only those; default all. Turns on the `mcp-client-2025-11-20` beta. |
| `container` | The id of a container to work in again (`response.container.id`), so its files are still there. |

A key the request's `server` sets replaces the same key of the provider's;
`container` is per request only. polaris runs none of these calls: they come
back as `provider` parts with their results, `toolCalls` holds only your own
tools' calls, and `run()` sends the server's blocks back to Claude unchanged.
A long turn the API pauses (`stopReason: 'pause'`) resumes by itself in
`run()`, in the same container: `run()` carries `response.container.id` from
one step to the next. Files the code writes are Files API ids inside the
result blocks; download them with the SDK's Files API.

Tokens the skills and the MCP results read and write are in `usage`, priced as
usual. The server's tool calls are counted in `usage.serverToolUse`
(`{ codeExecutionRequests: 2 }`), as the API counts them, and added up over a
run. The container's time is not: Anthropic bills code execution per container
hour (1,550 free hours a month per organization, then $0.05 an hour, 5 minutes
at least; free alongside the current web search and web fetch tools), and the
response does not report it, so `cost` and budgets leave it out. The Console's
usage page shows it.

The MCP token goes to Anthropic, which calls the server with it; polaris keeps
it out of errors and of the exchange log (`[redacted]`). Only Claude takes
`server`: another provider refuses the request with `E_POLARIS_UNSUPPORTED`
before sending it.

#### Server-side or client-side

polaris runs skills and MCP servers itself too ([Skills](#skills),
[MCP servers](#mcp-servers)). The server-side form is the better one when:

- the skill has to run code and you have no sandbox to give it: building a
  spreadsheet, a deck or a PDF, analysing a file in Python. Anthropic's
  document skills come ready-made;
- the MCP server is public over HTTPS and you only need its tools: Claude
  calls it within its turn, with no step and no history sent again per call,
  and your process holds no connection.

The client-side form is the better one when:

- the tools touch your application: its database, its services, the user's
  session, anything behind your network;
- the MCP server runs over stdio or on a private network, or you need its
  resources and prompts;
- your code has to check, approve, log or limit each call (`onToolError`,
  `maxToolCalls`, budgets per scope);
- the data or the token must not leave your infrastructure;
- the same code has to work with another provider;
- you need what each call costs: a client tool costs its tokens only, a server
  container costs time polaris cannot see.

The two mix: your tools and the server's go in the same request.

### `providers.openaiCompatible(config)`

Any service that speaks OpenAI's chat completions API. No SDK.

| Option | Type | Default | Description |
|---|---|---|---|
| `baseURL` | `string` | required | The API's base URL, up to and including `/v1`. |
| `model` | `string` | required | The chat model every request uses, unless it names another. |
| `apiKey` | `string` | none | Sent as a bearer token. Leave it out for a server that needs none. |
| `name` | `string` | `'openai-compatible'` | The provider's name in responses and in `providerOptions`. |
| `embeddingModel` | `string` | none | Without it, the provider does not embed. |
| `embeddingBatchSize` | `number` | `128` | Inputs per embedding request. |
| `features` | `Partial<DriverFeatures>` | tools and structured output on, images off | What the model supports. polaris refuses a request asking for more before sending it. `serverTools` stays off: the API has no server-side tools to send. |
| `maxTokens` | `number` | `16000` | The output limit when a request sets none. |
| `maxTokensField` | `'max_tokens' \| 'max_completion_tokens'` | `'max_tokens'` | The field the service reads: `max_completion_tokens` for Infomaniak. |
| `streamUsage` | `boolean` | `true` | Ask a stream for its token usage; turn it off for a service that rejects the field. |
| `maxRetries` | `number` | `2` | Retries of a rate-limited, overloaded or failed request, following `retry-after`. |
| `headers` | `Record<string, string>` | none | Further headers sent with every request. |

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

Reasoning comes back as `reasoning` parts, wherever the service puts it (`reasoning` for Groq and Ollama, `reasoning_content` for Workers AI). A tool call whose arguments are not valid JSON keeps the string the model wrote, so the tool's schema refuses it. Ollama ignores `toolChoice` and reports an error met mid-stream inside the stream; polaris raises it as `E_POLARIS_PROVIDER_UNAVAILABLE`.

## Cost

Declare prices, and every response carries its cost, computed exactly with [atom](/en/reference/atom) (decimal strings, never floating point).

| `Pricing` | Type | Description |
|---|---|---|
| `currency` | `string` | The currency of every price, written on every cost: `USD`, `CHF`… Required. |
| `models` | `{ [model: string]: ModelPrice }` | Prices by model id, as the provider names it in its responses. |

`ModelPrice` is `{ input: string; output?: string; cacheRead?: string; cacheWrite?: string }`, per million tokens, as decimal strings. Cache prices default to the input price. `Cost` is `{ amount: string; currency: string }`. `run()`, `streamRun()` and `extract()` add up the cost of their requests.

### Prompt caching

A request that starts the same way as the previous one (the same tools, the same system prompt, the same first messages) can have that prefix read from the provider's cache, at a fraction of the input price. Ask for it with `cache: true`:

```ts
await polaris.chat({ system: longInstructions, messages, cache: true })
```

Claude caches only when asked: writing the prefix costs more than plain input (1.25 times the input price), and every read within the next 5 minutes costs a tenth of it. It pays off when the same long prefix comes back within minutes: a long system prompt or document, a conversation, each step of a tool run. A prefix shorter than the model's minimum (from 512 to 4 096 tokens, by model) is not cached, and a change anywhere in it, even a date in the system prompt, makes the next request write it again. For a 1-hour cache, add `providerOptions: { anthropic: { cache_control: { type: 'ephemeral', ttl: '1h' } } }` and declare its write price (twice the input price) as `cacheWrite`.

The OpenAI-compatible services cache on their own, or not at all, and ignore the option. Either way, `usage.cacheReadTokens` says how much was read from the cache and `usage.cacheWriteTokens` how much was written: if reads stay at 0 over repeated requests, the prefix is changing. With `cacheRead` and `cacheWrite` in the price table, the cost follows, and the budget estimate counts the input of a cached request at the write price when it is higher.

### Budgets

A budget limits what a scope (a user, a tenant) may spend. Here, 5 CHF a month per user, counted across every instance of the application:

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
| `limit` | `{ [scope: string]: string } \| ((scope: string) => string \| undefined \| Promise<string \| undefined>)` | The limit of a scope, a decimal string in the pricing currency; `undefined` for none. A scope with no limit is neither refused nor counted. |
| `period` | `'day' \| 'month'` | Spend counts from the start of the current day or month (UTC), and starts again at zero on the next. Default: no period, spend counts for as long as the store keeps it. Another value: `E_POLARIS_INVALID_CONFIG`. |
| `store` | `BudgetStore` | Where spend is kept. Default `memoryBudgetStore()`: one process, lost on restart. |

A reservation stays on the period it was made in: a request sent just before midnight settles into the day it reserved on, and the reservation of a process that died before settling goes with its period instead of holding the scope's spend for ever.

#### Shared store

`redisBudgetStore(client, options?)` keeps spend in Redis, shared by every instance that talks to the same server. `client` is a `@c9up/quasar` connection or an ioredis client, as they are, or a function that answers one, called on each addition: a config read before the connections are booted can name one that way.

| Option | Type | Default | Description |
|---|---|---|---|
| `prefix` | `string` | `'polaris:budget:'` | Put before every key, to share one database with others. |

Spend is added with `INCRBY`, exactly and atomically, in billionths of the currency (amounts are rounded to nine decimals, half away from zero, so a release cancels its reservation); a key counts exactly up to about nine million units. With a period, the key (`polaris:budget:user:42@2026-12`) expires a day after its period ends, set in the same `MULTI` as the addition.

#### Another store

`BudgetStore` is `{ add(key: string, amount: string, expiresAt?: number): Promise<string>; decimals?: number }`: add a decimal amount, possibly negative, to `key`, and answer the new total. `key` is the scope, followed by its period when the budget has one (`user:42@2026-12`). `add` must be atomic (an SQL `UPDATE … SET spent = spent + ?`). `expiresAt`, given with a period, is the time in epoch milliseconds after which the key may be dropped: a store that keeps it counts right, but grows with every period. A store that rounds what it adds declares how many decimals it keeps (`decimals`; `redisBudgetStore` declares 9): a reservation then rounds its estimate and the final cost once each, half up, so a request leaves exactly its rounded cost in the store.

Before a request is sent, its most expensive outcome is estimated (its input from its length, erring high; its output at the full `maxTokens`) and reserved on the scope. If the total would pass the limit, the reservation is taken back and the request refused with `E_POLARIS_BUDGET_EXCEEDED`, before anything is sent. Once the reply is in, the reservation is replaced by the real cost. A reply without usable usage (`usageUnknown`) keeps its reservation: a missing count is not a free request. A failed request gives its reservation back; a stream the client left after it started keeps it, as the provider may bill it. A budget needs a price for the model asked for: `E_POLARIS_UNKNOWN_PRICE` otherwise.

```ts
await polaris.chat(request, { scope: `user:${user.id}` })
await polaris.chat(request, { maxCost: '0.50' }) // a ceiling for this one request
```

### Exchange log

| `ExchangeLog` | Type | Description |
|---|---|---|
| `handler` | `(entry: ExchangeEntry) => void \| Promise<void>` | Receives every exchange. A handler that throws does not fail the call. |
| `content` | `boolean` | Put the request and the response in the entry. Default `false`: messages hold personal data. |
| `redact` | `(entry: ExchangeEntry) => ExchangeEntry` | Runs on every entry before the handler. |

`ExchangeEntry` holds `provider`, `model`, `operation` (`chat`, `stream`, `embed`), `status` (`ok`, `error`, `cancelled`), `errorCode` (the polaris code, or `null`), `stopReason`, `usage`, `cost`, `durationMs`, `scope`, `responseId`, and with `content: true`, `request` and `response`. A per-call key never appears in it.

## A key per call

When each account brings its own provider key, pass it with the call:

```ts
await polaris.use('claude').chat(request, { apiKey: account.llmKey })
```

It replaces the configured key for that call only. If the provider's error mentions the key, polaris replaces the error with `E_POLARIS_PROVIDER_FAILED`, whose message has the key taken out and which keeps no reference to the original error. The same holds for the configured key, the values of configured headers, and the keys the Anthropic SDK reads from the environment.

## Testing

`polaris.fake()` makes every provider answer from a script until `restore()`: no network, no key.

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

Exported by `@c9up/polaris/testing`.

| Member | Signature | Description |
|---|---|---|
| constructor | `new FakeProvider(options?: FakeOptions)` | |
| `reply` | `reply(reply: string \| FakeReply): this` | Answers the next request with a text or a scripted reply. |
| `replyJson` | `replyJson(value: unknown, extra?: Omit<FakeReply, 'text' \| 'toolCalls'>): this` | Answers as structured output, or through the answer's tool when the request asks through one. |
| `callTool` | `callTool(name: string, input: unknown, id?: string): this` | Answers with a call to a tool. |
| `fail` | `fail(error: unknown): this` | Makes the next request fail with `error`. |
| `embedWith` | `embedWith(embed: (input: string) => readonly number[]): this` | Computes each input's vector. By default, the same text gets the same vector. |
| `calls` | `get calls(): readonly FakeCall[]` | Every call, in order: `{ operation, provider, request, apiKey }`. |
| `requests` | `get requests(): readonly ChatRequest[]` | The chat and stream requests, in order. |
| `pending` | `get pending(): number` | Replies scripted and not used yet. |
| `assertSent` | `assertSent(matches?: (request: ChatRequest) => boolean): void` | Throws `E_POLARIS_ASSERTION_FAILED` unless a request matches. |
| `assertNotSent` | `assertNotSent(matches?: (request: ChatRequest) => boolean): void` | Throws if one does. |
| `assertSentCount` | `assertSentCount(count: number): void` | Throws unless exactly `count` chat and stream requests were received. |
| `driver` | `driver(name: string): PolarisDriver` | The driver the fake stands in with, to declare it as a provider: `providers: { main: () => fake.driver('main') }`. |

| `FakeReply` | Type | Description |
|---|---|---|
| `text` | `string` | |
| `reasoning` | `string` | |
| `toolCalls` | `{ name: string; input: unknown; id?: string }[]` | |
| `stopReason` | `StopReason` | Default `end`, or `tool_use` with tool calls. |
| `usage` | `Partial<Usage>` | Default 10 input and 10 output tokens. |
| `model` | `string` | |
| `chunks` | `string[]` | The pieces a stream sends the text in. |

| `FakeOptions` | Type | Default | Description |
|---|---|---|---|
| `features` | `Partial<DriverFeatures>` | all on | `{ structuredOutput: false }` makes `replyJson()` answer through the tool. |
| `model` | `string` | `'fake-model'` | The model the fake answers with, unless the request names one. Give it a price to test cost code. |
| `embeddingModel` | `string` | `'fake-embedding'` | |
| `dimensions` | `number` | `8` | The length of the default vectors. |
| `maxTokens` | `number` | `1000` | The output limit a budget estimate uses. |

Each request takes the next scripted reply, in order; a request the script did not plan for raises `E_POLARIS_FAKE_NO_REPLY`. Streams send the reply's chunks, then `done`. The fake reports usage, so prices, budgets and the exchange log run as they would against a provider.

## Writing a driver

A driver is a plain object: a provider name, its features, `chat()`, and when the provider has them, `stream()` and `embed()`.

| `PolarisDriver` | Type | Description |
|---|---|---|
| `provider` | `string` | The provider's name, carried by every response. |
| `features` | `DriverFeatures` | `{ tools: boolean; structuredOutput: boolean; images: boolean; serverTools?: boolean }`. Without `serverTools`, a request with `server` is refused. |
| `defaults` | `DriverDefaults` | `{ model?, embeddingModel?, maxTokens?, streamMaxTokens? }`: what a request uses when it sets none, so polaris can price it before sending it. |
| `chat` | `(request: ChatRequest, call: DriverCall) => Promise<ChatResponse>` | Required. |
| `stream` | `(request: ChatRequest, call: DriverCall) => AsyncIterable<StreamEvent>` | Optional; without it, `stream()` raises `E_POLARIS_UNSUPPORTED`. |
| `embed` | `(request: EmbedRequest, call: DriverCall) => Promise<EmbedResponse>` | Optional; same. |
| `secrets` | `readonly string[]` | Optional: the credentials the driver sends on its own (its configured key, header values). An error that mentions one becomes `E_POLARIS_PROVIDER_FAILED`, like one that mentions the call's key. |

`DriverCall` is `{ fetch: Transport; signal: AbortSignal; apiKey: string \| undefined }`. Send every HTTP request through `call.fetch` with `call.signal`: that is how the deadline, the size limit and cancellation reach the network. `call.fetch` never follows a redirect: a 3xx answer raises `E_POLARIS_PROVIDER_REJECTED`, so the key and the prompt never reach another origin. `apiKey` is the per-call key, to use instead of the configured one.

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

Declare it as `providers: { mine: () => myDriver({ apiKey }) }`.

## Configuration

`config/polaris.ts` exports `defineConfig({ … })`. The `declare module` block types `polaris.use(name)`: a name that is not in `providers` does not compile.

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

| Option | Type | Default | Description |
|---|---|---|---|
| `providers` | `Record<string, ProviderFactory>` | required | The providers, by name. At least one. |
| `default` | `string` | none | The provider `use()` returns when given no name. Without it, `use()` needs a name. |
| `timeout` | `number` | `600000` | The deadline of one call, streams and retries included, in ms. Overridable per call. A call past it raises `E_POLARIS_TIMEOUT`. |
| `maxResponseBytes` | `number` | `33554432` (32 MiB) | The largest response body read from a provider. Past it, `E_POLARIS_RESPONSE_TOO_LARGE`. A single server-sent event over 4 MiB is refused with `E_POLARIS_INVALID_RESPONSE`. |
| `pricing` | `Pricing` | none | See [Cost](#cost). |
| `budget` | `BudgetConfig` | none | See [Budgets](#budgets). Needs `pricing`. |
| `log` | `ExchangeLog` | none | See [Exchange log](#exchange-log). |
| `fetch` | `Transport` | the global `fetch` | What every call goes through. |
| `catalog` | `CatalogConfig \| false` | `{}` | Where the tools and skills are found. See [Tools and skills in folders](#tools-and-skills-in-folders). |

Every request is checked against what its provider supports before anything leaves the server: asking for tools, structured output, images, streaming or embeddings from a provider that cannot serve them raises `E_POLARIS_UNSUPPORTED` the same way on every provider.

## Container bindings

| Token | Resolves to |
|---|---|
| `'polaris.manager'` | The application's `Polaris`, built from `config/polaris.ts`. |
| `'polaris.catalog'` | The application's `Catalog`, read from `polaris.json` in `boot()`. Not bound with `catalog: false`. |

`'polaris.manager'` and `'polaris.catalog'` are declared on `ContainerBindings`. The provider binds it in `register()` unless the application bound its own first, builds it in `boot()`, where a missing or invalid config fails the start, and publishes it to `@c9up/polaris/services/main`.

## Errors

The errors raised for a provider's answer end their message with the provider's request id, when it gave one (`(request req_…)`). Their HTTP status is the one an application's exception handler answers with: the provider's own status (a 401 for a bad provider key) says nothing true about the end user's request, so it is never passed through.

| Code | Raised when |
|---|---|
| [`E_POLARIS_NOT_BOOTED`](/en/reference/errors#e-polaris-not-booted) | `@c9up/polaris/services/main` or `services/catalog` was used before the provider booted. |
| [`E_POLARIS_MISSING_CONFIG`](/en/reference/errors#e-polaris-missing-config) | The application has no `polaris` config. |
| [`E_POLARIS_INVALID_CONFIG`](/en/reference/errors#e-polaris-invalid-config) | A config value or a call option is out of range. |
| [`E_POLARIS_NO_DEFAULT_PROVIDER`](/en/reference/errors#e-polaris-no-default-provider) | `use()` without a name, and the config sets no `default`. |
| [`E_POLARIS_UNKNOWN_PROVIDER`](/en/reference/errors#e-polaris-unknown-provider) | `use(name)` names a provider the config does not declare. |
| [`E_POLARIS_INVALID_REQUEST`](/en/reference/errors#e-polaris-invalid-request) | No messages, a bad token limit, two tools with one name, an invalid tool name… |
| [`E_POLARIS_UNSUPPORTED`](/en/reference/errors#e-polaris-unsupported) | The provider cannot serve what the request asks for. Nothing was sent. |
| [`E_POLARIS_TIMEOUT`](/en/reference/errors#e-polaris-timeout) | The call ran past its deadline. |
| [`E_POLARIS_RESPONSE_TOO_LARGE`](/en/reference/errors#e-polaris-response-too-large) | The provider sent more than `maxResponseBytes`. |
| [`E_POLARIS_STREAM_INCOMPLETE`](/en/reference/errors#e-polaris-stream-incomplete) | A stream ended without its final response. |
| [`E_POLARIS_BUDGET_EXCEEDED`](/en/reference/errors#e-polaris-budget-exceeded) | A request would pass its `maxCost` or its scope's budget. Nothing was sent. |
| [`E_POLARIS_UNKNOWN_PRICE`](/en/reference/errors#e-polaris-unknown-price) | A budget applies, but `pricing` has no price for the model. Nothing was sent. |
| [`E_POLARIS_INVALID_OUTPUT`](/en/reference/errors#e-polaris-invalid-output) | `extract()` got no answer matching the schema after its retries, or the answer was refused or cut. |
| [`E_POLARIS_TOO_MANY_STEPS`](/en/reference/errors#e-polaris-too-many-steps) | `run()` or `streamRun()` reached `maxSteps` with the model still calling tools. |
| [`E_POLARIS_TOO_MANY_TOOL_CALLS`](/en/reference/errors#e-polaris-too-many-tool-calls) | A reply called more tools than `maxToolCalls`; none of them ran. |
| [`E_POLARIS_INVALID_RESPONSE`](/en/reference/errors#e-polaris-invalid-response) | A driver broke the contract (a wrong number of vectors…), or a reply is out of bounds (a server-sent event over 4 MiB, more than 256 tool calls). |
| [`E_POLARIS_AUTHENTICATION`](/en/reference/errors#e-polaris-authentication) | The provider refused the key (401, 403). |
| [`E_POLARIS_RATE_LIMITED`](/en/reference/errors#e-polaris-rate-limited) | The provider is rate limiting, after the retries. |
| [`E_POLARIS_PROVIDER_UNAVAILABLE`](/en/reference/errors#e-polaris-provider-unavailable) | The provider is overloaded or failing, after the retries. |
| [`E_POLARIS_PROVIDER_REJECTED`](/en/reference/errors#e-polaris-provider-rejected) | The provider rejected the request itself (400, 404, 413, 422…), or answered with a redirect, which polaris does not follow. |
| [`E_POLARIS_PROVIDER_UNREACHABLE`](/en/reference/errors#e-polaris-provider-unreachable) | The provider could not be reached (DNS, connection, TLS), after the retries. |
| [`E_POLARIS_PROVIDER_FAILED`](/en/reference/errors#e-polaris-provider-failed) | A provider error mentioned a key the call sent; the key is taken out of the message. |
| [`E_POLARIS_INVALID_CATALOG`](/en/reference/errors#e-polaris-invalid-catalog) | A catalog pattern leaves the application, two tools or skills share a name, a module exports no tool, `polaris.json` is not a manifest, or a run asks for a name it does not list. |
| [`E_POLARIS_INVALID_SKILL`](/en/reference/errors#e-polaris-invalid-skill) | A skill folder has no `SKILL.md`, a frontmatter without `name` or `description`, a value out of bounds, or a tool module that exports no tools. |
| [`E_POLARIS_MCP`](/en/reference/errors#e-polaris-mcp) | An MCP server could not be started or reached, refused a request, broke the protocol or ran past `timeout`. |
| [`E_POLARIS_FAKE_NO_REPLY`](/en/reference/errors#e-polaris-fake-no-reply) | The test fake was asked for a reply it was not given. |
| [`E_POLARIS_ASSERTION_FAILED`](/en/reference/errors#e-polaris-assertion-failed) | An assertion of the test fake does not hold. |

## See also

- [rune](/en/reference/rune): the schemas of tools and structured output.
- [relay](/en/reference/relay): to show a streamed reply to other people.
- [atom](/en/reference/atom): the decimals costs are computed with.
