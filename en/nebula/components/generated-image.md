# Generated Image

An image the model produced, shown in the conversation. It takes the base64 bytes and the media type the AI SDK returns, or a URL, and shows them through nebula's [Image](/en/nebula/components/image). While the model draws, a placeholder of the same size holds the place; if it fails, the error takes the image's place.

The size is the one asked of the model. It is the image's `width` and `height`, and the placeholder's: a [Skeleton](/en/nebula/components/skeleton) box with the same classes, and a [Shimmer](/en/nebula/components/shimmer) that says what is happening. Nothing moves when the image arrives.

The props follow Vercel's AI Elements (Apache License 2.0), where the element is called `Image`. nebula already has an `Image`, so this one is `GeneratedImage`.

```sh
ream nebula:add generated-image
```

Organism · `organisms/GeneratedImage.ts` · [image](/en/nebula/components/image) · [skeleton](/en/nebula/components/skeleton) · [shimmer](/en/nebula/components/shimmer)

## Usage

<Demo name="generated-image" :min-height="460" />

```ts
import { html, signal } from '@c9up/aurora'
import { GeneratedImage, Message, MessageContent } from '@c9up/nebula'

// What the AI SDK's generateImage returned: { base64, mediaType }.
const image = signal<{ base64: string; mediaType: string } | undefined>(undefined)
const pending = signal(true)
const failure = signal<string | undefined>(undefined)

Message({
  children: MessageContent({
    children: GeneratedImage({
      base64: () => image()?.base64,
      mediaType: () => image()?.mediaType,
      alt: 'A lighthouse on a rock at dusk, its lamp lit over a dark sea',
      width: 256,
      height: 256,
      isGenerating: pending,
      error: failure,
      download: 'lighthouse.svg',
    }),
  }),
})
```

## Examples

### From a URL

When your server stores the image and returns its address, pass `src`. Only an `http:`, `https:` or relative URL is shown. The download is then a link, which opens the image rather than saving it when it lives on another origin.

```ts
GeneratedImage({ src: '/generated/lighthouse.png', alt: 'A lighthouse at dusk', width: 1024, download: true })
```

### An error

A message in `error` replaces the placeholder and the image, and is read as it appears.

```ts
GeneratedImage({ alt: 'A lighthouse at dusk', isGenerating: false, error: 'The model declined this prompt.' })
```

## API

### GeneratedImage

| Prop | Type | Default | Description |
|---|---|---|---|
| `base64` | `Reactive<string \| undefined>` | — | The image's bytes in base64. Wins over `src`. |
| `mediaType` | `Reactive<string \| undefined>` | `"image/png"` | Their type; it must be an `image/` type. |
| `src` | `Reactive<string \| undefined>` | — | A URL instead of the bytes: `http:`, `https:` or relative. |
| `alt` | `Reactive<string>` | — | Required: what the image shows. `""` for a decorative one. |
| `width` | `Reactive<number \| undefined>` | — | The width asked of the model. The placeholder takes `1024` without it. |
| `height` | `Reactive<number \| undefined>` | the width | The height asked of the model. |
| `isGenerating` | `Reactive<boolean>` | `false` | While `true`, the placeholder stands in for the image. |
| `error` | `Reactive<string \| undefined>` | — | Shown and read in place of the image. |
| `download` | `Reactive<boolean \| string \| undefined>` | — | Offers to save the image: `true`, or the file's name. |
| `generatingLabel` | `Reactive<string>` | `"Generating image"` | The status and the placeholder's text. |
| `downloadLabel` | `Reactive<string>` | `"Download"` | The download's text. |
| `imageClass` | `Reactive<string>` | — | Merged with the classes of the image and of the placeholder. |
| `class` | `Reactive<string>` | — | Merged with the root's classes. |

`generatedImageSrc(base64, mediaType)` returns the `data:` URL the component shows, or `undefined` when the bytes are not base64 or the type not an image type.

## Accessibility

`alt` is required: say what the image shows, as you would describe it to someone who cannot see it. The prompt is a good start, but not the same thing.

A polite status, in the page from the start, says "Generating image" while the model draws and goes quiet once the image is there. The placeholder itself is hidden from screen readers. An error is an alert, read as it appears.

The download is a button for base64 bytes, which it saves as a file; it appears once the script runs, as it needs it. For a URL it is a link, there from the start. The placeholder's pulse and shimmer stop under reduced motion.

| Key | Action |
|---|---|
| <kbd>Tab</kbd> | Moves to the download. |
| <kbd>Enter</kbd> | Saves the image. |
