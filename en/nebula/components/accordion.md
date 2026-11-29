# Accordion

A stack of sections, each a header that shows or hides the panel under it. One section open at a time by default, several with `type: 'multiple'`.

Choosing one section means closing the others, so the accordion has to know every section at once. The group owns the set of open values and each item asks whether it is in it — that is what the context carries, and why the items are built inside the accordion's `() =>`. Each item then provides a context of its own, so its trigger and its panel share their ids without the value being repeated on each.

A closed panel carries `hidden`, which the server writes too: it is neither painted, tabbable nor read. It opens and closes with shadcn's `accordion-down` and `accordion-up` animations: before each move the panel measures its height and sets `--radix-accordion-content-height` through the CSSOM, which a strict CSP allows, and it stays shown until the closing animation ends.

```sh
ream nebula:add accordion
```

Molecule · `molecules/Accordion.ts` · no dependencies

## Usage

<Demo name="accordion" />

```ts
import { html } from '@c9up/aurora'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@c9up/nebula'

const questions = [
  {
    value: 'shipping',
    question: 'What are your shipping options?',
    answer: say(
      lang,
      'We offer standard (5-7 days), express (2-3 days), and overnight shipping. Free shipping on international orders.',
      'Nous proposons la livraison standard (5 à 7 jours), express (2 à 3 jours) et en 24 h. Livraison offerte à l’international.',
    ),
  },
  {
    value: 'returns',
    question: 'What is your return policy?',
    answer: say(
      lang,
      'Returns accepted within 30 days. Items must be unused and in original packaging. Refunds processed within 5-7 business days.',
      'Retours acceptés sous 30 jours. Les articles doivent être neufs et dans leur emballage d’origine. Remboursement sous 5 à 7 jours ouvrables.',
    ),
  },
  {
    value: 'support',
    question: 'How can I contact customer support?',
    answer: say(
      lang,
      'Reach us via email, live chat, or phone. We respond within 24 hours during business days.',
      'Écrivez-nous par e-mail, par chat ou par téléphone. Nous répondons sous 24 h les jours ouvrables.',
    ),
  },
]

Accordion({
  type: 'single',
  collapsible: true,
  defaultValue: 'shipping',
  class: 'max-w-lg',
  children: () =>
    questions.map((entry) =>
      AccordionItem({
        value: entry.value,
        children: () => html`
          ${AccordionTrigger({ children: entry.question })}
          ${AccordionContent({ children: entry.answer })}
        `,
      }),
    ),
})
```

Both `Accordion` and `AccordionItem` take their children as `() =>`: each provides a context its parts read — see [composition](/en/nebula/composition).

## Examples

### From data

`faqs` is a signal. The thunk runs once, so the list goes in an accessor inside it: a question added later gets its section, and the items built there still reach the accordion — see [composition](/en/nebula/composition).

```ts
Accordion({
  children: () => html`${() =>
    faqs().map((faq) =>
      AccordionItem({
        value: faq.id,
        children: () => html`
          ${AccordionTrigger({ children: faq.question })}
          ${AccordionContent({ children: faq.answer })}
        `,
      }),
    )}`,
})
```

`value` is the section's key in the open set: keep it stable, an id rather than a position.

### Several open at once

```ts
Accordion({
  type: 'multiple',
  defaultValue: ['shipping', 'returns'],
  onValueChange: (open) => rememberOpen(open),
  children: () => html`
    ${AccordionItem({ value: 'shipping', children: () => html`
      ${AccordionTrigger({ children: 'Shipping' })}
      ${AccordionContent({ children: 'Two to four working days.' })}
    ` })}
    ${AccordionItem({ value: 'returns', children: () => html`
      ${AccordionTrigger({ children: 'Returns' })}
      ${AccordionContent({ children: 'Thirty days, in the original packaging.' })}
    ` })}
  `,
})
```

In `multiple` mode each section opens and closes on its own. `onValueChange` receives the whole open set after every change, in both modes — `[]` when everything is closed.

### Closing every section

A single accordion keeps its open section open: clicking that header changes nothing, and the header says so with `aria-disabled="true"`. `collapsible: true` lets it close, leaving no section open:

