/**
 * The demos of the AI Elements organisms and templates: agent work.
 *
 * One file per group, so the agents and people writing them do not edit the
 * same file. Each reproduces the demo of shadcn's AI Elements page: shown
 * finished, and Replay plays the agent's work again step by step.
 */

import { html, memo, signal, type TemplateResult } from '@c9up/aurora'
import {
  ArrowUpRightIcon,
  ListChecksIcon,
  Bubble,
  BubbleContent,
  Button,
  ChainOfThought,
  ChainOfThoughtContent,
  ChainOfThoughtHeader,
  ChainOfThoughtSearchResult,
  ChainOfThoughtSearchResults,
  ChainOfThoughtStep,
  CircleCheckIcon,
  CircleIcon,
  CodeBlock,
  CodeBlockContent,
  CircleDotIcon,
  GlobeIcon,
  ListTodoIcon,
  LoaderCircleIcon,
  RouteIcon,
  Markdown,
  Message,
  MessageContent,
  Plan,
  PlanContent,
  PlanDescription,
  PlanHeader,
  PlanTitle,
  Queue,
  QueueItem,
  QueueItemContent,
  QueueItemIndicator,
  QueueList,
  QueueSection,
  QueueSectionContent,
  QueueSectionLabel,
  QueueSectionTrigger,
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
  Subagent,
  SubagentContent,
  SubagentHeader,
  SubagentTool,
  SubagentTools,
  Task,
  TaskContent,
  TaskItem,
  TaskTrigger,
  Trace,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

/**
 * A recorded run, played back. `step` counts the events that have happened;
 * it starts at `last`, the run finished. Replay starts again from 0 and fires
 * the next event at each time in `at` (milliseconds).
 */
function playback(last: number, at: readonly number[]) {
  const step = signal(last)
  const round = signal(0)
  let timers: ReturnType<typeof setTimeout>[] = []
  return {
    step,
    /** Bumped on each replay, to build the reply anew. */
    round,
    busy: (): boolean => step() < last,
    replay(): void {
      for (const timer of timers) clearTimeout(timer)
      round(round() + 1)
      step(0)
      timers = at.map((time, index) => setTimeout(() => step(index + 1), time))
    },
  }
}

/** The person's message, on the right. */
function ask(text: string): TemplateResult {
  return Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({ align: 'end', variant: 'muted', composed: true, children: BubbleContent({ children: text }) }),
    }),
  })
}

function replayButton(lang: Lang, busy: () => boolean, replay: () => void) {
  return () =>
    busy()
      ? null
      : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: say(lang, 'Replay', 'Rejouer') })
}

const FRAME = 'flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm'

/**
 * Three tool calls under one summary, which stays open while they run.
 */
