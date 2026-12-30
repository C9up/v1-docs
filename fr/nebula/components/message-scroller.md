# MessageScroller

Une conversation qui suit son dernier message sans arracher le lecteur à sa lecture. Ce sont les parties de shadcn — un fournisseur, la racine, la vue, le contenu, les éléments et les boutons de défilement — avec le comportement de la primitive de shadcn :

- **Suivre la fin.** Avec `autoScroll`, la vue reste à la fin pendant que le texte arrive, mais seulement si le lecteur y est. Une molette, un glissé tactile ou une touche de défilement rend la vue au lecteur ; revenir à la fin la fait suivre de nouveau.
- **Les tours ancrés.** Un élément marqué `scrollAnchor` — la question de l'utilisateur — défile en haut de la vue quand il est ajouté, en laissant voir 64 px du tour précédent, au lieu de sauter tout en bas. La réponse grandit ensuite en dessous. Une cale après les éléments fait la place tant que la réponse est courte.
- **La première mesure.** Tant que la vue n'a pas pris sa première position (la fin, par défaut), la racine et la vue portent `data-pending-scroll`, qui masque la vue : le fil ne s'affiche jamais un instant en haut. C'est le script qui le pose au montage de la vue, jamais le serveur : une page dont le script tarde, est bloqué ou échoue montre quand même la conversation.
- **Les éléments ajoutés au-dessus.** Des tours plus anciens chargés en haut laissent la vue où elle était.
- **Les bords.** `data-scrollable="start end"` dit de quel côté il reste à lire, et un `MessageScrollerButton` de ce côté devient actif.

```sh
ream nebula:add message-scroller
```

Organisme · `organisms/MessageScroller.ts` · [Button](/fr/nebula/components/button)

## Utilisation

<Demo name="message-scroller" />

La démo rejoue une conversation écrite d'avance : Envoyer ajoute la question suivante, la réponse arrive mot à mot, et la question se pose en haut de la vue. La part du composant :

```ts
import { each, html, signal } from '@c9up/aurora'
import {
  Card, CardContent, Message, MessageScroller, MessageScrollerButton, MessageScrollerContent,
  MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport,
} from '@c9up/nebula'

interface ChatTurn { id: string; role: 'user' | 'assistant'; text: string }

const turns = signal<readonly ChatTurn[]>(firstExchange)
const busy = signal(false)

MessageScrollerProvider({
  children: () => html`${Card({
    class: 'mx-auto h-140 w-full max-w-sm gap-0',
    children: html`
      ${/* CardHeader : « Nouvelle discussion », « Comment puis-je vous aider ? », un bouton pour recommencer */ ''}
      ${CardContent({
        class: 'flex-1 overflow-hidden p-0',
        children: MessageScroller({
          children: html`
            ${MessageScrollerViewport({
              label: 'Messages',
              children: MessageScrollerContent({
                busy,
                class: 'p-(--card-spacing)',
                children: each(turns, (turn) => turn.id, (turn) =>
                  MessageScrollerItem({
                    messageId: turn().id,
                    scrollAnchor: turn().role === 'user',
                    children: () =>
                      turn().role === 'user'
                        ? Message({ align: 'end', variant: 'secondary', children: turn().text })
                        : Message({ variant: 'ghost', children: turn().text }),
                  }),
                ),
              }),
            })}
            ${MessageScrollerButton({ label: 'Aller à la fin' })}
          `,
        }),
      })}
      ${/* CardFooter : la question en attente et le bouton Envoyer */ ''}
    `,
  })}`,
})
```

La vue défile dans la hauteur que lui donne son parent : ici le `h-140` de la carte. Une vue sans hauteur propre grandit avec son contenu et ne défile jamais.

## Exemples

### Suivre une réponse qui arrive

```ts
MessageScrollerProvider({
  autoScroll: true,
  children: () => MessageScroller({
    class: 'h-96',
    children: html`
      ${MessageScrollerViewport({
        label: 'Messages',
        children: MessageScrollerContent({
          children: () => turns().map((turn) => MessageScrollerItem({ messageId: turn.id, children: turn.text })),
        }),
      })}
      ${MessageScrollerButton({ label: 'Aller à la fin' })}
    `,
  }),
})
```

La croissance est suivie par un `ResizeObserver` sur le contenu et sur la vue, et les éléments par un `MutationObserver` : une réponse qui grandit sur place déplace la fin sans ajouter de nœud, et la vue la suit quand même.

### Commandes et état

Dans le fournisseur, trois fonctions le lisent pendant la construction d'un composant, comme les hooks de shadcn s'appellent pendant un rendu :

