# Toast

Short notifications that appear at the bottom of the screen and go away on their own. You mount a `Toaster` once, near the root of the app. Then you call `toast.add(…)` from anywhere: an event handler, a form's error branch, a service. You do not need a reference to the `Toaster`.

The toasts pile up behind the newest one. When the pointer is over them, they spread out and their timers stop. You can swipe a toast down or to the right to close it. This is shadcn's `toast`, built on Base UI's Toast: the same parts, the same methods and the same behaviour.

The stack is drawn by CSS. It reads variables that each toast sets on its element: `--toast-index`, `--toast-height`, `--toast-offset-y` and the swipe distance. nebula sets them through the CSSOM (`element.style.setProperty`), never as a `style` attribute. A strict Content-Security-Policy, with no `'unsafe-inline'`, blocks `style` attributes but not the CSSOM, so the stack still works under it.

```sh
ream nebula:add toast
```

Organism · `organisms/Toast.ts` · [Button](/en/nebula/components/button)

## Usage

<Demo name="toast" :min-height="240" />

```ts
import { Button, Toaster, toast } from '@c9up/nebula'

// Once, in the app's layout.
Toaster({})

// Anywhere.
function showToast(): void {
  const id = toast.add({
    title: 'Event created',
    description: 'Sunday, December 3 at 9:00 AM',
    actionProps: {
      children: 'Undo',
      onClick() {
        toast.close(id)
      },
    },
  })
}

Button({ variant: 'outline', onClick: showToast, children: 'Show Toast' })
```

`toast.add` returns the toast's id. `toast.close(id)` closes that toast.

## Examples

### Types

```ts
toast.add({ description: 'Event has been created.' })
toast.add({ type: 'success', description: 'Event has been created.' })
toast.add({ type: 'info', description: 'Arrive 10 minutes before the event.' })
toast.add({ type: 'warning', description: 'The event cannot start before 8:00 AM.' })
toast.add({ type: 'error', description: 'The event could not be created.', priority: 'high' })
```

The type picks the icon: a check for `success`, an `i` for `info`, a triangle for `warning`, a red octagon for `error`, and a spinner for `loading`. A toast with no type has no icon. Any other string is allowed too: it is written as `data-type` on the toast, so your own classes can use it.

`priority: 'high'` makes a screen reader announce the toast at once. Use it for errors the user must not miss.

### Following a promise

```ts
toast.promise(
  new Promise<{ name: string }>((resolve) => {
    setTimeout(() => resolve({ name: 'Event' }), 2000)
  }),
  {
    loading: 'Creating event…',
    success: (data) => `${data.name} created.`,
    error: 'Could not create event.',
  },
)
```

One toast follows the promise. It shows `loading` first, with a spinner and no timer. When the promise settles, the same toast becomes `success` or `error` and starts its timer.

Each stage is a string, a set of options, or a function of the result. A string becomes the toast's description. `toast.promise` returns a promise that settles like yours, after the toast has changed. If your promise fails, that one fails too, so your own error handling still runs.

### An action

```ts
const id = toast.add({
  title: 'Conversation archived',
  timeout: 10_000,
  actionProps: {
    children: 'Undo',
    onClick() {
      unarchive(conversationId)
      toast.close(id)
    },
  },
})
```

The action is an outline button. Clicking it does not close the toast by itself: close it in `onClick` when that is what you want. Give a toast with an action more time, or `timeout: 0` to keep it until the user closes it.

### Updating and closing

```ts
const id = toast.add({ type: 'loading', title: 'Uploading report.pdf…' })

upload(file).then(
  () => toast.update(id, { type: 'success', title: 'report.pdf uploaded' }),
  () => toast.update(id, { type: 'error', title: 'Upload failed' }),
)
```

`toast.update` changes a toast that is still on screen. It also takes a function of the current toast: `toast.update(id, (current) => ({ … }))`. A `loading` toast has no timer; once it changes to another type, its timer starts.

When you add a toast with an `id` that is already on screen, that toast is updated and its timer starts again. So "you are offline", raised on every failed request, stays one toast:

```ts
toast.add({ id: 'offline', type: 'warning', title: 'You are offline', timeout: 0 })

// Back online.
toast.close('offline')
```

`toast.close()` with no id closes every toast. `onClose` runs when a toast starts to leave. `onRemove` runs once it has left the screen, after its exit animation.

### Timeout and limit

```ts
Toaster({ timeout: 8000, limit: 5 })
```

