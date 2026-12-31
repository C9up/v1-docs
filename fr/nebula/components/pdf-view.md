# PdfView

Les pages d'un document en images, demandées à mesure qu'elles approchent de l'écran : un bail, un rapport, un long document numérisé, sur un téléphone comme sur un ordinateur. La place de chaque page est réservée avant que son image arrive : rien ne bouge pendant la lecture.

nebula ne lit pas les fichiers PDF. C'est votre application qui donne la taille de chaque page et, à la demande, l'adresse de son image, fabriquée par exemple sur le serveur. Pour agrandir une image, voir [ImageView](/fr/nebula/components/image-view).

```sh
ream nebula:add pdf-view
```

Organisme · `organisms/PdfView.ts` · [Button](/fr/nebula/components/button)

## Utilisation

<Demo name="pdf-view" :min-height="520" />

```ts
import { PdfView } from '@c9up/nebula'

PdfView({
  label: 'Bail',
  pages: [
    { width: 595, height: 842 },
    { width: 595, height: 842 },
  ],
  loadPage: (index) => `/documents/12/pages/${index}.png`,
})
```

`pages` donne la taille de chaque page, dans n'importe quelle unité : seule la proportion compte. `loadPage` reçoit le numéro de la page, à partir de 0, et rend l'adresse de son image, tout de suite ou sous forme de promesse.

## Exemples

### Aller chercher l'image soi-même

Une page qui s'éloigne de l'écran avant sa réponse est annulée par `signal`, puis redemandée à son retour. Transmettez `signal` à votre requête.

```ts
PdfView({
  label: 'Bail',
  pages,
  loadPage: async (index, { signal }) => {
    const response = await fetch(`/documents/12/pages/${index}`, { signal })
    if (!response.ok) throw new Error(`page ${index}: ${response.status}`)
    return URL.createObjectURL(await response.blob())
  },
})
```

Une promesse rejetée, ou une adresse qui ne donne pas d'image, affiche un message et un bouton « Retry » (à traduire avec `labels`) à la place de la page. Une page qui a reçu son adresse la garde. Une adresse d'objet que vous créez est à révoquer par vous à la fermeture du document.

### Des pages qui arrivent plus tard

`pages` peut être un signal ou une fonction.

```ts
import { signal } from '@c9up/aurora'

const pages = signal<readonly { width: number; height: number }[]>([])

PdfView({
  label: 'Bail',
  pages,
  loadPage: (index) => `/documents/12/pages/${index}.png`,
})

pages(await readSizes())
```

Un nouveau tableau désigne un autre document : toutes les pages repartent de zéro, et les réponses encore en route sont ignorées. Gardez le même tableau tant que le document est le même. Ajouter des pages dans un nouveau tableau recharge toute la liste.

### Dans un panneau qui défile

Le composant fonctionne dans une page qui défile comme dans un bloc qui défile. Ce bloc doit avoir une hauteur limitée : il peut entourer la liste, ou être la liste elle-même par `class`.

```ts
import { html } from '@c9up/aurora'

html`<div class="h-96 overflow-y-auto" tabindex="0" role="region" aria-label="Bail">
  ${PdfView({ label: 'Pages du bail', pages, loadPage })}
</div>`
```

### Jusqu'où anticiper

Par défaut, les pages sont demandées jusqu'à une hauteur visible au-dessus et au-dessous. `margin` prend un pourcentage de cette hauteur, ou une longueur CSS.

```ts
PdfView({ label: 'Bail', pages, loadPage, margin: '200%' })
PdfView({ label: 'Bail', pages, loadPage, margin: '0px' })
```

### La largeur des pages

Une page prend la largeur de la liste. `pageClass` donne les classes de chaque page.

```ts
PdfView({
  label: 'Bail',
  pages,
  loadPage,
  pageClass: 'mx-auto max-w-3xl border',
})
```

### Langue

```ts
PdfView({
  label: 'Bail',
  pages,
  loadPage,
  labels: {
    page: 'Page {page} sur {count}',
    failed: 'Cette page n’a pas pu être affichée.',
    retry: 'Réessayer',
  },
})
```

`{page}` et `{count}` sont remplacés là où ils figurent — voir [langues](/fr/nebula/languages).

## API

### PdfView

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `pages` | `Reactive<readonly PdfViewPage[]>` | — | La taille de chaque page, dans l'ordre. Obligatoire. |
| `loadPage` | `(index: number, options: { signal: AbortSignal }) => string \| Promise<string>` | — | L'adresse de l'image d'une page. Obligatoire. |
| `label` | `Reactive<string>` | — | Le nom accessible de la liste. Obligatoire. |
| `margin` | `string` | `'100%'` | Jusqu'où les pages sont demandées d'avance, au-dessus et au-dessous. |
| `labels` | `Partial<PdfViewLabels>` | anglais | Les mots que le composant écrit lui-même. |
| `class` | `Reactive<string>` | — | Ajoutée aux classes de la liste. |
| `pageClass` | `string` | — | Les classes de chaque page. |

`PdfViewPage` vaut `{ width, height }`.

`PdfViewLabels` et ses valeurs anglaises par défaut :

| Clé | Défaut | Repères |
|---|---|---|
| `page` | `Page {page} of {count}` | `{page}`, `{count}` |
| `failed` | `This page could not be shown.` | — |
| `retry` | `Retry` | — |

## Au doigt

Le composant ne prend aucun geste : le doigt fait défiler comme d'habitude.

## Accessibilité

Les pages forment une liste nommée par `label`. Chaque page est nommée par le texte `page`, qui décrit aussi son image. Un échec est annoncé avec le nom de la page. Le bouton « Réessayer » s'atteint avec <kbd>Tab</kbd> et s'actionne avec <kbd>Entrée</kbd> ou <kbd>Espace</kbd> ; le focus reste ensuite sur la page.

Les images ne sont que des photos du texte : un lecteur d'écran ne peut pas en lire les mots. Proposez le fichier PDF lui-même à côté de la vue.

Si vous placez la vue dans un bloc qui défile, donnez à ce bloc `tabindex="0"` et un nom, pour qu'on puisse le faire défiler au clavier.

## Avant le script

La place de chaque page est là, aux bonnes proportions, sans image. Les pages sont demandées une fois le script lancé.
