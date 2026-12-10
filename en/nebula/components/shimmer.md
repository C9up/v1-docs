# Shimmer

A line of text with a band of light passing over it: the model is at work, and this is what it is doing. "Thinking", "Searching the web", "Writing the answer". Use it where the wait has words; where it has none, a [Spinner](/en/nebula/components/spinner) says that something is loading.

The text is written once, as plain text. Only the light moves: the band is a gradient clipped to the letters, run by the `shimmer` utility of `nebula.css`. The rows of [Task](/en/nebula/components/task), [Plan](/en/nebula/components/plan) and [Chain of Thought](/en/nebula/components/chain-of-thought) shimmer with the same utility while they run.

The props follow Vercel's AI Elements (Apache License 2.0). Vercel also had a `Loader`, a spinning glyph; it removed it in favour of shadcn's spinner, so nebula has none: use the [Spinner](/en/nebula/components/spinner).

```sh
ream nebula:add shimmer
```

Atom · `atoms/Shimmer.ts` · no dependencies

## Usage

<Demo name="shimmer" :min-height="240" />

```ts
import { html } from '@c9up/aurora'
import { Shimmer } from '@c9up/nebula'

html`<div class="flex min-h-48 w-full max-w-sm flex-col justify-center gap-6 py-6">
  ${Shimmer({ children: 'Thinking about your question...' })}
  ${Shimmer({
    as: 'span',
    duration: 3,
    class: 'text-2xl font-semibold',
    children: 'Generating your itinerary',
  })}
</div>`
```

## Examples

### Speed and width of the light

`duration` is the time of one pass, in seconds. `spread` is the width of the band, in pixels per character of the text: a long text gets a wide band, as in Vercel's.

```ts
Shimmer({ duration: 1, spread: 4, children: 'Searching the web' })
```

### While a step runs

Show the shimmer while the model works, and the plain text once it is done:

```ts
html`${() =>
  searching()
    ? Shimmer({ children: 'Searching the web' })
    : html`<p class="text-muted-foreground">Searched the web</p>`}`
```

## API

### Shimmer

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Reactive<string>` | — | The text. |
| `as` | `"p" \| "span" \| "div"` | `"p"` | The element. |
| `duration` | `Reactive<number>` | `2` | One pass of the light, in seconds. |
| `spread` | `Reactive<number>` | `2` | The band's width, in pixels per character. |
| `class` | `Reactive<string>` | — | Merged with the text's classes. |

The duration and the width are custom properties set once the script runs. Before that, the server's HTML shimmers with the stylesheet's defaults (2 s, a band of three characters and 40px).

## Accessibility

The text is plain text, read once like any other: no live region, so the light passing over it is not announced on each pass. To have a change of step announced, put the shimmer in your own polite region, or say it in a status.

The light stops for users who asked their system to reduce motion (`motion-reduce:shimmer-none`): the text stays, in a plain muted colour.
