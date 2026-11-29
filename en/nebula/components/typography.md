# Typography

Prose styles for the content nebula does not otherwise own: headings, paragraphs, a quote, inline code, a list, and four text sizes. They are shipped as components rather than left as snippets to copy, because they are what keeps a marketing page, a changelog and an empty state reading as one product.

`text-balance` on `H1` and `text-pretty` on `P` and `Lead` do most of the work: they keep a title from ending on a stranded word or two, and a paragraph from ending on a single word.

```sh
ream nebula:add typography
```

Molecule · `molecules/Typography.ts` · no dependencies

## Usage

<Demo name="typography" />

```ts
import { html } from '@c9up/aurora'
import { Blockquote, Empty, H1, H2, H3, Lead, List, P } from '@c9up/nebula'

const cell = 'border px-4 py-2 text-left [&[align=center]]:text-center [&[align=right]]:text-right'
const head = 'border px-4 py-2 text-left font-bold [&[align=center]]:text-center [&[align=right]]:text-right'
const rows = [
  ['Empty', 'Overflowing'],
  ['Modest', 'Satisfied'],
  ['Full', 'Ecstatic'],
]

html`<div>
  ${H1({ children: 'Taxing Laughter: The Joke Tax Chronicles' })}
  ${Lead({
    children: say(
      lang,
      'Once upon a time, in a far-off land, there was a very lazy king who spent all day lounging on his throne. One day, his advisors came to him with a problem: the kingdom was running out of money.',
      'Il était une fois, dans un pays lointain, un roi très paresseux qui passait ses journées vautré sur son trône. Un jour, ses conseillers vinrent lui annoncer un problème : le royaume manquait d’argent.',
    ),
  })}
  ${H2({ children: 'The King’s Plan' })}
  ${P({
    children: html`The king thought long and hard, and finally came up with <a href="#" class="font-medium text-primary underline underline-offset-4">a brilliant plan</a>: he would tax the jokes in the kingdom.`,
  })}
  ${Blockquote({
    children: say(
      lang,
      '“After all,” he said, “everyone enjoys a good joke, so it’s only fair that they should pay for the privilege.”',
      '« Après tout, dit-il, tout le monde aime une bonne blague : il est juste d’en payer le privilège. »',
    ),
  })}
  ${H3({ children: 'The Joke Tax' })}
  ${P({
    children: say(
      lang,
      'The king’s subjects were not amused. They grumbled and complained, but the king was firm:',
      'Les sujets du roi ne rirent pas. Ils grognèrent et se plaignirent, mais le roi resta ferme :',
    ),
  })}
  ${List({
    children: html`
      <li>1st level of puns: 5 gold coins</li>
      <li>2nd level of jokes: 10 gold coins</li>
      <li>3rd level of one-liners : 20 gold coins</li>
    `,
  })}
  ${P({
    children: say(
      lang,
      'As a result, people stopped telling jokes, and the kingdom fell into a gloom. But there was one person who refused to let the king’s foolishness get him down: a court jester named Jokester.',
      'Les gens cessèrent donc de raconter des blagues, et le royaume sombra dans la morosité. Mais quelqu’un refusa de se laisser abattre par la sottise du roi : un bouffon nommé Farceur.',
    ),
  })}
  ${H3({ children: 'Jokester’s Revolt' })}
  ${P({
    children: say(
      lang,
      'Jokester began sneaking into the castle in the middle of the night and leaving jokes all over the place: under the king’s pillow, in his soup, even in the royal toilet. The king was furious, but he couldn’t seem to stop Jokester.',
      'Farceur se mit à entrer au château en pleine nuit et à semer des blagues partout : sous l’oreiller du roi, dans sa soupe, jusque dans les toilettes royales. Le roi était furieux, mais rien n’arrêtait Farceur.',
    ),
  })}
  ${P({
    children: say(
      lang,
      'And then, one day, the people of the kingdom discovered that the jokes left by Jokester were so funny that they couldn’t help but laugh. And once they started laughing, they couldn’t stop.',
      'Puis, un jour, le peuple découvrit que les blagues de Farceur étaient si drôles qu’il ne pouvait s’empêcher de rire. Et une fois lancé, il ne put plus s’arrêter.',
    ),
  })}
  ${H3({ children: 'The People’s Rebellion' })}
  ${P({
    children: say(
      lang,
      'The people of the kingdom, feeling uplifted by the laughter, started to tell jokes and puns again, and soon the entire kingdom was in on the joke.',
      'Porté par les rires, le peuple se remit aux blagues et aux jeux de mots, et bientôt tout le royaume fut dans le coup.',
    ),
  })}
  <div class="my-6 w-full overflow-y-auto">
    <table class="w-full">
      <thead>
        <tr class="m-0 border-t p-0 even:bg-muted">
          <th class="${head}">King’s Treasury</th>
          <th class="${head}">People’s happiness</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map(
          ([treasury, happiness]) => html`<tr class="m-0 border-t p-0 even:bg-muted">
            <td class="${cell}">${treasury}</td>
            <td class="${cell}">${happiness}</td>
          </tr>`,
        )}
      </tbody>
    </table>
  </div>
  ${P({
    children: say(
      lang,
      'The king, seeing how much happier his subjects were, realized the error of his ways and repealed the joke tax. Jokester was declared a hero, and the kingdom lived happily ever after.',
      'Voyant ses sujets bien plus heureux, le roi comprit son erreur et abolit l’impôt sur les blagues. Farceur fut déclaré héros, et le royaume vécut heureux pour toujours.',
    ),
  })}
  ${P({
    children: say(
      lang,
      'The moral of the story is: never underestimate the power of a good laugh and always be careful of bad ideas.',
      'Morale de l’histoire : ne sous-estimez jamais le pouvoir d’un bon rire, et méfiez-vous toujours des mauvaises idées.',
    ),
  })}
