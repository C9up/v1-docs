/**
 * The demos of the AI Elements around one message: its actions, its
 * branches, and the menu that opens the question elsewhere.
 *
 * One file per group, so the agents and people writing them do not edit the
 * same file. Each reproduces the demo of Vercel's AI Elements page.
 */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import {
  Bubble,
  BubbleContent,
  Message,
  MessageAction,
  MessageActions,
  MessageBranch,
  MessageBranchContent,
  MessageBranchNext,
  MessageBranchPage,
  MessageBranchPrevious,
  MessageBranchSelector,
  MessageContent,
  MessageToolbar,
  OpenIn,
  OpenInChatGPT,
  OpenInClaude,
  OpenInContent,
  OpenInCursor,
  OpenInLabel,
  OpenInScira,
  OpenInSeparator,
  OpenInT3,
  OpenInTrigger,
  OpenInv0,
  RefreshCcwIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

/** The reader's question, on the right. */
function question(text: string): TemplateResult {
  return Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({ align: 'end', variant: 'muted', composed: true, children: BubbleContent({ children: text }) }),
    }),
  })
}

/** Retry, like, dislike and copy: the usual row under an answer. */
function actions(lang: Lang, answer: () => string): TemplateResult {
  // A rating is one of the two, or none.
  const rating = signal<'up' | 'down' | null>(null)
  const rate = (value: 'up' | 'down') => () => rating(rating() === value ? null : value)
  return MessageActions({
    label: say(lang, 'Message actions', 'Actions du message'),
    children: html`
      ${MessageAction({
        label: say(lang, 'Retry', 'Régénérer'),
        tooltip: say(lang, 'Regenerate the answer', 'Régénérer la réponse'),
        children: RefreshCcwIcon(),
      })}
      ${MessageAction({
        label: say(lang, 'Like', 'J’aime'),
        pressed: () => rating() === 'up',
        onClick: rate('up'),
        children: ThumbsUpIcon(),
      })}
      ${MessageAction({
        label: say(lang, 'Dislike', 'Je n’aime pas'),
        pressed: () => rating() === 'down',
        onClick: rate('down'),
        children: ThumbsDownIcon(),
      })}
      ${MessageAction({
        label: say(lang, 'Copy', 'Copier'),
        copiedLabel: say(lang, 'Copied', 'Copié'),
        tooltip: say(lang, 'Copy the answer', 'Copier la réponse'),
        copy: answer,
      })}
    `,
  })
}

function messageActions(lang: Lang): TemplateResult {
  const answer = say(
    lang,
    'Use a CSS grid on the parent with place-items: center. It centers the child on both axes, whatever its size.',
    'Mettez une grille CSS sur le parent avec place-items: center. L’enfant est centré sur les deux axes, quelle que soit sa taille.',
  )
  return html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
    ${question(say(lang, 'How do I center a div?', 'Comment centrer une div ?'))}
    ${Message({
      children: MessageContent({
        children: html`<p>${answer}</p>${actions(lang, () => answer)}`,
      }),
    })}
  </div>`
}

function messageBranch(lang: Lang): TemplateResult {
  const versions = [
    say(
      lang,
      'React is a JavaScript library for building user interfaces from components.',
      'React est une bibliothèque JavaScript pour construire des interfaces à partir de composants.',
    ),
    say(
      lang,
      'React lets you describe a screen as a tree of components. Each one holds its own state, and React updates the page when that state changes.',
      'React décrit un écran comme un arbre de composants. Chacun garde son propre état, et React met la page à jour quand cet état change.',
    ),
    say(
      lang,
      'React is Meta’s open-source library for the view layer: components, a virtual DOM, and one-way data flow.',
      'React est la bibliothèque open source de Meta pour la couche vue : des composants, un DOM virtuel et un flux de données à sens unique.',
    ),
  ]
  const current = signal(0)
  return html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
    ${question(say(lang, 'What is React?', 'Qu’est-ce que React ?'))}
    ${MessageBranch({
      defaultBranch: 0,
      onBranchChange: (index) => current(index),
      announcement: (page, total) => say(lang, `Answer ${page} of ${total}`, `Réponse ${page} sur ${total}`),
      children: () => html`
        ${MessageBranchContent({
          children: versions.map((text) => Message({ children: MessageContent({ children: html`<p>${text}</p>` }) })),
        })}
        ${MessageToolbar({
          class: 'mt-0',
          children: html`
            ${MessageBranchSelector({
              label: say(lang, 'Answers', 'Réponses'),
              children: html`
                ${MessageBranchPrevious({ label: say(lang, 'Previous answer', 'Réponse précédente') })}
                ${MessageBranchPage({ format: (page, total) => say(lang, `${page} of ${total}`, `${page} sur ${total}`) })}
                ${MessageBranchNext({ label: say(lang, 'Next answer', 'Réponse suivante') })}
              `,
            })}
            ${actions(lang, () => versions[current()] ?? '')}
          `,
        })}
      `,
    })}
  </div>`
}

function openInChat(lang: Lang): TemplateResult {
  const query = say(lang, 'How can I implement authentication in Next.js?', 'Comment mettre en place l’authentification dans Next.js ?')
  return html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
    ${question(query)}
    ${OpenIn({
      query,
      newTabLabel: say(lang, ' (opens in a new tab)', ' (s’ouvre dans un nouvel onglet)'),
      children: () => html`
        ${OpenInTrigger({ class: 'self-start', children: say(lang, 'Open in chat', 'Ouvrir dans un chat') })}
        ${OpenInContent({
          children: () => html`
            ${OpenInLabel({ children: say(lang, 'Ask another assistant', 'Demander à un autre assistant') })}
            ${OpenInChatGPT({ children: say(lang, 'Open in ChatGPT', 'Ouvrir dans ChatGPT') })}
            ${OpenInClaude({ children: say(lang, 'Open in Claude', 'Ouvrir dans Claude') })}
            ${OpenInT3({ children: say(lang, 'Open in T3 Chat', 'Ouvrir dans T3 Chat') })}
            ${OpenInScira({ children: say(lang, 'Open in Scira', 'Ouvrir dans Scira') })}
            ${OpenInSeparator({})}
            ${OpenInv0({ children: say(lang, 'Open in v0', 'Ouvrir dans v0') })}
            ${OpenInCursor({ children: say(lang, 'Open in Cursor', 'Ouvrir dans Cursor') })}
          `,
        })}
      `,
    })}
  </div>`
}

export const AI_MESSAGE_TOOLS: Record<string, Demo> = {
  'message-actions': messageActions,
  'message-branch': messageBranch,
  'open-in-chat': openInChat,
}
