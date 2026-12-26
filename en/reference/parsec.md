# parsec

`@c9up/parsec`: metrics: counters, gauges and histograms behind one driver contract, with a zero-dependency Prometheus driver, an OpenTelemetry driver, an HTTP middleware and a protected scrape endpoint. It also starts OpenTelemetry tracing: SDK, OTLP export, a request span per HTTP request and helpers. Guide: [Metrics](/en/guides/digging-deeper/metrics).

## Installation

```bash
pnpm add @c9up/parsec
```

`ream configure @c9up/parsec` registers the provider and the HTTP middleware (server tier), writes `config/metrics.ts` and `start/metrics.ts` (the `/__metrics` route), and adds `METRICS_EXPORTER` and a random `METRICS_TOKEN` to `.env`. The OpenTelemetry driver needs `@opentelemetry/api` (an optional peer) and a meter from the application's SDK. Tracing is set up by hand, see [OpenTelemetry tracing](#opentelemetry-tracing).

## Entry points

| Import | Contents |
|---|---|
| `@c9up/parsec` | `MetricsManager`, `defineConfig`, `drivers`, the three drivers, `metricsHandler`, `collectDefaultMetrics`, `instrumentHealthChecks`, errors, types |
| `@c9up/parsec/provider` | `ParsecProvider` (default export) |
| `@c9up/parsec/services/main` | The booted `MetricsManager` (default export), `setMetrics`, `getMetrics`, `clearMetrics` |
| `@c9up/parsec/http` | The HTTP middleware (default export `ParsecHttpMiddleware`, and `parsecHttpMiddleware`) and its label helpers |
| `@c9up/parsec/endpoint` | `metricsHandler` and its types |
| `@c9up/parsec/prometheus` | `PrometheusDriver`, `PROMETHEUS_CONTENT_TYPE` |
| `@c9up/parsec/otel` | `OtelDriver`, `OtelDriverOptions`, `OtelMeter`, and the tracing API: `defineConfig`, `destinations`, `OtelManager`, the helpers, `span`, `spanAll`, `HttpUrlFilter` |
| `@c9up/parsec/otel/init` | `init(dirname)`, `isSdkDisabled` |
| `@c9up/parsec/otel/provider` | `OtelProvider` (default export), `instrumentExceptionHandler` |
| `@c9up/parsec/otel/middleware` | `OtelMiddleware` (default export) |
| `@c9up/parsec/diagnostics` | `instrumentHealthChecks`, `HEALTH_CHANNEL` |
| `@c9up/parsec/testing` | `fakeMetrics` |
| `@c9up/parsec/configure` | `configure(codemods)`, run by `ream configure` |

## Exports

### `@c9up/parsec`