```ts
import { useMessageScroller, useMessageScrollerScrollable, useMessageScrollerVisibility } from '@c9up/nebula'

const { scrollToEnd, scrollToStart, scrollToMessage } = useMessageScroller()
const scrollable = useMessageScrollerScrollable() // signal : { start, end }
const visibility = useMessageScrollerVisibility() // signal : { currentAnchorId, visibleMessageIds }

scrollToMessage('turn-4', { align: 'start', behavior: 'smooth' })
```

`scrollToMessage` trouve un élément par son `messageId` ; appelée avant que l'élément existe, elle l'attend. La visibilité n'est suivie que tant qu'un composant qui a appelé `useMessageScrollerVisibility` est monté.

### Une longue conversation

<Demo name="message-scroller-items" :min-height="600" />

```ts
MessageScrollerContent({
  busy,
  children: () =>
    MessageScrollerItems<Turn>({
      items: turns, // 10 000, du plus ancien au plus récent
      messageId: (turn) => turn.id,
      scrollAnchor: (turn) => turn.role === 'user',
      textValue: (turn) => turn.text,
      render: (turn) =>
        html`${() =>
          turn().role === 'user'
            ? Message({ align: 'end', variant: 'secondary', children: turn().text })
            : Message({ variant: 'ghost', children: turn().text })}`,
    }),
})
```

Au-delà de quelques centaines de tours, donnez la conversation sous forme de données à `MessageScrollerItems`, dans `MessageScrollerContent`. Seuls les tours visibles sont construits, plus trois de chaque côté ; deux blocs vides, au-dessus et en dessous, gardent la hauteur des autres, si bien que la barre de défilement a la longueur de toute la conversation. Chaque tour est mesuré une fois construit, et `estimateSize` (`160`) n'est que l'estimation pour les tours pas encore vus.

Le défilement se comporte comme avec `MessageScrollerItem`, tour construit ou non : il s'ouvre à la fin (ou au début, ou sur le dernier tour ancré), suit une réponse qui grandit tant que le lecteur est en bas, fait défiler un nouveau tour ancré en haut en laissant voir le tour d'avant, et `scrollToMessage` atteint un tour loin de l'écran. Un lecteur qui est remonté garde le message qu'il lisait quand des messages arrivent en dessous ou quand des plus anciens se chargent au-dessus, y compris tout en haut de la liste.

`render` reçoit des accesseurs, comme `each` les donne : un tour est construit une fois et suit son message quand il change, si bien qu'une réponse qui arrive se met à jour sur place. Changez `items` d'un bloc, par un nouveau tableau : ajoutez à la fin pour envoyer, au début pour charger l'historique, remplacez tout pour ouvrir une autre conversation. Un message qui change est un nouvel objet dans ce tableau (`{ ...turn, text }`), comme `each` l'attend : une ligne se redessine quand son message est un autre objet, si bien qu'un message modifié sur place garde son ancien affichage.

Le serveur envoie les tours du premier écran, les derniers quand le fil s'ouvre à la fin, sans aucun attribut `style`. <kbd>Ctrl</kbd>+<kbd>F</kbd> ne trouve que les tours construits : gardez `MessageScrollerItem` pour une conversation assez courte pour être cherchée en entier.

### La forme en un appel

Hors d'un fournisseur, `MessageScroller` construit le sien : fournisseur (qui suit la fin), vue, contenu et bouton de fin, autour des tours que vous lui donnez.

```ts
MessageScroller({
  label: 'Discussion avec le support',
  jumpLabel: 'Revenir au dernier message',
  class: 'h-96',
  children: () => messages().map((m) => Message({ author: m.author, children: m.text })),
})
```

## API

### MessageScrollerProvider

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `autoScroll` | `boolean` | `false` | Suivre la fin tant que le lecteur y est. |
| `defaultScrollPosition` | `'start' \| 'end' \| 'last-anchor'` | `'end'` | Où s'ouvrent les premiers éléments. `'last-anchor'` s'ouvre sur le dernier tour ancré. |
| `scrollEdgeThreshold` | `number` | `8` | La distance à un bord qui compte encore comme au bord, en px. |
| `scrollPreviousItemPeek` | `number` | `64` | Ce qui reste visible du tour avant une ancre, en px. |
| `scrollMargin` | `number` | `0` | La place gardée au-dessus d'un message vers lequel on défile, en px. |
| `children` | `Parts` | — | La vue et ce qui la lit. |

### MessageScroller

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Dans un fournisseur : la vue et les boutons. Hors d'un fournisseur : les tours. |
| `label` | `string` | `'Messages'` | Hors d'un fournisseur : le nom de la vue. |
| `jumpLabel` | `string` | `'Scroll to end'` | Hors d'un fournisseur : le nom du bouton de fin. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la racine. C'est là que va la hauteur. |

