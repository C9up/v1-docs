/**
 * The demos of the AI Elements organisms and templates: conversation.
 *
 * One file per group, so the agents and people writing them do not edit the
 * same file. Each reproduces the demo of shadcn's AI Elements page.
 */

import { each, html, type Signal, signal, type TemplateResult } from '@c9up/aurora'
import {
  Bubble,
  Button,
  Chat,
  CircleCheckIcon,
  CodeBlock,
  CodeBlockContent,
  Context,
  ContextContent,
  ContextContentBody,
  ContextContentHeader,
  ContextInputUsage,
  ContextOutputUsage,
  ContextReasoningUsage,
  ContextTrigger,
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
  GlobeIcon,
  LoaderCircleIcon,
  Message,
  MessageCircleDashedIcon,
  MessageContent,
  MessageScrollerItem,
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorGroup,
  ModelSelectorItem,
  ModelSelectorList,
  ModelSelectorSeparator,
  ModelSelectorTrigger,
  PaperclipIcon,
  PlusIcon,
  PromptInput,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuItem,
  PromptInputActionMenuTrigger,
  PromptInputAttachments,
  PromptInputButton,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  RotateCwIcon,
  TerminalIcon,
  Suggestion,
  Suggestions,
  TelescopeIcon,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
  DropdownMenuSeparator,
  usePromptInputAttachments,
  useContextValue,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

// ─── model and effort menus (prompt-input, model-selector) ──────────

interface Model {
  id: string
  name: string
}

const providers: readonly { name: string; models: readonly Model[] }[] = [
  {
    name: 'OpenAI',
    models: [
      { id: 'gpt-5', name: 'GPT-5' },
      { id: 'gpt-5-mini', name: 'GPT-5 mini' },
    ],
  },
  {
    name: 'Anthropic',
    models: [
      { id: 'claude-sonnet-4-5', name: 'Claude Sonnet 4.5' },
      { id: 'claude-haiku-4-5', name: 'Claude Haiku 4.5' },
    ],
  },
]

const models = providers.flatMap((provider) => provider.models)

function efforts(lang: Lang): readonly Model[] {
  return [
    { id: 'low', name: say(lang, 'Low', 'Faible') },
    { id: 'medium', name: say(lang, 'Medium', 'Moyen') },
    { id: 'high', name: say(lang, 'High', 'Élevé') },
  ]
}

const nameOf = (list: readonly Model[], id: string): string =>
  list.find((item) => item.id === id)?.name ?? list[0]?.name ?? ''

/** The two menus of shadcn's demo: the model, then the effort. */
function modelMenus(lang: Lang, model: Signal<string>, effort: Signal<string>): TemplateResult {
  const levels = efforts(lang)
  return html`
    ${ModelSelector({
      children: () => html`
        ${ModelSelectorTrigger({
          label: say(lang, 'Model:', 'Modèle :'),
          class: 'ml-auto',
          children: () => nameOf(models, model()),
        })}
        ${ModelSelectorContent({
          children: () =>
            ModelSelectorList({
              value: model,
              onValueChange: model,
              children: () =>
                html`${providers.map(
                  (provider, index) => html`${index > 0 ? ModelSelectorSeparator({}) : null}${ModelSelectorGroup({
                    heading: provider.name,
                    children: html`${provider.models.map((item) =>
                      ModelSelectorItem({ value: item.id, children: item.name }),
                    )}`,
                  })}`,
                )}`,
            }),
        })}
      `,
    })}
    ${ModelSelector({
      children: () => html`
        ${ModelSelectorTrigger({
          children: () =>
            html`<span class="text-muted-foreground">${say(lang, 'Effort', 'Effort')}</span>${nameOf(levels, effort())}`,
        })}
        ${ModelSelectorContent({
          class: 'w-36',
          children: () =>
            ModelSelectorGroup({
              heading: say(lang, 'Effort', 'Effort'),
              children: ModelSelectorList({
                value: effort,
                onValueChange: effort,
                children: () => html`${levels.map((item) => ModelSelectorItem({ value: item.id, children: item.name }))}`,
              }),
            }),
        })}
      `,
    })}
  `
}

// ─── prompt-input ────────────────────────────────────────────────────

function promptInput(lang: Lang): TemplateResult {
  const model = signal('gpt-5')
  const effort = signal('medium')
  return html`<div class="mx-auto w-full max-w-lg py-6">${PromptInput({
    multiple: true,
    onSubmit: () => {},
    children: () => {
      const attachments = usePromptInputAttachments()
      return html`
        ${PromptInputAttachments({ removeLabel: (name) => say(lang, `Remove ${name}`, `Retirer ${name}`) })}
        ${PromptInputTextarea({
          placeholder: say(lang, 'Ask the agent to change your code...', 'Demandez à l’agent de modifier votre code…'),
          label: say(lang, 'Message', 'Message'),
        })}
        ${PromptInputFooter({
          children: html`
            ${PromptInputButton({
              variant: 'outline',
              class: 'rounded-full',
              label: say(lang, 'Attach files', 'Joindre des fichiers'),
              onClick: () => attachments.openFileDialog(),
              children: PlusIcon(),
            })}
            ${modelMenus(lang, model, effort)}
            ${PromptInputSubmit({ label: say(lang, 'Send', 'Envoyer') })}
          `,
        })}
      `
    },
  })}</div>`
}

// ─── model-selector ──────────────────────────────────────────────────

function modelSelector(lang: Lang): TemplateResult {
  const model = signal('gpt-5')
  const effort = signal('medium')
  return html`<div class="mx-auto w-full max-w-lg py-6">${PromptInput({
    onSubmit: () => {},
    children: () => html`
      ${PromptInputTextarea({
        placeholder: say(lang, 'Ask the agent to change your code...', 'Demandez à l’agent de modifier votre code…'),
        label: say(lang, 'Message', 'Message'),
      })}
      ${PromptInputFooter({
        children: html`
          ${PromptInputButton({
            variant: 'outline',
            class: 'rounded-full',
            label: say(lang, 'Attach', 'Joindre'),
            children: PlusIcon(),
          })}
          ${modelMenus(lang, model, effort)}
          ${PromptInputSubmit({ label: say(lang, 'Send', 'Envoyer') })}
        `,
      })}
    `,
  })}</div>`
}

// ─── suggestion ──────────────────────────────────────────────────────

function suggestion(lang: Lang): TemplateResult {
  const prompts: readonly [string, string][] = [
    ['Add a dark mode toggle', 'Ajouter un sélecteur de thème sombre'],
    ['Fix the failing build', 'Réparer le build qui échoue'],
    ['Write tests for the form', 'Écrire les tests du formulaire'],
    ['Upgrade to Next.js 16', 'Passer à Next.js 16'],
    ['Add a loading state', 'Ajouter un état de chargement'],
    ['Find unused dependencies', 'Trouver les dépendances inutilisées'],
  ]
  const replies: readonly [string, string][] = [
    [
      'Added a ModeToggle to the site header. It calls setTheme from next-themes.',
      'J’ai ajouté un ModeToggle dans l’en-tête du site. Il appelle setTheme de next-themes.',
    ],
    [
      'The build failed on a missing import in app/page.tsx. I added it and the build passes.',
      'Le build échouait sur un import manquant dans app/page.tsx. Je l’ai ajouté et le build passe.',
    ],
    [
      'Added four tests in signup-form.test.tsx. They cover the empty, invalid and valid states.',
      'J’ai ajouté quatre tests dans signup-form.test.tsx. Ils couvrent les états vide, invalide et valide.',
    ],
    [
      'Ran the codemod and bumped next to 16. Two routes needed async params, so I updated them.',
      'J’ai lancé le codemod et passé next en 16. Deux routes avaient besoin de params asynchrones, je les ai mises à jour.',
    ],
    [
      'Added a loading.tsx to the dashboard route. It shows skeletons while the data loads.',
      'J’ai ajouté un loading.tsx à la route du tableau de bord. Il affiche des squelettes pendant le chargement.',
    ],
    [
      'Three packages are not imported anywhere: lodash, moment and classnames. Should I remove them?',
      'Trois paquets ne sont importés nulle part : lodash, moment et classnames. Je les retire ?',
    ],
  ]
  const labels = prompts.map(([en, fr]) => say(lang, en, fr))
  const answers = new Map(labels.map((label, index) => {
    const reply = replies[index] ?? ['', '']
    return [label, say(lang, reply[0], reply[1])]
  }))
  const turn = signal<{ prompt: string; reply: string } | null>(null)
  const send = (prompt: string): void => {
    turn({
      prompt,
      reply:
        answers.get(prompt) ??
        say(lang, 'This demo only knows the suggestions. Pick one.', 'Cette démo ne connaît que les suggestions. Choisissez-en une.'),
    })
  }
  return html`<div class="mx-auto flex w-full max-w-lg flex-col gap-6 py-6 text-sm">
    ${() => {
      const current = turn()
      return current === null
        ? null
        : html`<div class="flex flex-col gap-4">
            ${Message({
              align: 'end',
              children: MessageContent({ children: Bubble({ align: 'end', variant: 'muted', children: current.prompt }) }),
            })}
            ${Message({ children: MessageContent({ children: html`<p>${current.reply}</p>` }) })}
          </div>`
    }}
    <div class="flex flex-col gap-2">
      ${Suggestions({
        label: say(lang, 'Suggestions', 'Suggestions'),
        children: html`${labels.map((label) => Suggestion({ suggestion: label, onClick: send }))}`,
      })}
      ${PromptInput({
        onSubmit: ({ text }) => send(text.trim()),
        children: () => html`
          ${PromptInputTextarea({
            placeholder: say(lang, 'Ask the agent to change your code...', 'Demandez à l’agent de modifier votre code…'),
            label: say(lang, 'Message', 'Message'),
          })}
          ${PromptInputFooter({
            children: html`
              ${PromptInputButton({
                variant: 'outline',
                class: 'rounded-full',
                label: say(lang, 'Attach files', 'Joindre des fichiers'),
                children: PlusIcon(),
              })}
              ${PromptInputSubmit({ class: 'ml-auto', label: say(lang, 'Send', 'Envoyer') })}
            `,
          })}
        `,
      })}
    </div>
  </div>`
}

// ─── context ─────────────────────────────────────────────────────────

function context(lang: Lang): TemplateResult {
  const usage = { inputTokens: 8420, outputTokens: 1260, reasoningTokens: 980 }
  const used = usage.inputTokens + usage.outputTokens + usage.reasoningTokens
  return html`<div class="flex justify-center py-12">${Context({
    usedTokens: used,
    maxTokens: 128_000,
    usage,
    locale: say(lang, 'en-US', 'fr-FR'),
    openDelay: 10,
    closeDelay: 100,
    children: () => {
      const value = useContextValue()
      return html`
        ${ContextTrigger({
          children: () => say(lang, `${value.percent()} context`, `${value.percent()} du contexte`),
        })}
        ${ContextContent({
          children: html`
            ${ContextContentHeader({
              title: say(lang, 'Context', 'Contexte'),
              progressLabel: say(lang, 'Context used', 'Contexte utilisé'),
            })}
            ${ContextContentBody({
              children: html`
                ${ContextInputUsage({ label: say(lang, 'Input', 'Entrée') })}
                ${ContextOutputUsage({ label: say(lang, 'Output', 'Sortie') })}
                ${ContextReasoningUsage({ label: say(lang, 'Reasoning', 'Raisonnement') })}
              `,
            })}
          `,
        })}
      `
    },
  })}</div>`
}

// ─── chat ────────────────────────────────────────────────────────────

/** A step of the agent's turn: a thought or a command. */
type Step =
  | { kind: 'reasoning'; id: string; text: Signal<string>; running: Signal<boolean> }
  | { kind: 'tool'; id: string; command: string; output: Signal<string | null> }

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  steps: Signal<readonly Step[]>
  /** How many blocks of the reply are shown. */
  shown: Signal<number>
  reply: readonly TemplateResult[]
}

