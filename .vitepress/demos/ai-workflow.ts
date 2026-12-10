/**
 * The demos of the AI Elements organisms: the workflow canvas.
 *
 * One file per group, so the agents and people writing them do not edit the
 * same file. Each reproduces the demo of Vercel's AI Elements workflow page:
 * an agent's steps as cards, joined by edges, in a canvas that pans and zooms.
 */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import {
  Badge,
  BrainIcon,
  Button,
  Canvas,
  type CanvasEdge,
  type CanvasNode,
  CircleCheckIcon,
  Controls,
  FileTextIcon,
  LoaderIcon,
  Node,
  NodeAction,
  NodeContent,
  NodeDescription,
  NodeFooter,
  NodeHeader,
  NodeTitle,
  Panel,
  PencilIcon,
  SearchIcon,
  BadgeCheckIcon,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

interface Step {
  kind: string
  detail: string
  icon: () => TemplateResult
}

type Status = 'done' | 'running' | 'pending'

/** A five-step agent: plan, then search and read side by side, write, review. */
function steps(lang: Lang): CanvasNode<Step>[] {
  return [
    {
      id: 'plan',
      label: say(lang, 'Plan the answer', 'Planifier la réponse'),
      position: { x: 0, y: 0 },
      data: {
        kind: say(lang, 'Reasoning', 'Raisonnement'),
        detail: say(lang, 'Splits the question into two lookups.', 'Découpe la question en deux recherches.'),
        icon: BrainIcon,
      },
    },
    {
      id: 'search',
      label: say(lang, 'Search the web', 'Chercher sur le web'),
      position: { x: 440, y: -150 },
      data: {
        kind: say(lang, 'Tool call', 'Appel d’outil'),
        detail: say(lang, 'Three sources on streaming responses.', 'Trois sources sur les réponses en flux.'),
        icon: SearchIcon,
      },
    },
    {
      id: 'read',
      label: say(lang, 'Read the docs', 'Lire la documentation'),
      position: { x: 440, y: 150 },
      data: {
        kind: say(lang, 'Tool call', 'Appel d’outil'),
        detail: say(lang, 'The API reference, two pages.', 'La référence de l’API, deux pages.'),
        icon: FileTextIcon,
      },
    },
    {
      id: 'write',
      label: say(lang, 'Write the answer', 'Rédiger la réponse'),
      position: { x: 880, y: 0 },
      data: {
        kind: say(lang, 'Generation', 'Génération'),
        detail: say(lang, 'Drafts the reply with its citations.', 'Rédige la réponse avec ses citations.'),
        icon: PencilIcon,
      },
    },
    {
      id: 'review',
      label: say(lang, 'Review', 'Relire'),
      position: { x: 1320, y: 0 },
      data: {
        kind: say(lang, 'Check', 'Vérification'),
        detail: say(lang, 'Every claim matches a source.', 'Chaque affirmation a sa source.'),
        icon: BadgeCheckIcon,
      },
    },
  ]
}

/** The order the steps run in: search and read run together. */
const WAVE: Record<string, number> = { plan: 0, search: 1, read: 1, write: 2, review: 3 }
const WAVES = 4

function canvas(lang: Lang): TemplateResult {
  const nodes = steps(lang)
  // The wave running; WAVES once the run is over.
  const wave = signal(WAVES)
  let timers: ReturnType<typeof setTimeout>[] = []
  const replay = (): void => {
    for (const timer of timers) clearTimeout(timer)
    wave(0)
    timers = [1400, 2800, 4200, 5600].map((at, index) => setTimeout(() => wave(index + 1), at))
  }
  const status = (id: string): Status => {
    const at = WAVE[id] ?? 0
    return at < wave() ? 'done' : at === wave() ? 'running' : 'pending'
  }
  // The edges into a running step carry a moving dot; the ones not reached yet are dashed.
  const edges = (): CanvasEdge[] =>
    (
      [
        ['plan', 'search'],
        ['plan', 'read'],
        ['search', 'write'],
        ['read', 'write'],
        ['write', 'review'],
      ] as const
    ).map(([source, target]) => ({
      id: `${source}-${target}`,
      source,
      target,
      type: status(target) === 'running' ? 'animated' : status(target) === 'pending' ? 'temporary' : 'bezier',
    }))
  const statusText = (id: string): string => {
    const now = status(id)
    return now === 'done'
      ? say(lang, 'Done', 'Terminé')
      : now === 'running'
        ? say(lang, 'Running', 'En cours')
        : say(lang, 'Waiting', 'En attente')
  }

  return html`<div class="w-full py-6">
    ${Canvas<Step>({
      label: say(lang, 'Agent workflow', 'Déroulé de l’agent'),
      class: 'h-[28rem]',
      nodes,
      edges,
      ...(lang === 'fr'
        ? {
            incomingLabel: 'Depuis',
            outgoingLabel: 'Vers',
            instructions:
              'Glissez pour déplacer la vue, pincez ou utilisez Ctrl et la molette pour zoomer. Sur une étape, les flèches déplacent la vue, plus et moins zooment, 0 recadre.',
          }
        : {}),
      renderNode: (node) =>
        Node({
          class: 'w-72',
          children: html`
            ${NodeHeader({
              children: html`
                ${NodeTitle({ children: node.label })}
                ${NodeDescription({ children: node.data?.kind ?? '' })}
                ${NodeAction({ class: 'text-muted-foreground [&>svg]:size-4', children: node.data?.icon() })}
              `,
            })}
            ${NodeContent({ children: node.data?.detail ?? '' })}
            ${NodeFooter({
              children: html`${() =>
                  status(node.id) === 'done'
                    ? CircleCheckIcon({ class: 'size-4 text-primary' })
                    : status(node.id) === 'running'
                      ? LoaderIcon({ class: 'size-4 animate-spin motion-reduce:animate-none' })
                      : null}
                <span>${() => statusText(node.id)}</span>`,
            })}
          `,
        }),
      children: () => html`
        ${Controls({
          ...(lang === 'fr'
            ? { label: 'Commandes du canevas', zoomInLabel: 'Zoomer', zoomOutLabel: 'Dézoomer', fitViewLabel: 'Tout afficher' }
            : {}),
        })}
        ${Panel({
          position: 'top-left',
          class: 'flex items-center gap-2 px-2',
          children: html`
            ${Badge({ variant: 'secondary', children: () => (wave() < WAVES ? say(lang, 'Running', 'En cours') : say(lang, 'Finished', 'Terminé')) })}
            ${' '}
            ${Button({ variant: 'outline', size: 'xs', onClick: replay, children: say(lang, 'Replay', 'Rejouer') })}
          `,
        })}
      `,
    })}
  </div>`
}

/** One card alone, with every part. */
function node(lang: Lang): TemplateResult {
  return html`<div class="flex w-full justify-center py-6">
    ${Node({
      class: 'w-80',
      children: html`
        ${NodeHeader({
          children: html`
            ${NodeTitle({ children: say(lang, 'Search the web', 'Chercher sur le web') })}
            ${NodeDescription({ children: say(lang, 'Tool call', 'Appel d’outil') })}
            ${NodeAction({ class: 'text-muted-foreground [&>svg]:size-4', children: SearchIcon() })}
          `,
        })}
        ${NodeContent({
          children: say(
            lang,
            'Found three sources on streaming responses and kept the two most recent.',
            'A trouvé trois sources sur les réponses en flux et gardé les deux plus récentes.',
          ),
        })}
        ${NodeFooter({
          children: html`${CircleCheckIcon({ class: 'size-4 text-primary' })} <span>${say(lang, 'Done in 1.2 s', 'Terminé en 1,2 s')}</span>`,
        })}
      `,
    })}
  </div>`
}

export const AI_WORKFLOW: Record<string, Demo> = {
  canvas,
  node,
}
