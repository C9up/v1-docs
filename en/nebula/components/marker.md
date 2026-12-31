# Marker

An inline annotation in a stream of content — "Yesterday", "3 unread", "Ada joined the conversation", "Context truncated". A line that is *about* the conversation rather than part of it: an icon and its text at the start of the line, or, with `variant: 'separator'`, a label centred between two thin rules.

Its role depends on whether it says something. A bare rule between two days is structure, a `separator`; a label like "Context truncated" is information the reader needs, a `status`, and would be lost if it were announced as a mere boundary. The rules either side are `<span>`s with a background, not an `<hr>`: a horizontal rule cannot sit either side of a label without absolute positioning and a background matched to whatever is behind it, which breaks the moment the surface changes.

```sh
ream nebula:add marker
```

Atom · `atoms/Marker.ts` · no dependencies

## Usage

<Demo name="marker" />

```ts
import { html } from '@c9up/aurora'
import { GitBranchIcon, Marker, SearchIcon, Spinner } from '@c9up/nebula'

html`<div class="flex w-full max-w-sm flex-col gap-8 py-12">
  ${Marker({ icon: GitBranchIcon(), label: 'Switched to a new branch' })}
  ${Marker({ icon: Spinner({}), label: html`<span class="shimmer">Thinking...</span>` })}
  ${Marker({ variant: 'separator', label: 'Conversation compacted' })}
  ${Marker({ icon: SearchIcon(), label: 'Explored 4 files' })}
</div>`
```

## Examples

### A plain rule

```ts
Marker()
```

With no `label`, the marker is a full-width rule and a `separator`.

### Variants and an icon

```ts
import { CheckIcon, Marker } from '@c9up/nebula'

Marker({ label: '3 unread' })                                              // default
Marker({ variant: 'muted', label: 'Ada joined the conversation' })
Marker({ variant: 'destructive', label: 'Context truncated' })
Marker({ icon: CheckIcon(), label: 'Marked as resolved' })
```

An SVG passed as `icon` is sized to 16 px unless it carries its own `size-*` class.

### With rules, centred

```ts
Marker({ variant: 'muted', label: 'Edited', rules: true, align: 'center' })
```

`rules: true` draws a line either side of the label, for a marker that also takes a colour; `align: 'center'` centres it. `variant: 'separator'` does both with its own lines.

### shadcn's markup, as parts

shadcn's examples are written with the same parts, except the one using `asChild`, below:

```ts
import { html } from '@c9up/aurora'
import { GitBranchIcon, Marker, MarkerContent, MarkerIcon } from '@c9up/nebula'

Marker({
  children: html`${MarkerIcon({ children: GitBranchIcon() })}${MarkerContent({ children: 'Switched to a new branch' })}`,
})

Marker({ variant: 'separator', children: MarkerContent({ children: 'Conversation compacted' }) })
```

`icon` and `label` stay: they build the same two parts.

### As a link or a button

shadcn's `marker-link-button` passes `asChild`, which nebula has nowhere. Write the element yourself and give it `markerVariants`, with the two parts inside: the link or the button is then the marker. It carries no role of its own, being a link or a button already.

<Demo name="marker-link-button" />

```ts
import { html } from '@c9up/aurora'
import { GitBranchIcon, MarkerContent, MarkerIcon, RefreshCcwIcon, markerVariants, sonnerToast } from '@c9up/nebula'

html`
  <a href="#links-and-buttons" data-slot="marker" class="${markerVariants()}">
    ${MarkerIcon({ children: GitBranchIcon() })}${MarkerContent({ children: 'View the pull request' })}
  </a>
  <button
    type="button"
    data-slot="marker"
    class="${markerVariants({ class: 'transition-colors hover:text-foreground' })}"
    @click="${() => sonnerToast('You clicked the revert button')}"
  >
    ${MarkerIcon({ children: RefreshCcwIcon() })}${MarkerContent({ children: 'Revert this change' })}
  </button>
`
```

### Between turns

```ts
import { html } from '@c9up/aurora'
import { Marker, Message } from '@c9up/nebula'

html`
  ${Message({ author: 'Ada', children: 'See you tomorrow.' })}
  ${Marker({ variant: 'separator', label: 'Today' })}
  ${Message({ author: 'Ada', children: 'Morning!' })}
`
```

## API

### Marker

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `Child` | — | The annotation. Omit for a plain rule. |
| `icon` | `Child` | — | Drawn before the label. Only shown with a `label`. |
| `children` | `Slot` | — | The parts, `MarkerIcon` and `MarkerContent`, in place of `label` and `icon`. The marker then counts as labelled. |
| `variant` | `Reactive<'default' \| 'muted' \| 'destructive' \| 'separator' \| 'border'>` | `'default'` | A colour: muted text, fainter text, or the destructive colour. Or a layout: `'separator'` draws the rules as pseudo-elements, `'border'` underlines the marker. A layout brings its own lines, so `rules` has no effect with it. |
| `align` | `Reactive<'center' \| 'start'>` | `'start'` | Where the label sits. |
| `rules` | `boolean` | `false` with a `label`, `true` without | Draw a rule either side of the label. |
| `class` | `Reactive<string>` | — | Merged last, so a conflicting utility wins. |
| `role` | `'status' \| 'separator' \| 'none'` | `'status'` with text, else `'separator'` | `'none'` when what holds the marker already says what it is, such as a heading. |
| `contentClass` | `Reactive<string>` | — | On the `MarkerContent` that holds `label`. |
| `dataSlot` | `string` | `'marker'` | The `data-slot`. A component built on the marker renames it. |

`label`, `icon` and `rules` are read once, at setup — a marker whose text changes is built again by the list it lives in.

### MarkerIcon, MarkerContent

The parts, as shadcn writes them: `MarkerIcon` is the `aria-hidden` glyph box, `MarkerContent` the text, centred between the rules of a `separator` marker. Each takes `children?: Slot`, `class?: Reactive<string>` and `dataSlot?: string`.

```ts
Marker({ children: html`${MarkerIcon({ children: BookmarkIcon() })}${MarkerContent({ children: 'Saved' })}` })
```

### markerVariants

`markerVariants({ variant?, align?, class? }): string` — the class list a `Marker` carries.

## Accessibility

With a `label` the marker is `role="status"`; without one it is `role="separator"`. `status` is a polite live region, but one inserted with its text already inside is not announced by every screen reader. A marker that appears later — "Ada joined the conversation" — is announced reliably inside a [MessageScroller](/en/nebula/components/message-scroller), whose log announces what is added to it. The rules are `aria-hidden`. A marker is not interactive and handles no key.
