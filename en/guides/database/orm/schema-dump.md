# Schema dump and verification

This guide covers dumping, generating and verifying the schema:

- Console commands
- `schema:dump` — serialise the schema
- `schema:generate` — database-first codegen
- Schema verification
- Schema verification

Atlas can serialise a live database's structure to a portable dump, generate
model classes from an existing database, and reconcile your models against the
real schema. All three read the **actual** database via catalog introspection —
Atlas never shells out to `pg_dump`/`mysqldump` (it introspects the connection).

## Console commands

All three ship with the package. Register the loader once and they are
available — `configure()` writes the line:

```ts
// reamrc.ts
commands: [() => import('@c9up/atlas/commands')]
```

They read what they need from `config/database.ts`: `schemaGeneration.outputPath`
for the generated file, `migrations.paths` for the dump's `--prune`, and
`verifySchema.entities` for the models `atlas:check` reconciles (Atlas has no
global entity registry — you list your models).

| Command | What it does |
| --- | --- |
| `schema:dump` | Serialise the schema to a `.sql` dump + `.meta.json` manifest. Flags: `--prune`, `--connection`, `--path`. |
| `schema:generate` | Introspect the database and (re)write `BaseModel` schema classes. Flags: `--connection`, `--compact-output`. |
| `atlas:check` | Reconcile models against the live schema; report drift. Flag: `--warn`. |

For a set the config cannot express — a dump of a second migration source, a
check over models that are not the boot-time ones — the factories are exported
too:

```ts
// commands/atlas-check-legacy.ts
import { schemaCheckCommand } from '@c9up/atlas'
import { LegacyUser } from '#models/legacy_user.js'
export default schemaCheckCommand([LegacyUser])

// reamrc.ts → commands: [
//   () => import('@c9up/atlas/commands'),
//   () => import('./commands/atlas-check-legacy.js'),
// ]
```

## `schema:dump` — serialise the schema

`SchemaDumper` writes two files: a `.sql` dump of every table's DDL plus the
migration bookkeeping rows, and a `.meta.json` manifest describing it. A fresh
database can then be rebuilt from the dump (`migration:run --schema-path`)
instead of replaying the whole migration history — the runner loads the dump,
then applies only the migrations that postdate it.

The DDL is reconstructed **per dialect**:

- **SQLite** — read verbatim from `sqlite_master` (the exact `CREATE` statements).
- **MySQL** — `SHOW CREATE TABLE` (exact DDL, indexes and constraints included).
- **Postgres** — reconstructed from catalog introspection: `CREATE TABLE`
  (columns + primary key) + foreign keys + `CHECK` constraints + indexes, then
  the schema's views and materialized views. **No `pg_dump`.**

### Running it programmatically

```ts
import { SchemaDumper } from '@c9up/atlas'

const dumper = new SchemaDumper(db, { migrationsDir: 'database/migrations' })
await dumper.run()
if (dumper.error) throw dumper.error

console.log(dumper.result?.dumpPath)   // database/schema/default-schema.sql
console.log(dumper.result?.metaPath)   // database/schema/default-schema.meta.json
console.log(dumper.result?.tableCount) // number of CREATE TABLE statements
```

Errors are captured on `.error` rather than thrown, so a CLI can
report cleanly; `.result` holds the output paths on success.

`SchemaDumperOptions`:

| Option | Default | Meaning |
| --- | --- | --- |
| `connectionName` | `"default"` | Logical connection name, used in the default file names. |
| `dumpPath` | — | Explicit SQL dump **file** path (`--path`); wins over `outputDir`/`connectionName`. |
| `outputDir` | `"database/schema"` | Directory for the default `{connection}-schema.sql`. |
| `migrationsDir` | `""` | Migration directory; required for `--prune`. |
| `schemaTableName` | `"ream_migrations"` | Migration bookkeeping table name. |
| `prune` | `false` | After a successful dump, delete every migration file and record their names in the manifest. |
| `generatedAt` | now | Manifest timestamp; pass one for deterministic tests. |

