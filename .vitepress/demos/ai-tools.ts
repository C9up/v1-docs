/**
 * The demos of the AI Elements organisms and templates: tools.
 *
 * One file per group, so the agents and people writing them do not edit the
 * same file. Each reproduces the demo of shadcn's AI Elements page.
 *
 * shadcn's demos stream a scripted chat through the AI SDK. These script the
 * same turns with signals and timers.
 */

import { html, memo, signal, type TemplateResult } from '@c9up/aurora'
import {
  Bubble,
  BubbleContent,
  Button,
  Checkpoint,
  CheckpointTrigger,
  CircleCheckIcon,
  Confirmation,
  ConfirmationAction,
  ConfirmationActions,
  ConfirmationMedia,
  ConfirmationTitle,
  LoaderCircleIcon,
  Message,
  MessageContent,
  TerminalIcon,
  Terminal,
  TerminalContent,
  TerminalHeader,
  TerminalTitle,
  Tool,
  type ToolApproval,
  ToolContent,
  ToolHeader,
  type ToolLabels,
  ToolOutput,
  type ToolState,
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

/** The person's turn, on the right. */
function asked(text: string): TemplateResult {
  return Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({ align: 'end', variant: 'muted', composed: true, children: BubbleContent({ children: text }) }),
    }),
  })
}

/** The verbs of a tool line in the page's language. */
function toolLabels(lang: Lang): ToolLabels {
  return {
    running: say(lang, 'Running', 'Exécution de'),
    done: say(lang, 'Ran', 'Exécuté'),
    error: say(lang, 'Failed to run', 'Échec de'),
    denied: say(lang, 'Denied', 'Refusé'),
  }
}

/** Timers of one replay, cleared by the next. */
function schedule(): { at(ms: number, run: () => void): void; clear(): void } {
  let timers: ReturnType<typeof setTimeout>[] = []
  return {
    at(ms, run) {
      timers.push(setTimeout(run, ms))
    },
    clear() {
      for (const timer of timers) clearTimeout(timer)
      timers = []
    },
  }
}

