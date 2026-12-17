# Decimals and money

This guide covers exact decimals and money with atom:

- Quick Examples
- Decimal API
- Money API
- Context Defaults
- Locale
- Atlas
- Bulk
- Runtime

Status: **Present (TS + Rust N-API/WASM + BigInt fallback)**.

- Package: `@c9up/atom`
- Goal: exact decimal arithmetic for finance, accounting, statistics, and reports.

## Quick Examples

```ts
import {
  Atom,
  Decimal,
  configureAtomContext,
  decimal,
  isNativeAvailable,
  money,
  withAtomContext,
} from '@c9up/atom'

isNativeAvailable() // true when NAPI/WASM loaded, false when using TS fallback

decimal('0.1').plus('0.2').toString() // "0.3"
new Decimal('19.99').times(3).toString() // "59.97"
Atom.sum('1.2', '2.3', '3.5').toString() // "7"
```

Prefer string or bigint inputs for exact business data. Unsafe JS integer
numbers are rejected instead of being rounded silently.

```ts
new Decimal('9007199254740993') // exact
new Decimal(Number.MAX_SAFE_INTEGER + 1) // throws
new Decimal(1e-7).toString() // "0.0000001"
```

## Decimal API

Static helpers:

- `Decimal.from(value)` / `Decimal.parse(value)`
- `Decimal.tryParse(value)` / `Decimal.safeParse(value)`
- `Decimal.isDecimal(value)`
- `Decimal.zero()` / `Decimal.one()`
- `Decimal.fromMinorUnits(value, scale)`
- `Decimal.parseLocale(value, localeOrRosetta?)`

Instance helpers:

- Arithmetic: `plus`, `minus`, `times`, `div`, `mod`, `pow`, `sqrt`
- Comparison: `cmp`, `eq`, `lt`, `lte`, `gt`, `gte`, `between`
- Bounds/sign: `min`, `max`, `clamp`, `abs`, `neg`, sign checks
- Rounding: `trunc`, `floor`, `ceil`, `round`, `toScale`, `toFixed`, `quantize`
- Finance: `toMinorUnits`, `percent`, `applyPercent`, `percentageOf`, `allocate`
- Serialization: `toParts`, `toString`, `toJSON`, `toNumber`, `toLocale`

Aggregates take either one iterable or a list of values, and nothing else — an
argument that is not a decimal is named at the call instead of failing inside
`Decimal`.

```ts
Atom.avg('1', '2', '3').toString() // "2"
Atom.median(['1', '3', '2']).toString() // "2"
Atom.mode('1', '2', '2').map(String) // ["2"]
Atom.mode([]) // []
Atom.stddev('2', '4', '4', '4', '5', '5', '7', '9').toString() // "2"
```

## Money API

`Money` binds an amount to a currency and a scale. It rejects
currency-mismatched operations, and takes its scale from ISO 4217.

```ts
import { Money, money } from '@c9up/atom'

money('19.99', 'EUR').toString() // "19.99 EUR"
Money.fromMinorUnits(1999n, 'USD').toString() // "19.99 USD"

const parts = money('10.00', 'USD').allocate([1, 1, 1])
parts.map((part) => part.toString()) // ["3.34 USD", "3.33 USD", "3.33 USD"]

money('19.99', 'USD').format({ locale: 'en-US' }) // "$19.99"
```

### The scale a currency gets

Two decimals is the answer for most currencies and the fallback for anything
unlisted, but it is not the answer for all of them. Every ISO 4217 exception is
listed, so a currency with no subunit stays whole and a currency with three
keeps all three:

```ts
money('1234', 'ISK').toMinorUnits() // 1234n — the króna has no subunit
money('1234', 'ISK').toString() // "1234 ISK"
money('10.505', 'JOD').toMinorUnits() // 10505n — the dinar has 1000 fils
```

