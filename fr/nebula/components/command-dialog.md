# CommandDialog

La palette de commandes au sens où on l'entend d'habitude : une [Command](/fr/nebula/components/command) dans une fenêtre modale au-dessus de la page, ouverte par un raccourci clavier, congédiée par Échap ou un clic à l'extérieur. Rien de la palette n'est réécrit — le filtre, le surlignage et les touches sont ceux de `Command` — et ce composant n'ajoute que l'enveloppe modale et le raccourci.

Le raccourci est facultatif mais intégré, parce que bien le lier est plus délicat qu'il n'y paraît. Il passe par `hotkey` d'aurora : il écoute toute la page, ignore un caractère en cours de composition, ne se répète pas tant que les touches sont tenues et disparaît avec le composant. Il empêche l'action par défaut du navigateur, puisque ⌘K donne le focus à la barre de recherche dans plusieurs navigateurs ; et il bascule plutôt qu'il n'ouvre, si bien que la même combinaison ferme la palette.

La boîte de dialogue a un titre même quand aucun ne s'affiche. Une boîte de dialogue sans nom accessible est annoncée comme un simple « dialogue » ; le champ de recherche de la palette est l'indice visible, et le titre est là pour le lecteur d'écran.

```sh
ream nebula:add command-dialog
```

Organisme · `organisms/CommandDialog.ts` · [command](/fr/nebula/components/command), [dialog](/fr/nebula/components/dialog)

## Utilisation

<Demo name="command-dialog" :min-height="380" />

```ts
import { html } from '@c9up/aurora'
import {
  CalendarIcon, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
  CommandSeparator, CommandShortcut, Kbd,
} from '@c9up/nebula'

html`<p class="text-muted-foreground text-sm">Appuyez sur ${Kbd({ children: html`<span class="text-xs">⌘</span>J` })}</p>`

CommandDialog({
  shortcut: 'j',
  children: () => html`
    ${CommandInput({ placeholder: 'Tapez une commande ou cherchez…' })}
    ${CommandList({ children: () => html`
      ${CommandEmpty({ children: 'Aucun résultat.' })}
      ${CommandGroup({ heading: 'Suggestions', children: () => html`
        ${CommandItem({ value: 'calendar', textValue: 'Calendrier', children: html`${CalendarIcon()}<span>Calendrier</span>` })}
        ${CommandItem({ value: 'emoji', textValue: 'Chercher un emoji', children: html`<span>Chercher un emoji</span>` })}
        ${CommandItem({ value: 'calculator', textValue: 'Calculatrice', children: html`<span>Calculatrice</span>` })}
      ` })}
      ${CommandSeparator({})}
      ${CommandGroup({ heading: 'Réglages', children: () => html`
        ${CommandItem({ value: 'profile', textValue: 'Profil', children: html`<span>Profil</span>${CommandShortcut({ children: '⌘P' })}` })}
        ${CommandItem({ value: 'billing', textValue: 'Facturation', children: html`<span>Facturation</span>${CommandShortcut({ children: '⌘B' })}` })}
        ${CommandItem({ value: 'settings', textValue: 'Réglages', children: html`<span>Réglages</span>${CommandShortcut({ children: '⌘S' })}` })}
      ` })}
    ` })}
  `,
})
```

<kbd>⌘</kbd>+<kbd>J</kbd> ou <kbd>Ctrl</kbd>+<kbd>J</kbd> (`shortcut: 'j'`, soit `meta+j` et `ctrl+j` pour aurora) l'ouvre et la ferme — l'un ou l'autre modificateur, sur toutes les plateformes, sans détecter le navigateur. La combinaison est exacte : avec Maj ou Alt tenue en plus, il ne se passe rien. `children` est un thunk, transmis tel quel à la `Command` qu'elle contient — voir [composition](/fr/nebula/composition).

## Exemples

### L'ouvrir depuis un bouton

La palette n'a pas de déclencheur à elle. Pour l'ouvrir aussi depuis votre interface, tenez l'état : `onOpenChange` signale le raccourci, Échap, un clic à l'extérieur et un élément choisi, et la boîte de dialogue suit `open`.

```ts
import { html, signal } from '@c9up/aurora'
import { Button, CommandDialog, CommandInput, CommandItem, CommandList } from '@c9up/nebula'

const paletteOpen = signal(false)

Button({ variant: 'outline', children: 'Rechercher…', onClick: () => paletteOpen(true) })

CommandDialog({
  open: paletteOpen,
  onOpenChange: paletteOpen,
  shortcut: 'k',
  children: () => html`
    ${CommandInput({})}
    ${CommandList({ children: () => CommandItem({ value: 'new', children: 'Nouveau fichier' }) })}
  `,
})
```

Sans `open`, la boîte de dialogue tient son propre état, en partant de `defaultOpen`. Laissez `shortcut` de côté pour une palette qu'ouvre seulement votre code.

