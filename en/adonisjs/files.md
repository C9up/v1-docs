# Files and templates

These packages store files, change images, make PDFs and render templates.

## archive

**Replaces @adonisjs/drive.** Archive writes, reads, lists and deletes files on
a disk. The test uses the local driver, under the app's temporary folder.

Wiring, in `providers/c9up_provider.ts`:

```ts
this.app.container.singleton('c9up.archive', () => {
  return new StorageManager(new LocalDriver(this.app.tmpPath('archive')))
})
```

Usage:

```ts
const disk = await app.container.make('c9up.archive')
await disk.put('docs/hello.txt', 'hello archive')
await disk.exists('docs/hello.txt')                 // true
const bytes = await disk.get('docs/hello.txt')      // a Buffer
const listed = await disk.listAll('docs')
await disk.delete('docs/hello.txt')
```

Limit: the test uses the local driver only. Other drivers are not part of this
check.

## prism

**No AdonisJS counterpart.** Prism changes images (resize, format) with a native
engine, and reads their size.

Wiring, in `providers/c9up_provider.ts`:

```ts
this.app.container.singleton('c9up.prism', () => new Prism())
```

Usage:

```ts
import { isNativeAvailable } from '@c9up/prism'

const prism = await app.container.make('c9up.prism')
const out = await prism.edit(onePixelPng).resize({ width: 8, height: 8 }).toFormat('png')
const meta = prism.inspect(out)   // meta.width === 8, meta.height === 8
```

`isNativeAvailable()` tells you whether the native engine loaded on the current
machine. The test asserts it is true.

## vellum

**No AdonisJS counterpart.** Vellum creates and reads PDF files with a native
engine. It needs no provider.

```ts
import { A4, createBlank, inspect, isNativeAvailable } from '@c9up/vellum'

const pdf = createBlank([A4, A4])
pdf.subarray(0, 5).toString('latin1')   // '%PDF-'
const info = await inspect(pdf)
info.pageCount                           // 2
```

## inker

**Replaces Edge templates.** Inker renders `.inker` files with a native lexer.
HTML is escaped by default.

Wiring, in `providers/c9up_provider.ts`. The root folder is `resources/inker`:

```ts
this.app.container.singleton('c9up.inker', () => {
  return new Templates({ root: this.app.makePath('resources/inker') })
})
```

The template, `resources/inker/invoice.inker`:

```html
<h1>Invoice for {{ customer.name }}</h1>
<p>Total: {{ total }}</p>
<p>{{ note }}</p>
```

Usage:

```ts
const templates = await app.container.make('c9up.inker')
const html = await templates.render('invoice', {
  customer: { name: 'Alice' },
  total: 42,
  note: '<script>x</script>',
})
// <h1>Invoice for Alice</h1>, Total: 42, and the note is escaped
```

Limit: custom tags in Inker are inline only, for now. See the
[list of differences](/en/start/coming-from-adonisjs) for the rest.
