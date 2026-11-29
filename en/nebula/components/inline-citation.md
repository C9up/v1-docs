# InlineCitation

A source that sits in the sentence it supports. It is a small button named after the source's host; resting the pointer on it, or focusing it, opens a card with the source's title, what it says, and a link to it.

The card is a [HoverCard](/en/nebula/components/hover-card), the button a [Button](/en/nebula/components/button) in its `secondary` variant and `xs` size. To list the sources after the answer instead, use [Sources](/en/nebula/components/sources).

As in Sources, only an `http:` or `https:` URL becomes a link.

```sh
ream nebula:add inline-citation
```

Organism · `organisms/InlineCitation.ts` · [HoverCard](/en/nebula/components/hover-card), [Button](/en/nebula/components/button), [Sources](/en/nebula/components/sources)

## Usage

<Demo name="inline-citation" :min-height="420" />

```ts
import { html, type TemplateResult } from '@c9up/aurora'
import {
  InlineCitationCard,
  InlineCitationCardBody,
  InlineCitationCardTrigger,
  InlineCitationSource,
} from '@c9up/nebula'

const sources = {
  streaming: {
    url: 'https://nextjs.org/docs/app/getting-started/linking-and-navigating#streaming',
    title: 'Linking and Navigating',
    description: 'How the App Router streams a route to the browser.',
  },
  suspense: {
    url: 'https://react.dev/reference/react/Suspense',
    title: '<Suspense>',
    description: 'Display a fallback until its children have finished loading.',
  },
  serverComponents: {
    url: 'https://react.dev/reference/rsc/server-components',
    title: 'Server Components',
    description: 'Components that render ahead of time, on the server.',
  },
  loading: {
    url: 'https://nextjs.org/docs/app/api-reference/file-conventions/loading',
    title: 'loading.js',
    description: 'Show an instant loading state for a route segment.',
  },
  chunked: {
    url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Transfer-Encoding',
    title: 'Transfer-Encoding',
    description: 'Send a response as a series of chunks.',
  },
}

const cite = (source: { url: string; title: string; description: string }): TemplateResult =>
  InlineCitationCard({
    children: () => html`
      ${InlineCitationCardTrigger({ sources: [source.url] })}
      ${InlineCitationCardBody({
        children: InlineCitationSource({ title: source.title, description: source.description, url: source.url }),
      })}
    `,
  })

html`<div class="mx-auto flex max-w-sm flex-col gap-3 py-6 text-sm leading-relaxed">
  <p>
    Next.js streams a route in chunks, so the page shows up before every request finishes.
    ${cite(sources.streaming)}
  </p>
  <p>
    Wrap a slow part of the page in a Suspense boundary and React sends the fallback first. When the data resolves,
    the finished HTML streams into the same response and replaces the fallback, with no extra request from the browser.
    ${cite(sources.suspense)}
    Server Components help here, because their code never ships to the browser.
    ${cite(sources.serverComponents)}
  </p>
  <p>
    A loading.tsx file does the same for a whole route segment.
    ${cite(sources.loading)}
    It all runs over chunked transfer encoding, so there is nothing extra to set up.
    ${cite(sources.chunked)}
  </p>
</div>`
```

`InlineCitationCard` goes in `() =>`: the trigger and the body read the card from its context — see [composition](/en/nebula/composition).

## Examples

### Several sources behind one citation

The trigger reads "react.dev +2" when it has three URLs. The carousel parts show one source at a time, with previous and next buttons and an "n/m" index:

```ts
InlineCitationCard({
  children: () => html`
    ${InlineCitationCardTrigger({ sources: cited.map((source) => source.url) })}
    ${InlineCitationCardBody({
      class: 'w-80 gap-0 p-0',
      children: InlineCitationCarousel({
        children: () => html`
          ${InlineCitationCarouselHeader({
            children: html`
              ${InlineCitationCarouselPrev({})}
              ${InlineCitationCarouselNext({})}
              ${InlineCitationCarouselIndex({})}
            `,
          })}
          ${InlineCitationCarouselContent({
            children: cited.map((source) =>
              InlineCitationCarouselItem({ children: InlineCitationSource(source) }),
            ),
          })}
        `,
      }),
    })}
  `,
})
```

### The cited text