### The manifest

`readSchemaDumpManifest(dumpPath)` reads and validates the sidecar, returning
`undefined` when it is absent and **throwing** on a present-but-malformed one, so
a corrupt dump is caught rather than silently mis-loaded.
`schemaDumpManifestPath(dumpPath)` derives the `.meta.json` path from the `.sql`
path.

```ts
import { readSchemaDumpManifest } from '@c9up/atlas'

const manifest = await readSchemaDumpManifest('database/schema/default-schema.sql')
// { version: 1, connection, dialect, dumpPath, generatedAt,
//   schemaTableName, schemaVersionsTableName, squashedMigrationNames }
```

> `--prune` squashes the migration history into the dump: it deletes every file
> in `migrationsDir` and records their names in `squashedMigrationNames`, so the
> runner can tell a deliberately-squashed migration from a missing file.

## `schema:generate` — database-first codegen

Introspect the live database and write a `schema.ts` with one `BaseModel`
subclass per table. Manual edits to the output
are lost on regeneration.

```ts
import { generateSchemaFile } from '@c9up/atlas'

const count = await generateSchemaFile(db, { outputPath: 'database/schema.ts' })
```

`renderSchemaFile(tables, rules?, compact?)` is the pure renderer behind it
(no DB access) if you already hold introspected columns.

`SchemaGenerateOptions`:

| Option | Meaning |
| --- | --- |
| `outputPath` | File the generated classes are written to (required). |
| `excludeTables` | Extra tables to skip (framework tables are always skipped). |
| `enabled` | `false` disables the command **and** post-migration regeneration. |
| `rulesPaths` | Rule modules that customise how columns are emitted; deep-merged, later paths win. |
| `compact` | Emit a denser file (no blank line between `$columns` and declarations). |
| `schemas` | Postgres only — restrict generation to these schemas. |

Per-column output is customisable through the rule modules named by
`rulesPaths`. Each module default-exports a rules object; atlas deep-merges
them (later paths win). Resolution is most-specific-first:
`tables[table].columns[col]` > `columns[col]` > `types[rawType]`. Each rule can
force the `tsType`, the `decorator`, and the `imports` the generated file needs.

```ts
// database/schema-rules.ts
const rules = {
  columns: {
    status: {
      tsType: 'UserStatus',
      decorator: '@Column()',
      imports: [{ source: '#types/user', namedImports: ['UserStatus'] }],
    },
  },
}
export default rules
```

## Schema verification

`checkSchema` reconciles each model's `@Column` metadata against the **live**
database schema (via `introspectTable`) and reports drift before it bites at
runtime — something pure-JS ORMs structurally cannot do. It is dialect-agnostic;
only `introspectTable` is dialect-aware (SQLite `pragma_table_info`,
Postgres/MySQL `information_schema`).

### Drift kinds

| `kind` | Meaning |
| --- | --- |
| `missing-table` | The model's table does not exist — run your migrations. |
| `missing-in-db` | A model property maps to a non-existent DB column (typo → `did you mean`). |
| `type-mismatch` | A declared `@Column({ type })` clashes with the DB column's type. |
| `missing-in-model` | A `NOT NULL` DB column with no default that no model property maps to — inserts will fail. |

`type-mismatch` is deliberately conservative: only a clear numeric↔text clash is
flagged; storage-dependent types (date/time, binary, blob) are never flagged, so
the check has no false positives.

### Running a check

```ts
import { checkSchema, formatSchemaFindings } from '@c9up/atlas'
import { User } from '#models/user.js'

const findings = await checkSchema([User], db, 'postgres')
console.log(formatSchemaFindings(findings))
```

`SchemaFinding` fields: `entity`, `table`, `kind`, `column`, `detail`, and an
optional `suggestion` (a close DB column name for typo diagnostics). An empty
array means the models and schema agree. `formatSchemaFindings` renders a
didactic diff grouped per table:

```
[atlas:check] 2 schema issue(s) found:

  users (User)
    ✗ eamil: model property `email` maps to column `eamil`, which does not exist — did you mean `email`?
    ✗ created_at: column `created_at` is NOT NULL with no default but no model property maps to it — inserts will fail
```

`runSchemaCheck(entities, db, dialect)` is the CLI body: it runs the check,
prints the report, and returns the process exit code (`0` = match, `1` = drift).
It backs the `atlas:check` command, whose `--warn` flag downgrades drift to
advisory (exit `0`) for a non-blocking CI step.

### Boot guard

`verifySchema` is the boot-time guard: it runs `checkSchema` and either throws
(fail-fast) or warns, then returns the findings. `mode` defaults to `"throw"` —
a schema mismatch is a misconfiguration that should stop the boot before
requests serve stale assumptions.

```ts
import { verifySchema } from '@c9up/atlas'

// fail-fast on boot (default)
await verifySchema([User, Post], db, 'postgres')

// non-blocking — log the drift and continue
await verifySchema([User, Post], db, 'postgres', { mode: 'warn' })
```

## Schema verification

Atlas can reconcile your models against the **live** database schema — something a pure-JS ORM cannot do, because atlas's driver introspects the real database (SQLite via `pragma_table_info`, Postgres/MySQL via `information_schema`). Four kinds of drift are caught **before** they bite at runtime:

- **`missing-table`** — the model's table does not exist (migrations not run);
- **`missing-in-db`** — a model column maps to a non-existent column (typo → `did you mean`);
- **`type-mismatch`** — a declared `@Column({ type })` clashes with the column's type (conservative: only clear numeric↔text clashes, no false positives);
- **`missing-in-model`** — a `NOT NULL` column with no default that no model maps to → inserts will fail.

### Boot-time guard

Enable it in `config/database.ts`. Atlas has no global entity registry by design — list your models.

```typescript
import { defineConfig } from '@c9up/atlas'
import { User } from '#models/user.js'
import { Post } from '#models/post.js'

export default defineConfig({
  // ...connections...
  verifySchema: {
    entities: [User, Post],
    mode: 'throw', // default: fail the boot on drift; 'warn' = non-blocking log
  },
})
```

Didactic output on drift:

```
[atlas:check] 3 schema issue(s) found:

  users (User)
    ✗ emial: model property `emial` maps to column `emial`, which does not exist — did you mean `email`?
    ✗ age: declared `string` but column is `INTEGER`
    ✗ created_at: column `created_at` is NOT NULL with no default but no model property maps to it — inserts will fail
```

### CLI command (`atlas:check`)

Atlas ships a command for Ream's console kernel. List your models in a file under `commands/`.

```typescript
// commands/atlas-check.ts
import { schemaCheckCommand } from '@c9up/atlas'
import { User } from '#models/user.js'
import { Post } from '#models/post.js'
export default schemaCheckCommand([User, Post])
```

The console kernel discovers `commands/` automatically — nothing to declare in
`reamrc.ts`. Then:

```bash
ream atlas:check         # exit 1 on drift — ideal in CI
ream atlas:check --warn  # non-blocking report (exit 0)
ream atlas:check --help  # the command's arguments and flags
```

### Programmatic API

For a CI command / script:

```typescript
import { checkSchema, formatSchemaFindings } from '@c9up/atlas'
import db from '@c9up/atlas/services/db'

const findings = await checkSchema([User, Post], db, 'postgres')
if (findings.length > 0) {
  console.error(formatSchemaFindings(findings))
  process.exit(1)
}
```

`verifySchema(entities, db, dialect, { mode })` wraps `checkSchema` + formatting + throw/warn. `introspectTable(db, dialect, table)` returns a table's real shape (or `null` when absent).