| Export | Kind | Description |
|---|---|---|
| `MetricsManager` | class | The configured exporters, built on first use; declares instruments on the default one. |
| `defineConfig` | function | `defineConfig(config: MetricsConfig): MetricsConfig`. |
| `drivers` | const | Exporter factories: `prometheus(options?: DriverOptions)`, `otel(options: OtelDriverOptions)`, `noop()`. |
| `PrometheusDriver` | class | Holds series in memory and renders the Prometheus text format on `scrape()`. `new PrometheusDriver(options?: DriverOptions)`. |
| `OtelDriver` | class | Records through an OpenTelemetry meter; `scrape()` answers `null`. `new OtelDriver(options: OtelDriverOptions)`. |
| `NoopDriver` | class | Measures nothing. The exporter of a manager built without config. |
| `PROMETHEUS_CONTENT_TYPE` | const | `'text/plain; version=0.0.4; charset=utf-8'`. |
| `metricsHandler` | function | `metricsHandler(metrics: MetricsManager, options?: MetricsEndpointOptions)`: a route handler serving the scrape body. |
| `collectDefaultMetrics` | function | `collectDefaultMetrics(metrics: InstrumentFactory, options?: DefaultMetricsOptions): () => void`: declares the process and Node.js baseline and starts its monitors; returns the stop. |
| `instrumentHealthChecks` | function | `instrumentHealthChecks(metrics: MetricsManager): () => void`: times each health check run from ream's tracing channel; returns the unsubscribe. |
| `HEALTH_CHANNEL` | const | `'ream.health.check'`. |
| `errors` | namespace | The package's errors, one class per code, see [Errors](#errors) |
| `MetricsRecorder` | type | What `use(name?)` returns: one exporter's `counter`, `gauge`, `histogram`, `scrape(): Promise<string \| null>`, `shutdown()` and `getDriver()`. Type only: the manager builds it. |
| `MetricsConfig` | interface | `{ default: string; exporters: Record<string, () => MetricsDriver> }`. |
| `MetricsDriver` | interface | The driver contract: `createCounter`, `createGauge`, `createHistogram`, optional `scrape()` and `shutdown()`. |
| `DriverOptions` | interface | `{ maxSeries?: number; collectTimeout?: number }`. |
| `OtelDriverOptions` | interface | `DriverOptions & { meter: OtelMeter }`. |
| `OtelMeter` | interface | The meter methods the OpenTelemetry driver calls (`createCounter`, `createGauge`, `createHistogram`, optional observable variants). |
| `Counter` | interface | `increment(value?: number, labels?: Labels): void`, plus `remove` and `reset`. |
| `Gauge` | interface | `set`, `increment`, `decrement`, `startTimer(labels?): EndTimer`, plus `remove` and `reset`. |
| `Histogram` | interface | `observe(value, labels?)`, `time<T>(work: () => Promise<T>, labels?): Promise<T>`, `startTimer(labels?)`, plus `remove` and `reset`. |
| `SeriesLifecycle` | interface | `{ remove(labels?: Labels): void; reset(): void }`. |
| `EndTimer` | type | `(labels?: Labels) => number`: records and returns the elapsed seconds. |
| `Labels` | type | `Readonly<Record<string, string \| number>>`. |
| `InstrumentOptions` | interface | `{ name: string; help: string; labelNames?: readonly string[]; unit?: string }`. |
| `CounterOptions` | interface | `InstrumentOptions & { collect?: Collect<Counter> }`. |
| `GaugeOptions` | interface | `InstrumentOptions & { collect?: Collect<Gauge> }`. |
| `HistogramOptions` | interface | `InstrumentOptions & { buckets?: readonly number[] }`. |
| `Collect` | type | `(instrument: T) => void \| Promise<void>`: computes values when they are read. |
| `InstrumentFactory` | interface | `{ counter; gauge; histogram }`: a `MetricsManager` or one of its recorders. |
| `DefaultMetricsOptions` | interface | `{ prefix?: string; eventLoopMonitoringPrecision?: number; gcDurationBuckets?: readonly number[] }`. |
| `MetricsEndpointOptions` | interface | `{ token?: string \| ReleasableSecret; public?: boolean }`. |
| `MetricsEndpointContext` | interface | The slice of the HTTP context the handler reads and writes. |
| `ReleasableSecret` | interface | `{ release(): string }`. |

### `@c9up/parsec/provider`

| Export | Kind | Description |
|---|---|---|
| `default` (`ParsecProvider`) | provider | `register()` binds the `MetricsManager` (a no-op one without `config/metrics.ts`); `boot()` seats it on `services/main`; `ready()` calls `instrumentHealthChecks`; `shutdown()` unsubscribes and shuts the exporters down. |
| `ParsecAppContext` | interface | `{ container; config }`: the host the provider needs. |

### `@c9up/parsec/services/main`

| Export | Kind | Description |
|---|---|---|
| `default` | const | The booted `MetricsManager`; a member read before boot throws. |
| `setMetrics` | function | `setMetrics(value: MetricsManager): void`. |
| `getMetrics` | function | `getMetrics(): MetricsManager \| undefined`. |
| `clearMetrics` | function | `clearMetrics(): void`. |

