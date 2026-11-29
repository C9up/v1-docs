# Message

Un tour dans une conversation : un avatar, l'auteur, une [Bubble](/fr/nebula/components/bubble) avec le contenu, ses pièces jointes, et un horodatage ou un statut en dessous, disposés dans l'ordre de lecture. `align: 'end'` marque le tour de l'utilisateur courant et inverse la rangée avec `flex-row-reverse` : l'avatar passe du côté de fin de ligne et toute la rangée suit le sens d'écriture — le même traitement logique que la bulle.

Les enfants peuvent aussi être les parties, comme shadcn les écrit : `MessageAvatar`, puis `MessageContent` qui tient des `Bubble` et un `MessageFooter`, comme dans la démo. C'est ainsi qu'un message se lit quand aucune de ses props raccourcies (`author`, `avatarSrc`, `avatarFallback`, `timestamp`, `status`, `reactions`, `attachments`, `variant`) n'est donnée et que les enfants ne sont pas du simple texte ; `composed` impose l'une ou l'autre lecture.

L'horodatage est toujours un `<time datetime>`. Le texte visible est mis en forme pour le lecteur et peut être relatif (« il y a 2 min »), ce qu'une machine ne sait pas analyser ; `datetime` porte l'instant ISO à côté, pour qu'un lecteur d'écran, un robot ou un copier-coller gardent la vraie valeur.

```sh
ream nebula:add message
```

Molécule · `molecules/Message.ts` · [Avatar](/fr/nebula/components/avatar), [Bubble](/fr/nebula/components/bubble)

## Utilisation

<Demo name="message" />

```ts
import { html, type TemplateResult } from '@c9up/aurora'
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleReactions,
  Marker,
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
} from '@c9up/nebula'

const me = (): TemplateResult =>
  MessageAvatar({
    children: Avatar({
      children: () => html`${AvatarImage({ src: '/images/features/frontend.webp', alt: '@me' })}${AvatarFallback({ children: 'ME' })}`,
    }),
  })
const rabbit = (): TemplateResult =>
  MessageAvatar({
    children: Avatar({
      children: () => html`${AvatarImage({ src: '/images/features/database.webp', alt: '@rabbit' })}${AvatarFallback({ children: 'R' })}`,
    }),
  })

html`<div class="flex w-full max-w-sm flex-col gap-6 py-12">
  ${Message({
    align: 'end',
    children: html`${me()}${MessageContent({
      children: Bubble({ children: 'Je déploie en prod vite fait.' }),
    })}`,
  })}
  ${Message({
    children: html`${rabbit()}${MessageContent({
      children: Bubble({ variant: 'muted', children: 'Il est 16 h 55. Un vendredi.' }),
    })}`,
  })}
  ${Message({
    align: 'end',
    children: html`${me()}${MessageContent({
      children: html`
        ${Bubble({ children: 'C’est une ligne à changer.' })}
        ${MessageFooter({ children: 'Distribué' })}
      `,
    })}`,
  })}
  ${Message({
    children: html`${rabbit()}${MessageContent({
      children: BubbleGroup({
        children: html`
          ${Bubble({ variant: 'muted', children: 'C’est toujours une ligne à changer 😭.' })}
          ${Bubble({
            variant: 'muted',
            composed: true,
            children: html`
              ${BubbleContent({ children: 'Bon, je regarde.' })}
              ${BubbleReactions({ label: 'Réactions : pouce levé', children: html`<span>👍</span>` })}
            `,
          })}
        `,
      }),
    })}`,
  })}
  ${Marker({
    label: html`<span class="shimmer"><span class="font-medium">Oliver</span> écrit...</span>`,
  })}
</div>`
```

## Exemples

### Votre propre tour

```ts
Message({
  align: 'end',
  timestamp: new Date(),
  children: 'Merci, je le lis.',
})
```

Votre propre tour n'a en général ni auteur ni avatar : chacun n'est dessiné que s'il est fourni. `align` est lu une seule fois, à la construction — un message ne change pas de côté.

### Une photo, ou des initiales

```ts
Message({
  author: 'Ada Lovelace',
  avatarSrc: '/avatars/ada.jpg',
  avatarFallback: 'AL',
  children: 'Bonjour !',
})
```

Les initiales s'affichent pendant que la photo charge, quand elle échoue à charger et quand il n'y en a pas. Quand `author` est une chaîne, c'est aussi l'`alt` de la photo.

### Envoi en cours, échec

`status` prend la place de l'horodatage sous la bulle pendant qu'un tour est en route. Il est lu à la construction : un tour qui passe d'« en cours » à « envoyé » est reconstruit par la liste où il vit :

```ts
import { signal } from '@c9up/aurora'
import { Message } from '@c9up/nebula'

interface Outgoing { text: string; sentAt?: string; failed?: boolean }

const outbox = signal<readonly Outgoing[]>([])

const turns = () =>
  outbox().map((turn) =>
    Message({
      align: 'end',
      status: turn.failed === true ? 'Non envoyé' : turn.sentAt === undefined ? 'Envoi…' : undefined,
      timestamp: turn.sentAt,
      children: turn.text,
    }),
  )
```

Passez `turns` comme `children` à un [MessageScroller](/fr/nebula/components/message-scroller).

### Comment se lit l'heure

Par défaut, l'heure est une heure locale courte (`Intl.DateTimeFormat` avec `timeStyle: 'short'`). `formatTime` la remplace :