function chainOfThought(lang: Lang): TemplateResult {
  const results = [
    { title: 'Image component | nextjs.org', url: 'https://nextjs.org/docs/app/api-reference/components/image' },
    { title: 'Build cache | vercel.com', url: 'https://vercel.com/docs/deployments/troubleshoot-a-build' },
  ]
  const files = ['next.config.ts', 'scripts/optimize-images.ts']
  // 0 to 2: that step runs. 3: the answer is written.
  const run = playback(3, [900, 1800, 2700])
  const phase = (at: number) => memo(() => (run.step() < at ? 'hidden' : run.step() === at ? 'running' : 'done'))
  const phases = [phase(0), phase(1), phase(2)]
  const researching = (): boolean => run.busy()
  // Open while the steps run, unless the reader chose.
  const open = signal<boolean | undefined>(undefined)
  const replay = (): void => {
    open(undefined)
    run.replay()
  }

  const titles = [
    [say(lang, 'Reading the build log for dpl_8Kx2', 'Lecture du journal de build de dpl_8Kx2'), say(lang, 'Read the build log for dpl_8Kx2', 'Journal de build de dpl_8Kx2 lu')],
    [say(lang, 'Searching the web for next.js image cache key', 'Recherche sur le web : next.js image cache key'), say(lang, 'Searched the web for next.js image cache key', 'Recherché sur le web : next.js image cache key')],
    [say(lang, 'Searching the code for cacheKey', 'Recherche dans le code : cacheKey'), say(lang, 'Searched the code for cacheKey', 'Recherché dans le code : cacheKey')],
  ]
  const details = [
    () =>
      CodeBlock({
        size: 'sm',
        children: CodeBlockContent({ wrap: true, class: 'max-h-64', children: 'install    41s\ncompile    38s\nimages   3m 52s' }),
      }),
    () =>
      Trace({
        children: results.map(
          (result) => html`<a href="${result.url}" target="_blank" rel="noreferrer">${TraceLine({
            children: html`
              ${TraceIcon({ children: GlobeIcon() })}
              ${TraceTitle({
                children: html`${result.title}<span class="sr-only">${say(lang, ' (opens in a new tab)', ' (s’ouvre dans un nouvel onglet)')}</span>`,
              })}
              ${TraceIcon({ children: ArrowUpRightIcon() })}
            `,
          })}</a>`,
        ),
      }),
    () =>
      ChainOfThoughtSearchResults({
        children: files.map((file) => ChainOfThoughtSearchResult({ class: 'font-mono', children: file })),
      }),
  ]

  const step = (index: number): TemplateResult | null => {
    const current = phases[index]?.()
    const title = titles[index]
    const detail = details[index]
    if (current === undefined || current === 'hidden' || title === undefined || detail === undefined) return null
    if (current === 'running') {
      return ChainOfThoughtStep({ status: 'active', icon: LoaderCircleIcon({ class: 'animate-spin' }), label: title[0] })
    }
    return ChainOfThoughtStep({ icon: CircleCheckIcon(), label: title[1], defaultOpen: index === 0, children: detail() })
  }

  return html`<div class="${FRAME}">
    ${ask(say(lang, 'Why is the checkout deploy so slow?', 'Pourquoi le déploiement du checkout est-il si lent ?'))}
    ${() => {
      run.round()
      return Message({
        children: MessageContent({
          class: 'gap-4',
          children: html`
            ${ChainOfThought({
              open: () => open() ?? researching(),
              onOpenChange: open,
              children: () => html`
                ${ChainOfThoughtHeader({
                  status: () => (researching() ? 'running' : undefined),
                  icon: () => (researching() ? LoaderCircleIcon({ class: 'animate-spin' }) : CircleCheckIcon()),
                  children: () =>
                    researching() ? say(lang, 'Researching', 'Recherche en cours') : say(lang, 'Researched in 3 steps', 'Recherche en 3 étapes'),
                })}
                ${ChainOfThoughtContent({ children: html`${() => step(0)}${() => step(1)}${() => step(2)}` })}
              `,
            })}
            ${() =>
              run.busy()
                ? null
                : html`<p>${say(
                    lang,
                    'Image optimization takes almost four minutes because its cache key includes the commit hash. Key it on the image directory instead.',
                    'L’optimisation des images prend près de quatre minutes, car sa clé de cache contient le hash du commit. Basez plutôt la clé sur le dossier des images.',
                  )}</p>`}
          `,
        }),
      })
    }}
    ${replayButton(lang, run.busy, replay)}
  </div>`
}

/**
 * The model's reasoning, streamed under "Thinking", then folded under how long
 * it took.
 */