`toMinorUnits()` is what goes into an integer column, so a wrong scale there is
a factor of a hundred, not a rounding difference. Pass `{ scale }` when your
column disagrees with ISO — a fixed-point column with four decimals on a
two-decimal currency, for instance:

```ts
money('19.99', 'EUR', { scale: 4 }).toMinorUnits() // 199900n
```

One entry follows ISO rather than the platform: ISO gives IQD three minor
units, CLDR gives it none. `format()` passes the scale to `Intl` explicitly, so
the value keeps the fils ISO says it has.

`times` and `div` round the result back to the currency's scale on their own —
a multiplied amount of money is still money. `div` rounds once, from the exact
quotient, so the cents never depend on the context's precision. They take one
option, the rounding mode (the context's `quantizeMode`, `half-up`, by
default):

```ts
money('10.00', 'USD').times('1.075').toString()                    // "10.75 USD"
money('10.00', 'USD').times('1.075', { mode: 'half-even' }).toString()
```

They used to declare the whole `MoneyOptions` and forward `mode` alone, so
`{ scale }` and `{ exact }` were accepted and overwritten. Neither is in the
type any more — `MoneyRoundingOptions` is what these two take.

## Context Defaults

Atom has process-local defaults for precision, rounding and size. Explicit
per-call options always win.

```ts
configureAtomContext({ precision: 8, roundMode: 'trunc', quantizeMode: 'half-up' })

decimal('1').div('3').toString() // "0.33333333"

withAtomContext({ precision: 2 }, () => decimal('1').div('8').toString()) // "0.13"
```

| Setting | Default | Used by |
| --- | --- | --- |
| `precision` | `18` | `div`, `sqrt`, a negative `pow`, `avg`, `median`, `stddev` |
| `roundMode` | `'half-up'` | the same, plus `toFixed`, `round` and `toScale` |
| `quantizeMode` | `'half-up'` | `quantize` and `Money` |
| `maxDigits` | `20000` | every value read or produced |
| `maxExponent` | `100` | every scientific literal (`1e-18`) and `number` read |
| `maxScale` | `10000` | every value, precision and scale |

A quotient, a root and a negative power are rounded once, from the exact value,
in `roundMode`; each also takes `{ mode }` per call. `toFixed(2)` rounds the
same way, so `1.999` prints `2.00`.

```ts
decimal('2').div('3', { precision: 2 }).toString() // "0.67"
decimal('2').div('3', { precision: 2, mode: 'trunc' }).toString() // "0.66"
```

`withAtomContext` follows the call it was opened for. On Node an async callback
keeps its options across every `await`, and two concurrent scopes — two
requests — never see each other's. In a browser the scope holds for a
synchronous callback only. `configureAtomContext` inside a scope changes that
scope's options, which end with it. An unknown rounding mode is refused when it
is set.

`maxDigits` bounds the significant digits of any value, as input and as a
result, and refuses a power whose size is predictably past it before computing
it. Every operation re-reads its operands, so a megabyte of digits from a
request would otherwise cost seconds of CPU per call. Lower it where amounts
come from users; raise it (up to a million) for very long exact computations.
More than `10000` fractional digits are refused whatever the bound.

`maxExponent` bounds how far a scientific literal moves the decimal point.
`'1e-9990'` is seven bytes, but it is written out as ten thousand digits, and
every later operation pays for them. The default of `100` covers money and real
measurements; a wider exponent is refused with `E_ATOM_DECIMAL_TOO_LARGE`.
`maxScale` bounds the fractional digits of any value, precision or scale; lower
it (with `precision`) where you only handle amounts. A list of values taken from
a request costs work for each value, so bound its length too.

## Locale

A locale can be named two ways — a tag `Intl` understands, or a Rosetta — and
both answer the same for the same locale. Either one supplies the separators,
the locale's own digits, and how wide its groups are.

