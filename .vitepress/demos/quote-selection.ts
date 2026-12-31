/** The demo of nebula's QuoteSelection: select a passage, and it lands in a reply. */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import { QuoteSelection, toMarkdownQuote } from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

function quoteSelection(lang: Lang): TemplateResult {
  const reply = signal('')
  return html`<div class="flex w-full max-w-md flex-col gap-3 text-sm">
    ${QuoteSelection({
      label: say(lang, 'Quote', 'Citer'),
      announcement:
        lang === 'fr'
          ? 'Bouton « {label} » disponible. Appuyez sur Tab pour l’atteindre.'
          : undefined,
      maxLength: 200,
      onQuote: ({ text }) => reply(toMarkdownQuote(text)),
      class: 'rounded-lg border p-3 leading-relaxed',
      children: html`<p>${say(
        lang,
        'The release is planned for Monday. The migration runs the night before, and takes about an hour. Select a passage to quote it.',
        'La mise en ligne est prévue lundi. La migration tourne la nuit d’avant et dure environ une heure. Sélectionnez un passage pour le citer.',
      )}</p>`,
    })}
    <pre class="min-h-16 rounded-lg bg-muted p-3 whitespace-pre-wrap">${() =>
      reply() || say(lang, 'Your reply starts here.', 'Votre réponse commence ici.')}</pre>
  </div>`
}

export const QUOTE_SELECTION: Record<string, Demo> = {
  'quote-selection': quoteSelection,
}