```ts
Accordion({
  collapsible: true,
  defaultValue: 'plan',
  children: () => html`
    ${AccordionItem({ value: 'plan', children: () => html`
      ${AccordionTrigger({ children: 'Plan' })}
      ${AccordionContent({ children: 'Pro, billed yearly.' })}
    ` })}
    ${AccordionItem({ value: 'billing', children: () => html`
      ${AccordionTrigger({ children: 'Billing' })}
      ${AccordionContent({ children: 'Next invoice on 1 March.' })}
    ` })}
  `,
})
```

`collapsible` only matters in `'single'` mode: in `'multiple'` mode every section closes on its own.

### Controlled

Pass `value` and the app owns the open set; a click asks for a change through `onValueChange`. A signal holding a string works for a single accordion:

```ts
import { signal } from '@c9up/aurora'

const open = signal('plan')

Accordion({
  value: open,
  onValueChange: (next) => open(next[0] ?? ''),
  children: () => html`…`,
})
```

`value` wins on every read as long as it reads as something other than `undefined`.

### A disabled section

```ts
Accordion({
  children: () => html`
    ${AccordionItem({ value: 'profile', children: () => html`
      ${AccordionTrigger({ children: 'Profile' })}
      ${AccordionContent({ children: 'Name, photo and bio.' })}
    ` })}
    ${AccordionItem({ value: 'export', disabled: true, children: () => html`
      ${AccordionTrigger({ children: 'Export (Pro plan)' })}
      ${AccordionContent({ children: 'CSV and JSON exports.' })}
    ` })}
  `,
})
```

The header stays visible and dimmed; it cannot be clicked and the arrow keys pass over it.

## API

### Accordion

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Parts` | — | The `AccordionItem`s, built in `() =>`. |
| `type` | `'single' \| 'multiple'` | `'single'` | `'single'` closes the open section when another opens. Read once, at setup. |
| `defaultValue` | `string \| readonly string[]` | — | Open at first render: one value, or several for `'multiple'`. Nothing is open without it. |
| `value` | `Reactive<string \| readonly string[] \| undefined>` | — | The open section(s), controlled. Wins over the accordion's own state while it reads as defined. |
| `collapsible` | `boolean` | `false` | In `'single'` mode, whether the open section can be closed, leaving none open. |
| `disabled` | `Reactive<boolean>` | `false` | Disables every section. |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | Which arrows move between headers. |
| `onValueChange` | `(open: readonly string[]) => void` | — | The open set after each change, controlled or not. |
| `class` | `Reactive<string>` | — | Merged into the root's classes. |

### AccordionItem

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | — | The section's stable key, in the open set and in its ARIA ids. |
| `disabled` | `boolean` | `false` | Disables the header. |
| `class` | `Reactive<string>` | — | Merged into the item's classes. |
| `children` | `Parts` | — | The `AccordionTrigger` and `AccordionContent`, built in `() =>`. |

### AccordionTrigger

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The header's text. A chevron is added after it and turns when the section opens. |
| `class` | `Reactive<string>` | — | Merged into the button's classes. |

### AccordionContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The panel's content. |
| `class` | `Reactive<string>` | — | Merged into the inner box that holds the content (`pt-0 pb-2.5`), not the animated panel. |

## Accessibility

Each header is a `<button>` inside an `<h3>`, with `aria-expanded` and `aria-controls` pointing at its panel; the panel is `role="region"` with `aria-labelledby` pointing back at the header. A closed panel is `hidden`: out of the tab order and the accessibility tree. The animation is dropped under `prefers-reduced-motion`. The open header of a single accordion that cannot close carries `aria-disabled="true"`. `data-state="open"` or `"closed"` and `data-orientation` are set on the item, the header and the panel for styling.

Every header is a tab stop, as in Radix, and the arrows also move between them:

| Key | Action |
|---|---|
| <kbd>Tab</kbd> | Next header, then out of the accordion. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Opens or closes the section. |
| <kbd>ArrowDown</kbd> | Next header, wrapping from the last to the first. With `orientation: 'horizontal'`, <kbd>ArrowRight</kbd>, mirrored in right-to-left text. |
| <kbd>ArrowUp</kbd> | Previous header, wrapping from the first to the last. With `orientation: 'horizontal'`, <kbd>ArrowLeft</kbd>. |
| <kbd>Home</kbd> | First header. |
| <kbd>End</kbd> | Last header. |

Disabled headers are skipped.
