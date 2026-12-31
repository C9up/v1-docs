# Timeline

Dated events along a line: one node per event, its time beside it, one heading per day, and whatever you like under each title. For a log, the history of an order, the life of a ticket. For steps still to be gone through, see [Stepper](/en/nebula/components/stepper).

```sh
ream nebula:add timeline
```

Molecule · `molecules/Timeline.ts` · [marker](/en/nebula/components/marker)

The parts and their names are those of origin-ui's timeline, with `TimelineTime` for its `TimelineDate` and `TimelineGroup` for a day. It needs no script: the server's page is the final one.

## Usage

<Demo name="timeline" />

```ts
import { html } from '@c9up/aurora'
import {
  Timeline,
  TimelineContent,
  TimelineGroup,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
  TimelineTime,
  TimelineTitle,
} from '@c9up/nebula'

Timeline({
  label: 'Log',
  children: TimelineGroup({
    label: 'Today',
    children: html`
      ${TimelineItem({
        state: 'current',
        children: html`
          ${TimelineIndicator()}
          ${TimelineSeparator()}
          ${TimelineHeader({
            children: html`
              ${TimelineTitle({ children: 'Ada repairs the pump' })}
              ${TimelineTime({ dateTime: '2026-12-20T09:12', children: '09:12' })}
            `,
          })}
          ${TimelineContent({ children: 'Valve replaced.' })}
        `,
      })}
    `,
  }),
})
```

Put `TimelineIndicator`, `TimelineSeparator` and the other parts directly in their `TimelineItem`: the layout and the line count on it. The title and the time go in a `TimelineHeader`. Mind the space or line break between two parts written side by side.

A timeline without days is a list of items:

```ts
Timeline({ children: html`${TimelineItem({ … })}${TimelineItem({ … })}` })
```

## Examples

### States

`state` is written to the item's `data-state`: `completed` (the default), `current`, `upcoming` or `muted`. Each gives the node its own shape — a full dot, a ringed one, a dashed circle, a small one. Pass an accessor to change it.

```ts
const state = signal<TimelineState>('upcoming')

TimelineItem({ state, children: … })
```

Style from it without a condition:

```ts
TimelineContent({ class: 'group-data-[state=muted]/timeline-item:line-through', children: … })
```

### An icon or an avatar as the node

```ts
TimelineIndicator({ children: CheckIcon() })
TimelineIndicator({ children: Avatar({ children: () => AvatarFallback({ children: 'AD' }) }) })
```

The node is hidden from a screen reader: name the author in the title.

### Time under the title, horizontal

```ts
Timeline({ timePosition: 'below', children: … })
Timeline({ orientation: 'horizontal', children: … })
```

Vertically, the times take one column, as wide as the longest of them, across all days. Horizontally, `left` puts the time above the line, each event is `w-48` wide (change it with `class`) and the row scrolls when it does not fit. Horizontally, a time must sit in its header or item, neither of them positioned.

## API

### Timeline

| Prop | Type | Default | Description |
|---|---|---|---|
| `orientation` | `Reactive<'vertical' \| 'horizontal'>` | `'vertical'` | A column or a row. |
| `timePosition` | `Reactive<'left' \| 'below'>` | `'left'` | The time beside the line, or under the title. |
| `label` | `Reactive<string>` | — | Names the list. |
| `class` | `Reactive<string>` | — | Merged into its classes. |
| `children` | `Child` | — | Groups or items. |

### TimelineGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `Child` | — | The heading, drawn as a `Marker`. |
| `level` | `number` | `2` | The heading's level. |
| `class` | `Reactive<string>` | — | Merged into its classes. |
| `children` | `Child` | — | The day's items. |

### TimelineItem

| Prop | Type | Default | Description |
|---|---|---|---|
| `state` | `Reactive<'completed' \| 'current' \| 'upcoming' \| 'muted'>` | `'completed'` | Written to `data-state`. |
| `stateLabel` | `Reactive<string>` | `"Upcoming"` when upcoming, else none | Read before the event by a screen reader. |
| `class` | `Reactive<string>` | — | Merged into its classes. |
| `children` | `Child` | — | Its parts. |

### Other parts

| Part | Element | Props |
|---|---|---|
| `TimelineIndicator` | the node | `children` (an icon, an avatar; a dot without), `class` |
| `TimelineSeparator` | the line to the next node | `class` |
| `TimelineHeader` | `div` | `children`, `class` |
| `TimelineTitle` | `h3` | `level` (another heading level), `children`, `class` |
| `TimelineTime` | `time`, tabular digits | `dateTime` (required, the `datetime` attribute), `children`, `class` |
| `TimelineContent` | `div` | `children`, `class` |

## Accessibility

A timeline is an ordered list. With days, each day is an item of it, holding a heading and its own list, named by that heading. The time is a `<time datetime>`. The current event carries `aria-current="true"`; an upcoming one reads "Upcoming" first — translate it with `stateLabel`. The `muted` state has no word of its own: give it a `stateLabel` if the text does not already say it. The line and the nodes are hidden from the reader. A timeline is not interactive and handles no key.