### `@c9up/parsec/http`

| Export | Kind | Description |
|---|---|---|
| `default` (`ParsecHttpMiddleware`) | class | Middleware class, `handle(ctx, next)`. Register it with `server.use`, so unmatched requests are counted. |
| `parsecHttpMiddleware` | function | `parsecHttpMiddleware(ctx: ReamContext, next: () => Promise<void> \| void): Promise<void>`. Records `http_server_requests_total`, `http_server_request_duration_seconds` (labels `method`, `route`, `status`) and `http_server_requests_in_flight` (label `method`). |
| `PARSEC_KEY` | const | `'parsec.metrics'`: the token the middleware resolves through `ctx.containerResolver`. |
| `methodLabel` | function | `methodLabel(method: string): string`: the HTTP method, or `OTHER` for one outside the standard list. |
| `routeLabel` | function | `routeLabel(ctx: ReamContext): string`: the matched route pattern, or `<unmatched>`; never the URL. |
| `instrumentsFor` | function | `instrumentsFor(metrics: MetricsManager)`: the three HTTP instruments, declared once per manager. |
| `statusOfError` | function | `statusOfError(error: unknown): number`: the error's HTTP status, else 500. |
| `ReamContext` | interface | The slice of the HTTP context the middleware reads. |

### `@c9up/parsec/testing`

| Export | Kind | Description |
|---|---|---|
| `fakeMetrics` | function | `fakeMetrics(): { metrics: MetricsManager; restore: () => void }`. Seats a Prometheus-backed manager on `services/main`; `restore()` puts the previous one back. |

### `@c9up/parsec/otel`

The metrics driver (`OtelDriver`, `OtelDriverOptions`, `OtelMeter`, described above) and the tracing API. Loading this entry imports `@opentelemetry/api` only. The SDK packages load when `OtelManager.create()` runs.

| Export | Kind | Description |
|---|---|---|
| `defineConfig` | function | `defineConfig(config: OtelConfig): OtelConfig`. |
| `destinations` | const | `destinations.otlp(options?: OtlpDestinationOptions): OtlpDestination`. Enabled, every signal, by default. |
| `OtelManager` | class | `OtelManager.create(config): Promise<OtelManager \| null>` builds the SDK, or answers `null` when tracing is off. Then `start()`, `shutdown()`, `OtelManager.getInstance()`, `OtelManager.isEnabled(config)`, and the `sdk`, `serviceName`, `serviceVersion`, `environment` fields. |
| `getCurrentSpan` | function | `getCurrentSpan(): Span \| undefined`: the active span. |
| `record` | function | `record(name, callback)`: runs `callback(span)` in a new active span. The span ends when the callback returns or its promise settles. A throw or a rejection is recorded, the span gets the ERROR status, and the error is rethrown. |
| `setUser` | function | `setUser(user: OtelUser): void`: sets `user.id`, `user.email`, `user.roles` (from `role`) and `user.<key>` for other keys on the active span. Objects and functions are skipped. |
| `setAttributes` | function | `setAttributes(attributes): void` on the active span. |
| `recordEvent` | function | `recordEvent(name, attributes?): void` on the active span. |
| `injectTraceContext` | function | `injectTraceContext(headers: Record<string, string>): void`: writes `traceparent` (and `tracestate`) for an outgoing call. |
| `extractTraceContext` | function | `extractTraceContext(headers): Context`: reads the caller's trace from incoming headers. |
| `span` | decorator | `@span(options?: { name?; attributes? })`: wraps a method in `record()`. The default name is `ClassName.method`. |
| `spanAll` | decorator | `@spanAll(options?: { prefix?; attributes? })`: wraps every method of a class. Names are `prefix.method`, or `ClassName.method`. |
| `HttpUrlFilter` | class | `new HttpUrlFilter(http?: OtelHttpConfig)`, `shouldIgnore({ method, url }): boolean`. |
| `DEFAULT_IGNORED_URLS` | const | `/health`, `/healthz`, `/ready`, `/metrics`, `/favicon.ico`, `/robots.txt` and the other paths the middleware skips by default. |
| `TRACER_NAME` | const | `'@c9up/parsec'`. |
| `buildPipelines`, `buildSdkConfiguration`, `resolveEndpoint`, `resolveSignals` | function | What `OtelManager.create()` builds, exported for inspection and tests. |
| `OtelConfig`, `OtlpDestinationOptions`, `OtlpDestination`, `OtelDestination`, `OtelSignal`, `OtlpCompression`, `OtelUserContextConfig`, `OtelUserContextResult`, `OtelHttpConfig`, `OtelIncomingRequest`, `OtelUser`, `SpanOptions`, `SpanAllOptions`, `OtelDebugLog` | type | The types of the above. |

