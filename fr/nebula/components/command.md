# Command

La palette : on tape pour filtrer, les flèches pour se déplacer, Entrée pour exécuter. C'est une liste que l'on place n'importe où — dans une page, un popover, une barre latérale. [CommandDialog](/fr/nebula/components/command-dialog) la met dans une fenêtre modale ouverte par un raccourci. Pour choisir une valeur dans un formulaire, utilisez [Combobox](/fr/nebula/components/combobox).

Le filtrage se fait sans nouveau rendu. Chaque élément s'enregistre au moment où il est construit, puis se masque quand la recherche cesse de lui correspondre : reconstruire la liste à chaque frappe perdrait le DOM où vivent le surlignage et la position de défilement. Un groupe se masque de la même façon dès qu'aucun de ses propres éléments n'est affiché, si bien qu'un intitulé n'est jamais affiché sans éléments. Les meilleures correspondances montent de la même façon, par leur `order` CSS, sans jamais déplacer le DOM.

Les flèches ne font jamais sortir le focus du champ de recherche. La liste est une `listbox` dont les options sont désignées plutôt que focalisées : un lecteur d'écran lit chaque résultat au passage des flèches, et la saisie continue de fonctionner.

```sh
ream nebula:add command
```

Organisme · `organisms/Command.ts` · `lib/commandScore.ts` · `primitives/virtualList.ts`

## Utilisation

<Demo name="command" />

