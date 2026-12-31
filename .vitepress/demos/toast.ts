/** The demos of nebula's Toast that follow the anchored toasts (`positionerProps`). */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import { Button, createToastManager, Toaster } from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

// One manager of its own: an anchored toast is not part of the stack.
const copiedToasts = createToastManager()

const COMMAND = 'ream nebula:add toast'

function toastAnchored(lang: Lang): TemplateResult {
  const copied = signal(false)
  let button: HTMLElement | null = null

  async function copy(event: MouseEvent): Promise<void> {
    button = event.currentTarget instanceof HTMLElement ? event.currentTarget : button
    let done = true
    try {
      await navigator.clipboard.writeText(COMMAND)
    } catch {
      // No clipboard outside a secure page, or the visitor refused it.
      done = false
    }
    copied(done)
    copiedToasts.add({
      description: done ? say(lang, 'Copied', 'Copié') : say(lang, 'Could not copy', 'Copie impossible'),
      timeout: 1500,
      positionerProps: { anchor: button, sideOffset: 10 },
      onClose() {
        copied(false)
      },
    })
  }

  return html`${Toaster({
    toastManager: copiedToasts,
    label: say(lang, 'Copy notifications', 'Notifications de copie'),
  })}${Button({
    variant: 'outline',
    disabled: copied,
    onClick: (event: MouseEvent) => void copy(event),
    children: () => (copied() ? say(lang, 'Copied', 'Copié') : say(lang, 'Copy the command', 'Copier la commande')),
  })}`
}

export const TOAST: Record<string, Demo> = {
  'toast-anchored': toastAnchored,
}
