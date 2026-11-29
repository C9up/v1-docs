# Collapsible

A trigger that shows and hides one panel: "show more", an advanced-settings block, a list that folds away. An [Accordion](/en/nebula/components/accordion) is several of these that know about each other; a collapsible is one, on its own.

As Radix's, the closed panel is not shown: it carries `hidden`, which the server writes too, so it is neither painted, tabbable nor read. Without animation classes it opens and closes at once. With them, it animates as Radix's: the panel measures itself on each toggle, publishes `--radix-collapsible-content-height` and `--radix-collapsible-content-width` through the CSSOM (a strict Content-Security-Policy allows that, not a `style` attribute), and stays shown until the closing animation ends. A panel open at first render shows at once, without the animation. [Trace](/en/nebula/components/trace) uses it this way.

The root and the trigger are deliberately bare — no class of their own, so no layout, border, padding or focus ring — because what they look like depends entirely on where they sit. Style them with `class`.

```sh
ream nebula:add collapsible
```

Molecule · `molecules/Collapsible.ts` · no dependencies

## Usage

<Demo name="collapsible" />

```ts
import { html, signal } from '@c9up/aurora'
import {
  buttonVariants,
  ChevronsUpDownIcon,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@c9up/nebula'

const open = signal(false)

Collapsible({
  open,
  onOpenChange: open,
  class: 'flex w-[350px] flex-col gap-2',
  children: () => html`
    <div class="flex items-center justify-between gap-4 px-4">
      <h4 class="text-sm font-semibold">Order #4189</h4>
      ${CollapsibleTrigger({
        class: buttonVariants({ variant: 'ghost', size: 'icon', class: 'size-8' }),
        children: html`${ChevronsUpDownIcon()}<span class="sr-only">Toggle details</span>`,
      })}
    </div>
    <div class="flex items-center justify-between rounded-md border px-4 py-2 text-sm">
      <span class="text-muted-foreground">Status</span>
      <span class="font-medium">Shipped</span>
    </div>
    ${CollapsibleContent({
      class: 'flex flex-col gap-2',
      children: html`
        <div class="rounded-md border px-4 py-2 text-sm">
          <p class="font-medium">Shipping address</p>
          <p class="text-muted-foreground">100 Market St, San Francisco</p>
        </div>
        <div class="rounded-md border px-4 py-2 text-sm">
          <p class="font-medium">Items</p>
          <p class="text-muted-foreground">2x Studio Headphones</p>
        </div>
      `,
    })}
  `,
})
```

The parts go in `() =>`: they read the open state from `Collapsible`'s context — see [composition](/en/nebula/composition).

## Examples

### Open at first render

```ts
Collapsible({
  defaultOpen: true,
  children: () => html`
    ${CollapsibleTrigger({ children: 'Order details' })}
    ${CollapsibleContent({ children: 'Three items, shipped together.' })}
  `,
})
```

### Controlled

Pass `open` and the app owns the state; the trigger asks for a change through `onOpenChange`. A signal is both, so the panel can be opened from anywhere else in the page:

```ts
import { signal } from '@c9up/aurora'
import { Button } from '@c9up/nebula'

const open = signal(false)

Collapsible({
  open,
  onOpenChange: open,
  children: () => html`
    ${CollapsibleTrigger({ children: 'Advanced settings' })}
    ${CollapsibleContent({ children: 'Proxy, timeouts, retries.' })}
  `,
})

Button({ variant: 'link', children: 'Show advanced settings', onClick: () => open(true) })
```

`open` wins on every read as long as it reads as something other than `undefined`, so a value that only arrives after a load still takes over. `onOpenChange` is called either way, controlled or not.

### A styled trigger

The trigger takes any classes; `buttonVariants` gives it a button's look and its focus ring:

```ts
import { ChevronsUpDownIcon, buttonVariants } from '@c9up/nebula'

Collapsible({
  class: 'flex flex-col gap-2',
  children: () => html`
    <div class="flex items-center justify-between">
      <h4 class="text-sm font-semibold">3 starred repositories</h4>
      ${CollapsibleTrigger({
        class: buttonVariants({ variant: 'ghost', size: 'icon', class: 'size-8' }),
        children: html`${ChevronsUpDownIcon()}<span class="sr-only">Toggle</span>`,
      })}
    </div>
    ${CollapsibleContent({ class: 'flex flex-col gap-2', children: html`
      <div class="rounded-md border px-4 py-2 text-sm">c9up/aurora</div>
      <div class="rounded-md border px-4 py-2 text-sm">c9up/nebula</div>
    ` })}
  `,
})
```

`class` on `CollapsibleContent` lands on the panel itself, so a layout like `flex flex-col gap-2` applies to the children, and a closed panel shows nothing of it.

### Disabled

```ts
Collapsible({
  disabled: () => !user.canSeeBilling(),
  children: () => html`
    ${CollapsibleTrigger({ children: 'Billing history' })}
    ${CollapsibleContent({ children: 'Twelve invoices.' })}
  `,
})
```

A disabled collapsible keeps whatever state it is in: the trigger is disabled and a click changes nothing.

## API

### Collapsible

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `Reactive<boolean>` | — | Controlled state. When it reads as a boolean, it wins over the internal one. |
| `defaultOpen` | `boolean` | `false` | Starting state when uncontrolled. |
| `disabled` | `Reactive<boolean>` | `false` | Disables the trigger and refuses every toggle. |
| `onOpenChange` | `(open: boolean) => void` | — | Called on every toggle, controlled or not. |
| `class` | `Reactive<string>` | — | The root's classes. It has none of its own. |
| `children` | `Parts` | — | The trigger and the content, built in `() =>`. |
| `dataSlot` | `string` | `'collapsible'` | The root's `data-slot`. A part built on it, such as `TraceCollapsible`, renames it. |

### CollapsibleTrigger

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The trigger's content. |
| `class` | `Reactive<string>` | — | The button's classes. It has none of its own. |
| `dataSlot` | `string` | `'collapsible-trigger'` | The button's `data-slot`. |

### CollapsibleContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The panel's content. |
| `class` | `Reactive<string>` | — | The panel's classes. It has none of its own. |
| `dataSlot` | `string` | `'collapsible-content'` | The panel's `data-slot`. |

To animate the panel, give it the `accordion-down` and `accordion-up` keyframes of nebula's stylesheet, as Trace does: `overflow-hidden [--radix-accordion-content-height:var(--radix-collapsible-content-height)] data-open:animate-accordion-down data-closed:animate-accordion-up`.

## Accessibility

The trigger is a native `<button>` with `aria-expanded` and `aria-controls` pointing at the panel; the panel takes no role of its own, as Radix's. A closed panel is `hidden`: out of the tab order and the accessibility tree. `data-state="open"` or `"closed"` is set on the root, the trigger and the panel.

The trigger draws no focus ring of its own: left unstyled, it shows the browser's outline. Give it a ring through `class`, as `buttonVariants` does in the example above.

| Key | Action |
|---|---|
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Opens or closes the panel (the native button's click). |