`InlineCitation` holds the sentence and its citation; `InlineCitationText` lights up when the pointer is on either. `InlineCitationQuote` quotes the source inside the card:

```ts
InlineCitation({
  children: html`
    ${InlineCitationText({ children: 'The App Router streams a route.' })}
    ${InlineCitationCard({ children: () => html`…` })}
  `,
})
```

## API

### InlineCitationCard

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `Reactive<boolean>` | — | Controlled state. |
| `onOpenChange` | `(open: boolean) => void` | — | Called on every change. |
| `defaultOpen` | `boolean` | `false` | Starting state when uncontrolled. |
| `openDelay` | `number` | `10` | Milliseconds before the card opens. |
| `closeDelay` | `number` | `100` | Milliseconds before it closes once the pointer leaves. |
| `children` | `Parts` | — | The trigger and the body, built in `() =>`. |

### InlineCitationCardTrigger

| Prop | Type | Default | Description |
|---|---|---|---|
| `sources` | `Reactive<readonly string[]>` | `[]` | The cited URLs. The label is the first one's host, then "+N" for the others; "unknown" without a web URL. |
| `children` | `Slot` | — | Replaces the label. |
| `class` | `Reactive<string>` | — | Merged with the button's classes. |

### InlineCitationCardBody

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The card's content. Read once, when the card is built. |
| `class` | `Reactive<string>` | — | Merged with `flex w-64 flex-col gap-1`. |

### InlineCitationSource

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `Reactive<string \| undefined>` | — | The source's name. |
| `description` | `Reactive<string \| undefined>` | — | What it says. |
| `url` | `Reactive<string \| undefined>` | — | The page. Its host is the link's text. Only an `http:` or `https:` URL becomes a link. |
| `newTabLabel` | `string` | `" (opens in a new tab)"` | Read after the link by a screen reader. |
| `children` | `Slot` | — | After the description, before the link. |
| `class` | `Reactive<string>` | — | Merged with the box's classes. |

### InlineCitationCarousel

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | `"Sources"` | What a screen reader calls the pager. |
| `class` | `Reactive<string>` | — | Merged with the region's classes. |
| `children` | `Parts` | — | The header and the content, built in `() =>`. |

### InlineCitationCarouselItem

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `(position: number, count: number) => string` | `"2 of 6"` | The slide's name. |
| `children` | `Slot` | — | One source. |
| `class` | `Reactive<string>` | — | Merged with the slide's classes. |

### InlineCitationCarouselPrev, InlineCitationCarouselNext

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | `"Previous"` / `"Next"` | The button's name. |
| `class` | `Reactive<string>` | — | Merged with the button's classes. |

### InlineCitationCarouselIndex

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | `"2/6"` | Replaces the index. |
| `class` | `Reactive<string>` | — | Merged with the box's classes. |

`InlineCitation`, `InlineCitationText`, `InlineCitationQuote`, `InlineCitationCarouselContent` and `InlineCitationCarouselHeader` take `children` and `class`.

## Accessibility

The trigger is a real button, so the keyboard reaches it: focusing it opens the card as the pointer does. The card is `role="dialog"`, named by the trigger. As with any [HoverCard](/en/nebula/components/hover-card), once the card is open, <kbd>Tab</kbd> from the button moves into it and reaches the source's link; <kbd>Tab</kbd> past the card's last control goes on to the rest of the sentence, and <kbd>Escape</kbd> closes the card and returns to the button.

In the carousel, the pager is a `region` with `aria-roledescription="carousel"`; each source is a `group` named "2 of 6", and the hidden ones are `hidden`, so <kbd>Tab</kbd> through the card meets only the source on show. The index is a polite live region, so a step is announced. When a step reaches either end and disables the button that took it, focus moves to the pager's first usable button, so the card keeps it.

| Key | Action |
|---|---|
| <kbd>Tab</kbd> | From the button, with the card open: enters the card. From the card's last control: goes on after the button. |
| <kbd>Shift</kbd>+<kbd>Tab</kbd> | From the card's first control: back to the button. |
| <kbd>Escape</kbd> | Closes the card and returns to the button. |
| <kbd>ArrowLeft</kbd> / <kbd>ArrowRight</kbd> | In the carousel, shows the previous or the next source. |