function reasoning(lang: Lang): TemplateResult {
  const thought = say(
    lang,
    'The deploy log has three phases. Install takes 38s and next build takes 52s, both normal for this repo.\n\nImage optimization takes 3m 50s. It reruns on every deploy because its cache key includes the commit hash, so the cache never hits.',
    'Le journal du déploiement a trois phases. L’installation prend 38 s et next build 52 s, deux durées normales pour ce dépôt.\n\nL’optimisation des images prend 3 min 50 s. Elle se relance à chaque déploiement, car sa clé de cache contient le hash du commit : le cache ne sert jamais.',
  )
  const words = thought.split(/(?<= )/)
  // 0 to words.length - 1: thinking, one word more each time. Then the answer.
  const at = words.map((_, index) => 40 * (index + 1))
  const run = playback(words.length + 1, [...at, 40 * words.length + 400])
  const text = (): string => words.slice(0, run.step()).join('')
  const thinking = (): boolean => run.step() < words.length
  const message = (streaming: boolean, duration?: number): string =>
    streaming
      ? say(lang, 'Thinking', 'Réflexion')
      : duration === undefined
        ? say(lang, 'Thought for a few seconds', 'Réflexion de quelques secondes')
        : say(lang, `Thought for ${duration}s`, `Réflexion de ${duration} s`)

  return html`<div class="${FRAME}">
    ${ask(say(lang, 'Why is the checkout deploy so slow?', 'Pourquoi le déploiement du checkout est-il si lent ?'))}
    ${() => {
      const replayed = run.round() > 0
      return Message({
        children: MessageContent({
          class: 'gap-4',
          children: html`
            ${Reasoning({
              isStreaming: thinking,
              // Finished, it shows open, as shadcn's.
              defaultOpen: replayed ? undefined : true,
              // The server measured it.
              duration: 5,
              children: () => html`
                ${ReasoningTrigger({ getThinkingMessage: message })}
                ${ReasoningContent({ children: text })}
              `,
            })}
            ${() =>
              run.busy()
                ? null
                : Markdown({
                    children: say(
                      lang,
                      'Image optimization is the bottleneck. Key its cache on the lockfile and the image directory instead of the commit hash, and the deploy should take under two minutes.',
                      'Le goulot d’étranglement est l’optimisation des images. Basez sa clé de cache sur le lockfile et le dossier des images plutôt que sur le hash du commit : le déploiement devrait passer sous les deux minutes.',
                    ),
                  })}
          `,
        }),
      })
    }}
    ${replayButton(lang, run.busy, run.replay)}
  </div>`
}

/**
 * A four-step plan, each step turning done in turn.
 */
function plan(lang: Lang): TemplateResult {
  const steps = [
    say(lang, 'Install @base-ui/react', 'Installer @base-ui/react'),
    say(lang, 'Replace the Radix imports', 'Remplacer les imports Radix'),
    say(lang, 'Rename asChild to render', 'Renommer asChild en render'),
    say(lang, 'Run the type checker', 'Lancer le vérificateur de types'),
  ]
  // The step in progress; steps.length once all are done. Then the answer.
  const run = playback(steps.length + 1, [1200, 2400, 3600, 4800, 4900])
  const current = (): number => Math.min(run.step(), steps.length)
  const working = (): boolean => run.busy() && current() < steps.length

  const stepLine = (title: string, index: number): TemplateResult => {
    const state = (): 'done' | 'running' | 'pending' => (index < current() ? 'done' : index === current() ? 'running' : 'pending')
    return TraceLine({
      status: () => (state() === 'pending' ? 'pending' : state() === 'running' && run.busy() ? 'running' : undefined),
      children: html`
        ${TraceIcon({ children: () => (state() === 'done' ? CircleCheckIcon() : state() === 'running' ? CircleDotIcon() : CircleIcon()) })}
        ${TraceTitle({ children: title })}
      `,
    })
  }

  return html`<div class="${FRAME}">
    ${ask(say(lang, 'Migrate the dialog components to Base UI.', 'Migrez les composants de dialogue vers Base UI.'))}
    ${Message({
      children: MessageContent({
        class: 'gap-4',
        children: html`
          ${Plan({
            isStreaming: working,
            defaultOpen: true,
            children: () => html`
              ${PlanHeader({
                children: html`
                  ${TraceIcon({ children: RouteIcon() })}
                  ${PlanTitle({ children: say(lang, 'Plan: migrate to Base UI', 'Plan : migrer vers Base UI') })}
                  ${PlanDescription({ children: () => say(lang, `${current()} of ${steps.length} done`, `${current()} sur ${steps.length} faites`) })}
                `,
              })}
              ${PlanContent({ children: steps.map(stepLine) })}
            `,
          })}
          ${() =>
            run.busy()
              ? null
              : html`<p>${say(lang, 'Migrated Dialog and AlertDialog. The type checker passes.', 'Dialog et AlertDialog sont migrés. Le vérificateur de types passe.')}</p>`}
        `,
      }),
    })}
    ${replayButton(lang, run.busy, run.replay)}
  </div>`
}

