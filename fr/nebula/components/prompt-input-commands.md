# PromptInputCommands

La liste de ce qu'un message peut appeler, affichée pendant que la personne tape `/`. Elle se place dans un [PromptInput](/fr/nebula/components/prompt-input). Utilisez-la pour des commandes ou des savoir-faire par lesquels un message commence.

Le message lui-même sert de champ de recherche : la liste s'ouvre quand le texte commence par le déclencheur et que le curseur est dans ce premier mot, et ce mot la filtre. Il n'y a pas de second champ, et le focus reste dans le message.

```sh
ream nebula:add prompt-input-commands
```

Organisme · `organisms/PromptInputCommands.ts` · [prompt-input](/fr/nebula/components/prompt-input)

## Utilisation

<Demo name="prompt-input-commands" :min-height="380" />

```ts
import { html } from '@c9up/aurora'
import { PromptInput, PromptInputCommands, PromptInputTextarea } from '@c9up/nebula'

PromptInput({
  onSubmit: ({ text }) => send(text),
  children: () => html`
    ${PromptInputCommands({
      commands: [
        { name: 'relire', description: 'Lire les changements et signaler les problèmes' },
        { name: 'tester', description: 'Lancer les tests', keywords: ['vitest'] },
      ],
    })}
    ${PromptInputTextarea({ label: 'Message' })}
  `,
})
```

Choisir une commande remplace le premier mot par `/nom ` et garde le reste du message. Rien n'est envoyé.

La liste s'ouvre vers le haut, par-dessus le champ et ce qui le précède. Laissez-lui de la place : elle mesure au plus 15rem de haut, ou 40 % de la hauteur de l'écran.

## Exemples

### Faire autre chose d'un choix

`onSelect` reçoit la commande et un événement. `event.preventDefault()` laisse le message tel quel et ferme la liste : l'application fait ce qu'elle veut.

```ts
PromptInputCommands({
  commands,
  onSelect: (command, event) => {
    if (command.name !== 'effacer') return
    event.preventDefault()
    clearConversation()
  },
})
```

### Des commandes qui arrivent plus tard

`commands` peut être un signal. La liste ouverte le suit. `emptyMessage` s'affiche quand aucune commande ne correspond ; sans lui, la liste se ferme.

```ts
const commands = signal<readonly PromptInputCommand[]>([])
loadCommands().then((list) => commands(list))

PromptInputCommands({ commands, emptyMessage: 'Aucune commande' })
```

### Un autre déclencheur, et vos propres lignes

```ts
import { html } from '@c9up/aurora'

PromptInputCommands({
  trigger: '@',
  label: 'Personnes',
  commands: people,
  renderCommand: (person) => html`<span>${() => person().name}</span>`,
})
```

Un `PromptInput` porte un seul `PromptInputCommands` : un second remplace le premier.

### Langue

```ts
PromptInputCommands({
  commands,
  label: 'Commandes',
  emptyMessage: 'Aucune commande',
  labels: { result: '{count} résultat', results: '{count} résultats' },
})
```

Les textes par défaut sont en anglais — voir [langues](/fr/nebula/languages).

## API

### PromptInputCommands

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `commands` | `Reactive<readonly PromptInputCommand[]>` | — | Les commandes. Obligatoire. |
| `trigger` | `string` | `'/'` | Ce par quoi un message commence pour ouvrir la liste. |
| `onSelect` | `(command: PromptInputCommand, event: Event) => void` | — | Une commande a été choisie. `preventDefault()` laisse le message tel quel. |
| `label` | `Reactive<string>` | `'Commands'` | Le nom accessible de la liste. |
| `emptyMessage` | `Reactive<string>` | — | Affiché quand aucune commande ne correspond. |
| `labels` | `PromptInputCommandsLabels` | anglais | Le nombre annoncé. |
| `renderCommand` | `(command: () => PromptInputCommand) => Child` | icône, nom, description | Dessine le contenu d'une option. |
| `class` | `Reactive<string>` | — | Les classes de la liste. |

`PromptInputCommand` :

| Champ | Type | Description |
|---|---|---|
| `name` | `string` | Ce qu'on tape après le déclencheur. Sans espace. |
| `description` | `string` | Affichée sous le nom, sur deux lignes au plus. |
| `keywords` | `readonly string[]` | D'autres mots qui la trouvent. |
| `disabled` | `boolean` | Affichée, mais impossible à choisir. |
| `icon` | `() => Child` | Dessinée avant le nom. |

`PromptInputCommandsLabels` et ses valeurs anglaises par défaut :

| Clé | Défaut | Repères |
|---|---|---|
| `result` | `{count} result` | `{count}` |
| `results` | `{count} results` | `{count}` |

## Au doigt

Toucher une commande la choisit et garde le clavier ouvert. Un doigt qui fait défiler la liste ne choisit rien. La touche Entrée du clavier virtuel choisit la commande active, alors que sur un écran tactile elle va sinon à la ligne.

## Accessibilité

La liste est une `listbox` nommée par `label`. Tant qu'elle est ouverte, la zone de texte le dit (`aria-autocomplete`, `aria-controls`) et désigne l'option active (`aria-activedescendant`). Le nombre de résultats est annoncé.

| Touche, liste ouverte | Action |
|---|---|
| <kbd>↑</kbd> / <kbd>↓</kbd> | Va à la commande précédente / suivante, en boucle, en sautant les commandes désactivées. |
| <kbd>Entrée</kbd> / <kbd>Tab</kbd> | Choisit la commande active. |
| <kbd>Échap</kbd> | Ferme la liste et garde le texte. Elle reste fermée tant que le texte ne change pas. |
| <kbd>Maj</kbd>+<kbd>Entrée</kbd> | Ajoute une ligne, comme d'habitude. |

Dans une boîte de dialogue, <kbd>Échap</kbd> ferme d'abord la liste, pas la boîte. Le `onKeyDown` du champ ne reçoit pas cet appui sur <kbd>Échap</kbd> ; il reçoit les autres touches avant la liste.

Pendant la composition d'une méthode de saisie, la liste ne prend aucune touche.

## À savoir

- Dès que le nom exact d'une commande est tapé, la liste se ferme et <kbd>Entrée</kbd> envoie. Cela vaut aussi quand un nom plus long commence de la même façon (`relire` et `relire-code`).
- Quand aucune commande ne peut être choisie, <kbd>Entrée</kbd> envoie.
- Un parent en `overflow: hidden` coupe la liste. Un champ tout en haut de la page n'a pas de place au-dessus de lui.
