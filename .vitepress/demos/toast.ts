/** The demos of nebula's Toast that follow the anchored toasts (`positionerProps`). */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import { Button, createToastManager, Toaster } from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

// One manager of its own: an anchored toast is not part of the stack.
const copiedToasts = createToastManager()

function toastAnchored(lang: Lang): TemplateResult {
  const copied = signal(false)
  let button: HTMLElement | null = null

  function copy(event: MouseEvent): void {
    button = event.currentTarget instanceof HTMLElement ? event.currentTarget : button
    copied(true)
    copiedToasts.add({
      description: say(lang, 'Copied', 'Copié'),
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
    onClick: copy,
    children: () => (copied() ? say(lang, 'Copied', 'Copié') : say(lang, 'Copy to clipboard', 'Copier dans le presse-papiers')),
  })}`
}

export const TOAST: Record<string, Demo> = {
  'toast-anchored': toastAnchored,
}
