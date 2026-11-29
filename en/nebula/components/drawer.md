# Drawer

A panel from an edge that you can swipe away, from the bottom unless you choose another edge. It is modal like a [Sheet](/en/nebula/components/sheet): a backdrop, focus trapped and returned, page scroll locked, the page behind hidden from assistive technology. On top of that, it has the gesture that makes it feel native on a phone: drag the panel back toward its edge to close it.

It moves like shadcn's drawer. It opens and closes in half a second on the curve iOS sheets use, and the backdrop moves with it. While you drag toward the edge, the panel follows the finger and the backdrop fades. Pulled away from its edge, it resists: the distance is damped. Released past a quarter of its size, or with a flick faster than 0.4 px/ms, it closes from where it is; otherwise it springs back. A drag never starts in a field or on a part marked `data-drawer-no-drag`. On a top or bottom drawer, it also never starts over selected text, in a list scrolled away from its top, in the first half-second after opening, or with a press that first moves away from the edge: those presses belong to the content, and the last one scrolls it. The grab handle is decoration: <kbd>Escape</kbd>, the backdrop and a `DrawerClose` do everything the drag does, because a gesture must never be the only way out of a modal surface.

```sh
ream nebula:add drawer
```

Organism · `organisms/Drawer.ts` · [Dialog](/en/nebula/components/dialog)

## Usage

<Demo name="drawer" :min-height="420" />

```ts
import { html, signal } from '@c9up/aurora'
import {
  Button, buttonVariants, Chart, Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter,
  DrawerHeader, DrawerTitle, DrawerTrigger, MinusIcon, PlusIcon,
} from '@c9up/nebula'

const goals = [400, 300, 200, 300, 200, 278, 189, 239, 300, 200, 278, 189, 349]
const goal = signal(350)
const adjust = (by: number) => () => goal(Math.max(200, Math.min(400, goal() + by)))

Drawer({
  children: () => html`
    ${DrawerTrigger({ class: buttonVariants({ variant: 'outline' }), children: 'Open Drawer' })}
    ${DrawerContent({
      children: () => html`
        <div class="mx-auto w-full max-w-sm">
          ${DrawerHeader({ children: html`
            ${DrawerTitle({ children: 'Move Goal' })}
            ${DrawerDescription({ children: 'Set your daily activity goal.' })}
          ` })}
          <div class="p-4 pb-0">
            <div class="flex items-center justify-center space-x-2">
              ${Button({
                variant: 'outline', size: 'icon', class: 'h-8 w-8 shrink-0 rounded-full',
                label: 'Decrease', disabled: () => goal() <= 200, onClick: adjust(-10),
                children: MinusIcon(),
              })}
              <div class="flex-1 text-center">
                <div class="text-7xl font-bold tracking-tighter">${() => goal()}</div>
                <div class="text-[0.70rem] text-muted-foreground uppercase">Calories/day</div>
              </div>
              ${Button({
                variant: 'outline', size: 'icon', class: 'h-8 w-8 shrink-0 rounded-full',
                label: 'Increase', disabled: () => goal() >= 400, onClick: adjust(10),
                children: PlusIcon(),
              })}
            </div>
            <div class="mt-3 h-[120px]">
              ${Chart({
                type: 'bar',
                label: 'Daily goals',
                categoryKey: 'day',
                data: goals.map((value, day) => ({ day: day + 1, goal: value })),
                series: [{ key: 'goal', label: 'Goal', color: 'var(--chart-1)' }],
                height: 120,
                grid: false,
                valueAxis: false,
                legend: false,
                class: 'aspect-auto h-[120px] w-full',
              })}
            </div>
          </div>
          ${DrawerFooter({ children: html`
            ${Button({ children: 'Submit' })}
            ${DrawerClose({ class: buttonVariants({ variant: 'outline' }), children: 'Cancel' })}
          ` })}
        </div>
      `,
    })}
  `,
})
```

