# Message Actions

La rangée de boutons sous une réponse : la régénérer, la noter, la copier. Chaque action est un bouton icône avec un nom et, si vous en donnez une, une infobulle. Une action de copie met le texte dans le presse-papiers et l'annonce.

Les parties et leurs props suivent les AI Elements de Vercel (licence Apache 2.0), où `MessageActions` et `MessageAction` ont remplacé les anciens `Actions` et `Action`.

```sh
ream nebula:add message-actions
```

Organisme · `organisms/MessageActions.ts` · [Button](/fr/nebula/components/button) · [Tooltip](/fr/nebula/components/tooltip) · [Message](/fr/nebula/components/message)

## Utilisation

<Demo name="message-actions" :min-height="320" />

```ts
import { html, signal } from '@c9up/aurora'
import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  RefreshCcwIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from '@c9up/nebula'

const answer = 'Mettez une grille CSS sur le parent avec place-items: center.'
const rating = signal<'up' | 'down' | null>(null)
const rate = (value: 'up' | 'down') => () => rating(rating() === value ? null : value)

Message({
  children: MessageContent({
    children: html`
      <p>${answer}</p>
      ${MessageActions({
        label: 'Actions du message',
        children: html`
          ${MessageAction({ label: 'Régénérer', tooltip: 'Régénérer la réponse', onClick: regenerate, children: RefreshCcwIcon() })}
          ${MessageAction({ label: 'J’aime', pressed: () => rating() === 'up', onClick: rate('up'), children: ThumbsUpIcon() })}
          ${MessageAction({ label: 'Je n’aime pas', pressed: () => rating() === 'down', onClick: rate('down'), children: ThumbsDownIcon() })}
          ${MessageAction({ label: 'Copier', copiedLabel: 'Copié', tooltip: 'Copier la réponse', copy: answer })}
        `,
      })}
    `,
  }),
})
```

`copy` fait de l'action une action de copie : elle montre par défaut un glyphe de copie, puis une coche pendant deux secondes une fois le texte dans le presse-papiers. Passez une fonction pour copier le texte tel qu'il est au moment du clic, par exemple une réponse encore en cours d'écriture.

## Exemples

### Les actions et le sélecteur de branche sur une même ligne

`MessageToolbar` est la ligne sous un message qui porte les actions d'un côté et le sélecteur d'une [Message Branch](/fr/nebula/components/message-branch) de l'autre.

```ts
MessageToolbar({
  children: html`
    ${MessageBranchSelector({ children: html`${MessageBranchPrevious({})}${MessageBranchPage({})}${MessageBranchNext({})}` })}
    ${MessageActions({ children: MessageAction({ label: 'Copier', copy: () => answer() }) })}
  `,
})
```

## API

### MessageActions

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les `MessageAction`. |
| `label` | `Reactive<string>` | `"Message actions"` | Le nom de la barre d'outils. |
| `loop` | `boolean` | `true` | Les flèches reviennent du dernier bouton au premier. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la rangée. |

### MessageAction

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le glyphe. Une action de copie montre un glyphe de copie, puis une coche. |
| `label` | `Reactive<string \| undefined>` | l'infobulle | `aria-label`. Il faut `label` ou `tooltip`. |
| `tooltip` | `string` | — | Une infobulle au-dessus du bouton. |
| `variant` | `ButtonVariants['variant']` | `"ghost"` | Comme [Button](/fr/nebula/components/button). |
| `size` | `ButtonVariants['size']` | `"icon-sm"` | Comme [Button](/fr/nebula/components/button). |
| `pressed` | `Reactive<boolean \| undefined>` | — | `aria-pressed`, pour une bascule comme un pouce levé. |
| `disabled` | `Reactive<boolean>` | `false` | Désactive le bouton. |
| `onClick` | `(event: MouseEvent) => void` | — | Exécute l'action. |
| `copy` | `Reactive<string>` | — | Le texte à mettre dans le presse-papiers. |
| `copiedLabel` | `string` | `"Copied"` | Le nom une fois la copie faite, aussi annoncé. |
| `onCopy` | `() => void` | — | Appelée une fois le texte dans le presse-papiers. |
| `onError` | `(error: Error) => void` | — | Appelée quand le presse-papiers manque ou refuse. |
| `timeout` | `number` | `2000` | La durée d'affichage de la coche, en ms. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du bouton. |

### MessageToolbar

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les actions et le sélecteur de branche. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la ligne. |

## Accessibilité

La rangée est une `toolbar` nommée « Message actions », avec un seul arrêt de tabulation : les flèches passent d'un bouton à l'autre. Sous chaque réponse d'une longue conversation, cela fait une pression de Tab par réponse au lieu d'une par bouton. Avant que le script ne s'exécute, chaque bouton est son propre arrêt de tabulation.

Chaque action doit avoir un nom. Une infobulle décrit un bouton mais ne le nomme pas, puisqu'elle n'apparaît qu'au survol et au focus : `label` reprend donc le texte de l'infobulle quand vous ne donnez pas de libellé. Une note est une bascule : `pressed` pose `aria-pressed`.

Un lecteur d'écran ne relit pas le nom qui change sur le bouton qui a le focus. Une action de copie, en plus de devenir « Copied », l'annonce donc dans une région live polie. Quand le presse-papiers refuse, rien n'est annoncé et `onError` est appelée.

| Touche | Action |
|---|---|
| <kbd>Tab</kbd> | Entre dans la rangée sur son dernier bouton actif, puis en sort. |
| <kbd>←</kbd> / <kbd>→</kbd> | Le bouton précédent ou suivant, en bouclant. |
| <kbd>Début</kbd> / <kbd>Fin</kbd> | Le premier ou le dernier bouton. |
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Exécute l'action. |
