/**
 * The demos of the AI Elements organisms and templates: output.
 *
 * One file per group, so the agents and people writing them do not edit the
 * same file. Each reproduces the demo of shadcn's AI Elements page.
 */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import {
  Bubble,
  BubbleContent,
  Button,
  CodeBlock,
  CodeBlockContent,
  FileCodeIcon,
  FileTree,
  FileTreeFile,
  FileTreeFolder,
  FolderCodeIcon,
  InlineCitationCard,
  InlineCitationCardBody,
  InlineCitationCardTrigger,
  InlineCitationSource,
  Message,
  MessageContent,
  parseStackTrace,
  Source,
  Sources,
  SourcesContent,
  SourcesTrigger,
  TerminalIcon,
  StackTrace,
  StackTraceContent,
  StackTraceError,
  StackTraceErrorMessage,
  StackTraceErrorType,
  StackTraceFrames,
  StackTraceHeader,
  Test,
  TestError,
  TestErrorMessage,
  TestErrorStack,
  TestResults,
  TestResultsContent,
  TestResultsHeader,
  TestResultsSummary,
  TestSuite,
  TestSuiteContent,
  TestSuiteName,
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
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

/** A finished answer, as shadcn's demos open; Replay plays it again. */
function replayer(lang: Lang, delays: readonly number[]) {
  const step = signal(delays.length)
  let timers: ReturnType<typeof setTimeout>[] = []
  const replay = (): void => {
    for (const timer of timers) clearTimeout(timer)
    step(0)
    timers = delays.map((at, index) => setTimeout(() => step(index + 1), at))
  }
  const busy = (): boolean => step() < delays.length
  const button = (): TemplateResult | null =>
    busy()
      ? null
      : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: say(lang, 'Replay', 'Rejouer') })
  return { step, busy, button }
}

/** A command still running: its line shimmers. */
function running(lang: Lang, command: string): TemplateResult {
  return TraceLine({
    status: 'running',
    children: html`
      ${TraceIcon({ children: TerminalIcon() })}
      ${TraceTitle({ children: `${say(lang, 'Running', 'Exécution de')} ${command}` })}
    `,
  })
}