```ts
Decimal.parseLocale('1 234,56', 'fr-FR').toString() // "1234.56"
Decimal.parseLocale('١٬٢٣٤٫٥٦', 'ar-EG').toString() // "1234.56"
Decimal.parseLocale('12,34,567', 'hi-IN').toString() // "1234567" — grouped 3-2
Decimal.parseLocale('12,34,567', i18n).toString() // "1234567" — same, via Rosetta

new Decimal('1234.56').toLocale('fr-FR') // "1 234,56" depending on locale spaces
```

Malformed grouping is rejected instead of being stripped silently, against the
grouping of the locale being read — `1,234,567` is well-formed in `en-US` and
malformed in `hi-IN`.

Whitespace is held to the same rule. A locale that groups with a space takes any
of the three a keyboard or `Intl` writes (U+0020, U+00A0, U+202F) and checks the
group sizes, so `1 23,45` is refused in `fr-FR`; in any other locale a space
inside the number is refused. Only the ends are trimmed.

Atom never imports `@c9up/rosetta`: the integration is structural, so anything
exposing `getNumberFormatData()` and `formatNumberString()` works.

## Atlas

`@c9up/atom/atlas` supplies the `prepare` / `consume` callbacks an Atlas column
takes. Atlas stays agnostic; Atom owns the bridge.

```ts
import { Column } from '@c9up/atlas'
import type { Decimal } from '@c9up/atom'
import { decimalColumn } from '@c9up/atom/atlas'

class Invoice {
  @Column(decimalColumn({ scale: 2, nullable: false }))
  declare total: Decimal
}
```

`decimalColumn` hands `@Column` the `type` (`'decimal'`, or `'numeric'` with
`{ columnType }`) and the `nullable` it reads, beside `prepare` and `consume`.

For low-level use, `decimalAtlasAdapter` remains available.

## Bulk

`Atom.bulk` plans a computation in JavaScript and runs the whole of it in one
crossing into the engine.

The reason it exists is the boundary, not the arithmetic. A call into the native
engine costs about 200 ns whatever it carries, and a list of decimal strings
costs about that again for every element in it. A loop that walks a schedule one
operation at a time therefore spends nearly all of its time crossing. A bulk
program crosses once: the values go over as a typed array, which is a pointer
rather than a walk, and the operations go over beside them as bytecode.

```ts
import { Atom } from '@c9up/atom'

const { net, biggest } = Atom.bulk((b) => {
  const gross = b.column(quantities).times(b.column(prices))
  const total = gross.sum()
  return {
    net: total.minus(total.times(b.of('0.0025'))),
    biggest: gross.max(),
  }
})
// → { net: Decimal, biggest: Decimal }
```

Planned values carry `Decimal`'s method names, so moving a hot path into bulk is
a change of where the values come from and nothing else.

### What it is for, and what it is not for

Measured on this package's own benchmark (`pnpm bench:bulk`):

| Work | Bulk | Same work otherwise |
| --- | --- | --- |
| 2 160 dependent operations (a 360-row schedule) | 0.30 ms | 0.81 ms one call per operation · 2.23 ms through `Decimal` |
| `dot` over 200 000 values | 97 ms | 176 ms through `Decimal.dot` |
| `dot` over 200 000 values already held as integers | — | **0.8 ms in a plain `for` loop** |

That last row is the one to read twice. Below roughly three operations per
element, a plain loop over a `BigInt64Array` beats anything that crosses at all,
and no amount of planning changes that. Bulk is for **chains of dependent
operations** — a schedule, a rate solver, a statistic over a column — and not
for a lone sum.

### Columns and values

```ts
const plan = Atom.bulk()              // keep the plan and run it more than once
const quantities = plan.column(rows.map((row) => row.quantity))
const rate = plan.of('0.0725')

plan.run({ total: quantities.sum() })
plan.run({ charged: quantities.sum().times(rate) })
```

A plan takes values in through `column` (decimal values), `minorUnits`
(whole minor units, see below) and `of` (a single value).

Every column in one plan has to be the same length. A program over columns of
different lengths is a caller's bug, and valuing the first few rows would return
a plausible figure for data nobody has.