interface ScriptTurn {
  prompt: string
  reasoning?: string
  command: string
  stdout: string
  reply: readonly TemplateResult[]
}

const code = (text: string): TemplateResult =>
  html`<code class="rounded-md bg-muted px-1 py-0.5 font-mono text-[0.8125rem]">${text}</code>`

const snippet = (text: string): TemplateResult =>
  CodeBlock({ size: 'sm', children: CodeBlockContent({ children: text }) })

function chatScript(lang: Lang): readonly ScriptTurn[] {
  return [
    {
      prompt: say(lang, 'Add a dark mode toggle to the settings page.', 'Ajoute un sélecteur de thème sombre à la page des réglages.'),
      reasoning: say(
        lang,
        'I need to know how themes are set up before I add a toggle. If next-themes is already in the layout, the toggle only has to call setTheme.',
        'Je dois savoir comment les thèmes sont configurés avant d’ajouter un sélecteur. Si next-themes est déjà dans le layout, le sélecteur n’a qu’à appeler setTheme.',
      ),
      command: 'rg -l ThemeProvider app',
      stdout: 'app/layout.tsx',
      reply: [
        html`<p>${say(lang, 'next-themes is already set up in ', 'next-themes est déjà configuré dans ')}${code('app/layout.tsx')}${say(lang, ', so the toggle only has to call ', ', le sélecteur n’a donc qu’à appeler ')}${code('setTheme')}.</p>`,
        html`<p><strong>${say(lang, 'Changes', 'Modifications')}</strong></p>`,
        html`<ul class="flex list-disc flex-col gap-1 pl-5">
          <li>${say(lang, 'Added ', 'Ajout de ')}${code('components/mode-toggle.tsx')}${say(lang, ' with a Light and Dark option.', ' avec une option Clair et une option Sombre.')}</li>
          <li>${say(lang, 'Put ', 'Ajout de ')}${code('<ModeToggle />')}${say(lang, ' next to the Appearance heading in ', ' à côté du titre Apparence dans ')}${code('app/settings/page.tsx')}.</li>
        </ul>`,
        snippet('const { setTheme } = useTheme()'),
      ],
    },
    {
      prompt: say(lang, 'Make it follow the system setting by default.', 'Fais-lui suivre le réglage du système par défaut.'),
      reasoning: say(
        lang,
        'The default theme lives on the ThemeProvider. I should check what it is set to now.',
        'Le thème par défaut se règle sur le ThemeProvider. Je dois vérifier sa valeur actuelle.',
      ),
      command: 'rg -n defaultTheme app/layout.tsx',
      stdout: '12:  <ThemeProvider attribute="class" defaultTheme="light">',
      reply: [
        html`<p>${say(lang, 'It was set to ', 'Il valait ')}${code('light')}${say(lang, '. I updated the ', '. J’ai mis à jour le ')}${code('ThemeProvider')}${say(lang, ' in ', ' dans ')}${code('app/layout.tsx')} :</p>`,
        snippet('<ThemeProvider attribute="class" defaultTheme="system" enableSystem>'),
        html`<p>${say(
          lang,
          'New visitors now get the theme from their OS. The toggle also has a ',
          'Les nouveaux visiteurs reçoivent maintenant le thème de leur système. Le sélecteur a aussi une option ',
        )}<strong>${say(lang, 'System', 'Système')}</strong>${say(
          lang,
          ' option, so anyone who picked Light or Dark can switch back.',
          ', pour que ceux qui ont choisi Clair ou Sombre puissent revenir en arrière.',
        )}</p>`,
      ],
    },
    {
      prompt: say(lang, 'Run the build before I ship it.', 'Lance le build avant que je le livre.'),
      command: 'pnpm build',
      stdout:
        '▲ Next.js 16.0.0\n\n✓ Compiled successfully in 4.2s\n✓ Linting and checking validity of types\n✓ Generating static pages (12/12)',
      reply: [
        html`<p>${say(lang, 'The build passes, so it is ready to ship.', 'Le build passe, c’est prêt à livrer.')}</p>`,
        html`<ul class="flex list-disc flex-col gap-1 pl-5">
          <li>${say(lang, 'Compiled in ', 'Compilé en ')}<strong>4.2s</strong>.</li>
          <li>${say(lang, 'No lint or type errors.', 'Aucune erreur de lint ni de type.')}</li>
          <li>${say(lang, 'Generated all ', 'Les ')}<strong>12</strong>${say(lang, ' static pages.', ' pages statiques ont été générées.')}</li>
        </ul>`,
      ],
    },
  ]
}

