# Chain of Thought

A summary line that unfolds into the steps an agent took. The summary says what happened, like "Researched in 3 steps". Each step is a line of its own; a step with a detail (a log, search results) unfolds to show it.

It is built on [Trace](/en/nebula/components/trace): the summary is a `TraceCollapsible`, each step a `TraceLine`. The part names and props follow Vercel's AI Elements (Apache-2.0).

```sh
ream nebula:add chain-of-thought
```

Organism · `organisms/ChainOfThought.ts` · [Trace](/en/nebula/components/trace), [Badge](/en/nebula/components/badge)

## Usage

<Demo name="chain-of-thought" :min-height="360" />

```ts
import { html, memo, signal, type TemplateResult } from '@c9up/aurora'
import {
  ArrowUpRightIcon,
  Bubble,
  BubbleContent,
  Button,
  ChainOfThought,
  ChainOfThoughtContent,
  ChainOfThoughtHeader,
  ChainOfThoughtSearchResult,
  ChainOfThoughtSearchResults,
  ChainOfThoughtStep,
  CircleCheckIcon,
  CodeBlock,
  CodeBlockContent,
  GlobeIcon,
  LoaderCircleIcon,
  Message,
  MessageContent,
  Trace,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@c9up/nebula'

const results = [
  { title: 'Image component | nextjs.org', url: 'https://nextjs.org/docs/app/api-reference/components/image' },
  { title: 'Build cache | vercel.com', url: 'https://vercel.com/docs/deployments/troubleshoot-a-build' },
]
const files = ['next.config.ts', 'scripts/optimize-images.ts']

// 0 to 2: that step runs. 3: the answer is written.
const step = signal(3)
const busy = (): boolean => step() < 3
const phase = (at: number) => memo(() => (step() < at ? 'hidden' : step() === at ? 'running' : 'done'))
const phases = [phase(0), phase(1), phase(2)]
// Open while the steps run, unless the reader chose.
const open = signal<boolean | undefined>(undefined)
let timers: ReturnType<typeof setTimeout>[] = []
const replay = (): void => {
  for (const timer of timers) clearTimeout(timer)
  open(undefined)
  step(0)
  timers = [900, 1800, 2700].map((at, index) => setTimeout(() => step(index + 1), at))
}

const titles = [
  ['Reading the build log for dpl_8Kx2', 'Read the build log for dpl_8Kx2'],
  ['Searching the web for next.js image cache key', 'Searched the web for next.js image cache key'],
  ['Searching the code for cacheKey', 'Searched the code for cacheKey'],
]
const details = [
  () =>
    CodeBlock({
      size: 'sm',
      children: CodeBlockContent({ wrap: true, class: 'max-h-64', children: 'install    41s\ncompile    38s\nimages   3m 52s' }),
    }),
  () =>
    Trace({
      children: results.map(
        (result) => html`<a href="${result.url}" target="_blank" rel="noreferrer">${TraceLine({
          children: html`
            ${TraceIcon({ children: GlobeIcon() })}
            ${TraceTitle({ children: html`${result.title}<span class="sr-only"> (opens in a new tab)</span>` })}
            ${TraceIcon({ children: ArrowUpRightIcon() })}
          `,
        })}</a>`,
      ),
    }),
  () =>
    ChainOfThoughtSearchResults({
      children: files.map((file) => ChainOfThoughtSearchResult({ class: 'font-mono', children: file })),
    }),
]

const stepRow = (index: number): TemplateResult | null => {
  const current = phases[index]?.()
  const title = titles[index]
  const detail = details[index]
  if (current === undefined || current === 'hidden' || title === undefined || detail === undefined) return null
  if (current === 'running') {
    return ChainOfThoughtStep({ status: 'active', icon: LoaderCircleIcon({ class: 'animate-spin' }), label: title[0] })
  }
  return ChainOfThoughtStep({ icon: CircleCheckIcon(), label: title[1], defaultOpen: index === 0, children: detail() })
}

html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
  ${Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({
        align: 'end',
        variant: 'muted',
        composed: true,
        children: BubbleContent({ children: 'Why is the checkout deploy so slow?' }),
      }),
    }),
  })}
  ${Message({
    children: MessageContent({
      class: 'gap-4',
      children: html`
        ${ChainOfThought({
          open: () => open() ?? busy(),
          onOpenChange: open,
          children: () => html`
            ${ChainOfThoughtHeader({
              status: () => (busy() ? 'running' : undefined),
              icon: () => (busy() ? LoaderCircleIcon({ class: 'animate-spin' }) : CircleCheckIcon()),
              children: () => (busy() ? 'Researching' : 'Researched in 3 steps'),
            })}
            ${ChainOfThoughtContent({ children: html`${() => stepRow(0)}${() => stepRow(1)}${() => stepRow(2)}` })}
          `,
        })}
        ${() =>
          busy()
            ? null
            : html`<p>Image optimization takes almost four minutes because its cache key includes the commit hash. Key it on the image directory instead.</p>`}
      `,
    }),
  })}
  ${() => (busy() ? null : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: 'Replay' }))}
</div>`
```

`ChainOfThought` goes in `() =>`: its header and content read the open state from it — see [composition](/en/nebula/composition).

## Examples

### Step statuses

Set each step's `status` and write its label in the matching tense.

| Step | `status` | Label |
|---|---|---|
| Running | `'active'` | Searching for … |
| Still to come | `'pending'` | Search for … |
| Done | `'complete'` (default) | Searched for … |
| Failed | `'error'` | Failed to search for … |

```ts
ChainOfThoughtStep({ status: 'error', icon: CircleAlertIcon(), label: 'Failed to read the build log' })
```

### Search results

Give the step the results as children: it unfolds to show them.

```ts
ChainOfThoughtStep({
  icon: GlobeIcon(),
  label: 'Searched the web',
  description: '2 results',
  children: ChainOfThoughtSearchResults({
    children: results.map((result) => ChainOfThoughtSearchResult({ children: new URL(result.url).hostname })),
  }),
})
```

### An image

```ts
ChainOfThoughtStep({
  label: 'Drew the build timeline',
  children: ChainOfThoughtImage({ caption: 'Images take 3m 52s of 4m 51s', children: html`<img src="/timeline.png" alt="Build timeline" />` }),
})
```

## API

### ChainOfThought

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `Reactive<boolean>` | — | Controlled state. Comes with `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Called on every toggle. |
| `defaultOpen` | `boolean` | `false` | Starting state when uncontrolled. |
| `class` | `Reactive<string>` | — | Merged with the Trace's classes. |
| `children` | `Parts` | — | The header and the content, built in `() =>`. |

