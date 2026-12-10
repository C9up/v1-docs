# RefBadge

What points at a commit: a branch, a remote branch or a tag. The kind shows in its colour and its icon, and the branch checked out is filled in. shadcn has no equivalent: it comes with [CommitGraph](/en/nebula/components/commit-graph), which draws one per ref.

```sh
ream nebula:add ref-badge
```

Atom · `atoms/RefBadge.ts`

## Usage

<Demo name="ref-badge" :min-height="120" />

```ts
import { html } from '@c9up/aurora'
import { RefBadge } from '@c9up/nebula'

html`
  ${RefBadge({ name: 'main', head: true })}
  ${RefBadge({ name: 'feature/search' })}
  ${RefBadge({ name: 'origin/main', kind: 'remote' })}
  ${RefBadge({ name: 'v1.4.0', kind: 'tag' })}
`
```

A long name is cut with an ellipsis; the whole name is in its `title`.

## API

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` | `Reactive<string>` | — | The ref's name. |
| `kind` | `Reactive<'branch' \| 'remote' \| 'tag'>` | `'branch'` | Sets the colour and the icon. |
| `head` | `Reactive<boolean>` | `false` | The branch checked out: filled in, and named for readers. |
| `headLabel` | `string` | `"current"` | What a screen reader hears after the head's name. |
| `class` | `Reactive<string>` | — | Merged with the badge's classes. |

`refBadgeVariants({ kind, head })` gives the classes alone, and `CommitRef` is the `{ kind, name, head? }` that [CommitGraph](/en/nebula/components/commit-graph)'s `refs` returns.

## Accessibility

The icon is decorative; the name is text. The head adds a visually hidden "(current)" after its name, since its fill is not read.
