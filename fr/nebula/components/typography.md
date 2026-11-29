# Typography

Des styles de texte courant pour le contenu que nebula ne possède pas par ailleurs : titres, paragraphes, une citation, du code en ligne, une liste, et quatre tailles de texte. Ils sont livrés comme composants plutôt que laissés en extraits à recopier, parce que ce sont eux qui font qu'une page marketing, un journal des modifications et un état vide se lisent comme un seul produit.

`text-balance` sur `H1` et `text-pretty` sur `P` et `Lead` font l'essentiel du travail : ils évitent qu'un titre finisse sur un ou deux mots isolés, et qu'un paragraphe finisse sur un mot seul.

```sh
ream nebula:add typography
```

Molécule · `molecules/Typography.ts` · aucune dépendance

## Utilisation

<Demo name="typography" />

```ts
import { html } from '@c9up/aurora'
import { Blockquote, H1, H2, H3, Lead, List, P } from '@c9up/nebula'

const cell = 'border px-4 py-2 text-left [&[align=center]]:text-center [&[align=right]]:text-right'
const head = 'border px-4 py-2 text-left font-bold [&[align=center]]:text-center [&[align=right]]:text-right'
const rows = [
  ['Vide', 'Débordant'],
  ['Modeste', 'Satisfait'],
  ['Plein', 'Extatique'],
]

html`<div>
  ${H1({ children: 'Taxer le rire : chroniques de l’impôt sur les blagues' })}
  ${Lead({
    children: say(
      lang,
      'Once upon a time, in a far-off land, there was a very lazy king who spent all day lounging on his throne. One day, his advisors came to him with a problem: the kingdom was running out of money.',
      'Il était une fois, dans un pays lointain, un roi très paresseux qui passait ses journées vautré sur son trône. Un jour, ses conseillers vinrent lui annoncer un problème : le royaume manquait d’argent.',
    ),
  })}
  ${H2({ children: 'Le plan du roi' })}
  ${P({
    children: html`Le roi réfléchit longuement et trouva enfin <a href="#" class="font-medium text-primary underline underline-offset-4">un plan brillant</a> : il taxerait les blagues du royaume.`,
  })}
  ${Blockquote({
    children: say(
      lang,
      '“After all,” he said, “everyone enjoys a good joke, so it’s only fair that they should pay for the privilege.”',
      '« Après tout, dit-il, tout le monde aime une bonne blague : il est juste d’en payer le privilège. »',
    ),
  })}
  ${H3({ children: 'L’impôt sur les blagues' })}
  ${P({
    children: say(
      lang,
      'The king’s subjects were not amused. They grumbled and complained, but the king was firm:',
      'Les sujets du roi ne rirent pas. Ils grognèrent et se plaignirent, mais le roi resta ferme :',
    ),
  })}
  ${List({
    children: html`
      <li>1er niveau de jeux de mots : 5 pièces d’or</li>
      <li>2e niveau de blagues : 10 pièces d’or</li>
      <li>3e niveau de bons mots : 20 pièces d’or</li>
    `,
  })}
  ${P({
    children: say(
      lang,
      'As a result, people stopped telling jokes, and the kingdom fell into a gloom. But there was one person who refused to let the king’s foolishness get him down: a court jester named Jokester.',
      'Les gens cessèrent donc de raconter des blagues, et le royaume sombra dans la morosité. Mais quelqu’un refusa de se laisser abattre par la sottise du roi : un bouffon nommé Farceur.',
    ),
  })}
  ${H3({ children: 'La révolte de Farceur' })}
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
  ${H3({ children: 'La rébellion du peuple' })}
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
          <th class="${head}">Trésor du roi</th>
          <th class="${head}">Bonheur du peuple</th>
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

## Exemples

### Titres

```ts
import { H1, H2, H3, H4 } from '@c9up/nebula'

H1({ children: 'Notes de version' })
H2({ id: 'breaking-changes', children: 'Changements incompatibles' })
H3({ children: 'Imports' })
H4({ children: 'Résolus à la construction' })
```

Chaque titre porte `scroll-m-20`, si bien qu'un titre atteint par son `id` — `#breaking-changes` — n'atterrit pas sous un en-tête collant. `H2` trace un filet sous lui et prend une marge haute qu'il perd quand il est le premier enfant ; `H3` en prend une plus petite. `Lead` s'espace comme un `P`.

