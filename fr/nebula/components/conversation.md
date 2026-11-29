# Conversation

Le fil d'une conversation avec un agent : les messages, qui restent défilés jusqu'au dernier pendant que la réponse arrive, un état vide avant le premier message, un bouton pour revenir à la fin, et le téléchargement du fil en Markdown. C'est l'organisme qui se trouve dans le template [Chat](/fr/nebula/components/chat), et il fonctionne seul dans n'importe quelle mise en page.

```sh
ream nebula:add conversation
```

Organisme · `organisms/Conversation.ts` · [button](/fr/nebula/components/button), [empty](/fr/nebula/components/empty), [message-scroller](/fr/nebula/components/message-scroller)

## Utilisation

<Demo name="conversation" :min-height="560" />

```ts
import { each, html, signal } from '@c9up/aurora'
import { Conversation, ConversationContent, ConversationScrollButton, Message, MessageContent } from '@c9up/nebula'

const messages = signal([{ id: '1', role: 'user', text: 'Pourquoi la CI échoue-t-elle ?' }])

Conversation({
  children: () => html`
    ${ConversationContent({
      children: each(messages, (message) => message.id, (message) =>
        Message({ align: message.role === 'user' ? 'end' : 'start', children: MessageContent({ children: message.text }) }),
      ),
    })}
    ${ConversationScrollButton({})}
  `,
})
```

Les parties (`Conversation`, `ConversationContent`, `ConversationEmptyState`, `ConversationScrollButton`, `ConversationDownload`), leurs props et les exemples sont sur la page [Chat](/fr/nebula/components/chat#conversation), à côté de l'écran qui les utilise.

## Accessibilité

`ConversationContent` est une région `role="log"` : un lecteur d'écran annonce chaque nouveau message une fois, et `busy` pose `aria-busy` pendant que la réponse arrive, pour qu'elle soit lue quand elle est complète plutôt que mot à mot.