function reasoningRow(lang: Lang, step: Extract<Step, { kind: 'reasoning' }>): TemplateResult {
  // Open while the agent thinks, closed after — unless the reader chose.
  const chosen = signal<boolean | undefined>(undefined)
  return TraceCollapsible({
    open: () => chosen() ?? step.running(),
    onOpenChange: (open) => chosen(open),
    children: () => html`
      ${TraceCollapsibleTrigger({
        children: TraceLine({
          status: () => (step.running() ? 'running' : undefined),
          children: html`${TraceIcon({
            children: () => (step.running() ? LoaderCircleIcon({ class: 'animate-spin' }) : CircleCheckIcon()),
          })}${TraceTitle({
            children: () => (step.running() ? say(lang, 'Thinking', 'Réflexion') : say(lang, 'Thought', 'Réflexion terminée')),
          })}`,
        }),
      })}
      ${TraceCollapsibleContent({ class: 'whitespace-pre-wrap', children: () => step.text() })}
    `,
  })
}

function toolRow(lang: Lang, step: Extract<Step, { kind: 'tool' }>): TemplateResult {
  return html`${() => {
    const output = step.output()
    if (output === null) {
      return TraceLine({
        status: 'running',
        children: html`${TraceIcon({ children: TerminalIcon() })}${TraceTitle({
          children: `${say(lang, 'Running', 'Exécution de')} ${step.command}`,
        })}`,
      })
    }
    return TraceCollapsible({
      children: () => html`
        ${TraceCollapsibleTrigger({
          children: TraceLine({
            children: html`${TraceIcon({ children: TerminalIcon() })}${TraceTitle({
              children: `${say(lang, 'Ran', 'Exécuté :')} ${step.command}`,
            })}`,
          }),
        })}
        ${TraceCollapsibleContent({
          children: CodeBlock({ size: 'sm', children: CodeBlockContent({ wrap: true, class: 'max-h-64', children: output }) }),
        })}
      `,
    })
  }}`
}