### ChainOfThoughtHeader

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | `'Chain of Thought'` | The summary. |
| `icon` | `Slot` | sparkles | The glyph before the summary. |
| `status` | `Reactive<'running' \| 'error' \| 'pending' \| undefined>` | — | `running` shimmers the summary, `error` turns it red. |
| `class` | `Reactive<string>` | — | Merged with the button's classes. |

### ChainOfThoughtContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The steps. They sit in a Trace. |
| `class` | `Reactive<string>` | — | On the indented box. |

### ChainOfThoughtStep

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `Slot` | — | What the step did. |
| `description` | `Slot` | — | A detail after the label: a duration, a count. |
| `icon` | `Slot` | a dot | The glyph before the label. |
| `status` | `Reactive<'complete' \| 'active' \| 'pending' \| 'error'>` | `'complete'` | Written to the line's `data-status`: `active` is `running`. |
| `children` | `Slot` | — | What the step produced. Given, the step unfolds to show it. |
| `defaultOpen` | `boolean` | `false` | Whether a step with children starts open. |
| `class` | `Reactive<string>` | — | On the line, or on the step that unfolds. |

### ChainOfThoughtSearchResults, ChainOfThoughtSearchResult

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The results, or one result's text. |
| `class` | `Reactive<string>` | — | Merged with the row's, or the Badge's, classes. |

A result is a secondary [Badge](/en/nebula/components/badge).

### ChainOfThoughtImage

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The image, or a chart. |
| `caption` | `Reactive<string \| undefined>` | — | Written in a `<figcaption>`. |
| `class` | `Reactive<string>` | — | Merged with the `<figure>`'s classes. |

## Accessibility

The summary and each step that unfolds are native `<button>`s with `aria-expanded` and `aria-controls`, as in [Trace](/en/nebula/components/trace). A closed panel is `hidden`. The icons are hidden from screen readers: the labels say what each step did, so write them in full. In a chat, the reply sits in the [MessageScroller](/en/nebula/components/message-scroller)'s log, which tells screen readers that it is being written.

| Key | Action |
|---|---|
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Opens or closes the summary or a step. |