/**
 * Two tasks, each opening while its steps run and closing once done.
 */
function task(lang: Lang): TemplateResult {
  const tasks = [
    {
      title: [say(lang, 'Finding the project files', 'Recherche des fichiers du projet'), say(lang, 'Found the project files', 'Fichiers du projet trouvés')],
      steps: [
        [say(lang, 'Searching for generateMetadata', 'Recherche de generateMetadata'), say(lang, 'Searched for generateMetadata', 'generateMetadata recherché')],
        [say(lang, 'Reading app/layout.tsx', 'Lecture de app/layout.tsx'), say(lang, 'Read app/layout.tsx', 'app/layout.tsx lu')],
        [say(lang, 'Reading app/page.tsx', 'Lecture de app/page.tsx'), say(lang, 'Read app/page.tsx', 'app/page.tsx lu')],
      ],
    },
    {
      title: [say(lang, 'Updating the page metadata', 'Mise à jour des métadonnées'), say(lang, 'Updated the page metadata', 'Métadonnées mises à jour')],
      steps: [
        [say(lang, 'Editing app/layout.tsx', 'Modification de app/layout.tsx'), say(lang, 'Edited app/layout.tsx', 'app/layout.tsx modifié')],
        [say(lang, 'Editing app/page.tsx', 'Modification de app/page.tsx'), say(lang, 'Edited app/page.tsx', 'app/page.tsx modifié')],
      ],
    },
  ]
  // Each task writes itself once per finished step, 900 ms apart: 4 states,
  // then 3. Then the answer.
  const starts = [0, 4]
  const run = playback(7, [900, 1800, 2700, 3600, 4500, 5400, 6300])

  const taskRow = (index: number): TemplateResult | null => {
    const item = tasks[index]
    const start = starts[index]
    if (item === undefined || start === undefined) return null
    const done = (): number => Math.min(run.step() - start, item.steps.length)
    const stepStatus = (at: number): 'running' | 'error' | undefined =>
      at < done() ? undefined : run.busy() ? 'running' : 'error'
    const status = (): 'running' | 'error' | undefined => {
      const shown = item.steps.slice(0, done() + 1).map((_, at) => stepStatus(at))
      return shown.includes('error') ? 'error' : shown.includes('running') ? 'running' : undefined
    }
    // Open while it runs, unless the reader chose.
    const open = signal<boolean | undefined>(undefined)
    return Task({
      open: () => open() ?? status() === 'running',
      onOpenChange: open,
      children: () => html`
        ${TaskTrigger({
          status,
          icon: () => (status() === 'running' ? LoaderCircleIcon({ class: 'animate-spin' }) : CircleCheckIcon()),
          title: () => item.title[done() < item.steps.length ? 0 : 1] ?? '',
        })}
        ${TaskContent({
          children: () =>
            item.steps
              .slice(0, done() + 1)
              .map((step, at) => TaskItem({ status: stepStatus(at), children: (at < done() ? step[1] : step[0]) ?? '' })),
        })}
      `,
    })
  }
  const visible = (index: number) => memo(() => run.step() >= (starts[index] ?? 0))
  const shown = [visible(0), visible(1)]

  return html`<div class="${FRAME}">
    ${ask(say(lang, 'Add Open Graph metadata to the home page.', 'Ajoutez les métadonnées Open Graph à la page d’accueil.'))}
    ${() => {
      run.round()
      return Message({
        children: MessageContent({
          class: 'gap-4',
          children: html`
            ${Trace({ children: html`${() => (shown[0]?.() ? taskRow(0) : null)}${() => (shown[1]?.() ? taskRow(1) : null)}` })}
            ${() =>
              run.busy()
                ? null
                : html`<p>${say(
                    lang,
                    'Added Open Graph defaults to app/layout.tsx and a title, description and image for the home page in app/page.tsx.',
                    'Valeurs Open Graph par défaut ajoutées dans app/layout.tsx, et un titre, une description et une image pour la page d’accueil dans app/page.tsx.',
                  )}</p>`}
          `,
        }),
      })
    }}
    ${replayButton(lang, run.busy, run.replay)}
  </div>`
}

