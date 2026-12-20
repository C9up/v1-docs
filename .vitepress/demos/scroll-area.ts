/** The demos of nebula's ScrollArea bars (horizontal ScrollBar, bar types), by registry name. */

import { html, type TemplateResult } from '@c9up/aurora'
import { ScrollArea, ScrollBar } from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

function horizontal(lang: Lang): TemplateResult {
  const works = Array.from({ length: 10 }, (_, index) => ({
    id: index + 1,
    label: say(lang, `Artwork ${index + 1}`, `Œuvre ${index + 1}`),
  }))
  return ScrollArea({
    class: 'w-96 max-w-full rounded-md border whitespace-nowrap',
    children: html`<div class="flex w-max gap-4 p-4">
      ${works.map(
        (work) => html`<figure class="shrink-0">
          <div class="bg-muted h-32 w-24 rounded-md"></div>
          <figcaption class="text-muted-foreground pt-2 text-xs">${work.label}</figcaption>
        </figure>`,
      )}
    </div>${ScrollBar({ orientation: 'horizontal' })}`,
  })
}

function types(lang: Lang): TemplateResult {
  const lines = Array.from({ length: 30 }, (_, index) => index + 1)
  const area = (type: 'hover' | 'scroll' | 'auto' | 'always') =>
    html`<div class="flex flex-col gap-1">
      <code class="text-xs">type: '${type}'</code>
      ${ScrollArea({
        type,
        class: 'h-32 w-40 rounded-md border',
        children: html`<div class="p-3 text-sm">
          ${lines.map((line) => html`<div>${say(lang, 'Line', 'Ligne')} ${line}</div>`)}
        </div>`,
      })}
    </div>`
  return html`<div class="flex flex-wrap gap-4">${area('hover')}${area('scroll')}${area('auto')}${area('always')}</div>`
}

export const SCROLL_AREA: Record<string, Demo> = {
  'scroll-area-horizontal': horizontal,
  'scroll-area-types': types,
}
