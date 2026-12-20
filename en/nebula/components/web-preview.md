# Web Preview

A page in a frame, with an address bar, navigation buttons and a console that unfolds: the preview of what a model built, or of any page you point it at.

`WebPreview` holds the address. `WebPreviewUrl` loads what is typed on <kbd>Enter</kbd>, `WebPreviewBody` is the frame, and `WebPreviewConsole` lists the lines the page wrote to its console, folded under a bar in a [Collapsible](/en/nebula/components/collapsible).

The parts and their props follow Vercel's AI Elements (Apache License 2.0). The frame's sandbox is stricter than Vercel's, see [Security](#security).

```sh
ream nebula:add web-preview
```

Organism · `organisms/WebPreview.ts` · [button](/en/nebula/components/button) · [input](/en/nebula/components/input) · [tooltip](/en/nebula/components/tooltip) · [collapsible](/en/nebula/components/collapsible)

## Usage

<Demo name="web-preview" :min-height="500" />

```ts
import { html, signal } from '@c9up/aurora'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  RotateCwIcon,
  WebPreview,
  WebPreviewBody,
  WebPreviewConsole,
  type WebPreviewLog,
  WebPreviewNavigation,
  WebPreviewNavigationButton,
  WebPreviewUrl,
} from '@c9up/nebula'

const history = signal<readonly string[]>(['https://example.com/'])
const index = signal(0)
const blank = signal(false)
const url = (): string => history()[index()] ?? ''
const logs = signal<readonly WebPreviewLog[]>([
  { level: 'log', message: 'Page loaded', timestamp: new Date() },
  { level: 'warn', message: 'Image without alt text', timestamp: new Date() },
])

const go = (next: string): void => {
  history([...history().slice(0, index() + 1), next])
  index(history().length - 1)
}
// The frame reloads when its address is taken away and given back.
const reload = (): void => {
  blank(true)
  setTimeout(() => blank(false), 50)
}

html`<div class="flex h-[28rem] w-full py-6">
  ${WebPreview({
    url,
    onUrlChange: go,
    children: () => html`
      ${WebPreviewNavigation({
        children: html`
          ${WebPreviewNavigationButton({ tooltip: 'Back', disabled: () => index() === 0, onClick: () => index(index() - 1), children: ArrowLeftIcon() })}
          ${WebPreviewNavigationButton({ tooltip: 'Forward', disabled: () => index() >= history().length - 1, onClick: () => index(index() + 1), children: ArrowRightIcon() })}
          ${WebPreviewNavigationButton({ tooltip: 'Reload', onClick: reload, children: RotateCwIcon() })}
          ${WebPreviewUrl({})}
        `,
      })}
      ${WebPreviewBody({ src: () => (blank() ? '' : undefined) })}
      ${WebPreviewConsole({ logs })}
    `,
  })}
</div>`
```

The parts go in `() =>`: they read the address from `WebPreview`'s context. See [composition](/en/nebula/composition).

## Examples

### Left to itself

With `defaultUrl` and no `url`, the preview keeps the address itself. `onUrlChange` tells you each address the reader loads.

```ts
WebPreview({
  defaultUrl: 'https://preview.example.com/',
  onUrlChange: (url) => console.info(url),
  children: () => html`
    ${WebPreviewNavigation({ children: WebPreviewUrl({}) })}
    ${WebPreviewBody({})}
  `,
})
```

### While the page builds

`loading` goes over the frame, such as a [Spinner](/en/nebula/components/spinner) while the model writes the page.

```ts
WebPreviewBody({ loading: () => (building() ? html`<div class="absolute inset-0 grid place-items-center bg-background">${Spinner({ label: 'Building the page' })}</div>` : null) })
```

## API

### WebPreview

| Prop | Type | Default | Description |
|---|---|---|---|
| `defaultUrl` | `string` | `""` | The address loaded first. |
| `url` | `Reactive<string \| undefined>` | — | Controlled address. Comes with `onUrlChange`. |
| `onUrlChange` | `(url: string) => void` | — | Called with the address the reader loads. |
| `class` | `Reactive<string>` | — | Merged with the root's classes. |
| `children` | `Parts` | — | The parts, built in `() =>`. |

### WebPreviewNavigation

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The buttons and the address bar. |
| `class` | `Reactive<string>` | — | Merged with the bar's classes. |

### WebPreviewNavigationButton