A toast stays 5 seconds by default; `timeout` changes it for every toast, and each toast can set its own. Three toasts are shown at once by default. Past the `limit`, the oldest ones are hidden and cannot be reached with the keyboard; they come back when a toast in front of them closes.

### Position

```ts
Toaster({ class: 'sm:right-auto sm:left-4' })
```

`class` is added to the viewport, the region the toasts stack in. By default it sits at the bottom right, and across the bottom on a narrow screen. The toasts stack upwards from its bottom edge.

### A manager of your own

```ts
import { Toaster, createToastManager } from '@c9up/nebula'

const editorToasts = createToastManager()

Toaster({ toastManager: editorToasts, label: 'Editor notifications' })

editorToasts.add({ description: 'Draft saved.' })
```

`toast` is the default manager. A `Toaster` listens to one manager only, so a second manager gives a second, separate region.

### Anchored toast

```ts
import { Toaster, createToastManager } from '@c9up/nebula'

const copiedToasts = createToastManager()

Toaster({ toastManager: copiedToasts })

copyButton.addEventListener('click', () => {
  copiedToasts.add({
    description: 'Copied',
    timeout: 1500,
    positionerProps: { anchor: copyButton, sideOffset: 10 },
  })
})
```

<Demo name="toast-anchored" :min-height="120" />

A toast with `positionerProps` is not part of the stack. It sits next to its `anchor`, above it by default, with the same positioning as the popovers: it flips to the other side when its own does not fit, slides along the edge to stay `collisionPadding` (5 px) clear of the screen, and follows the anchor when the page scrolls or resizes. It keeps what any toast has: the `timeout`, `onClose`, `update`, `close` and the exit animation. Without an `anchor`, it sits at the bottom centre.

As in Base UI, give anchored toasts a manager of their own, with their own `Toaster`: in the manager of a stack, an anchored toast counts toward its `limit`, hidden past it like any other, and pauses with it on hover. `side` is `'top'`, `'bottom'`, `'left'`, `'right'`, `'inline-start'` or `'inline-end'`.

### Your own layout

`Toaster` is the provider, the viewport and shadcn's layout. To lay out the toasts yourself, use the parts. `useToastManager` gives the provider's toasts to a component inside it:

```ts
import { component, each, html } from '@c9up/aurora'
import {
  Toast, ToastClose, ToastContent, ToastDescription, ToastProvider,
  ToastTitle, ToastViewport, toast, useToastManager,
} from '@c9up/nebula'

const List = component(() => {
  const { toasts } = useToastManager()
  return html`${each(toasts, (entry) => entry.id, (entry) =>
    Toast({
      toast: entry,
      swipeDirection: 'right',
      children: () => ToastContent({
        children: html`<div class="flex-1">${ToastTitle({})}${ToastDescription({})}</div>${ToastClose({})}`,
      }),
    }),
  )}`
})

ToastProvider({
  toastManager: toast,
  children: () => ToastViewport({ children: List({}) }),
})
```

The parts read the toast from `Toast`, so `Toast`'s `children` is a function. `ToastTitle` and `ToastDescription` show the toast's own title and description unless you give them `children`.

### Server rendering

On the server, a `Toaster` renders an empty viewport. Toasts are shown in the browser only. A toast raised while the page is being built in the browser is kept, and shown once the `Toaster` has mounted. On the server, a toast is never kept: one process renders the pages of every user.

## API

### Toaster

The provider, the viewport and the toasts in shadcn's layout. Mount it once.

| Prop | Type | Default | Description |
|---|---|---|---|
| `toastManager` | `ToastManager` | `toast` | The manager it listens to. |
| `timeout` | `number` | `5000` | Milliseconds a toast stays when it does not set its own `timeout`. Read once. |
| `limit` | `number` | `3` | How many toasts are shown at once. Read once. |
| `label` | `string` | `'Notifications'` | The region's accessible name. |
| `closeLabel` | `string` | `'Close toast'` | The accessible name of each close button. |
| `class` | `Reactive<string>` | — | Merged into the viewport's classes. |
| `children` | `Parts` | — | Content placed inside the provider, in a `() =>`, so it can call `useToastManager`. |

### toast and createToastManager

`toast` is the default manager. `createToastManager()` returns a new one. Both have these methods:

| Method | Returns | Description |
|---|---|---|
| `add(options: ToastManagerAddOptions)` | `string` | Shows a toast and returns its id. An `id` already on screen updates that toast. |
| `update(id: string, updates: ToastUpdate)` | `void` | Changes a toast on screen. `updates` is a set of options or a function of the current toast. |
| `close(id?: string)` | `void` | Closes one toast, or all of them with no id. |
| `promise<Value>(promise: Promise<Value>, options: ToastManagerPromiseOptions<Value>)` | `Promise<Value>` | One toast from `loading` to `success` or `error`. `options` is `{ loading, success, error }`; each is a string (the description), a set of options, or, for `success` and `error`, a function of the result. |

### Toast options

What `add` takes (`ToastManagerAddOptions`). `update` takes the same, all optional, without `id`.

| Option | Type | Default | Description |
|---|---|---|---|
| `id` | `string` | generated | A stable id. Adding under an id already on screen updates that toast. |
| `title` | `Child` | — | The first line, in an `<h2>`. |
| `description` | `Child` | — | The muted line below. |
| `type` | `string` | — | `success`, `info`, `warning`, `error` or `loading` pick an icon; written as `data-type`. A `loading` toast has no timer. |
| `timeout` | `number` | the provider's | Milliseconds before it closes. `0` keeps it until it is closed. |
| `priority` | `'low' \| 'high'` | `'low'` | `high` is announced at once, as an alert. |
| `actionProps` | `{ children?, onClick?, class?, disabled?, label? }` | — | The action button. `children` is its text and `label` its `aria-label`. No `children`, no button. |
| `onClose` | `() => void` | — | Runs when the toast starts to leave. |
| `onRemove` | `() => void` | — | Runs once it has left, after its exit animation. |
| `positionerProps` | `{ anchor?, side?, align?, sideOffset?, alignOffset?, collisionPadding? }` | — | Places the toast next to an element, out of the stack. See [Anchored toast](#anchored-toast) and `ToastPositioner`. |
| `data` | the manager's `Data` | — | Anything you want to read back in your own layout. `createToastManager<Data>()` types it in `add`, `update` and `promise`; `useToastManager<Data>()` types it in `toasts`. Without a type argument it is `any`, as in Base UI. |

### Toast

One toast. Sets the stack's CSS variables on its element and holds `data-starting-style` and `data-ending-style` while it comes in and goes out.

| Prop | Type | Default | Description |
|---|---|---|---|
| `toast` | `Reactive<ToastObject>` | — | The toast to render: a row of `useToastManager().toasts`. |
| `swipeDirection` | `ToastSwipeDirection \| ToastSwipeDirection[]` | `['down', 'right']` | Where a swipe closes it: `'up'`, `'down'`, `'left'`, `'right'`. `[]` turns swiping off. |
| `class` | `Reactive<string>` | — | Merged into the toast's classes. |
| `children` | `Parts` | — | The parts, in a `() =>`. |

It carries `data-type`, `data-expanded` (the stack is spread out), `data-limited` (past the limit), `data-swiping`, `data-swipe-direction`, `data-starting-style` and `data-ending-style`. A swipe does not start on a button, a link, a field or an element with `data-swipe-ignore`.

### ToastPositioner

Places one anchored toast, as Base UI's `Toast.Positioner`. `Toaster` uses it for every toast that has `positionerProps`; use it yourself in your own layout, around a `Toast`. Each prop falls back to the toast's `positionerProps`. The element is `fixed` and placed by script, with `data-side` and `data-align` after a flip.

| Prop | Type | Default | Description |
|---|---|---|---|
| `toast` | `Reactive<ToastObject>` | — | The toast to place. |
| `anchor` | `Element \| null \| (() => Element \| null)` | — | The element to sit next to. None: the bottom centre. |
| `side` | `'top' \| 'bottom' \| 'left' \| 'right' \| 'inline-start' \| 'inline-end'` | `'top'` | The preferred side; it flips when it does not fit. |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | Alignment along that side. |
| `sideOffset` | `number` | `0` | Gap between the anchor and the toast, in px. |
| `alignOffset` | `number` | `0` | Slide along the alignment axis, in px. |
| `collisionPadding` | `number` | `5` | Clearance kept from the screen's edge, in px. |
| `class` | `Reactive<string>` | — | Merged into the positioner's classes. |
| `children` | `Parts` | — | A `Toast`, in a `() =>`. |

Not ported from Base UI: `ToastArrow`, `sticky`, `collisionBoundary`, `collisionAvoidance`, `positionMethod` and `disableAnchorTracking`.

### ToastContent

A row for the toast's content. It measures the toast again whenever the content changes. It carries `data-expanded`, and `data-behind` when the toast is not the front one; shadcn's classes hide the content of the toasts behind until the stack spreads out.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The content. |
| `class` | `Reactive<string>` | — | Merged into the row's classes. |

### ToastTitle, ToastDescription

The title (`<h2>`) and the description (`<p>`). Each one renders nothing when there is no text, and names (`aria-labelledby`) or describes (`aria-describedby`) the toast while it is there.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | the toast's `title` / `description` | Replaces the toast's text. |
| `id` | `string` | generated | The element's id. |
| `class` | `Reactive<string>` | — | Merged into the classes. |

### ToastAction

The action button, an outline `sm` [Button](/en/nebula/components/button). Its text comes from the toast's `actionProps.children`, or from its own `children`. It renders nothing without text, and it does not close the toast.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The text, when the toast's `actionProps` has none. |
| `onClick` | `(event: MouseEvent) => void` | — | Runs after the toast's own `actionProps.onClick`. |
| `disabled` | `Reactive<boolean>` | `false` | Disables the button. |
| `class` | `Reactive<string>` | — | Merged into the button's classes. |

### ToastClose

The close button, a ghost `icon-sm` [Button](/en/nebula/components/button) with a cross.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | a cross | Replaces the cross. |
| `label` | `string` | `'Close toast'` | The accessible name. |
| `disabled` | `Reactive<boolean>` | `false` | Disables the button. |
| `class` | `Reactive<string>` | — | Merged into the button's classes. |

### ToastIcon

shadcn's icon for a type. Renders nothing for a type it does not know.

| Prop | Type | Default | Description |
|---|---|---|---|
| `type` | `Reactive<string \| undefined>` | — | `success`, `info`, `warning`, `error` or `loading`. |

### ToastProvider

Holds the toasts, the timers and the limit. Renders no element of its own.

| Prop | Type | Default | Description |
|---|---|---|---|
| `toastManager` | `ToastManager` | — | The manager it listens to. Without one, only `useToastManager` adds toasts. |
| `timeout` | `number` | `5000` | Milliseconds a toast stays when it does not set its own. Read once. |
| `limit` | `number` | `3` | How many toasts are shown at once. Read once. |
| `children` | `Parts` | — | The viewport and anything that calls `useToastManager`, in a `() =>`. |

### ToastViewport

The region the toasts stack in: fixed at the bottom right, empty on the server. It carries `data-expanded` while the stack is spread out, and sets `--toast-frontmost-height` on itself.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The toasts. |
| `label` | `string` | `'Notifications'` | The region's accessible name. |
| `class` | `Reactive<string>` | — | Merged into the viewport's classes. |

### ToastPortal

Mounts its children at the end of `<body>`, in the browser only. Use it around a `ToastViewport` when a parent with `transform` or `overflow` would clip a fixed element. `Toaster` does not use it, so that its viewport is in the server's markup.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The viewport. |
| `container` | `() => Element \| null` | `document.body` | Where to mount. |

### useToastManager

`useToastManager()` returns the provider's `toasts` (a signal, newest first) and its `add`, `update`, `close` and `promise`. Call it in the setup of a component inside a `ToastProvider` or a `Toaster`.

## Accessibility

The viewport is a `role="region"` named "Notifications", with `aria-live="polite"`. It is in the page before the first toast, so screen readers announce each toast as it arrives. Each toast is a `role="dialog"` (not modal), named by its title and described by its description. A `high` priority toast is a `role="alertdialog"`. It is hidden from screen readers in the stack and announced instead through a hidden `role="alert"`, so it is read at once and only once.

The viewport carries `data-nebula-live`. A modal [Dialog](/en/nebula/components/dialog) hides its siblings from screen readers, but not this region, so a toast raised while a dialog is open is still announced.

The timers stop while the pointer is over the toasts, while the keyboard is in the region, and while the window is in the background. Each timer then goes on with the time it had left. While the stack is collapsed, the close buttons are hidden from screen readers, except the one that has the focus.

| Key | Action |
|---|---|
| <kbd>F6</kbd> | Moves the focus to the region, from anywhere in the page, a text field included, and spreads the stack out. |
| <kbd>Tab</kbd> | From the region, the first toast; then each toast and its buttons. |
| <kbd>Shift</kbd> + <kbd>Tab</kbd> | From the region, back to where the focus was before <kbd>F6</kbd>. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | On the action or the close button, presses it. |
| <kbd>Escape</kbd> | Closes the toast that has the focus. The focus moves to the next toast, or back to where it was. |

The close button reads "Close toast" and the region "Notifications": `closeLabel` and `label` on `Toaster` replace them. See [languages](/en/nebula/languages).
