# MessageQueue

Les messages qui attendent que l'agent ait fini sa réponse : chacun peut être envoyé tout de suite, modifié ou retiré. Placez-la au-dessus du champ de message, quand la personne peut écrire pendant que l'agent travaille.

Elle diffère de [Queue](/fr/nebula/components/queue), qui est la liste de tâches de l'agent, faites ou non, en sections : ici rien n'est fait ou à faire, et les boutons de chaque message sont toujours visibles.

La liste appartient à l'application. Un bouton ne fait qu'appeler : le message part quand l'application le retire, tout de suite ou quand un serveur a répondu.

```sh
ream nebula:add message-queue
```

Organisme · `organisms/MessageQueue.ts` · [Button](/fr/nebula/components/button)

## Utilisation

<Demo name="message-queue" :min-height="420" />

```ts
import { each, html, signal } from '@c9up/aurora'
import {
  MessageQueue,
  MessageQueueHeader,
  MessageQueueItem,
  MessageQueueItemActions,
  MessageQueueItemContent,
  MessageQueueItemEdit,
  MessageQueueItemRemove,
  MessageQueueItemSend,
  MessageQueueList,
} from '@c9up/nebula'

const messages = signal<readonly { id: string; text: string }[]>([
  { id: 'm1', text: 'Relance ensuite les tests.' },
])

MessageQueue({
  label: 'Messages en attente',
  returnFocus: () => document.querySelector<HTMLTextAreaElement>('textarea[name=message]'),
  children: html`
    ${MessageQueueHeader({ children: 'Envoyés après cette réponse' })}
    ${MessageQueueList({
      children: each(
        messages,
        (message) => message.id,
        (message) =>
          MessageQueueItem({
            children: () => html`
              ${MessageQueueItemContent({ children: () => message().text })}
              ${MessageQueueItemActions({
                children: html`
                  ${MessageQueueItemSend({ label: 'Envoyer maintenant', onClick: () => send(message().id) })}
                  ${MessageQueueItemEdit({ label: 'Modifier', onClick: () => edit(message().id) })}
                  ${MessageQueueItemRemove({ label: 'Retirer', onClick: () => remove(message().id) })}
                `,
              })}
            `,
          }),
      ),
    })}
  `,
})
```

Donnez les `children` de `MessageQueueItem` sous la forme `() =>` : ses parties lisent l'état du message.

## Exemples

### Occupé et verrouillé

`busy` dit qu'on est en train d'agir sur un message : ses boutons sont désactivés. `locked` est pour un message déjà remis à l'agent : il n'a plus de boutons.

```ts
MessageQueueItem({
  busy: () => message().isBeingRemoved,
  locked: () => message().isWithAgent,
  children: () => html`…`,
})
```

### Une erreur et des pièces jointes

`MessageQueueItemDescription` est une ligne sous le message. `tone: 'destructive'` l'affiche comme une erreur. Pour les pièces jointes, utilisez `QueueItemFile` et `QueueItemImage` de [Queue](/fr/nebula/components/queue).

```ts
html`
  ${MessageQueueItemContent({ children: 'Prends ces couleurs.' })}
  ${MessageQueueItemDescription({ tone: 'destructive', children: 'Non envoyé : le serveur n’a pas répondu.' })}
  ${MessageQueueItemAttachments({
    children: html`
      ${QueueItemImage({ src: preview })}
      ${QueueItemFile({ children: 'charte.pdf' })}
    `,
  })}
`
```

### Un bouton à vous, et un pied

`MessageQueueItemAction` prend un `label` et un symbole. `MessageQueueFooter` porte des boutons pour toute la file ; vide, il ne prend pas de place.

```ts
MessageQueueItemAction({
  label: 'Faire passer avant',
  onClick: () => moveUp(message().id),
  children: ArrowUpIcon(),
})

MessageQueueFooter({ children: Button({ size: 'sm', onClick: stopAndSend, children: 'Arrêter et envoyer' }) })
```

### Masquer une file vide

Une condition qui lit la liste elle-même reconstruit toute la file à chaque changement, et le focus va alors à `returnFocus` au lieu du message suivant. Mettez la condition dans un `memo` :