### MessageScrollerViewport

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le contenu. |
| `label` | `string` | `'Messages'` | Le nom accessible de la région. |
| `role` | `string` | `'region'` | Le rôle de la vue. |
| `preserveScrollOnPrepend` | `boolean` | `true` | Garder la vue en place quand des éléments s'ajoutent au-dessus. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la vue. |

### MessageScrollerContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les éléments. |
| `role` | `string` | `'log'` | Le rôle de la liste. |
| `busy` | `Reactive<boolean>` | — | Pose `aria-busy` pendant qu'une réponse arrive. |
| `spacerClass` | `string` | — | Les classes de la cale après les éléments. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du contenu. |

### MessageScrollerItem

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le tour. |
| `messageId` | `string` | — | Nomme l'élément pour `scrollToMessage` et l'état de visibilité. |
| `scrollAnchor` | `boolean` | `false` | Faire défiler l'élément en haut quand il est ajouté. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de l'élément. L'élément laisse le navigateur sauter la mise en page des tours loin de l'écran (`content-visibility: auto`). |

### MessageScrollerItems

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `items` | `Reactive<readonly T[]>` | — | Les messages, du plus ancien au plus récent. |
| `messageId` | `(item: T) => string` | — | L'identifiant de chaque message : la clé de sa ligne, et le nom sous lequel `scrollToMessage` et l'état de visibilité le connaissent. |
| `render` | `(item: () => T, index: () => number) => Slot` | — | Construit le tour d'un message, une fois ; les accesseurs suivent le message quand il change. |
| `scrollAnchor` | `(item: T) => boolean` | — | Faire défiler le message en haut quand il est ajouté — le tour de l'utilisateur. |
| `textValue` | `(item: T) => string` | le texte de la ligne | Ce qui est lu quand le message est ajouté. Sans lui, un message ajouté loin de l'écran n'est pas lu. |
| `estimateSize` | `number` | `160` | La hauteur d'un message tant qu'il n'est pas mesuré, en px. |
| `overscan` | `number` | `3` | Messages construits au-delà de chaque bord de la vue. |
| `itemClass` | `Reactive<string>` | — | Fusionnée dans les classes de la ligne de chaque message. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du bloc. Le bloc reprend le `gap` du contenu. |

### MessageScrollerButton

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `direction` | `'start' \| 'end'` | `'end'` | Le bord vers lequel il fait défiler. |
| `behavior` | `ScrollBehavior` | `'smooth'` | Comment il y va. |
| `variant` | `variant` de Button | `'secondary'` | L'aspect du bouton. |
| `size` | `size` de Button | `'icon-sm'` | La taille du bouton. |
| `label` | `string` | `'Scroll to end'` / `'Scroll to start'` | Le nom masqué à côté de la flèche. |
| `children` | `Slot` | une flèche et `label` | Remplace le contenu. |
| `onClick` | `(event: MouseEvent) => void` | — | Passe en premier ; `preventDefault()` annule le défilement. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du bouton. |

### Fonctions

| Fonction | Rend |
|---|---|
| `useMessageScroller()` | `{ scrollToEnd(options?), scrollToStart(options?), scrollToMessage(id, options?) }`, chacune `true` quand elle a pu agir. `options` vaut `{ align?, behavior?, scrollMargin? }`, `align` l'une de `'start' \| 'center' \| 'end' \| 'nearest'`. |
| `useMessageScrollerScrollable()` | Un signal de `{ start: boolean; end: boolean }`. |
| `useMessageScrollerVisibility()` | Un signal de `{ currentAnchorId: string \| null; visibleMessageIds: readonly string[] }`. |

## Accessibilité

La vue est une `role="region"` focalisable, nommée par `label` : au clavier, vous la faites défiler avec les touches du navigateur ; ces touches, comme la molette ou un glissé tactile, rendent la vue au lecteur. Le contenu est `role="log"` avec `aria-relevant="additions"` : les lecteurs d'écran annoncent les nouveaux tours à leur arrivée.

Avec `MessageScrollerItems`, les tours sont dans un bloc marqué `aria-live="off"` : la fenêtre les construit et les retire au fil du défilement, et cela ne doit pas être lu comme des messages qui arrivent. Un élément masqué à côté, toujours dans le fil, lit les messages ajoutés : leur `textValue`, ou le texte de leur ligne. Le premier remplissage, l'historique chargé au-dessus et une nouvelle conversation ne sont pas lus.

Un bouton de défilement est un `<button>` natif avec un nom masqué. Tant qu'il ne reste rien à lire de son côté, il est `inert`, hors de l'ordre de tabulation, et s'efface. Un clic lui retire le focus et fait défiler.

Les noms sont en anglais par défaut : `label` sur la vue et sur le bouton les remplace — voir [langues](/fr/nebula/languages).
