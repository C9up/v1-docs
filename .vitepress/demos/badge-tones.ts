/** The demo of nebula's Badge tones: a state said by its words, its colour and the shape of its dot. */

import { html, type TemplateResult } from '@c9up/aurora'
import { Badge } from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

function badgeTones(lang: Lang): TemplateResult {
  const states = [
    { variant: 'success', text: say(lang, 'Deployed', 'Déployé') },
    { variant: 'warning', text: say(lang, 'Expiring soon', 'Expire bientôt') },
    { variant: 'info', text: say(lang, 'In review', 'En relecture') },
    { variant: 'neutral', text: say(lang, 'Archived', 'Archivé') },
    { variant: 'destructive', text: say(lang, 'Failed', 'Échec') },
  ] as const
  return html`<div class="grid justify-items-center gap-3">
    <div class="flex flex-wrap justify-center gap-2">
      ${states.map(({ variant, text }) => Badge({ variant, dot: true, children: text }))}
    </div>
    <div class="flex flex-wrap justify-center gap-2">
      ${states.map(({ variant, text }) => Badge({ variant, children: text }))}
    </div>
  </div>`
}

export const BADGE_TONES: Record<string, Demo> = {
  'badge-tones': badgeTones,
}
