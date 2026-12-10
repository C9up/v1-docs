# Artifact

A panel for a document the model produced, beside the conversation: a file of code, a draft, a page. A header gives its name, a line under it and its actions; the content scrolls on its own below.

The panel is a region named by its `ArtifactTitle` and described by its `ArtifactDescription`. `ArtifactClose` hides it and gives the focus back to what had it when the panel appeared, such as the button that opened it.

The parts and their props follow Vercel's AI Elements (Apache License 2.0).

```sh
ream nebula:add artifact
```

Organism · `organisms/Artifact.ts` · [button](/en/nebula/components/button) · [tooltip](/en/nebula/components/tooltip)

## Usage

<Demo name="artifact" :min-height="480" />

```ts
import { html, signal } from '@c9up/aurora'
import {
  Artifact,
  ArtifactAction,
  ArtifactActions,
  ArtifactClose,
  ArtifactContent,
  ArtifactDescription,
  ArtifactHeader,
  ArtifactTitle,
  Button,
  CodeBlock,
  CodeBlockContent,
  CodeBlockCopyButton,
  DownloadIcon,
  Message,
  MessageContent,
} from '@c9up/nebula'

const code = `export function shortestPaths(graph: Graph, source: string): Map<string, number> {
  // ...
}`
const open = signal(true)

html`<div class="flex w-full flex-col gap-4 py-6 text-sm lg:flex-row lg:items-start">
  <div class="flex flex-col gap-4 lg:w-60 lg:shrink-0">
    ${Message({
      children: MessageContent({
        class: 'gap-3',
        children: html`
          <p>Here it is, with a priority queue: each node is settled once, at its shortest distance.</p>
          ${Button({ variant: 'outline', size: 'sm', class: 'self-start', disabled: open, onClick: () => open(true), children: 'Open shortest-paths.ts' })}
        `,
      }),
    })}
  </div>
  ${() =>
    open()
      ? Artifact({
          class: 'h-96 flex-1',
          children: () => html`
            ${ArtifactHeader({
              children: html`
                <div class="min-w-0">
                  ${ArtifactTitle({ children: 'shortest-paths.ts' })}
                  ${ArtifactDescription({ children: 'Updated 1 minute ago' })}
                </div>
                ${ArtifactActions({
                  children: html`
                    ${CodeBlockCopyButton({ value: code, variant: 'ghost', size: 'icon-sm', label: 'Copy code' })}
                    ${ArtifactAction({ tooltip: 'Download', icon: DownloadIcon(), onClick: () => download(code) })}
                    ${ArtifactClose({ onClick: () => open(false) })}
                  `,
                })}
              `,
            })}
            ${ArtifactContent({ class: 'p-0', children: CodeBlock({ size: 'sm', class: 'rounded-none border-0', children: CodeBlockContent({ children: code }) }) })}
          `,
        })
      : null}
</div>`
```

The parts go in `() =>`: the title and the description tell `Artifact` their ids through its context. See [composition](/en/nebula/composition).

## Examples

### Where the focus goes back

By default `ArtifactClose` gives the focus back to what had it when the panel appeared. When the panel opens by itself, with nothing focused, say where it goes with `returnFocus`, such as the prompt field:

```ts
Artifact({ returnFocus: () => document.getElementById('prompt'), children: () => html`...` })
```

### Any content

`ArtifactContent` takes any content: a [Code Block](/en/nebula/components/code-block), a [Markdown](/en/nebula/components/markdown) document, a [Web Preview](/en/nebula/components/web-preview).

## API

### Artifact

| Prop | Type | Default | Description |
|---|---|---|---|
| `returnFocus` | `() => HTMLElement \| null \| undefined` | what had the focus | Where `ArtifactClose` sends the focus. |
| `class` | `Reactive<string>` | — | Merged with the panel's classes. |
| `children` | `Parts` | — | The header and the content, built in `() =>`. |

### ArtifactHeader, ArtifactActions, ArtifactContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The title and the actions; the buttons; the document. |
| `class` | `Reactive<string>` | — | Merged with the part's classes. |

### ArtifactTitle, ArtifactDescription

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The panel's name; a line under it, such as when it changed. |
| `class` | `Reactive<string>` | — | Merged with the text's classes. |

### ArtifactAction

| Prop | Type | Default | Description |
|---|---|---|---|
| `tooltip` | `string` | — | The tooltip, and the button's name without `label`. |
| `label` | `Reactive<string>` | the tooltip | The button's name. One of `tooltip` and `label` is required. |
| `icon` | `Slot` | — | The glyph. Wins over `children`. |
| `onClick` | `(event: MouseEvent) => void` | — | Called on a click. |
| `disabled` | `Reactive<boolean>` | — | Disables the button. |
| `variant`, `size` | `ButtonVariants` | `"ghost"`, `"icon-sm"` | As [Button](/en/nebula/components/button). |
| `children` | `Slot` | — | The glyph, without `icon`. |
| `class` | `Reactive<string>` | — | Merged with the button's classes. |

### ArtifactClose

| Prop | Type | Default | Description |
|---|---|---|---|
| `onClick` | `(event: MouseEvent) => void` | — | Hide the panel here; the focus goes back afterwards. |
| `label` | `Reactive<string>` | `"Close"` | The button's name. |
| `variant`, `size` | `ButtonVariants` | `"ghost"`, `"icon-sm"` | As [Button](/en/nebula/components/button). |
| `children` | `Slot` | a cross | In place of the glyph. |
| `class` | `Reactive<string>` | — | Merged with the button's classes. |

## Accessibility

The panel is a `<section>` named by its title and described by its description, so a screen reader lists it among the regions of the page and says what it holds when the reader enters it. It is not a dialog: the rest of the page stays within reach.

Every action is a button with a name: its `label`, or its tooltip's text. The close button is named "Close". Once it has hidden the panel, the focus goes back to what had it when the panel appeared, so a keyboard user is not left at the top of the page. Safari does not focus a button on a click: there, pass `returnFocus`.

| Key | Action |
|---|---|
| <kbd>Tab</kbd> | Moves through the actions, then into the content. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Runs the focused action. |
