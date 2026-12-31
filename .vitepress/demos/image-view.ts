/** The demo of nebula's ImageView: a floor plan, drawn as SVG, with details worth zooming into. */

import { html, type TemplateResult } from '@c9up/aurora'
import { ImageView } from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

function planOf(lang: Lang): string {
  const room = (x: number, y: number, width: number, height: number, name: string) =>
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="#fff" stroke="#334155" stroke-width="4"/>` +
    `<text x="${x + width / 2}" y="${y + height / 2}" font-size="18">${name}</text>` +
    `<text x="${x + width / 2}" y="${y + height / 2 + 16}" font-size="7">${(width * height) / 2000} m²</text>`
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400" font-family="sans-serif" text-anchor="middle" fill="#0f172a">' +
    '<rect width="600" height="400" fill="#e2e8f0"/>' +
    room(20, 20, 340, 220, say(lang, 'Living room', 'Séjour')) +
    room(360, 20, 220, 140, say(lang, 'Kitchen', 'Cuisine')) +
    room(360, 160, 220, 220, say(lang, 'Bedroom', 'Chambre')) +
    room(20, 240, 200, 140, say(lang, 'Bathroom', 'Salle de bain')) +
    room(220, 240, 140, 140, say(lang, 'Hall', 'Entrée')) +
    '</svg>'
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

function imageView(lang: Lang): TemplateResult {
  return html`<div class="w-full max-w-xl">${ImageView({
    src: planOf(lang),
    alt: say(lang, 'Floor plan of a flat', 'Plan d’un appartement'),
    class: 'h-72',
    labels:
      lang === 'fr'
        ? {
            zoomIn: 'Agrandir',
            zoomOut: 'Réduire',
            reset: 'Image entière',
            hint: 'Plus et moins agrandissent et réduisent, 0 montre l’image entière, les flèches déplacent une image agrandie.',
          }
        : undefined,
  })}</div>`
}

export const IMAGE_VIEW: Record<string, Demo> = {
  'image-view': imageView,
}
