# Message Branch

Les versions d'une même réponse, lues une à la fois. Une réponse régénérée ne remplace pas la précédente : chaque version reste une branche, et le lecteur passe de l'une à l'autre avec un bouton précédent et un bouton suivant, « 2 of 3 » entre les deux.

Les parties et leurs props suivent les AI Elements de Vercel (licence Apache 2.0), où les parties `MessageBranch` ont remplacé les anciennes parties `Branch` (`BranchMessages` est devenu `MessageBranchContent`).

```sh
ream nebula:add message-branch
```

Organisme · `organisms/MessageBranch.ts` · [Button](/fr/nebula/components/button) · [Message](/fr/nebula/components/message) · [Message Actions](/fr/nebula/components/message-actions)

## Utilisation

<Demo name="message-branch" :min-height="320" />

```ts
import { html } from '@c9up/aurora'
import {
  Message,
  MessageBranch,
  MessageBranchContent,
  MessageBranchNext,
  MessageBranchPage,
  MessageBranchPrevious,
  MessageBranchSelector,
  MessageContent,
} from '@c9up/nebula'

const versions = [
  'React est une bibliothèque JavaScript pour construire des interfaces à partir de composants.',
  'React décrit un écran comme un arbre de composants…',
  'React est la bibliothèque open source de Meta pour la couche vue…',
]

MessageBranch({
  defaultBranch: 0,
  onBranchChange: (index) => saveChoice(index),
  announcement: (page, total) => `Réponse ${page} sur ${total}`,
  children: () => html`
    ${MessageBranchContent({
      children: versions.map((text) => Message({ children: MessageContent({ children: html`<p>${text}</p>` }) })),
    })}
    ${MessageBranchSelector({
      label: 'Réponses',
      children: html`
        ${MessageBranchPrevious({ label: 'Réponse précédente' })}
        ${MessageBranchPage({ format: (page, total) => `${page} sur ${total}` })}
        ${MessageBranchNext({ label: 'Réponse suivante' })}
      `,
    })}
  `,
})
```

`MessageBranchContent` prend une entrée par branche, de la plus ancienne à la plus récente. Toutes les branches sont construites ; celles qui ne sont pas affichées sont `hidden` et gardent donc leur état. Passez la liste sous forme de fonction : une nouvelle version entre dans le compte dès qu'elle est ajoutée.

## Exemples

### Tenir la branche vous-même

```ts
const branch = signal(0)

MessageBranch({
  branch,
  onBranchChange: branch,
  children: () => html`…`,
})
```

Avec `branch`, l'index vous appartient : les boutons appellent `onBranchChange` et affichent ce que dit `branch`.

### Boucler

Par défaut, le bouton précédent est désactivé sur la première branche et le suivant sur la dernière. `loop: true` passe de la dernière branche à la première et inversement, comme celui de Vercel.

## API

### MessageBranch

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Parts` | — | Le contenu et le sélecteur, dans un `() =>`. |
| `defaultBranch` | `number` | `0` | La branche affichée au départ, à partir de 0. |
| `branch` | `Reactive<number \| undefined>` | — | La branche affichée, quand vous la tenez. |
| `onBranchChange` | `(branchIndex: number) => void` | — | Appelée avec le nouvel index. |
| `loop` | `boolean` | `false` | Boucler aux extrémités. |
| `announcement` | `(page: number, total: number) => string` | `"Branch 2 of 3"` | Ce que dit la région live à chaque changement. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la racine. |

### MessageBranchContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Reactive<readonly Child[]>` | — | Une entrée par branche. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de chaque boîte de branche. |

### MessageBranchSelector

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | `MessageBranchPrevious`, `MessageBranchPage`, `MessageBranchNext`. |
| `label` | `string` | — | Le nom du groupe. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du groupe. |

Masqué tant qu'il n'y a qu'une branche.

### MessageBranchPrevious, MessageBranchNext

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | un chevron | Le glyphe. |
| `label` | `string` | `"Previous branch"` / `"Next branch"` | `aria-label`. |
| `variant` | `ButtonVariants['variant']` | `"ghost"` | Comme [Button](/fr/nebula/components/button). |
| `size` | `ButtonVariants['size']` | `"icon-sm"` | Comme [Button](/fr/nebula/components/button). |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du bouton. |

### MessageBranchPage

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `format` | `(page: number, total: number) => string` | `"2 of 3"` | Le texte ; `page` compte à partir de 1. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du texte. |

## Accessibilité

Seule la branche affichée est dans l'arbre d'accessibilité : les autres sont `hidden` dès le rendu serveur, si bien qu'une page dont le script ne s'est pas encore exécuté montre une seule réponse, pas toutes.

À une extrémité, le bouton est désactivé par `aria-disabled` et non par `disabled` : il reste atteignable au clavier, le focus ne retombe donc pas sur la page quand le lecteur atteint la dernière branche, et un lecteur d'écran l'annonce comme indisponible. À chaque changement, le focus reste sur le bouton pressé et une région live polie dit « Branch 2 of 3 » ; réglez `announcement` pour dire « Réponse 2 sur 3 » ou pour traduire.

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | La branche précédente ou suivante (le clic du bouton natif). |
