# Fichiers et modèles

Ces paquets stockent des fichiers, modifient des images, fabriquent des PDF et
rendent des modèles.

## archive

**Remplace @adonisjs/drive.** Archive écrit, lit, liste et supprime des fichiers
sur un disque. Le test utilise le pilote local, dans le dossier temporaire de
l'app.

Branchement, dans `providers/c9up_provider.ts` :

```ts
this.app.container.singleton('c9up.archive', () => {
  return new StorageManager(new LocalDriver(this.app.tmpPath('archive')))
})
```

Usage :

```ts
const disk = await app.container.make('c9up.archive')
await disk.put('docs/hello.txt', 'hello archive')
await disk.exists('docs/hello.txt')                 // true
const bytes = await disk.get('docs/hello.txt')      // un Buffer
const listed = await disk.listAll('docs')
await disk.delete('docs/hello.txt')
```

Limite : le test n'utilise que le pilote local. Les autres pilotes ne sont pas
couverts par cette vérification.

## prism

**Aucun équivalent AdonisJS.** Prism modifie des images (redimensionnement,
format) avec un moteur natif, et lit leur taille.

Branchement, dans `providers/c9up_provider.ts` :

```ts
this.app.container.singleton('c9up.prism', () => new Prism())
```

Usage :

```ts
import { isNativeAvailable } from '@c9up/prism'

const prism = await app.container.make('c9up.prism')
const out = await prism.edit(onePixelPng).resize({ width: 8, height: 8 }).toFormat('png')
const meta = prism.inspect(out)   // meta.width === 8, meta.height === 8
```

`isNativeAvailable()` indique si le moteur natif a été chargé sur la machine. Le
test vérifie qu'il l'est.

## vellum

**Aucun équivalent AdonisJS.** Vellum crée et lit des fichiers PDF avec un moteur
natif. Il n'a pas besoin de provider.

```ts
import { A4, createBlank, inspect, isNativeAvailable } from '@c9up/vellum'

const pdf = createBlank([A4, A4])
pdf.subarray(0, 5).toString('latin1')   // '%PDF-'
const info = await inspect(pdf)
info.pageCount                           // 2
```

## inker

**Remplace les modèles Edge.** Inker rend les fichiers `.inker` avec un analyseur
natif. Le HTML est échappé par défaut.

Branchement, dans `providers/c9up_provider.ts`. Le dossier racine est
`resources/inker` :

```ts
this.app.container.singleton('c9up.inker', () => {
  return new Templates({ root: this.app.makePath('resources/inker') })
})
```

Le modèle, `resources/inker/invoice.inker` :

```html
<h1>Invoice for {{ customer.name }}</h1>
<p>Total: {{ total }}</p>
<p>{{ note }}</p>
```

Usage :

```ts
const templates = await app.container.make('c9up.inker')
const html = await templates.render('invoice', {
  customer: { name: 'Alice' },
  total: 42,
  note: '<script>x</script>',
})
// <h1>Invoice for Alice</h1>, Total: 42, et la note est échappée
```

Limite : les balises personnalisées d'Inker ne sont supportées qu'en ligne, pour
l'instant. Voir la [liste des différences](/fr/start/coming-from-adonisjs) pour le
reste.
