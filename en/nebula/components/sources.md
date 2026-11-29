# Sources

The pages an answer used, folded under one line: "Used 3 sources". Opened, each source is a link that opens in a new tab.

It is built on [Trace](/en/nebula/components/trace): `Sources` is a step that unfolds, `SourcesTrigger` its line, `SourcesContent` the list. To cite a source inside a sentence, use [InlineCitation](/en/nebula/components/inline-citation).

A source comes from the model's output, so its URL is not trusted. Only an `http:` or `https:` URL becomes a link; a `javascript:` URL would run in the page on a click.

```sh
ream nebula:add sources
```

Organism · `organisms/Sources.ts` · [Trace](/en/nebula/components/trace)

## Usage

<Demo name="sources" :min-height="360" />

```ts
import { html } from '@c9up/aurora'
import {
  Bubble,
  BubbleContent,
  Message,
  MessageContent,
  Source,
  Sources,
  SourcesContent,
  SourcesTrigger,
} from '@c9up/nebula'

const cited = [
  { url: 'https://docs.astro.build/en/install-and-setup/', title: 'Install Astro | docs.astro.build' },
  { url: 'https://www.npmjs.com/package/create-astro', title: 'create-astro | npmjs.com' },
  { url: 'https://docs.astro.build/en/install-and-setup/', title: 'Install Astro | docs.astro.build' },
  { url: 'https://pnpm.io/cli/create', title: 'pnpm create | pnpm.io' },
]
// The agent cited one page twice: one link per URL.
const unique = cited.filter((source, index) => cited.findIndex((other) => other.url === source.url) === index)

html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
  ${Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({
        align: 'end',
        variant: 'muted',
        composed: true,
        children: BubbleContent({ children: 'How do I start an Astro project with pnpm?' }),
      }),
    }),
  })}
  ${Message({
    children: MessageContent({
      class: 'gap-4',
      children: html`
        <p>Run pnpm create astro@latest and follow the prompts. It scaffolds the project and installs the dependencies.</p>
        ${Sources({
          defaultOpen: true,
          children: () => html`
            ${SourcesTrigger({ count: unique.length })}
            ${SourcesContent({
              children: unique.map((source) => Source({ href: source.url, title: source.title })),
            })}
          `,
        })}
      `,
    }),
  })}
</div>`
```

`Sources` goes in `() =>`: its trigger and its content read the open state from its context — see [composition](/en/nebula/composition).

## Examples

### Your own title

`SourcesTrigger` writes "Used 3 sources" from `count`. Give it children to say something else, in your language for instance:

```ts
SourcesTrigger({ children: '3 sources consultées' })
```

### Without a title

`Source` falls back to the URL's host when it has no `title`:

```ts
Source({ href: 'https://pnpm.io/cli/create' }) // "pnpm.io"
```

## API

### Sources

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `Reactive<boolean>` | — | Controlled state. Requires `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Called on every toggle. |
| `defaultOpen` | `boolean` | `false` | Starting state when uncontrolled. |
| `class` | `Reactive<string>` | — | Merged with the column's classes. |
| `children` | `Parts` | — | The trigger and the content, built in `() =>`. |

### SourcesTrigger

| Prop | Type | Default | Description |
|---|---|---|---|
| `count` | `Reactive<number>` | `0` | How many sources the list holds, for the default title. |
| `children` | `Slot` | "Used 3 sources" | The title. |
| `icon` | `Slot` | a globe | The glyph before the title. |
| `class` | `Reactive<string>` | — | Merged with the trigger's classes. |

### SourcesContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The `Source` links. |
| `class` | `Reactive<string>` | — | On the inner box, which carries the left rule and the indent. |

### Source

| Prop | Type | Default | Description |
|---|---|---|---|
| `href` | `Reactive<string \| undefined>` | — | The page. Only an `http:` or `https:` URL becomes a link. |
| `title` | `Reactive<string \| undefined>` | the URL's host | The page's name. |
| `newTabLabel` | `string` | `" (opens in a new tab)"` | Read after the title by a screen reader. |
| `children` | `Slot` | — | Replaces the line's content: the title and the arrow. |
| `class` | `Reactive<string>` | — | Merged with the link's classes. |

## Accessibility

The trigger is a native `<button>` with `aria-expanded` and `aria-controls`; its title, "Used 3 sources", says what opens before it opens. A closed list is `hidden`. Each source is a plain link: the title is its name, the arrow is hidden from screen readers, and a visually hidden note says it opens a new tab.

| Key | Action |
|---|---|
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Opens or closes the list. |
| <kbd>Tab</kbd> | Moves through the links of an open list. |
