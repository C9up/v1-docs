/** The demos of nebula's Carousel options: loop, autoplay, and shadcn's API counter. */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import {
  Card,
  CardContent,
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPlayPause,
  CarouselPrevious,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

/** Text for the French page; the English page keeps the defaults. */
function words(lang: Lang) {
  return lang === 'fr'
    ? {
        carousel: { label: 'Carrousel', roleDescription: 'carrousel' },
        item: { roleDescription: 'diapositive', label: (position: number, count: number) => `${position} sur ${count}` },
        previous: { label: 'Diapositive précédente' },
        next: { label: 'Diapositive suivante' },
        playPause: { pauseLabel: 'Mettre le défilement en pause', playLabel: 'Lancer le défilement' },
        announcement: (position: number, count: number) => `Diapositive ${position} sur ${count}`,
      }
    : {
        carousel: {},
        item: {},
        previous: {},
        next: {},
        playPause: {},
        announcement: undefined,
      }
}

function slides(lang: Lang, count: number): TemplateResult[] {
  const text = words(lang)
  return Array.from({ length: count }, (_unused, index) =>
    CarouselItem({
      ...text.item,
      children: html`<div class="p-1">${Card({
        children: CardContent({
          class: 'flex aspect-square items-center justify-center p-6',
          children: html`<span class="text-4xl font-semibold">${index + 1}</span>`,
        }),
      })}</div>`,
    }),
  )
}

function loop(lang: Lang): TemplateResult {
  const text = words(lang)
  return html`<div class="mx-auto max-w-[10rem] sm:max-w-xs">${Carousel({
    ...text.carousel,
    opts: { loop: true },
    class: 'w-full',
    children: () => html`
      ${CarouselContent({ children: slides(lang, 5) })}
      ${CarouselPrevious(text.previous)}
      ${CarouselNext(text.next)}
    `,
  })}</div>`
}

function autoplay(lang: Lang): TemplateResult {
  const text = words(lang)
  return html`<div class="mx-auto max-w-[10rem] pt-10 sm:max-w-xs">${Carousel({
    ...text.carousel,
    opts: { loop: true },
    autoplay: { delay: 2500 },
    class: 'w-full',
    children: () => html`
      ${CarouselContent({ children: slides(lang, 5) })}
      ${CarouselPrevious(text.previous)}
      ${CarouselNext(text.next)}
      ${CarouselPlayPause(text.playPause)}
    `,
  })}</div>`
}

/** shadcn's carousel-api example, as written for embla: a counter from `on('select')`. */
function emblaApi(lang: Lang): TemplateResult {
  const text = words(lang)
  const api = signal<CarouselApi | undefined>(undefined)
  const current = signal(0)
  const count = signal(0)
  return html`<div class="mx-auto max-w-[10rem] sm:max-w-xs">
    ${Carousel({
      ...text.carousel,
      setApi: (given) => {
        api(given)
        count(given.scrollSnapList().length)
        current(given.selectedScrollSnap() + 1)
        given.on('select', () => current(given.selectedScrollSnap() + 1))
      },
      ...(text.announcement === undefined ? {} : { announcement: text.announcement }),
      class: 'w-full',
      children: () => html`
        ${CarouselContent({ children: slides(lang, 5) })}
        ${CarouselPrevious(text.previous)}
        ${CarouselNext(text.next)}
      `,
    })}
    <div class="py-2 text-center text-sm text-muted-foreground">${() =>
      api() === undefined ? '' : say(lang, `Slide ${current()} of ${count()}`, `Diapositive ${current()} sur ${count()}`)}</div>
  </div>`
}

export const CAROUSEL: Record<string, Demo> = {
  'carousel-loop': loop,
  'carousel-autoplay': autoplay,
  'carousel-embla-api': emblaApi,
}