```ts
import { html } from '@c9up/aurora'
import {
  CalendarIcon, Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
  CommandSeparator, CommandShortcut,
} from '@c9up/nebula'

Command({
  class: 'max-w-sm rounded-lg border',
  children: () => html`
    ${CommandInput({ placeholder: 'Tapez une commande ou cherchez...' })}
    ${CommandList({ children: () => html`
      ${CommandEmpty({ children: 'Aucun résultat.' })}
      ${CommandGroup({ heading: 'Suggestions', children: () => html`
        ${CommandItem({ value: 'calendar', textValue: 'Agenda', children: html`${CalendarIcon()}<span>Agenda</span>` })}
        ${CommandItem({ value: 'emoji', children: 'Chercher un emoji' })}
        ${CommandItem({ value: 'calculator', children: 'Calculatrice', disabled: true })}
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

`Command`, `CommandList` et `CommandGroup` prennent leurs parties dans un thunk — voir [composition](/fr/nebula/composition).

## Exemples

### Groupes, séparateurs, raccourcis

```ts
import { html } from '@c9up/aurora'
import {
  Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
  CommandSeparator, CommandShortcut,
} from '@c9up/nebula'

Command({
  children: () => html`
    ${CommandInput({})}
    ${CommandList({ children: () => html`
      ${CommandEmpty({ children: 'Aucun résultat.' })}
      ${CommandGroup({ heading: 'Fichiers', children: () => html`
        ${CommandItem({ value: 'new', textValue: 'Nouveau fichier', children: html`Nouveau fichier${CommandShortcut({ children: '⌘N' })}` })}
        ${CommandItem({ value: 'save', textValue: 'Enregistrer', children: html`Enregistrer${CommandShortcut({ children: '⌘S' })}` })}
      ` })}
      ${CommandSeparator({})}
      ${CommandGroup({ heading: 'Aide', children: () => CommandItem({ value: 'docs', children: 'Documentation' }) })}
    ` })}
  `,
})
```

`CommandShortcut` ne fait qu'afficher les touches : liez le vrai raccourci vous-même.

### Recherche approximative

<Demo name="command-fuzzy" :min-height="360" />

La recherche est approximative, comme celle de cmdk : les lettres tapées doivent apparaître dans le texte de l'élément dans cet ordre, sans être côte à côte. `nf` trouve *Nouveau fichier*, `fmt` trouve *Format document*. Les éléments sont triés par qualité de correspondance, le meilleur d'abord, et un groupe va là où va son meilleur élément. Le score est celui de `command-score` de cmdk :

- une lettre juste après la précédente, ou au début d'un mot, ne coûte presque rien ; un saut au milieu d'un mot coûte plus, et chaque lettre sautée un peu plus ;
- une casse différente coûte très peu ; deux lettres permutées sont pardonnées ;
- les `keywords` comptent comme une partie du texte.

Le texte d'un élément est `children` quand c'est une chaîne ; quand `children` est du balisage — un raccourci à côté du libellé, une icône — donnez `textValue`, sinon l'élément est comparé sur sa `value`. `keywords` ajoute des termes que le libellé ne contient pas :

```ts
CommandItem({ value: 'open', children: 'Ouvrir un dossier', keywords: ['répertoire'] })
```

Taper `répertoire` trouve *Ouvrir un dossier*. Le score est aussi disponible seul, `commandScore(texte, recherche, keywords?)`, de 0 (aucune correspondance) à 1 (le même texte).

Le tri déplace les éléments sans les reconstruire : chaque élément, groupe et `CommandItems` prend sa place par son `order` CSS, si bien que le surlignage et la position de défilement ne se perdent jamais. Les flèches, <kbd>Début</kbd> et <kbd>Fin</kbd> suivent l'ordre trié, et la première correspondance est l'élément surligné.

| Prop de `Command` | Effet |
|---|---|
| `shouldFilter={false}` | Ni filtre ni tri : la liste reste telle que donnée, pour une palette qui filtre ses options elle-même. |
| `shouldSort={false}` | Filtre, mais les éléments gardent leur ordre. |
| `matching="substring"` | La correspondance intégrée est une simple sous-chaîne du texte ou d'un mot-clé, sans tenir compte de la casse, dans l'ordre des éléments. |
| `filter` | Le vôtre, voir ci-dessous. |

### Surligner les lettres trouvées

`highlight` marque les lettres de la recherche que le texte de l'élément a trouvées, dans un `<span data-slot="command-match">` à part. Il s'applique à un élément dont `children` est une chaîne, et au texte des options de `CommandItems` écrites sans `render` (une option avec `render` dessine elle-même son contenu). Le texte marqué tient dans un seul conteneur : le nom accessible reste le texte de l'élément, lu d'un seul tenant.

<Demo name="command-fuzzy-items" :min-height="380" />

### Votre propre filtre

`filter` remplace le filtre intégré. Il reçoit la `value`, le `textValue` et les `keywords` de l'élément ainsi que la recherche. Un nombre est un score, comme le `filter` de cmdk : 0 masque l'élément, et plus il est grand, plus l'élément monte. Un booléen garde ou masque l'élément et laisse l'ordre tranquille. `defaultFilter` (la correspondance par sous-chaîne) est exporté, ainsi que `commandScore` :

```ts
import { html } from '@c9up/aurora'
import { Command, commandScore } from '@c9up/nebula'

const fold = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '')

// Approximatif, sans tenir compte des accents : `cafe` trouve Café.
Command({
  filter: (candidate, query) => commandScore(fold(candidate.textValue), fold(query), candidate.keywords.map(fold)),
  children: () => html`…`,
})
```

La signature n'est volontairement pas le `filter(value, search, keywords)` de cmdk. Chez cmdk, `value` est le texte comparé. Ici, `value` identifie l'élément et le texte comparé est `textValue` : le filtre reçoit donc le candidat, qui porte les deux. Pour réutiliser un filtre écrit pour cmdk, passez-lui celui qu'il attend :

```ts
Command({
  // `textValue` pour un filtre qui lit le libellé, `value` pour un filtre qui retrouve l'élément.
  filter: (candidate, query) => cmdkFilter(candidate.textValue, query, [...candidate.keywords]),
  children: () => html`…`,
})
```

### Un seul gestionnaire pour tous les éléments

Chaque élément exécute son propre `onSelect` ; le `onSelect` de la palette reçoit ensuite la `value` de l'élément. Servez-vous du second quand les éléments sont des données :

```ts
import { html } from '@c9up/aurora'
import { Command, CommandInput, CommandItem, CommandList } from '@c9up/nebula'

const pages = [
  { value: '/settings', label: 'Réglages' },
  { value: '/billing', label: 'Facturation' },
]

Command({
  onSelect: (value) => navigate(value),
  children: () => html`
    ${CommandInput({ placeholder: 'Aller à…' })}
    ${CommandList({ children: () => pages.map((page) => CommandItem({ value: page.value, children: page.label })) })}
  `,
})
```

`value` identifie l'élément : gardez-la unique dans une palette.

### Une liste qui change

Un élément s'enregistre quand il est construit et quitte la palette quand il est démonté. Les éléments peuvent donc venir d'un signal, par exemple des résultats de recherche :

```ts
import { html, signal } from '@c9up/aurora'
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from '@c9up/nebula'

const results = signal<readonly { value: string; label: string }[]>([])

Command({
  children: () => html`
    ${CommandInput({})}
    ${CommandList({ children: () => html`
      ${CommandEmpty({ children: 'Aucun résultat.' })}
      ${() => results().map((result) => CommandItem({ value: result.value, children: result.label }))}
    ` })}
  `,
})
```

Quand l'élément surligné est démonté, le surlignage revient à la première correspondance. `CommandEmpty` réapparaît dès que tous les éléments sont démontés. Un élément rendu de nouveau sous la même `value` exécute son nouveau `onSelect`.

### Longues listes

<Demo name="command-items" :min-height="420" />

```ts
import { html } from '@c9up/aurora'
import { Command, CommandEmpty, CommandInput, CommandItems, CommandList, FileCodeIcon } from '@c9up/nebula'

Command({
  onSelect: (path) => openFile(path),
  children: () => html`
    ${CommandInput({ placeholder: 'Aller à un fichier…' })}
    ${CommandList({ children: () => html`
      ${CommandEmpty({ children: 'Aucun fichier.' })}
      ${CommandItems<ProjectFile>({
        items: files, // 5 000
        value: (file) => file.path,
        textValue: (file) => file.name,
        keywords: (file) => [file.folder],
        group: (file) => `src/${file.folder}`,
        render: (file) => html`${FileCodeIcon()}<span class="truncate">${file.name}</span>`,
      })}
    ` })}
  `,
})
```

Les éléments écrits un à un avec `CommandItem` sont tous construits : chacun s'enregistre auprès de la palette en se construisant, aucun ne peut donc rester non construit. Au-delà de quelques centaines d'options, donnez-les en données à `CommandItems`, qui ne construit que les options visibles — une douzaine d'options sont toutes construites, puisqu'elles tiennent toutes ; cinq mille coûtent la même douzaine. `CommandList` est la boîte qui défile (`max-h-72`).

La palette filtre, compte et exécute toujours toutes les options, construites ou non. Les flèches, <kbd>Home</kbd> et <kbd>End</kbd> font défiler la liste jusqu'à l'option qu'elles surlignent, ce qui la construit ; après chaque frappe dans le champ, la liste revient à la première correspondance. `group` donne un titre à chaque option : les options qui se suivent sous le même titre le partagent, et un titre sans plus aucune correspondance disparaît. Un titre reste en haut de la liste pendant que ses options défilent dessous, et le suivant le pousse. Chaque option est mesurée une fois construite : une option sur deux lignes prend sa hauteur, et `itemHeight` n'est que l'estimation de celles pas encore vues.

`CommandItems` peut suivre des `CommandItem` et des `CommandGroup` dans la même liste : les flèches passent des uns aux autres, dans l'ordre où ils sont écrits. Ses options partagent le `filter`, le `loop` et le `onSelect` de la palette, et sont triées par score avec le reste : ses groupes se rangent selon leur meilleure option. Trier 5 000 options coûte quelques millisecondes par frappe (mesuré sous 16 ms dans Chromium).

## API

### Command

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Parts` | — | Le champ et la liste. |
| `label` | `Reactive<string>` | `'Command menu'` | Le nom accessible du champ de recherche. Un lecteur d'écran le lit ; il n'est jamais affiché. |
| `filter` | `(candidate: CommandCandidate, query: string) => boolean \| number` | `commandScore` approximatif | Un score (0 masque, plus grand passe devant) ou un booléen (garde ou masque, ordre inchangé). |
| `shouldFilter` | `boolean` | `true` | `false` : ni filtre ni tri, la liste reste telle que donnée (le `shouldFilter` de cmdk). |
| `shouldSort` | `boolean` | `true` | `false` : filtre seulement, les éléments gardent leur ordre. |
| `matching` | `'fuzzy' \| 'substring'` | `'fuzzy'` | Comment le filtre intégré compare. `'substring'` est la correspondance simple, dans l'ordre des éléments. |
| `highlight` | `boolean` | `false` | Marque les lettres trouvées dans le texte d'un élément (`data-slot="command-match"`). |
| `loop` | `boolean` | `false` | Les flèches passent de la dernière correspondance à la première, et inversement. |
| `onSelect` | `(value: string) => void` | — | Appelée avec la `value` de tout élément exécuté, après le `onSelect` de l'élément lui-même. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la racine. |

### CommandInput

Une icône de recherche et le champ.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `placeholder` | `string` | `'Type a command or search…'` | Le texte indicatif du champ. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de l'`<input>`. |

### CommandList

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Parts` | — | `CommandEmpty`, groupes, éléments, séparateurs. |
| `label` | `Reactive<string>` | `'Suggestions'` | Le nom accessible de la liste. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la liste. Elle défile au-delà de 288 px (`max-h-72`). |

### CommandEmpty

Affiché seulement tant que la recherche ne trouve rien.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le message. |
| `class` | `Reactive<string>` | — | Fusionnée dans ses classes. |

### CommandGroup

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `heading` | `Slot` | — | Affiché au-dessus des éléments. |
| `children` | `Parts` | — | Les éléments du groupe. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du groupe. |

### CommandItem

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `value` | `string` | — | Obligatoire. Identifie l'élément ; c'est ce que reçoit le `onSelect` de `Command`. |
| `children` | `Slot` | — | Le contenu de l'élément. |
| `textValue` | `string` | `children` si c'est une chaîne, sinon `value` | Ce que compare le filtre. |
| `keywords` | `readonly string[]` | `[]` | Des termes supplémentaires qui trouvent l'élément. |
| `disabled` | `boolean` | `false` | L'élément reste affiché, grisé, tant que la recherche lui correspond, mais le surlignage le saute et il ne s'exécute jamais. |
| `checked` | `Reactive<boolean>` | `false` | Affiche une coche au bout de l'élément, pour un élément qui représente une valeur choisie. Masquée quand l'élément a un `CommandShortcut`. |
| `onSelect` | `() => void` | — | S'exécute quand l'élément est choisi. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de l'élément. |

### CommandItems

Une longue liste d'options, données en données ; seules les options visibles sont construites. Générique : `CommandItems<T>`.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `items` | `Reactive<readonly T[]>` | — | Requise. Les options. Un accesseur ou un signal pour suivre une liste qui change. |
| `value` | `(item: T) => string` | — | Requise. La valeur de l'option, unique dans la palette : ce que reçoit le `onSelect` de `Command`. |
| `textValue` | `(item: T) => string` | la valeur | Ce que compare le filtre et, sans `render`, ce qui s'affiche. |
| `keywords` | `(item: T) => readonly string[]` | `[]` | Des termes supplémentaires qui trouvent l'option. |
| `disabled` | `(item: T) => boolean` | — | Comme le `disabled` de `CommandItem`. |
| `group` | `(item: T) => string \| undefined` | — | Le titre sous lequel l'option se range. |
| `render` | `(item: T) => Slot` | son `textValue` | Le contenu de l'option. |
| `checked` | `(item: T) => boolean` | — | Affiche la coche finale. Les signaux lus là sont suivis. |
| `onSelect` | `(item: T) => void` | — | S'exécute quand l'option est choisie, avant le `onSelect` de `Command`. |
| `itemHeight` | `number` | `32` | La hauteur d'une option avant sa mesure, en pixels. |
| `initialViewport` | `number` | `288` | La hauteur de la liste supposée avant sa mesure, en pixels : elle fixe les options que rend le serveur. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du bloc qui contient les options. |

### CommandSeparator

Un filet entre des groupes ou des éléments. Il est masqué tant que le champ contient une recherche, comme chez cmdk : ce qu'il séparait est filtré et trié. C'est vrai aussi avec `shouldFilter={false}`.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `alwaysRender` | `boolean` | `false` | Reste pendant une recherche. Un séparateur n'a pas de score : tant que les éléments sont triés, il se place au-dessus d'eux. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du filet. |

### CommandShortcut

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les touches, alignées à droite dans l'élément. Affichage seulement. |
| `class` | `Reactive<string>` | — | Fusionnée dans ses classes. |

### commandScore

`commandScore(text: string, query: string, keywords?: readonly string[]): number` — le `command-score` de cmdk : 0 pour aucune correspondance, jusqu'à 1 pour le même texte. C'est ce par quoi `Command` trie.

### defaultFilter

`defaultFilter(candidate: CommandCandidate, query: string): boolean` — le filtre par sous-chaîne, ce qu'utilise `matching="substring"`. Une recherche vide trouve tout ; sinon l'élément correspond quand son `textValue` ou l'un de ses `keywords` contient la recherche, sans tenir compte de la casse.

`CommandCandidate` vaut `{ readonly value: string; readonly textValue: string; readonly keywords: readonly string[] }`.

## Accessibilité

Le champ est `role="combobox"`, avec `aria-controls` qui pointe vers la liste et `aria-activedescendant` vers l'élément surligné. Le champ prend son nom du `label` de `Command`, par un `<label>` masqué. La liste est `role="listbox"`, nommée par son propre `label`. Chaque élément `role="option"`, avec `aria-selected="true"` sur celui qui est surligné. Un groupe est `role="group"`. Les éléments filtrés et les groupes vides sont `hidden` : ils quittent aussi l'arbre d'accessibilité.

Une option de `CommandItems` sortie de la vue par un défilement à la main n'est plus dans le document : `aria-activedescendant` est retiré jusqu'à ce qu'elle soit reconstruite. Elle reste l'option surlignée : <kbd>Entrée</kbd> l'exécute et les flèches repartent d'elle, en revenant à sa place.

Les options de `CommandItems` portent `aria-setsize`, le nombre de ses options que garde la recherche, et `aria-posinset`, leur place parmi elles : un lecteur d'écran annonce « 12 sur 5 000 » alors qu'une douzaine existent. Ses titres sont du texte, `role="presentation"`, comme ceux de `CommandGroup`.

Le clavier ne fait jamais sortir le focus du champ. Les éléments désactivés sont sautés. Avant que l'utilisateur ne bouge, la première correspondance est surlignée ; chaque modification de la recherche ramène le surlignage sur la première correspondance, si bien qu'Entrée n'exécute jamais un élément que la recherche a masqué. Le pointeur qui passe sur un élément le surligne.

| Touche | Action |
|---|---|
| <kbd>ArrowDown</kbd>, <kbd>ArrowUp</kbd> | Surligner la correspondance suivante ou précédente, et la faire défiler à l'écran. Aux extrémités, le surlignage reste en place, sauf avec `loop`. |
| <kbd>Home</kbd>, <kbd>End</kbd> | Surligner la première ou la dernière correspondance. |
| <kbd>Entrée</kbd> | Exécuter l'élément surligné. |

Le texte indicatif du champ et les deux noms sont en anglais par défaut ; `placeholder` et les props `label` les remplacent, et `CommandEmpty` dit ce que vous lui donnez — voir [langues](/fr/nebula/languages).