function tool(lang: Lang): TemplateResult {
  const calls = [
    { command: 'node --version', output: 'v24.18.0' },
    { command: 'npm --version', output: '11.6.2' },
    { command: 'pnpm --version', error: 'command not found: pnpm' },
  ]
  const result = (call: (typeof calls)[number]): ToolState => (call.error === undefined ? 'output-available' : 'output-error')
  // Each call's state; `undefined` before the agent makes it.
  const states = calls.map((call) => signal<ToolState | undefined>(result(call)))
  const made = states.map((state) => memo(() => state() !== undefined))
  // The Trace is built once, on the first call, and keeps its rows.
  const anyMade = memo(() => made.some((call) => call()))
  const busy = signal(false)
  const answered = signal(true)
  // Read when a row is built: rows built during a replay start closed.
  let replaying = false
  const timers = schedule()
  const labels = toolLabels(lang)

  const replay = (): void => {
    timers.clear()
    replaying = true
    busy(true)
    answered(false)
    for (const state of states) state(undefined)
    calls.forEach((call, index) => {
      timers.at(300 + index * 900, () => states[index]?.('input-available'))
      timers.at(1200 + index * 900, () => states[index]?.(result(call)))
    })
    timers.at(3300, () => {
      replaying = false
      answered(true)
      busy(false)
    })
  }

  const row = (index: number): TemplateResult | null => {
    const call = calls[index]
    const state = states[index]
    if (call === undefined || state === undefined) return null
    return Tool({
      state: () => state() ?? 'input-streaming',
      streaming: busy,
      // Open on the failure, unless it streamed in just now.
      defaultOpen: !replaying && call.error !== undefined,
      children: () => html`
        ${ToolHeader({ title: call.command, labels, icon: TerminalIcon() })}
        ${ToolContent({ children: ToolOutput({ output: call.output, errorText: call.error }) })}
      `,
    })
  }

  return html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
    ${asked(say(lang, 'Which package managers are installed?', 'Quels gestionnaires de paquets sont installés ?'))}
    ${Message({
      children: MessageContent({
        class: 'gap-4',
        children: html`
          ${() =>
            anyMade()
              ? Trace({ children: calls.map((_, index) => html`${() => (made[index]?.() ? row(index) : null)}`) })
              : null}
          ${() =>
            answered()
              ? html`<p>${say(lang, 'Node 24 and npm 11 are installed. pnpm is not.', 'Node 24 et npm 11 sont installés. pnpm ne l’est pas.')}</p>`
              : null}
        `,
      }),
    })}
    ${() => (busy() ? null : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: say(lang, 'Replay', 'Rejouer') }))}
  </div>`
}

function terminal(lang: Lang): TemplateResult {
  const commands = [
    { command: 'pnpm lint', output: ['> acme-chat@0.1.0 lint', '> eslint .'] },
    {
      command: 'pnpm test',
      output: [
        '> acme-chat@0.1.0 test',
        '> vitest run',
        '',
        ' ✓ lib/ai.test.ts (6 tests) 41ms',
        ' ✓ components/chat.test.tsx (9 tests) 212ms',
        '',
        ' Test Files  2 passed (2)',
        '      Tests  15 passed (15)',
      ],
    },
    {
      command: 'pnpm build',
      output: [
        '> acme-chat@0.1.0 build',
        '> next build',
        '',
        '   ▲ Next.js 16.3.0',
        '   Creating an optimized production build ...',
        ' ✓ Compiled successfully in 4.2s',
        ' ✓ Generating static pages (12/12)',
        '',
        'Route (app)                Size  First Load JS',
        '┌ ○ /                     1.9 kB       112 kB',
        '└ ƒ /api/chat              141 B       102 kB',
      ],
    },
  ]
  const outputs = commands.map((entry) => signal(entry.output.join('\n')))
  const running = commands.map(() => signal(false))
  const started = commands.map(() => signal(true))
  const busy = signal(false)
  const answered = signal(true)
  let replaying = false
  const timers = schedule()

  const replay = (): void => {
    timers.clear()
    replaying = true
    busy(true)
    answered(false)
    for (const [index] of commands.entries()) {
      started[index]?.(false)
      running[index]?.(false)
      outputs[index]?.('')
    }
    let at = 300
    commands.forEach((entry, index) => {
      timers.at(at, () => {
        started[index]?.(true)
        running[index]?.(true)
      })
      // The output arrives a line at a time, as the command prints it.
      entry.output.forEach((_, line) => {
        at += 200
        timers.at(at, () => outputs[index]?.(entry.output.slice(0, line + 1).join('\n')))
      })
      at += 200
      timers.at(at, () => running[index]?.(false))
    })
    timers.at(at + 300, () => {
      replaying = false
      answered(true)
      busy(false)
    })
  }

  const row = (index: number): TemplateResult | null => {
    const entry = commands[index]
    const output = outputs[index]
    const streaming = running[index]
    if (entry === undefined || output === undefined || streaming === undefined) return null
    return Terminal({
      output,
      isStreaming: streaming,
      exitCode: 0,
      // The last command opens when the conversation is shown whole.
      defaultOpen: replaying ? undefined : index === commands.length - 1,
      children: () => html`
        ${TerminalHeader({
          children: TerminalTitle({
            icon: TerminalIcon(),
            children: () =>
              streaming()
                ? `${say(lang, 'Running', 'Exécution de')} ${entry.command}`
                : `${say(lang, 'Ran', 'Exécuté')} ${entry.command}`,
          }),
        })}
        ${TerminalContent({})}
      `,
    })
  }
  const shown = started.map((start) => memo(() => start()))
  const anyShown = memo(() => shown.some((start) => start()))

  return html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
    ${asked(say(lang, 'Run the checks, then build the app.', 'Lancez les vérifications, puis compilez l’application.'))}
    ${Message({
      children: MessageContent({
        class: 'gap-4',
        children: html`
          ${() =>
            anyShown()
              ? Trace({ children: commands.map((_, index) => html`${() => (shown[index]?.() ? row(index) : null)}`) })
              : null}
          ${() =>
            answered()
              ? html`<p>${say(lang, 'Lint and tests pass, and the build compiled both routes.', 'Le lint et les tests passent, et la compilation a produit les deux routes.')}</p>`
              : null}
        `,
      }),
    })}
    ${() => (busy() ? null : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: say(lang, 'Replay', 'Rejouer') }))}
  </div>`
}

