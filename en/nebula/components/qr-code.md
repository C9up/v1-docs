# QrCode

A text to scan with a phone: a link that opens a page on the phone, a code that pairs a device. nebula computes the code itself, so the server draws it too.

```sh
ream nebula:add qr-code
```

Molecule · `molecules/QrCode.ts` · no dependencies

## Usage

<Demo name="qr-code" />

```ts
import { QrCode } from '@c9up/nebula'

QrCode({ value: 'https://example.com', label: 'Open the site on your phone' })
```

## Examples

### Size

The code is 160 px wide by default. Change it with `class`:

```ts
QrCode({ value: url, label: 'Pair a phone', class: 'size-64' })
```

A long text makes more modules, each one smaller. Give it more room so the camera can read it.

### A value that changes

```ts
QrCode({ value: () => pairingUrl(), label: 'Pair a phone' })
```

### Error correction

`level` says how much of the code may be hidden or damaged and still be read. A higher level makes a denser code.

| Level | Recovers about | Most bytes |
|---|---|---|
| `L` | 7 % | 2953 |
| `M` | 15 % | 2331 |
| `Q` | 25 % | 1663 |
| `H` | 30 % | 1273 |

```ts
QrCode({ value: url, label: 'Pair a phone', level: 'Q' })
```

### A text that is too long

The limit is in bytes of UTF-8: an accented letter takes two, an emoji four or more. Past it, `QrCode` throws a `QrTextTooLongError`. Check a text that comes from a user before you give it to the component:

```ts
const tooLong = new TextEncoder().encode(text).length > 2331 // level M
```

The error carries `code` (`E_NEBULA_QR_TEXT_TOO_LONG`), `length`, `limit` and `level`.

### Drawing it yourself

`encodeQr` gives the modules, for a canvas, an image or a printout:

```ts
import { encodeQr } from '@c9up/nebula'

const { size, isDark } = encodeQr('https://example.com', { level: 'M' })
isDark(0, 0) // column, row
```

`size` is the number of modules per side, from 21 to 177. `isDark` is `false` outside the code. Leave a light margin of 4 modules around what you draw.

### Language

```ts
QrCode({ value: url, label: 'Associer un téléphone' })
```

The component writes no word of its own: `label` is the only one.

## API

### QrCode

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `Reactive<string>` | — | What the code says. Required. |
| `label` | `Reactive<string>` | — | The accessible name: what scanning it does. Required. |
| `level` | `Reactive<'L' \| 'M' \| 'Q' \| 'H'>` | `'M'` | Error correction. |
| `class` | `Reactive<string>` | — | Merged into the classes, `size-40` by default. |

The root carries `data-slot="qr-code"`.

### encodeQr

`encodeQr(text, { level? }): QrMatrix`, where `QrMatrix` is `{ size, isDark(x, y) }`. `level` is `'M'` by default.

## Colours

The code is always black on white, with its margin, in the light theme, the dark theme and forced colours. Scanners expect this: do not recolour it.

## Accessibility

An `<svg>` with `role="img"`, named by `label`. A screen reader cannot scan the code: say what it is for in `label`, and if it holds a link or a code to type, also offer it as text beside it.