A column also belongs to the plan that loaded it. `run` refuses a value that
reads a column of another plan with `E_ATOM_BULK_FOREIGN_COLUMN`, even when the
lengths match: load each column on the plan that runs it. A single value from
`of` may be used in any plan.

Columns carry the aggregates: `sum`, `avg`, `min`, `max`, `median`,
`percentile`, `stddev`, `dot`, `at`, `sorted`, and the elementwise `plus`,
`minus`, `times`, `neg`, `abs`. Values carry `plus`, `minus`, `times`, `div`,
`pow`, `sqrt`, `neg`, `abs`, `min`, `max`.

`dot` and `stddev` are fused: the products and the deviations are never
materialised, which measured about four times faster than allocating the
intermediate column.

### Columns already held as minor units

`minorUnits(values, scale)` is the counterpart of `Decimal.fromMinorUnits`:
`minorUnits([1234n, 99n], 2)` is 12.34 and 0.99.

```ts
const { revenue } = Atom.bulk((b) => ({
  revenue: b.minorUnits(invoices.map((invoice) => invoice.totalCents), 2).sum(),
}))
```

It exists because a whole number needs no parsing and no normalising. Measured
on 200 000 values, a column taken in this way costs 3.5 ms against 50 ms for
the same figures written as decimal strings — fourteen times less. Money is usually stored as an
integer of minor units anyway — `Money.toMinorUnits()` is what goes into that
column — so this is the shape the data already has.

Only whole numbers are accepted, as `bigint`, `number` or `string`. A value with
a fractional part is refused rather than rounded: `minorUnits(['12.34'], 2)` is
a caller who meant `column(['12.34'])`, and silently reading it as 12.34 minor
units would be wrong by a factor of a hundred.

Columns of different scales mix freely — the engine raises them to a common
scale rather than rounding either.

### Reading a planned value

A planned value has no string form until the plan has been run:

```ts
const total = plan.column(amounts).sum()
`${total}`          // throws ATOM_BULK_NOT_RUN
plan.run({ total }) // → { total: Decimal }
```

That is deliberate. Without it, a template literal would quietly yield
`[object Object]` and `total + 1` a string, inside a calculation where being
quietly wrong is the worst outcome available.

### Exactness

Bulk runs on 128-bit registers, which is wide enough for a product of two 64-bit
columns and narrow enough to be a single machine instruction. It is not wide
enough for everything.

Every step is checked. A value too wide to lay out, or an overflow part way
through a run, makes the same plan run again on the BigInt executor, which has
no ceiling — the same graph, evaluated with the same helpers `Decimal` uses.

Precisions, rounding modes and exponents are checked when the plan is written,
against the same bounds as `Decimal`, and a division or a root rounds in the
same `mode`. The
fast path is allowed to be too narrow. It is never allowed to be wrong, and the
test suite runs every case on both executors and compares.

## Runtime

Runtime order:

1. Node loads the prebuilt NAPI binary when available.
2. Browser builds load the WASM glue when available.
3. On a phone, the app's bundler takes atom's JSI loader (its `react-native`
   field): the Rust engine through JSI functions that `ream android:*` builds
   and links into the app from atom's `reamNative` declaration and installs as
   `globalThis.__atom` before the app's JS runs — nothing to wire.
4. Unsupported platforms transparently use the TypeScript BigInt fallback (an
   app that did not link the module, too).

On the phone, `bulk.runAsync(outputs)` computes a plan on a worker thread, so a
long one does not freeze the screen; elsewhere it answers `run`'s result
asynchronously. The results are the same.

Every path answers the same: the fallback is a second implementation of the
same contract, held to it by a parity suite that runs both on the same inputs.

Useful package commands:

```bash
pnpm test
pnpm test:napi
pnpm test:coverage
pnpm bench
pnpm build:wasm && node scripts/verify-wasm.mjs
```