function checkpoint(lang: Lang): TemplateResult {
  const label = say(lang, 'Button renamed', 'Button renommé')
  const turns: { mine: boolean; text: string; checkpoint?: string }[] = [
    { mine: true, text: say(lang, 'Rename the button component to action.', 'Renommez le composant button en action.') },
    {
      mine: false,
      text: say(lang, 'Renamed Button to Action in components/ui/button.tsx.', 'Button est renommé en Action dans components/ui/button.tsx.'),
      checkpoint: label,
    },
    { mine: true, text: say(lang, 'Update the docs to match.', 'Mettez la documentation à jour.') },
    { mine: false, text: say(lang, 'Updated the Button page to say Action.', 'La page Button parle maintenant d’Action.') },
  ]
  // How many turns are shown: restoring keeps the turns up to the checkpoint.
  const count = signal(turns.length)
  const busy = signal(false)
  const shown = turns.map((_, index) => memo(() => count() > index))
  const timers = schedule()

  const next = (): void => {
    const sent = count()
    if (sent >= turns.length) return
    count(sent + 1)
    busy(true)
    timers.at(600, () => {
      count(sent + 2)
      busy(false)
    })
  }

  const turn = (index: number): TemplateResult | null => {
    const entry = turns[index]
    if (entry === undefined) return null
    if (entry.mine) return asked(entry.text)
    const mark = entry.checkpoint
    return html`
      ${Message({ children: MessageContent({ children: html`<p>${entry.text}</p>` }) })}
      ${
        mark === undefined
          ? null
          : Checkpoint({
              children: html`${mark}${() =>
                index < count() - 1
                  ? CheckpointTrigger({
                      label: say(lang, `Restore to ${mark}`, `Revenir à ${mark}`),
                      onClick: () => {
                        timers.clear()
                        busy(false)
                        count(index + 1)
                      },
                      children: say(lang, 'Restore', 'Restaurer'),
                    })
                  : null}`,
            })
      }
    `
  }

  return html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
    ${turns.map((_, index) => html`${() => (shown[index]?.() ? turn(index) : null)}`)}
    ${() =>
      busy() || count() >= turns.length
        ? null
        : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: next, children: say(lang, 'Continue', 'Continuer') })}
  </div>`
}

function confirmation(lang: Lang): TemplateResult {
  const command = 'rm -rf dist'
  const reasoning = say(
    lang,
    'The build output lives in dist. Deleting it cannot be undone, so I should ask before I run the command.',
    'La sortie de compilation se trouve dans dist. La supprimer est définitif : je dois demander avant de lancer la commande.',
  )
  const sent = signal(false)
  const thinking = signal<'hidden' | 'running' | 'done'>('hidden')
  const state = signal<ToolState | undefined>(undefined)
  const approval = signal<ToolApproval | undefined>(undefined)
  const reply = signal<string | undefined>(undefined)
  const busy = signal(false)
  // The reasoning is open while it runs, then closes, unless the reader chose.
  const thoughtOpen = signal<boolean | undefined>(undefined)
  const timers = schedule()

  const send = (): void => {
    sent(true)
    busy(true)
    timers.at(600, () => thinking('running'))
    timers.at(1900, () => thinking('done'))
    timers.at(2300, () => {
      approval({ id: 'approval-1' })
      state('approval-requested')
      busy(false)
    })
  }
  const answer = (approved: boolean): void => {
    approval({ id: 'approval-1', approved })
    state(approved ? 'approval-responded' : 'output-denied')
    busy(true)
    if (approved) timers.at(500, () => state('output-available'))
    timers.at(1100, () => {
      reply(approved ? say(lang, 'Removed the dist folder.', 'Le dossier dist est supprimé.') : say(lang, 'Okay, I left the dist folder in place.', 'D’accord, je laisse le dossier dist en place.'))
      busy(false)
    })
  }
  const reset = (): void => {
    timers.clear()
    sent(false)
    thinking('hidden')
    thoughtOpen(undefined)
    state(undefined)
    approval(undefined)
    reply(undefined)
    busy(false)
  }

  const thought = memo(() => thinking() !== 'hidden')
  const stage = memo(() => {
    const current = state()
    return current === undefined ? 'none' : current === 'approval-requested' ? 'ask' : 'line'
  })

  const reasoningRow = (): TemplateResult =>
    Trace({
      children: TraceCollapsible({
        open: () => thoughtOpen() ?? thinking() === 'running',
        onOpenChange: thoughtOpen,
        children: () => html`
          ${TraceCollapsibleTrigger({
            children: TraceLine({
              status: () => (thinking() === 'running' ? 'running' : undefined),
              children: html`
                ${TraceIcon({ children: () => (thinking() === 'running' ? LoaderCircleIcon({ class: 'animate-spin' }) : CircleCheckIcon()) })}
                ${TraceTitle({ children: () => (thinking() === 'running' ? say(lang, 'Thinking', 'Réflexion') : say(lang, 'Thought', 'Réflexion terminée')) })}
              `,
            }),
          })}
          ${TraceCollapsibleContent({ class: 'whitespace-pre-wrap', children: reasoning })}
        `,
      }),
    })

  // A pending approval is a question, not activity, so it sits outside Trace.
  const question = (): TemplateResult =>
    Confirmation({
      state: () => state() ?? 'input-available',
      approval,
      children: () => html`
        ${ConfirmationMedia({ children: TerminalIcon() })}
        ${ConfirmationTitle({
          children: say(lang, `Run ${command}?`, `Lancer ${command} ?`),
          description: say(lang, 'The command runs in this project.', 'La commande s’exécute dans ce projet.'),
        })}
        ${ConfirmationActions({
          children: html`
            ${ConfirmationAction({ variant: 'outline', onClick: () => answer(false), children: say(lang, 'Deny', 'Refuser') })}
            ${ConfirmationAction({ onClick: () => answer(true), children: say(lang, 'Approve', 'Approuver') })}
          `,
        })}
      `,
    })

  const line = (): TemplateResult =>
    Trace({
      children: Tool({
        state: () => state() ?? 'input-available',
        approval,
        children: () => ToolHeader({ title: command, labels: toolLabels(lang), icon: TerminalIcon() }),
      }),
    })

  return html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
    ${() => (sent() ? asked(say(lang, 'Clean up the build folder.', 'Nettoyez le dossier de compilation.')) : null)}
    ${() =>
      thought()
        ? Message({
            children: MessageContent({
              class: 'gap-4',
              children: html`
                ${reasoningRow()}
                ${() => {
                  const current = stage()
                  return current === 'ask' ? question() : current === 'line' ? line() : null
                }}
              `,
            }),
          })
        : null}
    ${() => {
      const text = reply()
      return text === undefined ? null : Message({ children: MessageContent({ children: html`<p>${text}</p>` }) })
    }}
    ${() =>
      busy()
        ? null
        : Button({
            variant: 'outline',
            size: 'sm',
            class: 'mt-auto self-start',
            onClick: () => (sent() ? reset() : send()),
            children: () => (sent() ? say(lang, 'Reset', 'Réinitialiser') : say(lang, 'Send message', 'Envoyer le message')),
          })}
  </div>`
}

export const AI_TOOLS: Record<string, Demo> = {
  tool,
  terminal,
  checkpoint,
  confirmation,
}