| Prop | Type | Default | Description |
|---|---|---|---|
| `tooltip` | `string` | — | The tooltip, and the button's name without `label`. |
| `label` | `Reactive<string>` | the tooltip | The button's name. One of `tooltip` and `label` is required. |
| `onClick` | `(event: MouseEvent) => void` | — | Called on a click. |
| `disabled` | `Reactive<boolean>` | — | Such as Back on the first page. |
| `variant`, `size` | `ButtonVariants` | `"ghost"`, `"icon-sm"` | As [Button](/en/nebula/components/button). |
| `children` | `Slot` | — | The glyph. |
| `class` | `Reactive<string>` | — | Merged with the button's classes. |

### WebPreviewUrl

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `Reactive<string>` | the address | Controlled text of the field. |
| `onChange` | `(value: string, event: Event) => void` | — | Called on every keystroke. |
| `onKeyDown` | `(event: KeyboardEvent) => void` | — | Called on every key, after <kbd>Enter</kbd> has loaded the address. |
| `label` | `Reactive<string>` | `"Address"` | The field's name. |
| `placeholder` | `Reactive<string>` | `"Enter URL..."` | The field's placeholder. |
| `invalidMessage` | `Reactive<string>` | `"Enter an http or https address."` | Said when <kbd>Enter</kbd> meets another address. |
| `class` | `Reactive<string>` | — | Merged with the field's classes. |

### WebPreviewBody

| Prop | Type | Default | Description |
|---|---|---|---|
| `src` | `Reactive<string \| undefined>` | the address | A page to load in place of the address. |
| `title` | `Reactive<string>` | `"Preview"` | The frame's name. |
| `sandbox` | `Reactive<string>` | `"allow-scripts"` | The frame's sandbox, exported as `WEB_PREVIEW_SANDBOX`. |
| `allow` | `Reactive<string \| undefined>` | — | The features the frame may use, such as `"clipboard-write"`. |
| `loading` | `Slot` | — | Over the frame. |
| `class` | `Reactive<string>` | — | Merged with the frame's classes. |

### WebPreviewConsole

| Prop | Type | Default | Description |
|---|---|---|---|
| `logs` | `Reactive<readonly WebPreviewLog[]>` | `[]` | The lines, oldest first: `{ level: 'log' \| 'warn' \| 'error', message, timestamp: Date }`. |
| `label` | `Reactive<string>` | `"Console"` | The bar's text, and the log's name. |
| `emptyLabel` | `Reactive<string>` | `"No console output"` | Shown with no lines. |
| `levelLabels` | `Partial<WebPreviewLevelLabels>` | `"Log: "`, `"Warning: "`, `"Error: "` | Read before each line. |
| `formatTime` | `(date: Date) => string` | `toLocaleTimeString()` | A line's time. |
| `defaultOpen` | `boolean` | `false` | Open at first. |
| `onOpenChange` | `(open: boolean) => void` | — | Called on every toggle. |
| `children` | `Slot` | — | After the lines. |
| `class` | `Reactive<string>` | — | Merged with the console's classes. |

The console shows the lines you give it. A page on another origin does not hand its console to the host: collect the lines inside the page you build, and send them to the host with `postMessage`.

## Security

The page in the frame is untrusted: the model wrote it, or the reader typed its address.

- **The sandbox.** By default the frame may run its scripts and nothing else. It has no same origin, so it cannot read the host's cookies, storage or DOM. It cannot send forms, open popups or navigate the host page. Vercel's default also allows `allow-same-origin`, forms, popups and presentation; nebula's does not. `sandbox` replaces the default for a page that needs more, but never put `allow-same-origin` beside `allow-scripts` for a page served from the host's own origin: together they let the page remove its own sandbox.
- **The address.** Only an `http:` or `https:` address is loaded, from the address bar, `url` or `src`. A `javascript:` or `data:` address is refused, and the field says why.
- **What the frame receives.** The frame sends no referrer (`referrerpolicy="no-referrer"`), and nothing of the host page is passed to it.
- **A page the model wrote.** Aurora refuses a binding in `srcdoc`: no escaping makes HTML safe in an attribute that is a whole document. Serve the page at an address, at best on another origin than your app, such as a separate preview domain.

## Accessibility

The frame has a `title`, which screen readers announce as its name. The address bar is a named field of type `url`. When <kbd>Enter</kbd> meets an address that is not `http:` or `https:`, the field is marked `aria-invalid` and a status, linked to it by `aria-describedby`, says why.

The navigation buttons are named by their `label` or their tooltip. The console's bar is a native `<button>` with `aria-expanded`; its lines are a log named "Console", where each new line is read once. Each line starts with its level, written out rather than told by its colour alone, and its time is a `<time>`. The chevron does not turn under reduced motion.

| Key | Action |
|---|---|
| <kbd>Enter</kbd> | In the address bar, loads the address. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | On the console's bar, opens or closes it. |