/**
 * A todo list the agent rewrites as it goes: what is left, and what is done.
 */
function queue(lang: Lang): TemplateResult {
  const todos = [
    say(lang, 'Add a dark variant to the theme tokens', 'Ajouter une variante sombre aux jetons du thème'),
    say(lang, 'Read the theme from a cookie', 'Lire le thème depuis un cookie'),
    say(lang, 'Add a toggle to the settings page', 'Ajouter un interrupteur à la page des réglages'),
    say(lang, 'Check contrast on the charts', 'Vérifier le contraste des graphiques'),
  ]
  // The todo in progress; todos.length once all are done. Then the answer.
  const run = playback(todos.length + 1, [1400, 2800, 4200, 5600, 5700])
  const current = (): number => Math.min(run.step(), todos.length)
  const pending = memo(() => todos.map((content, index) => ({ content, index })).filter((todo) => todo.index >= current()))
  const completed = memo(() => todos.map((content, index) => ({ content, index })).filter((todo) => todo.index < current()))

  const item = (todo: { content: string; index: number }): TemplateResult => {
    const inProgress = todo.index === current()
    const done = todo.index < current()
    return QueueItem({
      status: () => (inProgress && run.busy() ? 'running' : undefined),
      children: html`
        ${QueueItemIndicator({ children: done ? CircleCheckIcon() : inProgress ? CircleDotIcon() : CircleIcon() })}
        ${QueueItemContent({ children: todo.content })}
      `,
    })
  }
  const section = (list: () => { content: string; index: number }[], label: string, icon: () => TemplateResult) =>
    QueueSection({
      children: () => html`
        ${QueueSectionTrigger({ children: QueueSectionLabel({ count: () => list().length, label, icon: icon() }) })}
        ${QueueSectionContent({ children: QueueList({ children: () => list().map(item) }) })}
      `,
    })
  const hasPending = memo(() => pending().length > 0)
  const hasCompleted = memo(() => completed().length > 0)

  return html`<div class="${FRAME}">
    ${ask(say(lang, 'Add dark mode to the settings page.', 'Ajoutez le mode sombre à la page des réglages.'))}
    ${() => {
      run.round()
      return Message({
        children: MessageContent({
          class: 'gap-4',
          children: html`
            ${Queue({
              children: html`
                ${() => (hasPending() ? section(pending, say(lang, 'to do', 'à faire'), ListTodoIcon) : null)}
                ${() => (hasCompleted() ? section(completed, say(lang, 'completed', 'terminées'), ListChecksIcon) : null)}
              `,
            })}
            ${() =>
              run.busy()
                ? null
                : html`<p>${say(lang, 'Dark mode is in. The toggle is under Settings, Appearance.', 'Le mode sombre est en place. L’interrupteur se trouve dans Réglages, Apparence.')}</p>`}
          `,
        }),
      })
    }}
    ${replayButton(lang, run.busy, run.replay)}
  </div>`
}

/**
 * A research subagent: its commands as it runs them, then what it found.
 */
