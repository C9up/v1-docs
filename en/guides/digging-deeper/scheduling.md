# Scheduling

This guide covers scheduled tasks:

- Declaring a task
- Running on more than one instance
- From the command line
- Observing

Ream runs recurring work from a Rust ticker: TypeScript declares *what* runs
and *when*, the loop itself lives in the Rust core, and no `setInterval` is
involved.

## Declaring a task

Decorate a method of a registered service with `@Schedule` and a standard
5-field cron expression (minute, hour, day-of-month, month, day-of-week):

```ts
import { Schedule, Service } from '@c9up/ream'

@Service()
export class Invoices {
  @Schedule('0 3 * * *')
  async issueDaily() {
    // ...
  }
}
```

Expressions are read in **UTC** unless the task names a time zone. Give one
(an IANA name) to fire at a local hour:

```ts
@Schedule('0 9 * * 1-5', { timezone: 'Europe/Paris' })
async sendDigest() {
  // 09:00 in Paris: 08:00 UTC in winter, 07:00 UTC in summer
}
```

`Scheduler.register(name, cronExpr, callback, { timezone })` takes the same
option, and `schedule:list` shows each task's zone. An unknown zone stops the
registration: `Scheduler.register()` throws `E_SCHEDULER_INVALID_TIMEZONE`, and
a `@Schedule` fails the boot with `E_SCHEDULE_INVALID_CRON`, that error as its
`cause`.

Daylight saving changes the clock twice a year:

- a time the clocks skip (02:30 on the spring night in Paris) fires **once**,
  just after the gap (03:30);
- a time the clocks repeat (02:30 on the autumn night) fires **once**, on its
  first pass.

::: info Difference from AdonisJS
AdonisJS reads an expression in the process local time when no zone is given;
Ream reads it in UTC, so the same expression fires at the same instant on every
host, whatever its `TZ`. AdonisJS (node-cron) also skips a time the clocks skip
and fires a repeated time twice; Ream fires each of them once.
:::

`ScheduleProvider` discovers the decorated methods by walking the IoC service
registry at every phase: boot, start, then ready. The last one is what matters,
because module auto-loading happens at the **end** of the start phase, after
every provider's `start()`. The ticker starts at ready for the same reason. A
task an earlier pass found is not registered again.

### What has to have imported the class

Discovery reads a registry; it does not scan the disk. A class nothing imported
is not in it, and the symptom is `No scheduled tasks registered` with no
further explanation.

A task declared in `app/modules/**` therefore depends on two conditions, both
easy to miss:

1. **`reamrc.modules.path` must be set.** Without that key nothing under
   `app/modules/` is loaded at all — auto-loading is opt-in, not automatic, and
   the `reamrc.ts` that `ream new` writes does not declare it.
2. **`reamrc.modules.autoload` must name the file.** It defaults to
   `['routes', 'events']`, so `app/modules/billing/scheduler.ts` is never
   imported.

```ts
// reamrc.ts — so the module's task is loaded
modules: { path: './app/modules', autoload: ['routes', 'events', 'scheduler'] },
```

The other way, explicit and independent of where the file sits, is a preload:

```ts
preloads: [() => import('#app/modules/billing/scheduler.js')],
```

Prefer that one when the task has to exist no matter what: the import **is** the
declaration, not an incidental side effect. `ream schedule:list` names whichever
of the two conditions is unmet when it finds nothing.

To keep the scheduler out of a test suite, scope the provider to the
environment in `reamrc.ts`:

```ts
providers: [
  { file: () => import('@c9up/ream/scheduler/provider'), environment: ['web'] },
]
```

The generated test bootstrap boots in `testMode()` — it still serves HTTP, but
the application declares itself as `test`, which is what this list reads.

The service is resolved **at invocation time**, not at registration time, so
every run receives freshly injected dependencies.

Static methods, getters and setters are rejected when the decorator runs, not
at first fire.

## Running on more than one instance

By default the scheduler locks nothing. On one instance that is correct. On
two, both fire the same task on the same tick — the daily invoice run goes out
twice, the reminder email arrives twice, and nothing in the logs says so.

`config/scheduler.ts` names the lock that closes that:

```ts
import { defineConfig, locks } from '@c9up/ream/scheduler/config'

export default defineConfig({
  lock: locks.redis({ connection: 'main' }),
})
```

Before firing a task, every instance asks the lock for the task's name; exactly
one gets it, and the others skip that tick — emitting
`schedule.task.skipped` with reason `locked`. The lease is released as soon as
the task returns, so the next tick is free again.

### The backends

| Factory | Reach |
| --- | --- |
| `locks.memory()` | This process only. Two processes each keep their own map, so it bounds nothing across replicas. |
| `locks.redis({ connection })` | Every instance pointed at the same Redis. |

`connection` takes the name of a [`@c9up/quasar`](/en/guides/database/redis)
connection — resolved when the first task fires, not while the config file is
read — or any client answering `set`, `evalsha` and `script` (the release
script runs by digest and is loaded with `SCRIPT LOAD` when Redis lacks it).

`prefix` renames the key namespace (default `ream:schedule:lock:`).

### The lease

```ts
export default defineConfig({
  lock: locks.redis({ connection: 'main' }),
  defaultLockTtlMs: 60_000,
})
```

A lease lasts `defaultLockTtlMs` (one minute by default), and the instance
running the task renews it every half of that while the task runs: a task can
take as long as it needs, and no other instance starts it meanwhile. The
expiry is what recovers the lock from a crash: an instance that dies holding
it stops renewing, and the name frees itself within one `defaultLockTtlMs`.

A renewal can fail — Redis unreachable for longer than half a lease, or a
process frozen past its lease. The lease is then gone, and another instance may
start the task alongside the running one: the scheduler reports
`E_SCHEDULE_LOCK_LOST` to the error reporter. The running task is not stopped.
Its release at the end is then a no-op on Redis, because the lock checks the
lease is still its own before dropping it.

A custom `LockBackend` renews through an optional
`extend(name, ttlMs): Promise<boolean>`, which answers `false` when the lease
is no longer its own. Without it the lease is fixed: set `defaultLockTtlMs`
above the longest a task can run.

## From the command line

```bash
ream schedule:list          # every registered task and its next run
ream schedule:run <name>    # run one now
```

`schedule:run` is an explicit operator action: it bypasses the lock, and runs
even on an instance that would have skipped the tick.

## Observing

A task that throws is written to the application's logger at `error`, with
the task name and the error — or to stderr when no logger is bound. The
scheduler goes on to the next tick either way.

`config/scheduler.ts` can send failures and events elsewhere:

```ts
export default defineConfig({
  // Replaces the logger: the reporter owns the failure.
  errorReporter: (error, { taskName }) => sentry.captureException(error, { tags: { taskName } }),
  // Receives schedule.task.started / completed / failed / skipped.
  eventSink: { emit: (event) => metrics.record(event) },
})
```

Without an `eventSink` no event is emitted. `getStats()` tracks run counts and
durations per task whether or not a sink is wired.