### Texte courant

```ts
import { html } from '@c9up/aurora'
import { Blockquote, InlineCode, List, P } from '@c9up/nebula'

html`
  ${P({ children: "Les imports sont désormais résolus à la construction de l'application." })}
  ${P({ children: html`Lancez ${InlineCode({ children: 'ream nebula:diff' })} avant de mettre à jour.` })}
  ${Blockquote({ children: "Moins de surprises à l'exécution, davantage à la construction." })}
  ${List({ children: html`<li>Démarrage à froid plus rapide</li><li>Erreurs signalées à la construction</li>` })}
`
```

Un `P` qui suit autre chose reçoit une marge haute ; le premier n'en a pas, si bien qu'une pile de paragraphes s'espace sans enveloppe. `List` est un `<ul>` — ses enfants sont vos éléments `<li>`.

### Tailles de texte

```ts
import { Large, Lead, Muted, Small } from '@c9up/nebula'

Lead({ children: 'Tout ce qui a changé depuis la 2.3.' })
Large({ children: 'Mise à jour requise' })
Small({ children: "Mis à jour aujourd'hui" })
Muted({ children: "S'applique à toutes les applications en 2.x." })
```

### Suivre un signal

`children` prend un accesseur, comme tout emplacement :

```ts
import { html } from '@c9up/aurora'
import { H2, P } from '@c9up/nebula'

html`${() => releases().map((release) => html`
  ${H2({ children: release.version })}
  ${P({ children: release.notes })}
`)}`
```

## API

Toutes les parties prennent les mêmes props, `TypographyProps` :

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le contenu. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de l'élément. |
| `id` | `string` | — | L'`id` de l'élément. Non rendu par `InlineCode` et `List`. |

### Les parties

| Partie | Élément | Style |
|---|---|---|
| `H1` | `<h1>` | 4xl, extra-gras, équilibré |
| `H2` | `<h2>` | 3xl, demi-gras, filet dessous, marge haute |
| `H3` | `<h3>` | 2xl, demi-gras, marge haute |
| `H4` | `<h4>` | xl, demi-gras |
| `P` | `<p>` | interligne aéré, coupure soignée, espacé de ce qui précède |
| `Blockquote` | `<blockquote>` | italique, filet à gauche |
| `InlineCode` | `<code>` | chasse fixe sur fond atténué |
| `List` | `<ul>` | puces, éléments espacés |
| `Lead` | `<p data-slot="lead">` | xl, atténué, coupure soignée, espacé comme `P` |
| `Large` | `<div data-slot="large">` | lg, demi-gras |
| `Small` | `<div data-slot="small">` | sm, graisse moyenne, interligne serré |
| `Muted` | `<div data-slot="muted">` | sm, atténué |

### styledDiv, styledSpan

`styledDiv(name: string, base: string)` et `styledSpan(name, base)` renvoient un composant qui prend `{ children?, class?, id? }` et rend un `<div>` (ou un `<span>`) avec `data-slot={name}` et les classes `base`, `class` fusionnée après. `Large`, `Small` et `Muted` sont faits ainsi ; vos propres parties purement visuelles peuvent l'être aussi :

```ts
import { styledDiv } from '@c9up/nebula'

const Eyebrow = styledDiv('eyebrow', 'text-primary text-xs font-semibold uppercase tracking-wide')

Eyebrow({ children: 'Journal des modifications' })
```

Dès qu'une partie a besoin d'un événement, d'un état ou d'une relation ARIA, écrivez-la en entier.

## Accessibilité

Les titres sont de vrais `<h1>`–`<h4>` : ils forment le plan par lequel navigue un lecteur d'écran. Choisissez le niveau d'après la structure, pas d'après la taille, et restylez avec `class` si les deux divergent. `Lead` est un paragraphe ; `Large`, `Small` et `Muted` sont des `<div>` sans signification propre — `Small` n'est pas un `<small>`, `Muted` n'est pas une aide rattachée à un champ. Pour la description d'un champ, utilisez les parties de [Field](/fr/nebula/components/field), qui la relient au contrôle.
