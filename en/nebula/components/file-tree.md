# FileTree

Folders that open and files to pick: the files an agent read or changed, a project's layout. Each row looks like a small ghost [Button](/en/nebula/components/button); a folder's children slide open in a [Collapsible](/en/nebula/components/collapsible).

It is a real tree for the keyboard and for screen readers: one row is in the tab order, the arrows move between the rows you can see, and Right and Left open, enter, close and leave the folders.

For thousands of entries, or a tree of data whose folders load when they open, use [Tree](/en/nebula/components/tree), which builds only the rows in view.

```sh
ream nebula:add file-tree
```

Organism · `organisms/FileTree.ts` · [Button](/en/nebula/components/button), [Collapsible](/en/nebula/components/collapsible)

## Usage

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
    label: 'Project files',
    defaultExpanded: new Set(['app', 'components', 'components/ui']),
    selectedPath: selected,
    onSelect: selected,
    children: () => files.map(fileTreeNode),
  })}
</div>`
```

`FileTree` and `FileTreeFolder` go in `() =>`: the rows read the tree's state and their depth from the context — see [composition](/en/nebula/composition).

## Examples

### Open folders, controlled

`expanded` holds the open folders' paths. A controlled `expanded` comes with its `onExpandedChange`:

```ts
const expanded = signal<ReadonlySet<string>>(new Set(['app']))

FileTree({ expanded, onExpandedChange: expanded, children: () => … })
```

### Actions on a row

Give `FileTreeFile` its own content, the name and `FileTreeActions`. A click or a key in the actions stays theirs: it does not pick the file.

```ts
FileTreeFile({
  path: 'app/page.tsx',
  name: 'page.tsx',
  children: html`
    ${FileTreeIcon({ children: FileCodeIcon() })}
    ${FileTreeName({ children: 'page.tsx' })}
    ${FileTreeActions({ children: Button({ variant: 'ghost', size: 'icon-xs', label: 'Delete', children: Trash2Icon() }) })}
  `,
})
```

## API

### FileTree

| Prop | Type | Default | Description |
|---|---|---|---|
| `expanded` | `Reactive<ReadonlySet<string> \| undefined>` | — | The open folders' paths. Controlled. |
| `defaultExpanded` | `ReadonlySet<string>` | empty | The open folders when uncontrolled. |
| `onExpandedChange` | `(expanded: ReadonlySet<string>) => void` | — | Called when a folder opens or closes. |
| `selectedPath` | `Reactive<string \| undefined>` | — | The picked file's path. Controlled. |
| `defaultSelectedPath` | `string` | — | The picked file when uncontrolled. |
| `onSelect` | `(path: string) => void` | — | Called when a file is picked. |
| `label` | `string` | `"Files"` | What a screen reader calls the tree. |
| `class` | `Reactive<string>` | — | Merged with the tree's classes. |
| `children` | `Parts` | — | The folders and files, built in `() =>`. |

### FileTreeFolder

| Prop | Type | Default | Description |
|---|---|---|---|
| `path` | `string` | — | Its key in `expanded`. |
| `name` | `Reactive<string>` | — | Shown on the row. |
| `row` | `Slot` | chevron, folder, name | Replaces the row's content. |
| `class` | `Reactive<string>` | — | Merged with the item's classes. |
| `children` | `Parts` | — | The folder's files and folders, built in `() =>`. |

A folder's row toggles it; a folder is not picked.

### FileTreeFile

| Prop | Type | Default | Description |
|---|---|---|---|
| `path` | `string` | — | What `onSelect` receives. |
| `name` | `Reactive<string>` | — | Shown on the row. |
| `icon` | `Slot` | a code file | The glyph before the name. |
| `children` | `Slot` | icon, name | Replaces the row's content. |
| `class` | `Reactive<string>` | — | Merged with the item's classes. |

### FileTreeIcon, FileTreeName, FileTreeActions

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The glyph, the name, or the buttons. |
| `class` | `Reactive<string>` | — | Merged with the part's classes. |

## Accessibility

The root is `role="tree"`, named by `label`. Each row is a `treeitem` with its `aria-level`, named by its name only; a folder carries `aria-expanded` and holds its children in a `group`, a file carries `aria-selected`. One row is in the tab order: the first one, then the last one focused.

| Key | Action |
|---|---|
| <kbd>ArrowDown</kbd> / <kbd>ArrowUp</kbd> | Moves to the next or the previous row you can see. |
| <kbd>ArrowRight</kbd> | Opens a closed folder; on an open one, moves to its first child. |
| <kbd>ArrowLeft</kbd> | Closes an open folder; otherwise moves to the parent folder. |
| <kbd>Home</kbd> / <kbd>End</kbd> | Moves to the first or the last row you can see. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Picks a file, or opens and closes a folder. |
