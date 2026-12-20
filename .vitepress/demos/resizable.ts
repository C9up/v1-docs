/** The demos of nebula's Resizable beyond two panes, by registry name. */

import { html, type TemplateResult } from '@c9up/aurora'
import {
  Button,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  type ResizablePanelHandle,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

const cell = (text: string, extra = ''): TemplateResult =>
  html`<div class="flex h-full items-center justify-center p-6 ${extra}"><span class="font-semibold">${text}</span></div>`

function three(lang: Lang): TemplateResult {
  const label = say(lang, 'Resize panes', 'Redimensionner les volets')
  return ResizablePanelGroup({
    orientation: 'horizontal',
    class: 'min-h-[200px] max-w-md rounded-lg border',
    children: () => html`
      ${ResizablePanel({ defaultSize: 25, minSize: 15, children: cell(say(lang, 'One', 'Un')) })}
      ${ResizableHandle({ withHandle: true, label })}
      ${ResizablePanel({ defaultSize: 50, minSize: 20, children: cell(say(lang, 'Two', 'Deux')) })}
      ${ResizableHandle({ withHandle: true, label })}
      ${ResizablePanel({ defaultSize: 25, minSize: 15, children: cell(say(lang, 'Three', 'Trois')) })}
    `,
  })
}

function nested(lang: Lang): TemplateResult {
  const label = say(lang, 'Resize panes', 'Redimensionner les volets')
  return ResizablePanelGroup({
    orientation: 'vertical',
    class: 'min-h-[260px] max-w-md rounded-lg border',
    children: () => html`
      ${ResizablePanel({
        defaultSize: 65,
        children: ResizablePanelGroup({
          orientation: 'horizontal',
          children: () => html`
            ${ResizablePanel({ defaultSize: 30, minSize: 15, children: cell(say(lang, 'Files', 'Fichiers')) })}
            ${ResizableHandle({ withHandle: true, label })}
            ${ResizablePanel({ defaultSize: 70, children: cell(say(lang, 'Editor', 'Éditeur')) })}
          `,
        }),
      })}
      ${ResizableHandle({ withHandle: true, label })}
      ${ResizablePanel({ defaultSize: 35, minSize: 15, children: cell(say(lang, 'Terminal', 'Terminal')) })}
    `,
  })
}

function collapse(lang: Lang): TemplateResult {
  const label = say(lang, 'Resize the sidebar', 'Redimensionner la barre latérale')
  let sidebar: ResizablePanelHandle | undefined
  return html`<div class="flex w-full max-w-md flex-col gap-3">
    ${Button({
      variant: 'outline',
      size: 'sm',
      class: 'self-start',
      onClick: () => (sidebar?.isCollapsed() ? sidebar.expand() : sidebar?.collapse()),
      children: say(lang, 'Toggle the sidebar', 'Replier ou ouvrir la barre latérale'),
    })}
    ${ResizablePanelGroup({
      class: 'min-h-[200px] rounded-lg border',
      children: () => html`
        ${ResizablePanel({
          defaultSize: 30,
          minSize: 20,
          collapsible: true,
          collapsedSize: 0,
          panelRef: (handle) => {
            sidebar = handle
          },
          children: cell(say(lang, 'Sidebar', 'Barre latérale'), 'bg-muted/40'),
        })}
        ${ResizableHandle({ withHandle: true, label })}
        ${ResizablePanel({ defaultSize: 70, children: cell(say(lang, 'Content', 'Contenu')) })}
      `,
    })}
    <p class="text-sm text-muted-foreground">${say(
      lang,
      'Drag the handle past the minimum, press Enter on it or double-click it.',
      'Tirez la poignée au-delà du minimum, appuyez sur Entrée dessus ou double-cliquez.',
    )}</p>
  </div>`
}

export const RESIZABLE: Record<string, Demo> = {
  'resizable-three': three,
  'resizable-nested': nested,
  'resizable-collapse': collapse,
}
