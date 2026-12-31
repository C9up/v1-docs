# TabBar

The main places of an application, at the bottom of a phone screen: an icon, a label and, if there is something to count, a count. Use it for the few destinations a user goes to all the time.

These are links in a navigation, not tabs that switch a panel: each entry goes to a page. For panels on one page, see [Tabs](/en/nebula/components/tabs).

```sh
ream nebula:add tab-bar
```

Organism · `organisms/TabBar.ts` · no dependencies

## Usage

<Demo name="tab-bar" />

```ts
import { html } from '@c9up/aurora'
import { BellIcon, FolderIcon, TabBar, TabBarItem } from '@c9up/nebula'

TabBar({
  class: 'md:hidden',
  children: html`
    ${TabBarItem({ href: '/projects', icon: FolderIcon(), label: 'Projects', active: true })}
    ${TabBarItem({
      href: '/alerts',
      icon: BellIcon(),
      label: 'Alerts',
      count: 3,
      countLabel: (n) => `${n} unread`,
    })}
  `,
})
```

## Examples

### On phones only

The bar is shown at every width. To keep it on phones, add `class: 'md:hidden'`.

### Fixed to the bottom of the screen

```ts
TabBar({ position: 'fixed', children })
```

A fixed bar covers the end of the page: leave room under the content, for example `pb-20`.

### The current page

```ts
TabBarItem({
  href: '/alerts',
  icon: BellIcon(),
  label: 'Alerts',
  active: () => path() === '/alerts',
})
```

The current entry gets `aria-current="page"`, a heavier label and a line above it.

### A count

`count` can follow a signal. At 0, or with no count, nothing is drawn. Above `maxCount` the screen shows `99+`, and a screen reader still hears the real number.

```ts
TabBarItem({
  href: '/alerts',
  icon: BellIcon(),
  label: 'Alerts',
  count: () => unread(),
  countLabel: (n) => (n === 1 ? '1 unread alert' : `${n} unread alerts`),
})
```

Give `countLabel`: without it, a screen reader hears the number alone, with no unit. Use `tone: 'muted'` for a count that asks for nothing, such as a total.

### With Photon

`photon: true` puts `data-photon` on the link, so Photon follows it without a page load.

```ts
TabBarItem({ href: '/alerts', photon: true, icon: BellIcon(), label: 'Alerts' })
```

### Language

```ts
TabBar({
  label: 'Lieux principaux',
  children: TabBarItem({
    href: '/alertes',
    icon: BellIcon(),
    label: 'Alertes',
    count: 3,
    countLabel: (n) => `${n} non lues`,
  }),
})
```

The only word the bar writes itself is the name of the navigation, `label`.

## API

### TabBar

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The `TabBarItem`s. |
| `label` | `Reactive<string>` | `'Main'` | The navigation's accessible name. |
| `position` | `'static' \| 'fixed'` | `'static'` | `'fixed'` pins it to the bottom of the screen. |
| `class` | `Reactive<string>` | — | Merged into the root's classes. |

### TabBarItem

| Prop | Type | Default | Description |
|---|---|---|---|
| `href` | `string` | — | Where the entry goes. Required. |
| `icon` | `Slot` | — | Decorative, hidden from screen readers. Required. |
| `label` | `Reactive<string>` | — | The entry's text. Required. |
| `active` | `Reactive<boolean>` | `false` | This is the current page. |
| `count` | `Reactive<number \| undefined>` | — | The count. Nothing for 0 or `undefined`. |
| `countLabel` | `(count: number) => string` | the number | What a screen reader hears for the count. |
| `maxCount` | `number` | `99` | Above it the screen shows this number and `+`. |
| `tone` | `'primary' \| 'muted'` | `'primary'` | The look of the count. |
| `photon` | `boolean` | `false` | Adds `data-photon` to the link. |
| `onClick` | `(event: MouseEvent) => void` | — | A click on the link. |
| `class` | `Reactive<string>` | — | Merged into the link's classes. |

The parts carry `data-slot`: `tab-bar`, `tab-bar-list`, `tab-bar-item`, `tab-bar-link`, `tab-bar-icon`, `tab-bar-label`, `tab-bar-count`.

## Touch behaviour

Each entry is 56 px high and takes an equal share of the width. A label too long for its share is cut with an ellipsis: keep labels short.

The bar keeps clear of the screen's safe area, such as the home indicator or a notch in landscape. For this, the page's viewport meta needs `viewport-fit=cover`:

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
```

## Accessibility

The bar is a `<nav>` named by `label`, holding a list of links. A screen reader reads the label, then the count: "Alerts 3 unread". The current page is told by `aria-current="page"`, and on screen by weight and a line, not by colour alone.

| Key | Action |
|---|---|
| <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> | Goes to the next / previous link. |
| <kbd>Enter</kbd> | Follows the link. |

The arrow keys do nothing: these are links, not a `tablist`.