```ts
const relative = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' })

Message({
  author: 'Ada',
  timestamp: sentAt,
  formatTime: (date) => relative.format(Math.round((date.getTime() - Date.now()) / 60_000), 'minute'),
  children: 'Correctif poussé.',
})
```

Une chaîne `timestamp` qui n'est pas une date n'affiche aucune heure plutôt qu'« Invalid Date ».

### Pièces jointes et réactions

```ts
import { Attachment, Message } from '@c9up/nebula'

Message({
  author: 'Ada',
  children: 'Voici les chiffres.',
  attachments: Attachment({ name: 'q3-figures.xlsx', size: 48_213, href: '/files/q3-figures.xlsx' }),
  reactions: [{ emoji: '👍', count: 2, active: true, onToggle: () => toggleReaction('👍') }],
})
```

`reactions` et `variant` sont transmis tels quels à la bulle — voir [Bubble](/fr/nebula/components/bubble#reactions).

### Une réponse en Markdown

Rendez le texte de l'assistant avec [Markdown](/fr/nebula/components/markdown), dans une bulle `ghost` pour que la réponse n'ait pas de cadre. Gardez les messages de la personne en texte brut :

```ts
import { html } from '@c9up/aurora'
import { Bubble, BubbleContent, Markdown, Message, MessageContent } from '@c9up/nebula'

const response = `Voici comment afficher du Markdown dans un message :

1. Rendez le texte de l'assistant avec **Markdown**.
2. Gardez les messages de la personne en texte brut.
3. Utilisez une bulle \`ghost\` pour que la réponse n'ait pas de cadre.
`

html`<div class="flex w-full max-w-sm flex-col gap-8 py-12">
  ${Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({ composed: true, children: BubbleContent({ children: 'Comment afficher du Markdown dans un message ?' }) }),
    }),
  })}
  ${Message({
    children: MessageContent({
      children: Bubble({ variant: 'ghost', composed: true, children: BubbleContent({ children: Markdown({ children: response, copyLabel: 'Copier', copiedLabel: 'Copié' }) }) }),
    }),
  })}
</div>`
```

## API

### Message

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le contenu du tour, rendu dans une `Bubble` ; ou les parties, quand aucune prop raccourcie n'est donnée et que ce n'est pas du simple texte. |
| `composed` | `boolean` | — | `true` : les enfants sont les parties, et seuls `align` et `class` sont lus. `false` : le raccourci, toujours. Absent, il suit les enfants comme ci-dessus. |
| `author` | `Child` | — | Le nom au-dessus de la bulle. Une chaîne sert aussi d'`alt` à l'avatar. |
| `avatarSrc` | `string` | — | La photo de l'auteur. |
| `avatarFallback` | `Child` | — | Des initiales, affichées pendant que la photo charge, quand elle échoue et quand il n'y en a pas. L'avatar est dessiné quand celle-ci ou `avatarSrc` est fourni. |
| `timestamp` | `Date \| string` | — | Une `Date` ou une chaîne ISO, rendue en `<time datetime>`. |
| `formatTime` | `(date: Date) => string` | heure locale courte | Comment se lit l'horodatage. |
| `align` | `Reactive<'start' \| 'end'>` | `'start'` | `'end'` pour le tour de l'utilisateur courant. La rangée n'est inversée que pour la constante `'end'`. |
| `variant` | `Reactive<BubbleVariants['variant']>` | `'default'` | L'allure de la bulle — voir [Bubble](/fr/nebula/components/bubble#api). |
| `reactions` | `readonly BubbleReaction[]` | — | Transmis à la bulle. |
| `attachments` | `Slot` | — | Des [Attachment](/fr/nebula/components/attachment), sous la bulle. |
| `status` | `Child` | — | Affiché sous la bulle à la place de l'horodatage — « Envoi… », « Échec ». |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la rangée. |

### MessageGroup, MessageAvatar, MessageContent, MessageHeader, MessageFooter

Les parties dont un `Message` est fait, et ce que sont ses enfants dans la lecture par parties. `MessageGroup` empile des messages. `MessageAvatar` encadre l'avatar et le remonte au niveau de la bulle quand un pied suit. `MessageContent` est la colonne de l'en-tête, de la bulle et du pied. `MessageHeader` tient l'auteur et `MessageFooter` l'heure ou le statut. Chacune prend `children?: Slot`, `class?: Reactive<string>` et `id?: string`.

## Accessibilité

La rangée est `role="article"`, ce qui regroupe ses parties : un lecteur d'écran rencontre un tour plutôt qu'une photo, un nom, une heure et un paragraphe épars comme quatre choses sans rapport. L'article n'a pas de nom accessible propre ; l'auteur est lu comme son premier texte. L'heure est un `<time>` dont le `datetime` porte l'instant ISO, quoi que dise le texte visible. La photo de l'avatar prend `author` comme `alt` quand c'est une chaîne, et un `alt` vide sinon.

Le message ne gère aucune touche ; les boutons de réaction sont des boutons natifs — voir [Bubble](/fr/nebula/components/bubble#accessibilite). Un message ne transmet jamais `collapsible` à sa bulle : il n'a donc pas de bouton « Show more ». Le format d'heure par défaut suit la locale du navigateur ; `formatTime` le remplace — voir [langues](/fr/nebula/languages).