function subagent(lang: Lang): TemplateResult {
  const commands = [
    { command: 'grep -rn cacheKey scripts', stdout: 'scripts/optimize-images.ts:14:  const cacheKey = process.env.COMMIT_SHA' },
    {
      command: 'sed -n 13,15p scripts/optimize-images.ts',
      stdout: 'const cacheDir = ".next/cache/images"\nconst cacheKey = process.env.COMMIT_SHA\nconst cached = await restoreCache(cacheDir, cacheKey)',
    },
    { command: 'ls public/images | wc -l', stdout: '1240' },
  ]
  // 0: started. 1 to 3: running that command. 4: the report. 5: the answer.
  const run = playback(5, [600, 1600, 2600, 3600, 4000])
  const running = (): boolean => run.step() < 4
  const phase = (at: number) => memo(() => (run.step() < at + 1 ? 'hidden' : run.step() === at + 1 ? 'running' : 'done'))
  const phases = commands.map((_, index) => phase(index))
  const started = memo(() => run.step() >= 1)

  const toolRow = (index: number): TemplateResult | null => {
    const tool = commands[index]
    const current = phases[index]?.()
    if (tool === undefined || current === undefined || current === 'hidden') return null
    if (current === 'running') {
      return SubagentTool({ status: 'running', title: `${say(lang, 'Running', 'Exécution de')} ${tool.command}` })
    }
    return SubagentTool({
      title: `${say(lang, 'Ran', 'Exécuté :')} ${tool.command}`,
      children: CodeBlock({ size: 'sm', children: CodeBlockContent({ wrap: true, class: 'max-h-64', children: tool.stdout }) }),
    })
  }
  const name = (): string =>
    running()
      ? say(lang, 'Running the research subagent', 'Exécution du sous-agent de recherche')
      : say(lang, 'Ran the research subagent', 'Sous-agent de recherche exécuté')
  const icon = (): TemplateResult => (running() ? LoaderCircleIcon({ class: 'animate-spin' }) : CircleCheckIcon())

  return html`<div class="${FRAME}">
    ${ask(say(lang, 'Why does image optimization rerun on every deploy?', 'Pourquoi l’optimisation des images se relance-t-elle à chaque déploiement ?'))}
    ${() => {
      run.round()
      return Message({
        children: MessageContent({
          class: 'gap-4',
          children: html`
            ${() =>
              started()
                ? Subagent({
                    defaultOpen: true,
                    children: () => html`
                      ${SubagentHeader({ name, icon, status: () => (running() ? 'running' : undefined) })}
                      ${SubagentContent({
                        class: 'flex flex-col gap-3',
                        children: html`
                          ${SubagentTools({ children: html`${() => toolRow(0)}${() => toolRow(1)}${() => toolRow(2)}` })}
                          ${() =>
                            running()
                              ? null
                              : html`<p>${say(
                                  lang,
                                  'The cache is keyed on the commit SHA, so every deploy misses it and optimizes all 1,240 images again.',
                                  'Le cache est indexé sur le SHA du commit : chaque déploiement le rate et optimise de nouveau les 1 240 images.',
                                )}</p>`}
                        `,
                      })}
                    `,
                  })
                : Trace({
                    children: TraceLine({
                      status: 'running',
                      children: html`${TraceIcon({ children: icon })}${TraceTitle({ children: name })}`,
                    }),
                  })}
            ${() =>
              run.busy()
                ? null
                : html`<p>${say(
                    lang,
                    'Image optimization reruns because its cache is keyed on the commit SHA, which changes on every deploy. Key the cache on a hash of public/images instead, and unchanged images will be skipped.',
                    'L’optimisation des images se relance car son cache est indexé sur le SHA du commit, qui change à chaque déploiement. Indexez plutôt le cache sur un hash de public/images : les images inchangées seront sautées.',
                  )}</p>`}
          `,
        }),
      })
    }}
    ${replayButton(lang, run.busy, run.replay)}
  </div>`
}

export const AI_AGENT: Record<string, Demo> = {
  'chain-of-thought': chainOfThought,
  reasoning,
  plan,
  task,
  queue,
  subagent,
}
