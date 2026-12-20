# Generated Image

Une image produite par le modèle, montrée dans la conversation. Elle prend les octets en base64 et le type de média que renvoie l'AI SDK, ou une URL, et les montre avec l'[Image](/fr/nebula/components/image) de nebula. Pendant que le modèle dessine, un emplacement de la même taille garde la place ; en cas d'échec, l'erreur prend la place de l'image.

La taille est celle demandée au modèle. C'est le `width` et le `height` de l'image, et ceux de l'emplacement : un cadre [Skeleton](/fr/nebula/components/skeleton) aux mêmes classes, et un [Shimmer](/fr/nebula/components/shimmer) qui dit ce qui se passe. Rien ne bouge quand l'image arrive.

Les props suivent les AI Elements de Vercel (licence Apache 2.0), où l'élément s'appelle `Image`. nebula a déjà une `Image`, celle-ci s'appelle donc `GeneratedImage`.

```sh
ream nebula:add generated-image
```

Organisme · `organisms/GeneratedImage.ts` · [image](/fr/nebula/components/image) · [skeleton](/fr/nebula/components/skeleton) · [shimmer](/fr/nebula/components/shimmer)

## Utilisation

<Demo name="generated-image" :min-height="460" />

```ts
import { html, signal } from '@c9up/aurora'
import { GeneratedImage, Message, MessageContent } from '@c9up/nebula'

// Ce qu'a renvoyé generateImage de l'AI SDK : { base64, mediaType }.
const image = signal<{ base64: string; mediaType: string } | undefined>(undefined)
const pending = signal(true)
const failure = signal<string | undefined>(undefined)

Message({
  children: MessageContent({
    children: GeneratedImage({
      base64: () => image()?.base64,
      mediaType: () => image()?.mediaType,
      alt: 'Un phare sur un rocher au crépuscule, sa lampe allumée sur une mer sombre',
      width: 256,
      height: 256,
      isGenerating: pending,
      error: failure,
      download: 'phare.svg',
      generatingLabel: 'Génération de l’image',
      downloadLabel: 'Télécharger',
    }),
  }),
})
```

## Exemples

### Depuis une URL

Quand votre serveur enregistre l'image et renvoie son adresse, passez `src`. Seule une URL `http:`, `https:` ou relative est affichée. Le téléchargement est alors un lien, qui ouvre l'image au lieu de l'enregistrer quand elle se trouve sur une autre origine.

```ts
GeneratedImage({ src: '/generated/phare.png', alt: 'Un phare au crépuscule', width: 1024, download: true })
```

### Une erreur

Un message dans `error` remplace l'emplacement et l'image, et il est lu dès qu'il apparaît.

```ts
GeneratedImage({ alt: 'Un phare au crépuscule', isGenerating: false, error: 'Le modèle a refusé cette demande.' })
```

## API

### GeneratedImage

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `base64` | `Reactive<string \| undefined>` | — | Les octets de l'image en base64. L'emportent sur `src`. |
| `mediaType` | `Reactive<string \| undefined>` | `"image/png"` | Leur type ; il doit être un type `image/`. |
| `src` | `Reactive<string \| undefined>` | — | Une URL à la place des octets : `http:`, `https:` ou relative. |
| `alt` | `Reactive<string>` | — | Obligatoire : ce que montre l'image. `""` pour une image décorative. |
| `width` | `Reactive<number \| undefined>` | — | La largeur demandée au modèle. Sans elle, l'emplacement prend `1024`. |
| `height` | `Reactive<number \| undefined>` | la largeur | La hauteur demandée au modèle. |
| `isGenerating` | `Reactive<boolean>` | `false` | Tant qu'il vaut `true`, l'emplacement tient lieu d'image. |
| `error` | `Reactive<string \| undefined>` | — | Affiché et lu à la place de l'image. |
| `download` | `Reactive<boolean \| string \| undefined>` | — | Propose d'enregistrer l'image : `true`, ou le nom du fichier. |
| `generatingLabel` | `Reactive<string>` | `"Generating image"` | Le texte du statut et de l'emplacement. |
| `downloadLabel` | `Reactive<string>` | `"Download"` | Le texte du téléchargement. |
| `imageClass` | `Reactive<string>` | — | Fusionnée avec les classes de l'image et de l'emplacement. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la racine. |

`generatedImageSrc(base64, mediaType)` renvoie l'URL `data:` que montre le composant, ou `undefined` quand les octets ne sont pas du base64 ou que le type n'est pas un type d'image.

## Accessibilité

`alt` est obligatoire : dites ce que montre l'image, comme vous la décririez à quelqu'un qui ne la voit pas. Le prompt est un bon départ, mais ce n'est pas la même chose.

Un statut poli, présent dans la page dès le départ, dit « Generating image » pendant que le modèle dessine, puis se tait une fois l'image arrivée. L'emplacement lui-même est masqué aux lecteurs d'écran. Une erreur est une alerte, lue dès qu'elle apparaît.

Pour des octets en base64, le téléchargement est un bouton qui les enregistre dans un fichier ; il apparaît une fois le script lancé, car il en a besoin. Pour une URL, c'est un lien, présent dès le départ. La pulsation et le scintillement de l'emplacement s'arrêtent quand les animations sont réduites.

| Touche | Action |
|---|---|
| <kbd>Tab</kbd> | Va au téléchargement. |
| <kbd>Entrée</kbd> | Enregistre l'image. |