function chat(lang: Lang): TemplateResult {
  const script = chatScript(lang)
  const messages = signal<readonly ChatMessage[]>([])
  const busy = signal(false)
  const draft = signal<string | null>(null)
  const timers = new Set<ReturnType<typeof setTimeout>>()
  let count = 0
  const later = (ms: number, run: () => void): void => {
    const timer = setTimeout(() => {
      timers.delete(timer)
      run()
    }, ms)
    timers.add(timer)
  }
  const nextTurn = (): ScriptTurn | undefined => script[messages().filter((message) => message.role === 'user').length]
  const text = (): string => draft() ?? nextTurn()?.prompt ?? ''
  const fallback = say(
    lang,
    'This demo only knows the scripted turns. Press reset to start over.',
    'Cette démo ne connaît que les tours prévus. Appuyez sur recommencer pour reprendre.',
  )

  const message = (role: 'user' | 'assistant', body: string, reply: readonly TemplateResult[] = []): ChatMessage => {
    count += 1
    return { id: `message-${count}`, role, text: body, steps: signal<readonly Step[]>([]), shown: signal(0), reply }
  }

  /** Reveals the reply one block at a time, as a stream would. */
  const revealReply = (reply: ChatMessage): void => {
    const tick = (): void => {
      reply.shown(reply.shown() + 1)
      if (reply.shown() < reply.reply.length) later(160, tick)
      else busy(false)
    }
    later(500, tick)
  }

  const play = (turn: ScriptTurn | undefined): void => {
    const reply = message('assistant', '', turn === undefined ? [html`<p>${fallback}</p>`] : turn.reply)
    messages([...messages(), reply])
    if (turn === undefined) {
      revealReply(reply)
      return
    }
    const runTool = (): void => {
      const output = signal<string | null>(null)
      reply.steps([...reply.steps(), { kind: 'tool', id: `${reply.id}-tool`, command: turn.command, output }])
      later(800, () => {
        output(turn.stdout)
        revealReply(reply)
      })
    }
    if (turn.reasoning === undefined) {
      runTool()
      return
    }
    const thought = signal('')
    const running = signal(true)
    reply.steps([{ kind: 'reasoning', id: `${reply.id}-reasoning`, text: thought, running }])
    const words = turn.reasoning.split(/(?<=\s)/u)
    let shown = 0
    const think = (): void => {
      shown += 1
      thought(words.slice(0, shown).join(''))
      if (shown < words.length) later(16, think)
      else {
        running(false)
        later(400, runTool)
      }
    }
    later(16, think)
  }

  const onSubmit = (): void => {
    const sent = text().trim()
    if (sent === '' || busy()) return
    const scripted = draft() === null ? nextTurn() : undefined
    busy(true)
    messages([...messages(), message('user', sent)])
    // After PromptInput clears the field: the next scripted turn fills it.
    later(0, () => draft(null))
    later(600, () => play(scripted))
  }

  const reset = (): void => {
    for (const timer of timers) clearTimeout(timer)
    timers.clear()
    busy(false)
    draft(null)
    messages([])
  }

  const render = (item: () => ChatMessage): TemplateResult => {
    const current = item()
    if (current.role === 'user') {
      return MessageScrollerItem({
        messageId: current.id,
        scrollAnchor: true,
        children: Message({
          align: 'end',
          children: MessageContent({ children: Bubble({ align: 'end', variant: 'muted', children: current.text }) }),
        }),
      })
    }
    return MessageScrollerItem({
      messageId: current.id,
      children: Message({
        children: MessageContent({
          class: 'gap-3',
          children: html`
            ${() =>
              current.steps().length === 0
                ? null
                : Trace({
                    children: each(current.steps, (step) => step.id, (step) => {
                      const value = step()
                      return value.kind === 'reasoning' ? reasoningRow(lang, value) : toolRow(lang, value)
                    }),
                  })}
            <div class="flex flex-col gap-3 leading-relaxed">${() => current.reply.slice(0, current.shown())}</div>
          `,
        }),
      }),
    })
  }

  return html`<div class="relative flex w-full flex-col">${Chat({
    class: 'h-200',
    title: say(lang, 'New Thread', 'Nouveau fil'),
    description: say(lang, 'Ask the agent to change your code.', 'Demandez à l’agent de modifier votre code.'),
    actions: Tooltip({
      children: () => html`
        ${TooltipTrigger({
          children: Button({
            variant: 'outline',
            size: 'icon',
            label: say(lang, 'Reset conversation', 'Recommencer la conversation'),
            disabled: busy,
            onClick: reset,
            children: RotateCwIcon(),
          }),
        })}
        ${TooltipContent({ children: html`<p>${say(lang, 'Reset', 'Recommencer')}</p>` })}
      `,
    }),
    children: html`
      <div class="h-full" ?hidden="${() => messages().length > 0}">${ConversationEmptyState({
        icon: MessageCircleDashedIcon(),
        title: say(lang, 'What should we build?', 'Que construisons-nous ?'),
        description: say(
          lang,
          'The agent can read your code, run commands and make changes. Press send to start.',
          'L’agent peut lire votre code, lancer des commandes et faire des modifications. Appuyez sur envoyer pour commencer.',
        ),
      })}</div>
      <div class="h-full min-h-0" ?hidden="${() => messages().length === 0}">${Conversation({
        children: () => html`
          ${ConversationContent({
            label: say(lang, 'Messages', 'Messages'),
            busy,
            class: 'gap-6 px-8 py-0',
            children: each(messages, (item) => item.id, render),
          })}
          ${ConversationScrollButton({ label: say(lang, 'Scroll to end', 'Aller à la fin') })}
        `,
      })}</div>
    `,
    composer: PromptInput({
      value: text,
      onValueChange: (value) => draft(value),
      onSubmit,
      children: () => html`
        ${PromptInputTextarea({
          placeholder: say(lang, 'Ask the agent...', 'Demandez à l’agent…'),
          label: say(lang, 'Message', 'Message'),
          class: 'min-h-14',
        })}
        ${PromptInputFooter({
          class: 'pt-1',
          children: html`
            ${PromptInputActionMenu({
              children: () => html`
                ${PromptInputActionMenuTrigger({ class: 'rounded-lg', label: say(lang, 'Add context', 'Ajouter du contexte') })}
                ${PromptInputActionMenuContent({
                  class: 'w-44',
                  children: () => html`
                    ${PromptInputActionMenuItem({ children: html`${PaperclipIcon()}${say(lang, 'Add Photos & Files', 'Ajouter photos et fichiers')}` })}
                    ${DropdownMenuSeparator({})}
                    ${PromptInputActionMenuItem({ children: html`${TelescopeIcon()}${say(lang, 'Deep Research', 'Recherche approfondie')}` })}
                    ${PromptInputActionMenuItem({ children: html`${GlobeIcon()}${say(lang, 'Web Search', 'Recherche web')}` })}
                  `,
                })}
              `,
            })}
            ${PromptInputSubmit({
              disabled: () => busy() || text().trim() === '',
              label: say(lang, 'Send', 'Envoyer'),
              class: 'ml-auto rounded-lg',
            })}
          `,
        })}
      `,
    }),
  })}</div>`
}

export const AI_CONVERSATION: Record<string, Demo> = {
  chat,
  // Conversation is the thread inside Chat: its page shows the same screen.
  conversation: chat,
  'prompt-input': promptInput,
  suggestion,
  'model-selector': modelSelector,
  context,
}