### Exécuter l'élément choisi

Choisir un élément exécute son propre `onSelect`, puis le `onSelect` de la boîte de dialogue avec sa `value`, puis ferme la boîte de dialogue — après l'action, pour qu'un gestionnaire qui ouvre une autre surface n'ait pas celle-ci en train de démonter le focus sous ses pieds.

```ts
CommandDialog({
  shortcut: 'p',
  onSelect: (value) => navigate(value),
  children: () => html`
    ${CommandInput({ placeholder: 'Aller à…' })}
    ${CommandList({ children: () => pages.map((page) => CommandItem({ value: page.path, children: page.title })) })}
  `,
})
```

La palette est reconstruite à chaque ouverture : la recherche repart vide, et c'est la liste `pages` du moment qui s'affiche.

Une palette de milliers d'entrées — tous les fichiers d'un projet, toutes les commandes d'un éditeur — les donne à [`CommandItems`](/fr/nebula/components/command#longues-listes), qui ne construit que celles qui sont visibles, dans la boîte de dialogue comme dans une page. Les éléments écrits un à un avec `CommandItem` sont tous construits.

### Titre et description

`title` et `description` sont lus par un lecteur d'écran à l'ouverture. Le titre est masqué visuellement sauf avec `showTitle` ; la description l'est toujours.

```ts
CommandDialog({
  title: 'Chercher dans la documentation',
  description: "Tapez le nom d'une page, puis Entrée.",
  showTitle: true,
  contentClass: 'max-w-xl',
  children: () => html`
    ${CommandInput({ placeholder: 'Chercher dans la documentation…' })}
    ${CommandList({ children: () => pages.map((page) => CommandItem({ value: page.path, children: page.title })) })}
  `,
})
```

## API

### CommandDialog

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Parts` | — | Les parties de la palette : `CommandInput`, `CommandList` et ce qu'elle contient. |
| `shortcut` | `string` | — | Un caractère : avec ⌘ ou Ctrl, il bascule la palette. Absente, il n'y a pas de raccourci. |
| `open` | `Reactive<boolean>` | — | Contrôle l'état. Présente, la boîte de dialogue la suit. |
| `defaultOpen` | `boolean` | `false` | L'état de départ quand `open` est absente. |
| `onOpenChange` | `(open: boolean) => void` | — | Chaque demande d'ouverture ou de fermeture. |
| `onSelect` | `(value: string) => void` | — | Appelée avec la `value` de l'élément choisi, avant la fermeture. |
| `filter` | `(candidate: CommandCandidate, query: string) => boolean \| number` | `commandScore` approximatif | Transmise à la `Command` — voir [son filtre](/fr/nebula/components/command#votre-propre-filtre). |
| `title` | `Child` | `'Command Palette'` | Le nom accessible de la boîte de dialogue. |
| `label` | `Reactive<string>` | `'Command menu'` | Le nom accessible du champ de recherche, transmis à la `Command`. |
| `description` | `Child` | `'Search for a command to run...'` | Lue après le titre. Toujours masquée visuellement. |
| `showTitle` | `boolean` | `false` | Affiche le titre au-dessus du champ. |
| `contentClass` | `Reactive<string>` | — | Fusionnée dans les classes du panneau. |

## Accessibilité

Le panneau est `role="dialog"` avec `aria-modal="true"`, nommé par son titre via `aria-labelledby` et décrit par `description` via `aria-describedby`. Tant qu'il est ouvert, le reste de la page est caché aux technologies d'assistance par `aria-hidden`, le focus est piégé à l'intérieur et la page ne défile pas.

À l'ouverture, le focus va au champ de recherche plutôt qu'au premier élément focalisable — tout l'intérêt de la palette est qu'on peut taper aussitôt. À la fermeture, le focus revient à ce qui l'avait avant. À l'intérieur, les touches sont [celles de Command](/fr/nebula/components/command#accessibilite).

| Touche | Action |
|---|---|
| <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + `shortcut` | Ouvrir ou fermer la palette (`meta+…` / `ctrl+…`), depuis n'importe où dans la page, champs compris. |
| <kbd>Échap</kbd> | Fermer la palette. |
| <kbd>Tab</kbd>, <kbd>Maj</kbd>+<kbd>Tab</kbd> | Parcourir les éléments focalisables du panneau sans en sortir. |
| <kbd>ArrowDown</kbd>, <kbd>ArrowUp</kbd> | Surligner la correspondance suivante ou précédente. |
| <kbd>Entrée</kbd> | Exécuter l'élément surligné et fermer la palette. |

Le titre et la description valent par défaut l'anglais « Command Palette » et « Search for a command to run... » : `title` et `description` les remplacent, et le `placeholder` de `CommandInput` remplace celui du champ — voir [langues](/fr/nebula/languages).