function testResults(lang: Lang): TemplateResult {
  type Status = 'passed' | 'failed'
  const suites: { name: string; tests: { name: string; status: Status; message?: string; stack?: string }[] }[] = [
    {
      name: 'cart.test.ts',
      tests: [
        { name: say(lang, 'adds an item', 'ajoute un article'), status: 'passed' },
        { name: say(lang, 'removes an item', 'retire un article'), status: 'passed' },
        { name: say(lang, 'applies a discount code', 'applique un code promo'), status: 'passed' },
      ],
    },
    {
      name: 'payment.test.ts',
      tests: [
        { name: say(lang, 'charges the saved card', 'débite la carte enregistrée'), status: 'passed' },
        {
          name: say(lang, 'retries a declined card', 'réessaie une carte refusée'),
          status: 'failed',
          message: 'Expected 2 charge attempts, received 1',
          stack: '  at Object.<anonymous> (src/payment.test.ts:58:22)',
        },
      ],
    },
  ]
  const counts = (total: number, failed: number): string =>
    failed > 0
      ? say(lang, `${total} tests, ${failed} failed`, `${total} tests, ${failed} échec${failed > 1 ? 's' : ''}`)
      : `${total} tests`
  const all = suites.flatMap((suite) => suite.tests)
  const failed = all.filter((test) => test.status === 'failed').length
  const command = 'pnpm test checkout'
  const { step, busy, button } = replayer(lang, [1500])

  const results = (): TemplateResult =>
    TestResults({
      summary: { passed: all.length - failed, failed, skipped: 0, total: all.length },
      children: () => html`
        ${TestResultsHeader({
          children: TestResultsSummary({ children: `${say(lang, 'Ran', 'Exécuté :')} ${counts(all.length, failed)}` }),
        })}
        ${TestResultsContent({
          children: suites.map((suite) => {
            const suiteFailed = suite.tests.filter((test) => test.status === 'failed').length
            return TestSuite({
              name: suite.name,
              status: suiteFailed > 0 ? 'failed' : 'passed',
              children: () => html`
                ${TestSuiteName({ children: `${suite.name}, ${counts(suite.tests.length, suiteFailed)}` })}
                ${TestSuiteContent({
                  children: suite.tests.map((test) =>
                    Test({
                      name: test.name,
                      status: test.status,
                      statusLabels: lang === 'fr' ? { passed: 'Réussi : ', failed: 'Échec : ' } : undefined,
                      children:
                        test.message === undefined
                          ? undefined
                          : TestError({
                              children: html`${TestErrorMessage({ children: test.message })}${TestErrorStack({ children: test.stack })}`,
                            }),
                    }),
                  ),
                })}
              `,
            })
          }),
        })}
      `,
    })

  return html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
    ${question(say(lang, 'Run the checkout tests.', 'Lancez les tests du paiement.'))}
    ${Message({
      children: MessageContent({
        class: 'gap-4',
        children: html`
          ${Trace({ children: () => (step() === 0 ? running(lang, command) : results()) })}
          ${() =>
            busy()
              ? null
              : html`<p>${say(
                  lang,
                  'One test failed. The payment client does not retry a declined card, so the second charge attempt never happens.',
                  'Un test a échoué. Le client de paiement ne réessaie pas une carte refusée : la deuxième tentative de débit n’a donc jamais lieu.',
                )}</p>`}
        `,
      }),
    })}
    ${button}
  </div>`
}

const STACK = `TypeError: Cannot read properties of undefined (reading 'email')
    at seedUsers (prisma/seed.ts:27:34)
    at main (prisma/seed.ts:51:9)
    at Module._compile (node:internal/modules/cjs/loader:1554:14)
    at Object.transformer (node_modules/tsx/dist/register.cjs:3:1104)
    at Module.load (node:internal/modules/cjs/loader:1289:32)
    at process.processTicksAndRejections (node:internal/process/task_queues:105:5)`

function stackTrace(lang: Lang): TemplateResult {
  const reset = 'pnpm prisma migrate reset --skip-seed'
  const seed = 'pnpm prisma db seed'
  const stdout = `Database reset successful

The following migrations have been applied:

migrations/
  └─ 20260912_init/
  └─ 20260920_add_profiles/`
  const frames = parseStackTrace(STACK).frames
  const appFrames = frames.filter((frame) => !frame.isInternal)
  const internalCount = frames.length - appFrames.length
  // 0 resetting, 1 seeding, 2 answered.
  const { step, busy, button } = replayer(lang, [900, 2100])

  const resetRow = (): TemplateResult =>
    step() === 0
      ? running(lang, reset)
      : TraceCollapsible({
          children: () => html`
            ${TraceCollapsibleTrigger({
              children: TraceLine({
                children: html`
                  ${TraceIcon({ children: TerminalIcon() })}
                  ${TraceTitle({ children: `${say(lang, 'Ran', 'Exécuté :')} ${reset}` })}
                `,
              }),
            })}
            ${TraceCollapsibleContent({
              children: CodeBlock({ size: 'sm', children: CodeBlockContent({ wrap: true, class: 'max-h-64', children: stdout }) }),
            })}
          `,
        })

  const seedRow = (): TemplateResult | null => {
    if (step() === 0) return null
    if (step() === 1) return running(lang, seed)
    return StackTrace({
      trace: STACK,
      defaultOpen: true,
      children: () => html`
        ${StackTraceHeader({
          children: StackTraceError({ icon: TerminalIcon(), prefix: say(lang, 'Failed: ', 'Échec : ') }),
        })}
        ${StackTraceContent({
          children: html`
            <p class="font-mono text-xs text-destructive">${StackTraceErrorType({})}${StackTraceErrorMessage({})}</p>
            ${Trace({
              children: html`
                ${appFrames.map(
                  (frame) => html`<a href="${`#${frame.filePath}:${frame.lineNumber}`}">${TraceLine({
                    children: html`
                      ${TraceIcon({ children: FileCodeIcon() })}
                      ${TraceTitle({ children: `${frame.functionName} ${say(lang, 'in', 'dans')} ${frame.filePath}:${frame.lineNumber}` })}
                    `,
                  })}</a>`,
                )}
                ${TraceCollapsible({
                  children: () => html`
                    ${TraceCollapsibleTrigger({
                      children: TraceLine({
                        children: html`
                          ${TraceIcon({ children: FolderCodeIcon() })}
                          ${TraceTitle({ children: say(lang, `${internalCount} framework frames`, `${internalCount} frames du framework`) })}
                        `,
                      }),
                    })}
                    ${TraceCollapsibleContent({ children: StackTraceFrames({ showAppFrames: false }) })}
                  `,
                })}
              `,
            })}
          `,
        })}
      `,
    })
  }

  return html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
    ${question(say(lang, 'Reset the database and seed it.', 'Réinitialisez la base de données et remplissez-la.'))}
    ${Message({
      children: MessageContent({
        class: 'gap-4',
        children: html`
          ${Trace({ children: html`${resetRow}${seedRow}` })}
          ${() =>
            busy()
              ? null
              : html`<p>${say(
                  lang,
                  'The migrations ran, but the seed failed in seedUsers. One fixture has no profile, so profile.email is undefined.',
                  'Les migrations sont passées, mais le seed a échoué dans seedUsers. Une fixture n’a pas de profil : profile.email vaut donc undefined.',
                )}</p>`}
        `,
      }),
    })}
    ${button}
  </div>`
}

type FileNode =
  | { type: 'file'; name: string; path: string }
  | { type: 'folder'; name: string; path: string; children: FileNode[] }

const files: FileNode[] = [
  {
    type: 'folder',
    name: 'app',
    path: 'app',
    children: [
      { type: 'file', name: 'layout.tsx', path: 'app/layout.tsx' },
      { type: 'file', name: 'page.tsx', path: 'app/page.tsx' },
    ],
  },
  {
    type: 'folder',
    name: 'components',
    path: 'components',
    children: [
      {
        type: 'folder',
        name: 'ui',
        path: 'components/ui',
        children: [{ type: 'file', name: 'button.tsx', path: 'components/ui/button.tsx' }],
      },
      { type: 'file', name: 'login-form.tsx', path: 'components/login-form.tsx' },
    ],
  },
]

function fileTreeNode(node: FileNode): TemplateResult {
  if (node.type === 'file') return FileTreeFile({ path: node.path, name: node.name })
  return FileTreeFolder({ path: node.path, name: node.name, children: () => node.children.map(fileTreeNode) })
}

function fileTree(lang: Lang): TemplateResult {
  const selected = signal<string | undefined>('components/ui/button.tsx')
  return html`<div class="flex w-full max-w-xs flex-col py-6 text-sm">
    ${FileTree({
      label: say(lang, 'Project files', 'Fichiers du projet'),
      defaultExpanded: new Set(['app', 'components', 'components/ui']),
      selectedPath: selected,
      onSelect: selected,
      children: () => files.map(fileTreeNode),
    })}
  </div>`
}

function sources(lang: Lang): TemplateResult {
  const cited = [
    { url: 'https://docs.astro.build/en/install-and-setup/', title: 'Install Astro | docs.astro.build' },
    { url: 'https://www.npmjs.com/package/create-astro', title: 'create-astro | npmjs.com' },
    { url: 'https://docs.astro.build/en/install-and-setup/', title: 'Install Astro | docs.astro.build' },
    { url: 'https://pnpm.io/cli/create', title: 'pnpm create | pnpm.io' },
  ]
  // The agent cited one page twice: one link per URL.
  const unique = cited.filter((source, index) => cited.findIndex((other) => other.url === source.url) === index)
  const { busy, button } = replayer(lang, [1200])

  return html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
    ${question(say(lang, 'How do I start an Astro project with pnpm?', 'Comment démarrer un projet Astro avec pnpm ?'))}
    ${Message({
      children: MessageContent({
        class: 'gap-4',
        children: html`
          <p>${say(
            lang,
            'Run pnpm create astro@latest and follow the prompts. It scaffolds the project and installs the dependencies.',
            'Lancez pnpm create astro@latest et suivez les questions. La commande crée le projet et installe les dépendances.',
          )}</p>
          ${() =>
            busy()
              ? null
              : Sources({
                  defaultOpen: true,
                  children: () => html`
                    ${SourcesTrigger({
                      count: unique.length,
                      children: say(lang, `Used ${unique.length} sources`, `${unique.length} sources consultées`),
                    })}
                    ${SourcesContent({
                      children: unique.map((source) =>
                        Source({
                          href: source.url,
                          title: source.title,
                          newTabLabel: say(lang, ' (opens in a new tab)', ' (s’ouvre dans un nouvel onglet)'),
                        }),
                      ),
                    })}
                  `,
                })}
        `,
      }),
    })}
    ${button}
  </div>`
}