```ts
import { html, memo } from '@c9up/aurora'

const hasMessages = memo(() => messages().length > 0)

html`${() => (hasMessages() ? MessageQueue({ returnFocus, children: html`…` }) : null)}`
```

### Langue

```ts
MessageQueue({ label: 'Messages en attente', children: html`…` })

MessageQueueItemSend({ label: 'Envoyer maintenant', onClick: send })
MessageQueueItemEdit({ label: 'Modifier', onClick: edit })
MessageQueueItemRemove({ label: 'Retirer', onClick: remove })
```

Les noms par défaut sont en anglais — voir [langues](/fr/nebula/languages).

## API

### MessageQueue

Une `<section>`.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `label` | `Reactive<string>` | `'Queued messages'` | Le nom accessible de la section. |
| `returnFocus` | `() => HTMLElement \| null \| undefined` | — | Où va le focus quand le dernier message part avec lui, en général le champ de message. |
| `children` | `Slot` | — | L'en-tête, la liste, le pied. |
| `class` | `Reactive<string>` | — | Ajoutée aux classes de la section. |

### MessageQueueItem

Un message, un `<li>`.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `busy` | `Reactive<boolean>` | `false` | Désactive les boutons du message. |
| `locked` | `Reactive<boolean>` | `false` | Retire les boutons du message. |
| `children` | `Parts` | — | Le contenu, la description, les pièces jointes, les actions, dans un `() =>`. |
| `class` | `Reactive<string>` | — | Les classes de la ligne. |

### MessageQueueHeader, MessageQueueList, MessageQueueFooter

`MessageQueueHeader` dit ce que les messages attendent ; un changement est annoncé. `MessageQueueList` est un `<ul>`, qui défile au-delà de `max-h-48`. Les trois prennent `children` et `class`.

### MessageQueueItemContent, MessageQueueItemDescription, MessageQueueItemAttachments, MessageQueueItemActions

Toutes prennent `children` et `class`. Le contenu est coupé après deux lignes. `MessageQueueItemDescription` prend aussi `tone` : `Reactive<'muted' \| 'destructive'>`, `'muted'` par défaut. `MessageQueueItemActions` ne montre rien sur un message verrouillé.

### MessageQueueItemSend, MessageQueueItemEdit, MessageQueueItemRemove, MessageQueueItemAction

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `label` | `Reactive<string>` | `'Send now'`, `'Edit'`, `'Remove'` | Le nom accessible du bouton. Obligatoire pour `MessageQueueItemAction`. |
| `children` | `Slot` | une flèche, un crayon, une croix | Le symbole. `MessageQueueItemAction` n'en a pas par défaut. |
| `onClick` | `(event: MouseEvent) => void` | — | N'est pas appelé tant que le message est occupé. |
| `class` | `Reactive<string>` | — | Les classes du bouton. |

`MessageQueueItemActions` et les quatre boutons doivent être dans un `MessageQueueItem`.

## Au doigt

Les boutons sont visibles sans survol, et mesurent 36 px sur un écran tactile. La liste défile sous le doigt. Quand le focus revient dans un champ de texte, le clavier virtuel peut s'ouvrir.

## Accessibilité

La file est une section nommée qui contient une liste : un lecteur d'écran dit combien de messages attendent. L'en-tête est une zone annoncée. Une erreur dans une description n'est pas annoncée : annoncez-la vous-même si la personne doit l'entendre. Les boutons d'un message occupé restent atteignables au clavier et portent `aria-disabled`.

Retirer un message ne fait pas perdre le focus. Quand le bouton qui le détient disparaît, parce que son message est retiré ou verrouillé, le focus passe au même bouton du message suivant, sinon du précédent, sinon à `returnFocus()`. Cela vaut aussi quand le message part plus tard, après la réponse d'un serveur. Une personne passée à autre chose entre-temps y reste. Sans `returnFocus`, le focus est perdu avec le dernier message.

| Touche | Action |
|---|---|
| <kbd>Tab</kbd> | Passe d'un bouton au suivant. |
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Actionne le bouton. |
