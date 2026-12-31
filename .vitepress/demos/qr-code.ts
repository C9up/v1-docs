/** The demo of nebula's QrCode: the code follows the text typed below it. */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import { Input, QrCode } from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

function qrCode(lang: Lang): TemplateResult {
  const text = signal('https://example.com')
  return html`<div class="grid w-full max-w-xs justify-items-center gap-4">
    ${QrCode({
      value: () => text(),
      label: say(lang, 'QR code of the text below', 'Code QR du texte ci-dessous'),
    })}
    ${Input({
      value: () => text(),
      maxlength: 200,
      label: say(lang, 'Text of the code', 'Texte du code'),
      onInput: (value) => text(value),
    })}
  </div>`
}

export const QR_CODE: Record<string, Demo> = {
  'qr-code': qrCode,
}
