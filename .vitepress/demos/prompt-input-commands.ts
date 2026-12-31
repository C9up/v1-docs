/** The demo of nebula's PromptInputCommands: type `/` in the field. */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import {
  PromptInput,
  type PromptInputCommand,
  PromptInputCommands,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

const commandsOf = (lang: Lang): PromptInputCommand[] => [
  {
    name: say(lang, 'review', 'relire'),
    description: say(lang, 'Read the changes and report problems', 'Lire les changements et signaler les problèmes'),
  },
  {
    name: say(lang, 'test', 'tester'),
    description: say(lang, 'Run the tests', 'Lancer les tests'),
    keywords: ['vitest'],
  },
  {
    name: say(lang, 'explain', 'expliquer'),
    description: say(lang, 'Explain the open file', 'Expliquer le fichier ouvert'),
  },
  {
    name: say(lang, 'deploy', 'publier'),
    description: say(lang, 'Ask an administrator first', 'Demandez d’abord à un administrateur'),
    disabled: true,
  },
]

function promptInputCommands(lang: Lang): TemplateResult {
  const sent = signal('')
  return html`<div class="flex min-h-80 w-full max-w-md flex-col justify-end gap-2">
    <p class="text-sm text-muted-foreground" aria-live="polite">${() =>
      sent() === '' ? '' : say(lang, `Sent: ${sent()}`, `Envoyé : ${sent()}`)}</p>
    ${PromptInput({
      onSubmit: ({ text }) => {
        sent(text)
      },
      children: () => html`
        ${PromptInputCommands({
          commands: commandsOf(lang),
          label: say(lang, 'Commands', 'Commandes'),
          emptyMessage: say(lang, 'No command', 'Aucune commande'),
          labels:
            lang === 'fr' ? { result: '{count} résultat', results: '{count} résultats' } : undefined,
        })}
        ${PromptInputTextarea({
          label: 'Message',
          placeholder: say(lang, 'Type / for the commands', 'Tapez / pour les commandes'),
        })}
        ${PromptInputFooter({
          children: PromptInputSubmit({ label: say(lang, 'Send', 'Envoyer'), class: 'ml-auto' }),
        })}
      `,
    })}
  </div>`
}

export const PROMPT_INPUT_COMMANDS: Record<string, Demo> = {
  'prompt-input-commands': promptInputCommands,
}