</div>`
```

## Examples

### Headings

```ts
import { H1, H2, H3, H4 } from '@c9up/nebula'

H1({ children: 'Release notes' })
H2({ id: 'breaking-changes', children: 'Breaking changes' })
H3({ children: 'Imports' })
H4({ children: 'Resolved at build time' })
```

Every heading carries `scroll-m-20`, so a heading reached through its `id` — `#breaking-changes` — does not land under a sticky header. `H2` draws a rule beneath itself and takes a top margin it drops when it is the first child; `H3` takes a smaller one. `Lead` is spaced like a `P`.

### Body copy

```ts
import { html } from '@c9up/aurora'
import { Blockquote, InlineCode, List, P } from '@c9up/nebula'

html`
  ${P({ children: 'Imports are now resolved when the app is built.' })}
  ${P({ children: html`Run ${InlineCode({ children: 'ream nebula:diff' })} before upgrading.` })}
  ${Blockquote({ children: 'Fewer surprises at runtime, more at build time.' })}
  ${List({ children: html`<li>Faster cold start</li><li>Errors reported at build time</li>` })}
`
```

A `P` that follows something else gets a top margin; the first one does not, so a stack of paragraphs is spaced without a wrapper. `List` is a `<ul>` — its children are your `<li>` elements.

### Sizes of text

```ts
import { Large, Lead, Muted, Small } from '@c9up/nebula'

Lead({ children: 'Everything that changed since 2.3.' })
Large({ children: 'Upgrade required' })
Small({ children: 'Last updated today' })
Muted({ children: 'Applies to every app on 2.x.' })
```

### Following a signal

`children` takes an accessor, like every slot:

```ts
import { html } from '@c9up/aurora'
import { H2, P } from '@c9up/nebula'

html`${() => releases().map((release) => html`
  ${H2({ children: release.version })}
  ${P({ children: release.notes })}
`)}`
```

## API

Every part takes the same props, `TypographyProps`:

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The content. |
| `class` | `Reactive<string>` | — | Merged into the element's classes. |
| `id` | `string` | — | The element's `id`. Not rendered by `InlineCode` and `List`. |

### The parts

| Part | Element | Style |
|---|---|---|
| `H1` | `<h1>` | 4xl, extra-bold, balanced |
| `H2` | `<h2>` | 3xl, semibold, rule beneath, top margin |
| `H3` | `<h3>` | 2xl, semibold, top margin |
| `H4` | `<h4>` | xl, semibold |
| `P` | `<p>` | relaxed leading, pretty wrapping, spaced from what precedes it |
| `Blockquote` | `<blockquote>` | italic, rule on the left |
| `InlineCode` | `<code>` | monospace on a muted ground |
| `List` | `<ul>` | discs, spaced items |
| `Lead` | `<p data-slot="lead">` | xl, muted, pretty wrapping, spaced like `P` |
| `Large` | `<div data-slot="large">` | lg, semibold |
| `Small` | `<div data-slot="small">` | sm, medium, tight leading |
| `Muted` | `<div data-slot="muted">` | sm, muted |

### styledDiv, styledSpan

`styledDiv(name: string, base: string)` and `styledSpan(name, base)` return a component taking `{ children?, class?, id? }` that renders a `<div>` (or `<span>`) with `data-slot={name}` and the `base` classes, `class` merged after them. `Large`, `Small` and `Muted` are made this way; so can your own purely presentational parts:

```ts
import { styledDiv } from '@c9up/nebula'

const Eyebrow = styledDiv('eyebrow', 'text-primary text-xs font-semibold uppercase tracking-wide')

Eyebrow({ children: 'Changelog' })
```

The moment a part needs an event, a piece of state or an ARIA relationship, write it out in full instead.

## Accessibility

The headings are real `<h1>`–`<h4>`, so they make the outline a screen reader navigates by: choose the level by the structure, not the size, and restyle with `class` if the two disagree. `Lead` is a paragraph; `Large`, `Small` and `Muted` are `<div>`s with no meaning of their own — `Small` is not a `<small>`, `Muted` is not a hint tied to a field. For a field's description, use the [Field](/en/nebula/components/field) parts, which link it to the control.