### `@c9up/parsec/otel/init`

| Export | Kind | Description |
|---|---|---|
| `init` | function | `init(dirname: string): Promise<OtelManager \| null>`. Registers the ESM loader hook, loads `<dirname>/config/otel.js`, then creates and starts the SDK. Answers `null` when tracing is off. |
| `isSdkDisabled` | function | `isSdkDisabled(env?): boolean`: `true` when `OTEL_SDK_DISABLED` is `true` (any case). |

### `@c9up/parsec/otel/provider`

| Export | Kind | Description |
|---|---|---|
| `default` (`OtelProvider`) | provider | `register()` binds `OtelMiddleware` with the `userContext` and `http` settings of `config/otel.ts`. `boot()` hooks the HTTP exception handler. `shutdown()` flushes and stops the SDK. |
| `instrumentExceptionHandler` | function | `instrumentExceptionHandler(handlerClass)`: wraps `report` so a reported error is recorded on the active span. Calling it twice changes nothing. |

### `@c9up/parsec/otel/middleware`

| Export | Kind | Description |
|---|---|---|
| `default` (`OtelMiddleware`) | class | `new OtelMiddleware(options?: { userContext?; http? })`, `handle(ctx, next)`. Opens one SERVER span per request, see [OpenTelemetry tracing](#opentelemetry-tracing). |
| `OtelHttpContext` | interface | The slice of the HTTP context the middleware reads. |

### `MetricsManager`

`new MetricsManager(config?: MetricsConfig)`; without a config, a single `noop` exporter. Throws `E_PARSEC_UNKNOWN_EXPORTER` when `default` is not declared.

| Member | Signature | Description |
|---|---|---|
| `use` | `use(name?: string): MetricsRecorder` | The recorder of an exporter (default one without a name), built once. It has the same `counter`, `gauge`, `histogram`, `scrape`, `shutdown` and `getDriver()`. |
| `counter` | `counter(options: CounterOptions): Counter` | Declare or fetch a counter on the default exporter. The same name returns the same instrument. |
| `gauge` | `gauge(options: GaugeOptions): Gauge` | Declare or fetch a gauge. |
| `histogram` | `histogram(options: HistogramOptions): Histogram` | Declare or fetch a histogram. |
| `scrape` | `scrape(): Promise<string \| null>` | The default exporter's body; `null` for a pushing driver. |
| `shutdown` | `shutdown(): Promise<void>` | Shut down every built exporter. |

### Instrument options

| Option | Type | Default | Description |
|---|---|---|---|
| `name` | `string` | — | `[a-zA-Z_:][a-zA-Z0-9_:]*`. |
| `help` | `string` | — | One line, rendered as HELP. |
| `labelNames` | `readonly string[]` | `[]` | The only labels a measurement may carry. |
| `unit` | `string` | none; `s` for a histogram on the default buckets | OpenTelemetry-style unit (`s`, `By`, `1`). |
| `buckets` | `readonly number[]` | `0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10` | Histogram bucket bounds, ascending. |
| `collect` | `Collect<T>` | none | Counter or gauge computed when read. |

## Configuration

`config/metrics.ts`, read under the `metrics` key.

| Option | Type | Default | Description |
|---|---|---|---|
| `default` | `string` | `'noop'` without config | The exporter instruments are declared on. The generated config reads `METRICS_EXPORTER` (`prometheus` when unset). |
| `exporters` | `Record<string, () => MetricsDriver>` | `{ noop }` without config | Named exporters, built on first use. |
| `drivers.prometheus({ maxSeries })` | `number` | `1000` | Label combinations one instrument may hold; past it, series are dropped and counted. |
| `drivers.prometheus({ collectTimeout })` | `number` (ms) | `5000` | Time one `collect` callback may take during a scrape. |

`metricsHandler` options:

| Option | Type | Default | Description |
|---|---|---|---|
| `token` | `string \| ReleasableSecret` | — | Required `Authorization: Bearer` token; a wrong or missing one gets 404. |
| `public` | `boolean` | `false` | Serve without a token. Neither option set is an error. |

## OpenTelemetry tracing

Install the SDK packages next to parsec. They are optional peers:

```bash
pnpm add @opentelemetry/api @opentelemetry/sdk-node @opentelemetry/sdk-trace \
  @opentelemetry/sdk-metrics @opentelemetry/sdk-logs @opentelemetry/resources \
  @opentelemetry/exporter-trace-otlp-http @opentelemetry/exporter-metrics-otlp-http \
  @opentelemetry/exporter-logs-otlp-http @opentelemetry/instrumentation \
  import-in-the-middle
```

Write `config/otel.ts`:

```ts
import { defineConfig, destinations } from '@c9up/parsec/otel'
import env from '#start/env.js'

export default defineConfig({
  serviceName: env.get('APP_NAME'),
  serviceVersion: env.get('APP_VERSION'),
  environment: env.get('APP_ENV'),
  destinations: {
    collector: destinations.otlp({
      endpoint: env.get('OTEL_EXPORTER_OTLP_ENDPOINT'),
      headers: { authorization: `Bearer ${env.get('OTEL_TOKEN')}` },
    }),
  },
})
```

Start the SDK before the application. Create `otel.ts` at the root:

```ts
import { init } from '@c9up/parsec/otel/init'

await init(import.meta.dirname)
```

Import it on the first line of `bin/server.ts`, before anything else:

```ts
import '../otel.js'
```

An instrumentation patches a module when the module is imported. Anything imported before `otel.js` is not traced.

Register the provider and the middleware:

```ts
// reamrc.ts
providers: [() => import('@c9up/parsec/otel/provider')]

// start/kernel.ts, first in the server tier
server.use([() => import('@c9up/parsec/otel/middleware')])
```

Put the middleware first. A middleware placed before it runs outside the trace.

What you get for each request:

- one SERVER span, named `GET /users/:id` once the route is matched, or `GET` when no route matches;
- the method as the OpenTelemetry HTTP conventions bound it: `http.request.method` is one of the nine standard methods, upper-cased, or `_OTHER`, and the span of an `_OTHER` method is named `HTTP` (`HTTP /users/:id`). The client's spelling, when it differs, goes to `http.request.method_original`, cut at 64 characters. A client cannot choose span names;
- the attributes `url.path` (without the query string), `http.route`, `ream.route.name`, `http.response.status_code`, and `http.connection_type: 'sse'` for server-sent events;
- the user from `ctx.auth.user` (`user.id`, `user.email`, `user.roles`), or from your `userContext.resolver`;
- the caller's trace continued from the `traceparent` header;
- an error the exception handler reports, recorded on the span. A 5xx sets the ERROR status. A 4xx is recorded but keeps the status unset: it is the client's error.

Requests to `/health`, `/metrics`, static files, dev-server paths and `OPTIONS` preflights get no span. Change this with the `http` option.

The SDK stays off when `OTEL_SDK_DISABLED=true`: `init()` returns before it reads the config. It is also off when `NODE_ENV` is `test`, unless the config sets `enabled: true`.

parsec does not install instrumentations for you. List the ones you want:

```ts
import { HttpInstrumentation } from '@opentelemetry/instrumentation-http'

export default defineConfig({
  instrumentations: [new HttpInstrumentation()],
})
```

### `config/otel.ts`

| Option | Type | Default | Description |
|---|---|---|---|
| `enabled` | `boolean` | `false` under `NODE_ENV=test`, else `true` | Starts the SDK. |
| `serviceName` | `string` | `OTEL_SERVICE_NAME`, `APP_NAME`, `'unknown_service'` | `service.name`. |
| `serviceVersion` | `string` | `APP_VERSION`, `'0.0.0'` | `service.version`. |
| `environment` | `string` | `APP_ENV`, `'development'` | `deployment.environment.name`. |
| `resourceAttributes` | `Attributes` | — | More resource attributes. |
| `samplingRatio` | `number` | — | Share of new traces kept, from 0 to 1. A child follows its parent's decision. |
| `debug` | `boolean` | `false` | Also prints each span to the console. |
| `destinations` | `Record<string, OtelDestination>` | — | Where to export. Each destination gets its own exporters. |
| `userContext` | `false \| { enabled?; resolver?(ctx) }` | read `ctx.auth.user` | The user put on the request span. |
| `http` | `OtelHttpConfig` | — | Which requests get no span: `ignoredUrls` (`/path` or `/path/*`), `mergeIgnoredUrls` (default `true`), `ignoreStaticFiles` (default `true`), `ignoreOptionsRequests` (default `true`), `ignoreIncomingRequestHook(request)`. |
| `instrumentations` | `Instrumentation[]` | `[]` | The instrumentations the SDK registers. |
| `sampler`, `spanProcessors`, `traceExporter`, `metricReaders`, `logRecordProcessors`, `views`, `resourceDetectors`, `spanLimits`, `idGenerator` | | — | Passed to the NodeSDK. `traceExporter` is kept next to the destinations. |

### `destinations.otlp()`

| Option | Type | Default | Description |
|---|---|---|---|
| `endpoint` | `string` | `OTEL_EXPORTER_OTLP_*` variables | Base URL; each signal is sent to `<endpoint>/v1/<signal>`. |
| `endpoints` | `{ traces?; metrics?; logs? }` | — | A full URL for one signal. |
| `headers` | `Record<string, string>` | — | Sent with each export, usually the credentials. They are never logged. |
| `signals` | `'all' \| OtelSignal[]` | `'all'` | `traces`, `metrics`, `logs`. |
| `enabled` | `boolean` | `true` | `false` keeps the destination in the file without using it. |
| `name` | `string` | the key | The name in debug output. |
| `timeoutMillis`, `concurrencyLimit`, `compression` | | — | Exporter settings. |
| `maxExportBatchSize`, `scheduledDelayMillis`, `exportTimeoutMillis`, `maxQueueSize` | `number` | SDK defaults | Batching of spans and logs. |
| `metricExportIntervalMillis`, `metricExportTimeoutMillis` | `number` | SDK defaults | Metric push period. |

Run with `NODE_DEBUG=parsec:otel` to see which destination receives which signal.

## Container bindings

| Token | Resolves to |
|---|---|
| `MetricsManager` (class) | The `MetricsManager` built from `config/metrics.ts` |
| `'parsec.metrics'` | The same manager |
| `'metrics'` | The same manager |

The two string tokens are typed on `ContainerBindings` once `@c9up/parsec` is imported.

## Errors

| Code | Raised when |
|---|---|
| [`E_PARSEC_INVALID_NAME`](/en/reference/errors#e-parsec-invalid-name) | A metric or label name is not valid. |
| [`E_PARSEC_INVALID_INSTRUMENT`](/en/reference/errors#e-parsec-invalid-instrument) | An instrument is declared with options it cannot have. |
| [`E_PARSEC_INSTRUMENT_CONFLICT`](/en/reference/errors#e-parsec-instrument-conflict) | A name is already declared with another type, help or label set. |
| [`E_PARSEC_INVALID_MEASUREMENT`](/en/reference/errors#e-parsec-invalid-measurement) | A measurement is not a finite number, or is negative where it must not be. |
| [`E_PARSEC_INVALID_LABEL_VALUE`](/en/reference/errors#e-parsec-invalid-label-value) | A label value is neither a string nor a finite number. |
| [`E_PARSEC_UNDECLARED_LABEL`](/en/reference/errors#e-parsec-undeclared-label) | A measurement carries a label the instrument does not declare. |
| [`E_PARSEC_UNKNOWN_EXPORTER`](/en/reference/errors#e-parsec-unknown-exporter) | `default` or `use(name)` names an exporter that is not declared. |
| [`E_PARSEC_UNPROTECTED_ENDPOINT`](/en/reference/errors#e-parsec-unprotected-endpoint) | `metricsHandler` has no token and no `public: true`, or both. |
| [`E_PARSEC_EMPTY_TOKEN`](/en/reference/errors#e-parsec-empty-token) | The endpoint token is empty or blank. |
| [`E_PARSEC_INVALID_CONFIG`](/en/reference/errors#e-parsec-invalid-config) | `config/metrics.ts` does not export `defineConfig({ default, exporters })`. |
| [`E_PARSEC_INVALID_BINDING`](/en/reference/errors#e-parsec-invalid-binding) | The container answers something other than a `MetricsManager` for the `MetricsManager` token. |
| [`E_PARSEC_NOT_BOOTED`](/en/reference/errors#e-parsec-not-booted) | The `metrics` service or the HTTP middleware is used before `ParsecProvider` bound the manager, or before `setMetrics()`. |
| [`E_PARSEC_OTEL_CONFIG`](/en/reference/errors#e-parsec-otel-config) | `init()` could not load `config/otel.js`. The cause is attached. |
| [`E_PARSEC_OTEL_CONFIG_INVALID`](/en/reference/errors#e-parsec-otel-config-invalid) | `config/otel.js` does not export a configuration object. |
| [`E_PARSEC_OTEL_MISSING_PEER`](/en/reference/errors#e-parsec-otel-missing-peer) | An OpenTelemetry package the bootstrap needs is not installed. The message names it. |

Each one is a class of the `errors` namespace and a `@c9up/flare` `Exception` with status 500: branch on `error.code` or on `error instanceof errors.E_PARSEC_*`.

## Migration

- `ParsecError` is gone: test `error.code`, or `error instanceof errors.E_PARSEC_*` with `import { errors } from '@c9up/parsec'`.
- The error classes are renamed after their code and live in the `errors` namespace: `InvalidMetricNameError` becomes `errors.E_PARSEC_INVALID_NAME`, `InvalidInstrumentError` `errors.E_PARSEC_INVALID_INSTRUMENT`, `InstrumentConflictError` `errors.E_PARSEC_INSTRUMENT_CONFLICT`, `InvalidMeasurementError` `errors.E_PARSEC_INVALID_MEASUREMENT`, `InvalidLabelValueError` `errors.E_PARSEC_INVALID_LABEL_VALUE`, `UndeclaredLabelError` `errors.E_PARSEC_UNDECLARED_LABEL`, `UnknownExporterError` `errors.E_PARSEC_UNKNOWN_EXPORTER`, `UnprotectedEndpointError` `errors.E_PARSEC_UNPROTECTED_ENDPOINT`, `EmptyTokenError` `errors.E_PARSEC_EMPTY_TOKEN`.

## See also

- [Metrics](/en/guides/digging-deeper/metrics)
- [Health checks](/en/guides/digging-deeper/health-checks)
