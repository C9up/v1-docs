/** The demo of nebula's MessageQueue: messages that wait for a reply to end. */

import { each, html, ref, signal, type TemplateResult } from '@c9up/aurora'
import {
  Button,
  MessageQueue,
  MessageQueueFooter,
  MessageQueueHeader,
  MessageQueueItem,
  MessageQueueItemActions,
  MessageQueueItemAttachments,
  MessageQueueItemContent,
  MessageQueueItemDescription,
  MessageQueueItemEdit,
  MessageQueueItemRemove,
  MessageQueueItemSend,
  MessageQueueList,
  QueueItemFile,
  Textarea,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

interface Waiting {
  id: string
  text: string
  file?: string
  locked?: boolean
  busy?: boolean
}

const waitingOf = (lang: Lang): Waiting[] => [
  {
    id: 'm1',
    text: say(lang, 'Then run the tests again.', 'Relance ensuite les tests.'),
    locked: true,
  },
  {
    id: 'm2',
    text: say(lang, 'Use the colours of the charter.', 'Prends les couleurs de la charte.'),
    file: say(lang, 'charter.pdf', 'charte.pdf'),
  },
  {
    id: 'm3',
    text: say(
      lang,
      'And add a dark variant of the chart, with the same legend as the light one.',
      'Et ajoute une variante sombre du graphique, avec la même légende que la claire.',
    ),
  },
  { id: 'm4', text: say(lang, 'Write the changelog.', 'Écris le journal des changements.') },
]

function messageQueue(lang: Lang): TemplateResult {
  const messages = signal<readonly Waiting[]>(waitingOf(lang))
  const draft = signal('')
  const field = ref<HTMLDivElement>()

  const remove = (id: string): void => {
    messages(messages().filter((message) => message.id !== id))
  }
  /** As with a server: busy first, gone a moment later. */
  const removeLater = (id: string): void => {
    messages(messages().map((message) => (message.id === id ? { ...message, busy: true } : message)))
    setTimeout(() => remove(id), 600)
  }

  return html`<div class="flex w-full max-w-md flex-col gap-3">
    ${MessageQueue({
      label: say(lang, 'Waiting messages', 'Messages en attente'),
      returnFocus: () => field()?.querySelector('textarea'),
      children: html`
        ${MessageQueueHeader({
          children: () =>
            messages().length > 0
              ? say(lang, 'Sent after this reply', 'Envoyés après cette réponse')
              : say(lang, 'No message is waiting', 'Aucun message en attente'),
        })}
        ${MessageQueueList({
          children: each(
            messages,
            (message) => message.id,
            (message) =>
              MessageQueueItem({
                busy: () => message().busy === true,
                locked: () => message().locked === true,
                children: () => {
                  const { id, file, locked } = message()
                  return html`
                    ${MessageQueueItemContent({ children: () => message().text })}
                    ${
                      locked
                        ? MessageQueueItemDescription({
                            children: say(lang, 'Already with the agent', 'Déjà remis à l’agent'),
                          })
                        : null
                    }
                    ${
                      file === undefined
                        ? null
                        : MessageQueueItemAttachments({ children: QueueItemFile({ children: file }) })
                    }
                    ${MessageQueueItemActions({
                      children: html`
                        ${MessageQueueItemSend({
                          label: say(lang, 'Send now', 'Envoyer maintenant'),
                          onClick: () => remove(id),
                        })}
                        ${MessageQueueItemEdit({
                          label: say(lang, 'Edit', 'Modifier'),
                          onClick: () => {
                            draft(message().text)
                            remove(id)
                          },
                        })}
                        ${MessageQueueItemRemove({
                          label: say(lang, 'Remove', 'Retirer'),
                          onClick: () => removeLater(id),
                        })}
                      `,
                    })}
                  `
                },
              }),
          ),
        })}
        ${MessageQueueFooter({
          children: () =>
            messages().length > 0
              ? null
              : Button({
                  size: 'sm',
                  variant: 'outline',
                  onClick: () => messages(waitingOf(lang)),
                  children: say(lang, 'Start over', 'Recommencer'),
                }),
        })}
      `,
    })}
    <div ref=${field}>
      ${Textarea({
        label: 'Message',
        placeholder: say(lang, 'Your message…', 'Votre message…'),
        value: draft,
        onInput: (value) => draft(value),
      })}
    </div>
  </div>`
}

export const MESSAGE_QUEUE: Record<string, Demo> = {
  'message-queue': messageQueue,
}
