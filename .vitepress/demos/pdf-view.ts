/**
 * The demo of nebula's PdfView: thirty pages drawn as SVG, in a panel that
 * scrolls. Each takes a moment to arrive, and the third fails the first time.
 */

import { html, type TemplateResult } from '@c9up/aurora'
import { PdfView } from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

function sheet(number: number): string {
  const lines = Array.from(
    { length: 24 },
    (_, line) =>
      `<rect x="60" y="${150 + line * 26}" width="${line % 6 === 5 ? 260 : 475}" height="9" fill="#cbd5e1"/>`,
  ).join('')
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="595" height="842" viewBox="0 0 595 842">' +
    '<rect width="595" height="842" fill="#fff"/>' +
    `<text x="60" y="100" font-family="sans-serif" font-size="34" fill="#0f172a">Page ${number}</text>` +
    `${lines}</svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

/** An image that takes a moment, and gives up when it is no longer wanted. */
const after = (src: string, signal: AbortSignal): Promise<string> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve(src), 600)
    signal.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })

function pdfView(lang: Lang): TemplateResult {
  let hasFailed = false
  const name = say(lang, 'Lease', 'Bail')
  return html`<div
    class="h-112 w-full max-w-sm overflow-y-auto rounded-lg border p-3"
    tabindex="0"
    role="region"
    aria-label="${name}"
  >${PdfView({
    label: say(lang, 'Pages of the lease', 'Pages du bail'),
    pages: Array.from({ length: 30 }, () => ({ width: 595, height: 842 })),
    loadPage: async (index, { signal }) => {
      const src = await after(sheet(index + 1), signal)
      if (index === 2 && !hasFailed) {
        hasFailed = true
        throw new Error('unreachable')
      }
      return src
    },
    pageClass: 'border',
    labels:
      lang === 'fr'
        ? {
            page: 'Page {page} sur {count}',
            failed: 'Cette page n’a pas pu être affichée.',
            retry: 'Réessayer',
          }
        : undefined,
  })}</div>`
}

export const PDF_VIEW: Record<string, Demo> = {
  'pdf-view': pdfView,
}
