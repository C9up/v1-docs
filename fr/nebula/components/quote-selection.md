# QuoteSelection

Un bouton près d'un passage sélectionné, pour y répondre : une réponse dans un fil, une remarque sur la réponse d'un assistant, un commentaire sur un texte. Il entoure le contenu citable et donne le passage choisi à l'application, qui décide quoi en faire.

```sh
ream nebula:add quote-selection
```

Organisme · `organisms/QuoteSelection.ts` · [Button](/fr/nebula/components/button)

## Utilisation

<Demo name="quote-selection" />

```ts
import { html, signal } from '@c9up/aurora'
import { QuoteSelection, toMarkdownQuote } from '@c9up/nebula'

const draft = signal('')

QuoteSelection({
  label: 'Citer',
  onQuote: ({ text }) => draft(`${toMarkdownQuote(text)}\n\n`),
  children: html`<p>La mise en ligne est prévue lundi. La migration tourne la nuit d'avant.</p>`,
})
```

`onQuote` reçoit `text`, les mots sélectionnés sans aucun `>`, et `range`, une copie du `Range` de la sélection. Un appui sur le bouton défait ensuite la sélection.

`toMarkdownQuote(text)` fait d'un passage une citation Markdown. Les lignes vides sont marquées aussi, pour que le passage reste une seule citation.

Seule compte une sélection entièrement dans le contenu. Une sélection blanche, ou dans un `<input>` ou un `<textarea>`, ne montre rien.

## Exemples

### D'où vient le passage

Le `range` dit quelle partie du contenu a été citée. Lisez-le dans `onQuote`.

```ts
QuoteSelection({
  onQuote: ({ text, range }) => {
    const message = range.startContainer.parentElement?.closest('[data-message]')
    reply(message?.getAttribute('data-message'), text)
  },
  children: messages,
})
```

### Une longueur limite

`maxLength` coupe `text` à ce nombre de caractères et ajoute `…`. Le `range` reste entier.

```ts
QuoteSelection({ maxLength: 2000, onQuote, children })
```

### Langue et icône

```ts
QuoteSelection({
  label: 'Citer',
  announcement: 'Bouton « {label} » disponible. Appuyez sur Tab pour l’atteindre.',
  onQuote,
  children,
})
```

`{label}` est remplacé par le texte du bouton — voir [les langues](/fr/nebula/languages). `icon` est une fonction qui rend ce qui remplace le signe de citation.

## API

### QuoteSelection

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `onQuote` | `(quote: Quote) => void` | — | Le bouton a été pressé. Obligatoire. |
| `children` | `Slot` | — | Le contenu citable. |
| `label` | `string` | `Quote` | Le texte du bouton. |
| `icon` | `() => Child` | un signe de citation | Ce qui précède le texte. |
| `maxLength` | `number` | — | La longueur maximale du `text` donné, avant le `…`. |
| `announcement` | `string` | `{label} button available. Press Tab to reach it.` | Annoncé poliment quand le bouton apparaît. |
| `class` | `Reactive<string>` | — | Les classes de l'élément autour du contenu. |

`Quote` vaut `{ text: string; range: Range }`.

### toMarkdownQuote

`toMarkdownQuote(text: string): string` — chaque ligne commence par `>`, une fois le texte débarrassé de ses blancs au début et à la fin.

## Où se place le bouton

Il se place sous le passage, ou au-dessus quand la place manque en dessous. Sur un écran tactile, il se place plus bas, à l'écart des poignées de sélection du système. Il suit le défilement, se cache tant que le passage est hors de vue et disparaît avec la sélection. Il est rendu à la fin de la page : rien autour du contenu ne le rogne.

## Au doigt

Un appui long sélectionne un mot, et les poignées ajustent le passage. Le bouton apparaît quand la sélection a cessé de changer depuis un court instant. Un toucher sur le bouton cite le passage.

## Accessibilité

À la souris ou au stylet, le bouton apparaît au relâchement, pas pendant le glissé. Une sélection faite ou étendue au clavier le montre après une courte pause. Son apparition est annoncée poliment, une fois par sélection.

Le bouton est hors de l'ordre de tabulation de la page. <kbd>Tab</kbd> depuis une sélection y mène.

| Touche | Action |
|---|---|
| <kbd>Maj</kbd>+flèches | Étend une sélection. |
| <kbd>Tab</kbd> | Va de la sélection au bouton, puis du bouton revient à la page. |
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Sur le bouton, cite le passage. |
| <kbd>Échap</kbd> | Ferme le bouton et garde la sélection, jusqu'à ce qu'elle change. |

Commencer au clavier une sélection dans un texte ordinaire dépend du navigateur : il peut falloir activer sa navigation au curseur (souvent <kbd>F7</kbd>).
