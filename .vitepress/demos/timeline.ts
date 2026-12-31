/** The demo of nebula's Timeline, by registry name. */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import {
  Avatar,
  AvatarFallback,
  Button,
  CheckIcon,
  Timeline,
  TimelineContent,
  TimelineGroup,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
  type TimelineState,
  TimelineTime,
  TimelineTitle,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

function timeline(lang: Lang): TemplateResult {
  const orientation = signal<'vertical' | 'horizontal'>('vertical')
  const position = signal<'left' | 'below'>('left')
  const repaired = signal(false)

  const event = (props: {
    state: TimelineState | (() => TimelineState)
    title: string
    dateTime: string
    time: string
    body: string
    node?: TemplateResult
  }): TemplateResult =>
    TimelineItem({
      state: props.state,
      stateLabel: () => {
        const now = typeof props.state === 'function' ? props.state() : props.state
        return now === 'upcoming' ? say(lang, 'Upcoming', 'À venir') : ''
      },
      children: html`${TimelineIndicator({ children: props.node })}${TimelineSeparator()}
        ${TimelineHeader({
          children: html`${TimelineTitle({ children: props.title })}
            ${TimelineTime({ dateTime: props.dateTime, children: props.time })}`,
        })}
        ${TimelineContent({ children: props.body })}`,
    })

  return html`<div class="flex w-full max-w-xl flex-col gap-6">
    <div class="flex flex-wrap gap-2">
      ${Button({
        variant: 'outline',
        children: say(lang, 'Turn', 'Pivoter'),
        onClick: () => orientation(orientation() === 'vertical' ? 'horizontal' : 'vertical'),
      })}
      ${Button({
        variant: 'outline',
        children: say(lang, 'Move the time', "Déplacer l'heure"),
        onClick: () => position(position() === 'left' ? 'below' : 'left'),
      })}
      ${Button({
        variant: 'outline',
        children: say(lang, 'Finish the repair', 'Terminer les travaux'),
        onClick: () => repaired(!repaired()),
      })}
    </div>
    ${Timeline({
      orientation,
      timePosition: position,
      label: say(lang, 'Log', 'Registre'),
      children: html`
        ${TimelineGroup({
          label: say(lang, 'Yesterday', 'Hier'),
          children: html`
            ${event({
              state: 'muted',
              title: say(lang, 'False alarm', 'Fausse alerte'),
              dateTime: '2026-12-19T16:40',
              time: '16:40',
              body: say(lang, 'Withdrawn by its author.', 'Retirée par son auteur.'),
            })}
            ${event({
              state: 'completed',
              title: say(lang, 'Pump check', 'Vérification de la pompe'),
              dateTime: '2026-12-19T18:05',
              time: '18:05',
              body: say(lang, 'Nothing to report.', 'Rien à signaler.'),
              node: CheckIcon(),
            })}
          `,
        })}
        ${TimelineGroup({
          label: say(lang, 'Today', "Aujourd'hui"),
          children: html`
            ${event({
              state: () => (repaired() ? 'completed' : 'current'),
              title: say(lang, 'Ada repairs the pump', 'Ada répare la pompe'),
              dateTime: '2026-12-20T09:12',
              time: '09:12',
              body: say(lang, 'Valve replaced, pressure being watched.', 'Vanne remplacée, pression surveillée.'),
              node: Avatar({ children: () => AvatarFallback({ children: 'AD' }) }),
            })}
            ${event({
              state: () => (repaired() ? 'current' : 'upcoming'),
              title: say(lang, 'Restart', 'Remise en service'),
              dateTime: '2026-12-20T14:00',
              time: '14:00',
              body: say(lang, 'After one last check.', 'Après un dernier contrôle.'),
            })}
          `,
        })}
      `,
    })}
  </div>`
}

export const TIMELINE: Record<string, Demo> = {
  timeline,
}