function inlineCitation(lang: Lang): TemplateResult {
  const newTab = say(lang, ' (opens in a new tab)', ' (s’ouvre dans un nouvel onglet)')
  const source = {
    streaming: {
      url: 'https://nextjs.org/docs/app/getting-started/linking-and-navigating#streaming',
      title: 'Linking and Navigating',
      description: say(lang, 'How the App Router streams a route to the browser.', 'Comment l’App Router envoie une route au navigateur par morceaux.'),
    },
    suspense: {
      url: 'https://react.dev/reference/react/Suspense',
      title: '<Suspense>',
      description: say(lang, 'Display a fallback until its children have finished loading.', 'Affiche un contenu de repli jusqu’à ce que ses enfants soient chargés.'),
    },
    serverComponents: {
      url: 'https://react.dev/reference/rsc/server-components',
      title: 'Server Components',
      description: say(lang, 'Components that render ahead of time, on the server.', 'Des composants rendus à l’avance, sur le serveur.'),
    },
    loading: {
      url: 'https://nextjs.org/docs/app/api-reference/file-conventions/loading',
      title: 'loading.js',
      description: say(lang, 'Show an instant loading state for a route segment.', 'Affiche tout de suite un état de chargement pour un segment de route.'),
    },
    chunked: {
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Transfer-Encoding',
      title: 'Transfer-Encoding',
      description: say(lang, 'Send a response as a series of chunks.', 'Envoie une réponse en une suite de morceaux.'),
    },
  }
  const cite = (cited: { url: string; title: string; description: string }): TemplateResult =>
    InlineCitationCard({
      children: () => html`
        ${InlineCitationCardTrigger({ sources: [cited.url] })}
        ${InlineCitationCardBody({
          children: InlineCitationSource({ title: cited.title, description: cited.description, url: cited.url, newTabLabel: newTab }),
        })}
      `,
    })

  return html`<div class="mx-auto flex max-w-sm flex-col gap-3 py-6 text-sm leading-relaxed">
    <p>
      ${say(
        lang,
        'Next.js streams a route in chunks, so the page shows up before every request finishes.',
        'Next.js envoie une route par morceaux : la page s’affiche avant la fin de chaque requête.',
      )}
      ${cite(source.streaming)}
    </p>
    <p>
      ${say(
        lang,
        'Wrap a slow part of the page in a Suspense boundary and React sends the fallback first. When the data resolves, the finished HTML streams into the same response and replaces the fallback, with no extra request from the browser.',
        'Entourez une partie lente de la page d’une frontière Suspense : React envoie d’abord le contenu de repli. Quand les données arrivent, le HTML final suit dans la même réponse et remplace le repli, sans nouvelle requête du navigateur.',
      )}
      ${cite(source.suspense)}
      ${say(lang, 'Server Components help here, because their code never ships to the browser.', 'Les Server Components aident ici, car leur code n’est jamais envoyé au navigateur.')}
      ${cite(source.serverComponents)}
    </p>
    <p>
      ${say(lang, 'A loading.tsx file does the same for a whole route segment.', 'Un fichier loading.tsx fait de même pour tout un segment de route.')}
      ${cite(source.loading)}
      ${say(
        lang,
        'It all runs over chunked transfer encoding, so there is nothing extra to set up.',
        'Tout passe par l’encodage de transfert par morceaux : il n’y a rien de plus à configurer.',
      )}
      ${cite(source.chunked)}
    </p>
  </div>`
}

export const AI_OUTPUT: Record<string, Demo> = {
  'file-tree': fileTree,
  'inline-citation': inlineCitation,
  sources,
  'stack-trace': stackTrace,
  'test-results': testResults,
}
