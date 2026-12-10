# RefBadge

Ce qui pointe sur un commit : une branche, une branche distante ou un tag. Le type se lit à sa couleur et à son icône, et la branche extraite est remplie. shadcn n'a pas d'équivalent : il accompagne [CommitGraph](/fr/nebula/components/commit-graph), qui en dessine un par ref.

```sh
ream nebula:add ref-badge
```

Atome · `atoms/RefBadge.ts`

## Utilisation

<Demo name="ref-badge" :min-height="120" />

```ts
import { html } from '@c9up/aurora'
import { RefBadge } from '@c9up/nebula'

html`
  ${RefBadge({ name: 'main', head: true, headLabel: 'actuelle' })}
  ${RefBadge({ name: 'feature/search' })}
  ${RefBadge({ name: 'origin/main', kind: 'remote' })}
  ${RefBadge({ name: 'v1.4.0', kind: 'tag' })}
`
```

Un nom trop long est coupé par des points de suspension ; le nom entier est dans son `title`.

## API

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `name` | `Reactive<string>` | — | Le nom de la ref. |
| `kind` | `Reactive<'branch' \| 'remote' \| 'tag'>` | `'branch'` | Fixe la couleur et l'icône. |
| `head` | `Reactive<boolean>` | `false` | La branche extraite : remplie, et nommée pour les lecteurs d'écran. |
| `headLabel` | `string` | `"current"` | Ce qu'entend un lecteur d'écran après le nom de la branche extraite. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du badge. |

`refBadgeVariants({ kind, head })` donne les classes seules, et `CommitRef` est le `{ kind, name, head? }` que renvoie le `refs` de [CommitGraph](/fr/nebula/components/commit-graph).

## Accessibilité

L'icône est décorative ; le nom est du texte. La branche extraite ajoute « (current) », visuellement caché, après son nom, puisque son remplissage ne se lit pas ; `headLabel` le traduit.
