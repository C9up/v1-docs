# FileTree

Des dossiers qui s'ouvrent et des fichiers à choisir : les fichiers qu'un agent a lus ou modifiés, l'organisation d'un projet. Chaque ligne ressemble à un petit [Button](/fr/nebula/components/button) `ghost`. Les enfants d'un dossier glissent à l'ouverture dans un [Collapsible](/fr/nebula/components/collapsible).

C'est un vrai arbre pour le clavier et les lecteurs d'écran : une seule ligne est dans l'ordre de tabulation, les flèches passent d'une ligne visible à l'autre, et Droite et Gauche ouvrent, entrent, ferment et quittent les dossiers.

Pour des milliers d'entrées, ou un arbre de données dont les dossiers se chargent à l'ouverture, utilisez [Tree](/fr/nebula/components/tree), qui ne construit que les lignes visibles.

```sh
ream nebula:add file-tree
```

Organisme · `organisms/FileTree.ts` · [Button](/fr/nebula/components/button), [Collapsible](/fr/nebula/components/collapsible)

## Utilisation

<Demo name="file-tree" :min-height="280" />

```ts
import { html, signal, type TemplateResult } from '@c9up/aurora'
import { FileTree, FileTreeFile, FileTreeFolder } from '@c9up/nebula'

type FileNode =
  | { type: 'file'; name: string; path: string }
  | { type: 'folder'; name: string; path: string; children: FileNode[] }

const files: FileNode[] = [
  {
    type: 'folder',
    name: 'app',
    path: 'app',
    children: [
      { type: 'file', name: 'layout.tsx', path: 'app/layout.tsx' },
      { type: 'file', name: 'page.tsx', path: 'app/page.tsx' },
    ],
  },
  {
    type: 'folder',
    name: 'components',
    path: 'components',
    children: [
      {
        type: 'folder',
        name: 'ui',
        path: 'components/ui',
        children: [{ type: 'file', name: 'button.tsx', path: 'components/ui/button.tsx' }],
      },
      { type: 'file', name: 'login-form.tsx', path: 'components/login-form.tsx' },
    ],
  },
]

function fileTreeNode(node: FileNode): TemplateResult {
  if (node.type === 'file') return FileTreeFile({ path: node.path, name: node.name })
  return FileTreeFolder({ path: node.path, name: node.name, children: () => node.children.map(fileTreeNode) })
}

const selected = signal<string | undefined>('components/ui/button.tsx')

html`<div class="flex w-full max-w-xs flex-col py-6 text-sm">
  ${FileTree({
    label: 'Fichiers du projet',
    defaultExpanded: new Set(['app', 'components', 'components/ui']),
    selectedPath: selected,
    onSelect: selected,
    children: () => files.map(fileTreeNode),
  })}
</div>`
```

`FileTree` et `FileTreeFolder` s'écrivent dans `() =>` : les lignes lisent l'état de l'arbre et leur profondeur dans le contexte — voir [composition](/fr/nebula/composition).

## Exemples

### Dossiers ouverts, contrôlés

`expanded` contient les chemins des dossiers ouverts. Un `expanded` contrôlé va avec son `onExpandedChange` :

```ts
const expanded = signal<ReadonlySet<string>>(new Set(['app']))

FileTree({ expanded, onExpandedChange: expanded, children: () => … })
```

### Des actions sur une ligne

Donnez à `FileTreeFile` son propre contenu : le nom et `FileTreeActions`. Un clic ou une touche dans les actions leur reste : il ne choisit pas le fichier.

```ts
FileTreeFile({
  path: 'app/page.tsx',
  name: 'page.tsx',
  children: html`
    ${FileTreeIcon({ children: FileCodeIcon() })}
    ${FileTreeName({ children: 'page.tsx' })}
    ${FileTreeActions({ children: Button({ variant: 'ghost', size: 'icon-xs', label: 'Supprimer', children: Trash2Icon() }) })}
  `,
})
```

## API

### FileTree

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `expanded` | `Reactive<ReadonlySet<string> \| undefined>` | — | Les chemins des dossiers ouverts. Contrôlé. |
| `defaultExpanded` | `ReadonlySet<string>` | vide | Les dossiers ouverts, hors contrôle. |
| `onExpandedChange` | `(expanded: ReadonlySet<string>) => void` | — | Appelé quand un dossier s'ouvre ou se ferme. |
| `selectedPath` | `Reactive<string \| undefined>` | — | Le chemin du fichier choisi. Contrôlé. |
| `defaultSelectedPath` | `string` | — | Le fichier choisi, hors contrôle. |
| `onSelect` | `(path: string) => void` | — | Appelé quand un fichier est choisi. |
| `label` | `string` | `"Files"` | Le nom de l'arbre pour un lecteur d'écran. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de l'arbre. |
| `children` | `Parts` | — | Les dossiers et les fichiers, construits dans `() =>`. |

### FileTreeFolder

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `path` | `string` | — | Sa clé dans `expanded`. |
| `name` | `Reactive<string>` | — | Affiché sur la ligne. |
| `row` | `Slot` | chevron, dossier, nom | Remplace le contenu de la ligne. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de l'élément. |
| `children` | `Parts` | — | Les fichiers et dossiers du dossier, construits dans `() =>`. |

La ligne d'un dossier l'ouvre ou le ferme ; un dossier ne se choisit pas.

### FileTreeFile

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `path` | `string` | — | Ce que reçoit `onSelect`. |
| `name` | `Reactive<string>` | — | Affiché sur la ligne. |
| `icon` | `Slot` | un fichier de code | Le pictogramme avant le nom. |
| `children` | `Slot` | icône, nom | Remplace le contenu de la ligne. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de l'élément. |

### FileTreeIcon, FileTreeName, FileTreeActions

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le pictogramme, le nom, ou les boutons. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la partie. |

## Accessibilité

La racine est `role="tree"`, nommée par `label`. Chaque ligne est un `treeitem` avec son `aria-level`, nommé par son seul nom. Un dossier porte `aria-expanded` et range ses enfants dans un `group` ; un fichier porte `aria-selected`. Une seule ligne est dans l'ordre de tabulation : la première, puis la dernière qui a eu le focus.

| Touche | Action |
|---|---|
| <kbd>↓</kbd> / <kbd>↑</kbd> | Passe à la ligne visible suivante ou précédente. |
| <kbd>→</kbd> | Ouvre un dossier fermé ; sur un dossier ouvert, va à son premier enfant. |
| <kbd>←</kbd> | Ferme un dossier ouvert ; sinon, remonte au dossier parent. |
| <kbd>Début</kbd> / <kbd>Fin</kbd> | Va à la première ou à la dernière ligne visible. |
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Choisit un fichier, ou ouvre et ferme un dossier. |