`DrawerHeader` gets a value, not a `() =>`: the title has to be registered when the panel looks for it — see [Dialog](/en/nebula/components/dialog#the-title-is-a-value). There is no corner cross; put a `DrawerClose` in the content.

## Examples

### A scrolling list

A drag that starts on a list would fight the list's own scroll. `disableDrag` turns the gesture off; <kbd>Escape</kbd>, the backdrop and `DrawerClose` still close the drawer. The panel is at most 80% of the viewport high, so a long list scrolls inside it:

```ts
DrawerContent({
  disableDrag: true,
  children: () => html`
    ${DrawerHeader({ children: DrawerTitle({ children: 'Choose a country' }) })}
    <ul class="flex-1 overflow-y-auto px-4">${() => countries().map((country) => html`<li>${country}</li>`)}</ul>
    ${DrawerFooter({ children: DrawerClose({ class: buttonVariants(), children: 'Done' }) })}
  `,
})
```

### Without the handle

```ts
DrawerContent({ showHandle: false, children: () => DrawerTitle({ children: 'Filters' }) })
```

The drag still works without the handle: it starts anywhere on the panel.

### Opened from elsewhere

```ts
import { signal } from '@c9up/aurora'

const actions = signal(false)

Drawer({
  open: actions,
  onOpenChange: actions,
  children: () => DrawerContent({ children: () => DrawerTitle({ children: 'Actions' }) }),
})

actions(true)
```

`onOpenChange` has to write back: the drag, <kbd>Escape</kbd> and the backdrop all close through it.

## API

### Drawer

The state every part reads. Renders no element of its own.

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `Reactive<boolean>` | — | Controlled state. While it reads as anything but `undefined`, it wins. |
| `defaultOpen` | `boolean` | `false` | Starting state when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` | — | Told of every change, controlled or not. |
| `direction` | `'top' \| 'right' \| 'bottom' \| 'left'` | `'bottom'` | The edge the panel comes from, and the one you swipe it back to. |
| `children` | `Parts` | — | The trigger and the content, in a `() =>`. |

### DrawerTrigger

A `<button>` that opens the drawer.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The button's content. |
| `class` | `Reactive<string>` | — | The button's classes — it has none of its own. |

### DrawerContent

The panel, pinned to the drawer's edge. Registers what to render and returns nothing in place.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Parts` | — | The panel's content, in a `() =>`. |
| `showHandle` | `boolean` | `true` | The grab bar at the top of a bottom drawer. Decorative. |
| `disableDrag` | `boolean` | `false` | Turn off drag-to-dismiss — for a drawer holding a scrollable list. |
| `class` | `Reactive<string>` | — | Merged into the panel's classes. Read each time the panel opens. |

### DrawerHeader, DrawerFooter, DrawerTitle, DrawerDescription

`DrawerSectionProps`:

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The content. Pass `DrawerHeader` a value when it holds the title. |
| `class` | `Reactive<string>` | — | Merged into the part's classes. |

`DrawerTitle` is an `<h2>` that names the panel, `DrawerDescription` a `<p>` that describes it. `DrawerHeader` and `DrawerFooter` are padded columns, the footer pushed to the bottom. In a top or bottom drawer, the header is centred below the `md` breakpoint.

### DrawerClose

A `<button>` that closes the drawer, from anywhere inside it.

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The button's content. |
| `class` | `Reactive<string>` | — | The button's classes — it has none of its own. |

### DrawerOverlay

The backdrop, for composing a surface of your own; `DrawerContent` already renders one.

| Prop | Type | Default | Description |
|---|---|---|---|
| `class` | `Reactive<string>` | — | Merged into the backdrop's classes. |

## Accessibility

The panel is `role="dialog"` with `aria-modal="true"`, named by `DrawerTitle` and described by `DrawerDescription`; a missing title logs a warning. The handle is `aria-hidden`. While the drawer is open, the rest of the page is `aria-hidden`, focus is trapped inside, and page scroll is locked. Focus starts on the first focusable element in the panel and returns to the trigger on close, or to whatever had it before when the drawer has no trigger. The trigger carries `aria-haspopup="dialog"`, `aria-expanded` and `data-state`.

| Key | Action |
|---|---|
| <kbd>Enter</kbd> / <kbd>Space</kbd> | On the trigger, opens the drawer. |
| <kbd>Tab</kbd> | Next focusable element in the panel; wraps from the last to the first. |
| <kbd>Shift</kbd> + <kbd>Tab</kbd> | Previous one; wraps from the first to the last. |
| <kbd>Escape</kbd> | Closes the drawer. |
