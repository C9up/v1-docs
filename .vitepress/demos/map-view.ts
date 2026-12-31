/**
 * The demo of nebula's MapView: an island that does not exist, whose tiles the
 * page draws itself. The docs ask no tile server for anything.
 */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import { MapView, type MapViewTiles, ToggleGroup, ToggleGroupItem } from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

/** The island is drawn in pixels of zoom 8, from the point 0° N, 30° W. */
const BASE = 8
const DEGREES = 360 / (256 * 2 ** BASE)
const ORIGIN = { x: (150 / 360) * 256 * 2 ** BASE, y: 128 * 2 ** BASE }
const position = (x: number, y: number) => ({ lat: -y * DEGREES, lng: -30 + x * DEGREES })

interface Ink {
  sea: string
  land: string
  wood: string
  road: string
  edge: string
}

function drawTile(ink: Ink, { z, x, y }: { z: number; x: number; y: number }): string {
  const side = 256 / 2 ** (z - BASE)
  const box = `${x * side - ORIGIN.x} ${y * side - ORIGIN.y} ${side} ${side}`
  const line = (d: string, color: string, width: number) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`
  const roads = [
    'M-150 20C-90 -30 -40 10 10 -10S110 -60 150 -30',
    'M10 -10C20 40 60 50 80 90',
    'M-60 -10C-70 -50 -50 -70 -30 -95',
  ]
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="${box}">` +
    `<rect x="-99999" y="-99999" width="199998" height="199998" fill="${ink.sea}"/>` +
    `<path d="M-190 10C-200 -60 -120 -70 -90 -110S0 -140 50 -110S150 -110 185 -50S180 40 130 60S120 130 60 120S-20 70 -70 80S-180 80 -190 10Z" fill="${ink.land}" stroke="${ink.edge}" stroke-width="2" vector-effect="non-scaling-stroke"/>` +
    `<path d="M-140 -20C-130 -60 -90 -50 -80 -25S-100 15 -120 10S-145 0 -140 -20Z" fill="${ink.wood}"/>` +
    `<path d="M60 0C80 -20 120 -10 125 15S90 45 70 35S45 15 60 0Z" fill="${ink.wood}"/>` +
    `<path d="M-20 25C-5 15 10 25 5 40S-25 55 -32 45S-35 35 -20 25Z" fill="${ink.sea}"/>` +
    roads.map((d) => line(d, ink.edge, 6) + line(d, ink.road, 4)).join('') +
    '</svg>'
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

function tilesOf(ink: Ink, attribution: string): MapViewTiles {
  return { url: (tile) => drawTile(ink, tile), attribution, minZoom: 3, maxZoom: 14 }
}

function mapView(lang: Lang): TemplateResult {
  const drawnHere = say(lang, 'Drawn by this page', 'Dessinée par cette page')
  const layers = {
    day: tilesOf(
      { sea: '#bfdbf0', land: '#f5f1e6', wood: '#cfe3bd', road: '#ffffff', edge: '#c9bfa8' },
      drawnHere,
    ),
    night: tilesOf(
      { sea: '#172033', land: '#2b3344', wood: '#28423c', road: '#667085', edge: '#475066' },
      drawnHere,
    ),
  }
  const layer = signal<'day' | 'night'>('day')
  const places = [
    {
      id: 'harbour',
      name: say(lang, 'Harbour', 'Le port'),
      description: say(lang, 'Ferry twice a day', 'Un ferry deux fois par jour'),
      ...position(-150, 20),
    },
    {
      id: 'market',
      name: say(lang, 'Market', 'Le marché'),
      description: say(lang, 'Open on Saturday', 'Ouvert le samedi'),
      ...position(10, -10),
    },
    {
      id: 'lighthouse',
      name: say(lang, 'Lighthouse', 'Le phare'),
      description: say(lang, '212 steps', '212 marches'),
      ...position(150, -30),
    },
    {
      id: 'cove',
      name: say(lang, 'Cove', 'La crique'),
      description: say(lang, 'Best at low tide', 'À voir à marée basse'),
      ...position(80, 90),
    },
  ]
  const chosen = signal<string | null>('market')
  const place = () => places.find(({ id }) => id === chosen())
  return html`<div class="grid w-full max-w-xl gap-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <p class="text-sm" aria-live="polite">${() => {
        const at = place()
        return at === undefined
          ? say(lang, 'Choose a place on the map.', 'Choisissez un lieu sur la carte.')
          : `${at.name}${say(lang, ': ', ' : ')}${at.description}`
      }}</p>
      ${ToggleGroup({
        type: 'single',
        variant: 'outline',
        size: 'sm',
        value: () => [layer()],
        // Pressing the one shown again leaves it: a map always has tiles.
        onValueChange: ([next]) => {
          if (next === 'day' || next === 'night') layer(next)
        },
        children: () => html`
          ${ToggleGroupItem({ value: 'day', children: say(lang, 'Day', 'Jour') })}
          ${ToggleGroupItem({ value: 'night', children: say(lang, 'Night', 'Nuit') })}
        `,
      })}
    </div>
    ${MapView({
      label: say(lang, 'Places on the island', 'Les lieux de l’île'),
      places,
      tiles: () => layers[layer()],
      value: chosen,
      onValueChange: (id) => chosen(id),
      class: 'h-80',
      labels:
        lang === 'fr'
          ? {
              zoomIn: 'Agrandir',
              zoomOut: 'Réduire',
              reset: 'Tous les lieux',
              hint: 'Les flèches déplacent la carte, plus et moins agrandissent et réduisent, 0 montre tous les lieux. Tab mène aux lieux, puis les flèches vont de l’un à l’autre.',
            }
          : undefined,
    })}
  </div>`
}

export const MAP_VIEW: Record<string, Demo> = {
  'map-view': mapView,
}
