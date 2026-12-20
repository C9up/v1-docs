/**
 * The demos of the AI Elements organisms and atoms: panels and waits.
 *
 * Shimmer, GeneratedImage, WebPreview and Artifact. One file per group, so the
 * agents and people writing them do not edit the same file.
 */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import {
  Artifact,
  ArtifactAction,
  ArtifactActions,
  ArtifactClose,
  ArtifactContent,
  ArtifactDescription,
  ArtifactHeader,
  ArtifactTitle,
  ArrowLeftIcon,
  ArrowRightIcon,
  Bubble,
  BubbleContent,
  Button,
  CodeBlock,
  CodeBlockContent,
  CodeBlockCopyButton,
  DownloadIcon,
  GeneratedImage,
  Message,
  MessageContent,
  RotateCwIcon,
  Shimmer,
  WebPreview,
  WebPreviewBody,
  WebPreviewConsole,
  type WebPreviewLog,
  WebPreviewNavigation,
  WebPreviewNavigationButton,
  WebPreviewUrl,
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

function shimmer(lang: Lang): TemplateResult {
  return html`<div class="flex min-h-48 w-full max-w-sm flex-col justify-center gap-6 py-6">
    ${Shimmer({ children: say(lang, 'Thinking about your question...', 'Réflexion sur votre question...') })}
    ${Shimmer({
      as: 'span',
      duration: 3,
      class: 'text-2xl font-semibold',
      children: say(lang, 'Generating your itinerary', 'Création de votre itinéraire'),
    })}
  </div>`
}

/** An SVG the model drew, in base64, as the AI SDK returns an image. */
const LIGHTHOUSE =
  'PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNTYg' +
  'MjU2Ij48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9InMiIHgxPSIwIiB5MT0iMCIgeDI9IjAiIHky' +
  'PSIxIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMzYjJmNmIiLz48c3RvcCBvZmZzZXQ9' +
  'Ii41NSIgc3RvcC1jb2xvcj0iI2UyNzY1YSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0i' +
  'I2Y2YzE3NyIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJ3IiB4MT0iMCIg' +
  'eTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjMmQ0YTdh' +
  'Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMTYyNDNmIi8+PC9saW5lYXJHcmFkaWVu' +
  'dD48L2RlZnM+PHJlY3Qgd2lkdGg9IjI1NiIgaGVpZ2h0PSIyNTYiIGZpbGw9InVybCgjcykiLz48' +
  'Y2lyY2xlIGN4PSI3MCIgY3k9IjE1MCIgcj0iMjYiIGZpbGw9IiNmYmUzYTEiIG9wYWNpdHk9Ii45' +
  'Ii8+PHBhdGggZD0iTTEyOCA5Mmw2MCAwLTE1MCA0MHoiIGZpbGw9IiNmZmY2YzkiIG9wYWNpdHk9' +
  'Ii4zNSIvPjxwYXRoIGQ9Ik0wIDE3NmgyNTZ2ODBIMHoiIGZpbGw9InVybCgjdykiLz48cGF0aCBk' +
  'PSJNMTUwIDE3Nmw0MCAwIDggMjAtNTYgMHoiIGZpbGw9IiMyYjJiM2EiLz48cGF0aCBkPSJNMTYw' +
  'IDE3Nmw0LTcwaDEybDQgNzB6IiBmaWxsPSIjZjRmMWVhIi8+PHBhdGggZD0iTTE2MS41IDE1MGgx' +
  'N2wuOCAxMmgtMTguNnpNMTYzIDEyMmgxNGwuNiAxMGgtMTUuMnoiIGZpbGw9IiNjODQzNGIiLz48' +
  'cGF0aCBkPSJNMTYyIDk4aDE2djhoLTE2eiIgZmlsbD0iIzNhM2E0YSIvPjxwYXRoIGQ9Ik0xNjQg' +
  'OTBoMTJsLTYtOHoiIGZpbGw9IiNjODQzNGIiLz48Y2lyY2xlIGN4PSIxNzAiIGN5PSIxMDIiIHI9' +
  'IjMiIGZpbGw9IiNmZmYzYjAiLz48cGF0aCBkPSJNMjAgMjAwaDUwTTEwMCAyMTRoNzBNMTkwIDIw' +
  'Nmg0Nk00MCAyMjhoNjAiIHN0cm9rZT0iIzhmYjNlMCIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2Ut' +
  'bGluZWNhcD0icm91bmQiIG9wYWNpdHk9Ii41Ii8+PC9zdmc+Cg=='

function generatedImage(lang: Lang): TemplateResult {
  const { step, button } = replayer(lang, [2600])
  return html`<div class="flex min-h-96 w-full max-w-sm flex-col gap-4 py-6 text-sm">
    ${question(say(lang, 'Draw a lighthouse at dusk.', 'Dessine un phare au crépuscule.'))}
    ${Message({
      children: MessageContent({
        class: 'gap-3',
        children: html`
          ${GeneratedImage({
            base64: LIGHTHOUSE,
            mediaType: 'image/svg+xml',
            alt: say(lang, 'A lighthouse on a rock at dusk, its lamp lit over a dark sea', 'Un phare sur un rocher au crépuscule, sa lampe allumée sur une mer sombre'),
            width: 256,
            height: 256,
            isGenerating: () => step() < 1,
            download: 'lighthouse.svg',
            generatingLabel: say(lang, 'Generating image', 'Génération de l’image'),
            downloadLabel: say(lang, 'Download', 'Télécharger'),
          })}
          ${() => (step() < 1 ? null : html`<p>${say(lang, 'Here is the lighthouse, lamp lit as the sun goes down.', 'Voici le phare, la lampe allumée au coucher du soleil.')}</p>`)}
        `,
      }),
    })}
    ${button}
  </div>`
}

const PAGES = ['https://example.com/', 'https://example.org/', 'https://example.net/']

/** The time of a console line, the same on the server and in the browser. */
const clock = (date: Date): string => date.toISOString().slice(11, 19)

function webPreview(lang: Lang): TemplateResult {
  const start = new Date('2026-12-01T09:30:00Z')
  const history = signal<readonly string[]>([PAGES[0] ?? ''])
  const index = signal(0)
  const blank = signal(false)
  const url = (): string => history()[index()] ?? ''
  const logs = signal<readonly WebPreviewLog[]>([
    { level: 'log', message: say(lang, 'Page loaded', 'Page chargée'), timestamp: start },
    { level: 'warn', message: say(lang, 'Image without alt text', 'Image sans texte alternatif'), timestamp: start },
  ])
  const note = (message: string): void => {
    logs([...logs(), { level: 'log', message, timestamp: new Date() }])
  }
  const go = (next: string): void => {
    history([...history().slice(0, index() + 1), next])
    index(history().length - 1)
    note(`${say(lang, 'Navigated to', 'Navigation vers')} ${next}`)
  }
  const move = (by: number): void => {
    index(index() + by)
    note(`${say(lang, 'Navigated to', 'Navigation vers')} ${url()}`)
  }
  // The frame reloads when its address is taken away and given back.
  const reload = (): void => {
    blank(true)
    setTimeout(() => blank(false), 50)
    note(say(lang, 'Reloaded', 'Rechargée'))
  }
  return html`<div class="flex h-[28rem] w-full py-6">
    ${WebPreview({
      url,
      onUrlChange: go,
      children: () => html`
        ${WebPreviewNavigation({
          children: html`
            ${WebPreviewNavigationButton({ tooltip: say(lang, 'Back', 'Précédente'), disabled: () => index() === 0, onClick: () => move(-1), children: ArrowLeftIcon() })}
            ${WebPreviewNavigationButton({ tooltip: say(lang, 'Forward', 'Suivante'), disabled: () => index() >= history().length - 1, onClick: () => move(1), children: ArrowRightIcon() })}
            ${WebPreviewNavigationButton({ tooltip: say(lang, 'Reload', 'Recharger'), onClick: reload, children: RotateCwIcon() })}
            ${WebPreviewUrl({
              label: say(lang, 'Address', 'Adresse'),
              placeholder: say(lang, 'Enter URL...', 'Saisissez une URL...'),
              invalidMessage: say(lang, 'Enter an http or https address.', 'Saisissez une adresse http ou https.'),
            })}
          `,
        })}
        ${WebPreviewBody({ src: () => (blank() ? '' : undefined), title: say(lang, 'Preview', 'Aperçu') })}
        ${WebPreviewConsole({
          logs,
          formatTime: clock,
          emptyLabel: say(lang, 'No console output', 'Aucune sortie de console'),
          levelLabels: lang === 'fr' ? { log: 'Journal : ', warn: 'Avertissement : ', error: 'Erreur : ' } : {},
        })}
      `,
    })}
  </div>`
}

const DIJKSTRA = `export function shortestPaths(graph: Graph, source: string): Map<string, number> {
  const distances = new Map([[source, 0]])
  const queue = new PriorityQueue<string>()
  queue.push(source, 0)
  while (queue.size > 0) {
    const node = queue.pop()
    const distance = distances.get(node) ?? Infinity
    for (const [next, weight] of graph.edges(node)) {
      const through = distance + weight
      if (through < (distances.get(next) ?? Infinity)) {
        distances.set(next, through)
        queue.push(next, through)
      }
    }
  }
  return distances
}`

function download(name: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}

function artifact(lang: Lang): TemplateResult {
  const open = signal(true)
  return html`<div class="flex w-full flex-col gap-4 py-6 text-sm lg:flex-row lg:items-start">
    <div class="flex flex-col gap-4 lg:w-60 lg:shrink-0">
      ${question(say(lang, 'Write Dijkstra’s algorithm in TypeScript.', 'Écris l’algorithme de Dijkstra en TypeScript.'))}
      ${Message({
        children: MessageContent({
          class: 'gap-3',
          children: html`
            <p>${say(lang, 'Here it is, with a priority queue: each node is settled once, at its shortest distance.', 'Le voici, avec une file de priorité : chaque nœud est fixé une seule fois, à sa plus courte distance.')}</p>
            ${Button({
              variant: 'outline',
              size: 'sm',
              class: 'self-start',
              disabled: open,
              onClick: () => open(true),
              children: say(lang, 'Open shortest-paths.ts', 'Ouvrir shortest-paths.ts'),
            })}
          `,
        }),
      })}
    </div>
    ${() =>
      open()
        ? Artifact({
            class: 'h-96 flex-1',
            children: () => html`
              ${ArtifactHeader({
                children: html`
                  <div class="min-w-0">
                    ${ArtifactTitle({ children: 'shortest-paths.ts' })}
                    ${ArtifactDescription({ children: say(lang, 'Updated 1 minute ago', 'Modifié il y a 1 minute') })}
                  </div>
                  ${ArtifactActions({
                    children: html`
                      ${CodeBlockCopyButton({ value: DIJKSTRA, variant: 'ghost', size: 'icon-sm', label: say(lang, 'Copy code', 'Copier le code'), copiedLabel: say(lang, 'Copied', 'Copié') })}
                      ${ArtifactAction({ tooltip: say(lang, 'Download', 'Télécharger'), icon: DownloadIcon(), onClick: () => download('shortest-paths.ts', DIJKSTRA) })}
                      ${ArtifactClose({ label: say(lang, 'Close', 'Fermer'), onClick: () => open(false) })}
                    `,
                  })}
                `,
              })}
              ${ArtifactContent({ class: 'p-0', children: CodeBlock({ size: 'sm', class: 'rounded-none border-0', children: CodeBlockContent({ children: DIJKSTRA }) }) })}
            `,
          })
        : null}
  </div>`
}

export const AI_PANELS: Record<string, Demo> = {
  artifact,
  'generated-image': generatedImage,
  shimmer,
  'web-preview': webPreview,
}
