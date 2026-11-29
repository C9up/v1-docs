# Chat

L'écran d'une conversation avec un agent. Trois bandes : un en-tête avec le titre du fil, sa description et ses actions ; le fil, qui prend la hauteur restante ; et la zone de saisie, tenue en bas. Une longue conversation défile dans la bande du fil et ne pousse jamais le champ hors de l'écran.

`Chat` est un template : il place ce qu'on lui donne et ne garde aucun état. Le fil est un `Conversation`, l'organisme de cette page : un [MessageScroller](/fr/nebula/components/message-scroller) où le message de la personne sert d'ancre. Une nouvelle question se pose près du haut, et la réponse arrive en dessous. La zone de saisie est un [PromptInput](/fr/nebula/components/prompt-input), avec des [Suggestions](/fr/nebula/components/suggestion) au-dessus si vous le souhaitez.

```sh
ream nebula:add chat
```

Template · `templates/Chat.ts` · aucune dépendance<br>
Organisme · `organisms/Conversation.ts` · [button](/fr/nebula/components/button), [empty](/fr/nebula/components/empty), [message-scroller](/fr/nebula/components/message-scroller)

## Utilisation

<Demo name="chat" :min-height="820" />

La démo joue un agent scénarisé. À chaque tour, une réflexion et une commande arrivent dans une [Trace](/fr/nebula/components/trace), puis la réponse, écrite en [Markdown](/fr/nebula/components/markdown) au fil du flux. L'écran autour est celui-ci :

```ts
import { each, html, signal } from '@c9up/aurora'
import {
  Bubble,
  Button,
  Chat,
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
  DropdownMenuSeparator,
  GlobeIcon,
  Markdown,
  Message,
  MessageCircleDashedIcon,
  MessageContent,
  MessageScrollerItem,
  PaperclipIcon,
  PromptInput,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuItem,
  PromptInputActionMenuTrigger,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  RotateCwIcon,
  TelescopeIcon,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@c9up/nebula'

// messages, busy, send et reset viennent de l'état de votre chat ; steps() dessine la Trace d'un tour.
const render = (message: () => ChatMessage) =>
  message().role === 'user'
    ? MessageScrollerItem({
        messageId: message().id,
        scrollAnchor: true,
        children: Message({
          align: 'end',
          children: MessageContent({ children: Bubble({ align: 'end', variant: 'muted', children: message().text }) }),
        }),
      })
    : MessageScrollerItem({
        messageId: message().id,
        children: Message({
          children: MessageContent({
            class: 'gap-3',
            children: html`${steps(message())}${Markdown({ children: () => message().text, copyLabel: 'Copier', copiedLabel: 'Copié', newTabLabel: ' (s’ouvre dans un nouvel onglet)' })}`,
          }),
        }),
      })

Chat({
  class: 'h-200',
  title: 'Nouveau fil',
  description: 'Demandez à l’agent de modifier votre code.',
  actions: Tooltip({
    children: () => html`
      ${TooltipTrigger({
        children: Button({ variant: 'outline', size: 'icon', label: 'Recommencer la conversation', disabled: busy, onClick: reset, children: RotateCwIcon() }),
      })}
      ${TooltipContent({ children: html`<p>Recommencer</p>` })}
    `,
  }),
  children: html`
    <div class="h-full" ?hidden="${() => messages().length > 0}">${ConversationEmptyState({
      icon: MessageCircleDashedIcon(),
      title: 'Que construisons-nous ?',
      description: 'L’agent peut lire votre code, lancer des commandes et faire des modifications. Appuyez sur envoyer pour commencer.',
    })}</div>
    <div class="h-full min-h-0" ?hidden="${() => messages().length === 0}">${Conversation({
      children: () => html`
        ${ConversationContent({ busy, class: 'gap-6 px-8 py-0', children: each(messages, (message) => message.id, render) })}
        ${ConversationScrollButton({ label: 'Aller à la fin' })}
      `,
    })}</div>
  `,
  composer: PromptInput({
    onSubmit: ({ text }) => send(text),
    children: () => html`
      ${PromptInputTextarea({ placeholder: 'Demandez à l’agent…', label: 'Message', class: 'min-h-14' })}
      ${PromptInputFooter({
        class: 'pt-1',
        children: html`
          ${PromptInputActionMenu({
            children: () => html`
              ${PromptInputActionMenuTrigger({ class: 'rounded-lg', label: 'Ajouter du contexte' })}
              ${PromptInputActionMenuContent({
                class: 'w-44',
                children: () => html`
                  ${PromptInputActionMenuItem({ children: html`${PaperclipIcon()}Ajouter photos et fichiers` })}
                  ${DropdownMenuSeparator({})}
                  ${PromptInputActionMenuItem({ children: html`${TelescopeIcon()}Recherche approfondie` })}
                  ${PromptInputActionMenuItem({ children: html`${GlobeIcon()}Recherche web` })}
                `,
              })}
            `,
          })}
          ${PromptInputSubmit({ disabled: busy, label: 'Envoyer', class: 'ml-auto rounded-lg' })}
        `,
      })}
    `,
  }),
})
```

## Exemples

### Télécharger la conversation

`ConversationDownload` enregistre le fil dans un fichier Markdown. Il se place dans le coin haut du fil :

```ts
Conversation({
  children: () => html`
    ${ConversationContent({ children: each(messages, (message) => message.id, render) })}
    ${ConversationDownload({ messages, label: 'Télécharger la conversation' })}
    ${ConversationScrollButton({ label: 'Aller à la fin' })}
  `,
})
```

Les messages au format de l'AI SDK (des `parts` de type `text`) ou avec un simple `text` conviennent tous deux. `messagesToMarkdown(messages)` donne le même texte sans le bouton.

### Des suggestions au-dessus du champ

La bande de saisie empile ce qu'on lui donne :

```ts
Chat({
  title: 'Nouveau fil',
  children: Conversation({ children: () => html`…` }),
  composer: html`
    ${Suggestions({ label: 'Suggestions', children: html`${prompts.map((prompt) => Suggestion({ suggestion: prompt, onClick: send }))}` })}
    ${PromptInput({ onSubmit, children: () => html`…` })}
  `,
})
```

## API

### Chat

L'écran. Une `<section>` nommée par son titre, qui remplit la hauteur de son parent : donnez une hauteur au parent, ou dans `class`.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `title` | `Child` | — | Le nom du fil, un `<h2>`. Il nomme la section. |
| `description` | `Child` | — | Sous le titre, en gris. |
| `actions` | `Slot` | — | Au bout de l'en-tête : recommencer, partager, télécharger. |
| `children` | `Slot` | — | Le fil : un `Conversation`, ou un état vide. |
| `composer` | `Slot` | — | En bas : les suggestions et le champ de saisie. |
| `class` | `Reactive<string>` | — | Les classes de la section. |

Sans titre, description ni actions, l'en-tête n'est pas rendu.

### Conversation

Le défilement et son état ; il remplit la hauteur de son parent.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `autoScroll` | `boolean` | `true` | Suit la réponse tant que le lecteur est en bas. |
| `defaultScrollPosition` | `'start' \| 'end' \| 'last-anchor'` | `'end'` | Où commence un fil ouvert avec des messages. |
| `scrollPreviousItemPeek` | `number` | `64` | La part du tour précédent qui reste visible au-dessus d'une ancre, en px. |
| `children` | `Parts` | — | Le contenu et les boutons, dans un `() =>`. |
| `class` | `Reactive<string>` | — | Les classes du défilement. |

### ConversationContent

La zone qui défile et le journal qu'elle contient. Placez chaque message dans un `MessageScrollerItem` avec son `messageId`, et mettez `scrollAnchor` sur les tours de la personne.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les messages. |
| `label` | `string` | `'Messages'` | Le nom de la zone. |
| `busy` | `Reactive<boolean>` | — | `aria-busy` sur le journal pendant qu'une réponse arrive. |
| `class` | `Reactive<string>` | — | Les classes du journal : l'écart entre les tours et les marges. |

### ConversationEmptyState

Un état [Empty](/fr/nebula/components/empty) pour le fil avant le premier message.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `title` | `Slot` | `'No messages yet'` | Le titre. |
| `description` | `Slot` | `'Start a conversation to see messages here'` | Le texte dessous ; `null` le retire. |
| `icon` | `Child` | — | Une icône, dans une tuile. |
| `children` | `Slot` | — | Remplace le titre, le texte et l'icône. |
| `class` | `Reactive<string>` | — | Fusionné après `h-full`. |

### ConversationScrollButton

Le bouton de fin du MessageScroller : il ramène le lecteur au message le plus récent, et n'apparaît que s'il reste du contenu en dessous. Prend les props de [MessageScrollerButton](/fr/nebula/components/message-scroller).

### ConversationDownload

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `messages` | `Reactive<readonly ConversationMessage[]>` | — | `{ role, text?, parts? }`. |
| `filename` | `string` | `'conversation.md'` | Le nom du fichier. |
| `formatMessage` | `(message, index) => string` | `**Role:** texte` | Écrit un message. |
| `label` | `string` | `'Download conversation'` | Le nom masqué du bouton. |
| `children` | `Slot` | — | Remplace l'icône de téléchargement. |
| `variant`, `size` | | `'outline'`, `'icon'` | L'aspect du bouton. |
| `class` | `Reactive<string>` | — | Fusionné dans les classes du bouton. |

## Accessibilité

L'écran est une `<section>` nommée par son titre `<h2>`. Le fil est une `region` nommée « Messages », et les messages sont dans un `log` avec `aria-relevant="additions"` : un lecteur d'écran annonce chaque nouveau message. `busy` pose `aria-busy` pendant qu'une réponse arrive. Le bouton de défilement est un vrai bouton, retiré de l'ordre de tabulation quand le lecteur est déjà en bas. Chaque message est un `article`.
