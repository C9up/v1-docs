/** The demos of nebula's chart kinds: pie, donut, radar, radial, stacked and horizontal bars, axes, parts. */

import { html, type TemplateResult } from '@c9up/aurora'
import {
  Chart,
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartTooltipContent,
  PieChart,
  PolarScatterChart,
  RadarChart,
  RadialChart,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

const locale = (lang: Lang): string => (lang === 'fr' ? 'fr-CH' : 'en-GB')

const MONTHS = [
  { month: 'Jan', desktop: 186, mobile: 80 },
  { month: 'Feb', desktop: 305, mobile: 200 },
  { month: 'Mar', desktop: 237, mobile: 120 },
  { month: 'Apr', desktop: 73, mobile: 190 },
  { month: 'May', desktop: 209, mobile: 130 },
  { month: 'Jun', desktop: 214, mobile: 140 },
]

const BROWSERS = [
  { browser: 'chrome', visitors: 275 },
  { browser: 'safari', visitors: 200 },
  { browser: 'firefox', visitors: 187 },
  { browser: 'edge', visitors: 173 },
  { browser: 'other', visitors: 90 },
]

function series(lang: Lang) {
  return [
    { key: 'desktop', label: say(lang, 'Desktop', 'Ordinateur') },
    { key: 'mobile', label: say(lang, 'Mobile', 'Mobile') },
  ]
}

function config(lang: Lang): ChartConfig {
  return {
    desktop: { label: say(lang, 'Desktop', 'Ordinateur'), theme: { light: '#2563eb', dark: '#60a5fa' } },
    mobile: { label: 'Mobile', color: 'var(--chart-2)' },
    chrome: { label: 'Chrome', color: 'var(--chart-1)' },
    safari: { label: 'Safari', color: 'var(--chart-2)' },
    firefox: { label: 'Firefox', color: 'var(--chart-3)' },
    edge: { label: 'Edge', color: 'var(--chart-4)' },
    other: { label: say(lang, 'Other', 'Autres'), color: 'var(--chart-5)' },
  }
}

const pie = (lang: Lang): TemplateResult =>
  html`${PieChart({
    label: say(lang, 'Visitors by browser', 'Visiteurs par navigateur'),
    data: BROWSERS,
    dataKey: 'visitors',
    nameKey: 'browser',
    config: config(lang),
    locale: locale(lang),
  })}`

const donut = (lang: Lang): TemplateResult =>
  html`${PieChart({
    label: say(lang, 'Visitors by browser', 'Visiteurs par navigateur'),
    data: BROWSERS,
    dataKey: 'visitors',
    nameKey: 'browser',
    config: config(lang),
    innerRadius: 0.6,
    centerValue: (925).toLocaleString(locale(lang)),
    centerLabel: say(lang, 'Visitors', 'Visiteurs'),
    locale: locale(lang),
  })}`

const radar = (lang: Lang): TemplateResult =>
  html`${RadarChart({
    label: say(lang, 'Visitors per month', 'Visiteurs par mois'),
    data: MONTHS,
    series: series(lang),
    categoryKey: 'month',
    config: config(lang),
    dots: true,
    locale: locale(lang),
  })}`

const radial = (lang: Lang): TemplateResult =>
  html`${RadialChart({
    label: say(lang, 'Visitors by browser', 'Visiteurs par navigateur'),
    data: BROWSERS,
    dataKey: 'visitors',
    nameKey: 'browser',
    config: config(lang),
    centerValue: (925).toLocaleString(locale(lang)),
    centerLabel: say(lang, 'Visitors', 'Visiteurs'),
    locale: locale(lang),
  })}`

/** A radar disc: the nearer the centre, the sooner the deadline. */
const scatter = (lang: Lang): TemplateResult =>
  html`${PolarScatterChart({
    label: say(lang, 'Upcoming deadlines', 'Échéances à venir'),
    data: [
      { name: say(lang, 'Rent', 'Loyer'), angle: 20, distance: 0.1, kind: 'home' },
      { name: say(lang, 'Boiler service', 'Entretien de la chaudière'), angle: 75, distance: 0.55, kind: 'home' },
      { name: say(lang, 'Tax return', 'Déclaration d’impôts'), angle: 140, distance: 0.8, kind: 'admin' },
      { name: say(lang, 'Passport renewal', 'Renouvellement du passeport'), angle: 205, distance: 0.95, kind: 'admin' },
      { name: say(lang, 'Insurance', 'Assurance'), angle: 260, distance: 0.35, kind: 'admin' },
      { name: say(lang, 'Chimney sweep', 'Ramonage'), angle: 320, distance: 0.65, kind: 'home' },
    ],
    series: [
      { key: 'home', label: say(lang, 'Home', 'Maison') },
      { key: 'admin', label: say(lang, 'Admin', 'Administratif') },
    ],
    angleKey: 'angle',
    radiusKey: 'distance',
    labelKey: 'name',
    seriesKey: 'kind',
    ringLabels: lang === 'fr' ? ['7 j', '30 j', '3 mois', '6 mois'] : ['7 d', '30 d', '3 mo', '6 mo'],
    sweep: true,
    locale: locale(lang),
  })}`

const horizontal = (lang: Lang): TemplateResult =>
  html`${Chart({
    type: 'bar',
    layout: 'vertical',
    label: say(lang, 'Visitors per month', 'Visiteurs par mois'),
    categoryKey: 'month',
    data: MONTHS,
    series: series(lang),
    config: config(lang),
    locale: locale(lang),
  })}`

const stackedBars = (lang: Lang): TemplateResult =>
  html`${Chart({
    type: 'bar',
    stacked: true,
    label: say(lang, 'Visitors per month, stacked', 'Visiteurs par mois, empilés'),
    categoryKey: 'month',
    data: MONTHS,
    series: series(lang),
    config: config(lang),
    locale: locale(lang),
  })}`

const stackedArea = (lang: Lang): TemplateResult =>
  html`${Chart({
    type: 'area',
    stacked: true,
    stackOffset: 'expand',
    curve: 'monotone',
    label: say(lang, 'Share of visitors per month', 'Part des visiteurs par mois'),
    categoryKey: 'month',
    data: MONTHS,
    series: series(lang),
    config: config(lang),
    locale: locale(lang),
  })}`

const numeric = (lang: Lang): TemplateResult =>
  html`${Chart({
    label: say(lang, 'Response time by load', 'Temps de réponse selon la charge'),
    categoryKey: 'load',
    data: [
      { load: 0, ms: 20 },
      { load: 10, ms: 24 },
      { load: 40, ms: 45 },
      { load: 50, ms: 70 },
      { load: 100, ms: 190 },
    ],
    series: [{ key: 'ms', label: say(lang, 'Milliseconds', 'Millisecondes') }],
    xAxis: 'number',
    dots: true,
    locale: locale(lang),
  })}`

const time = (lang: Lang): TemplateResult => {
  const day = new Intl.DateTimeFormat(locale(lang), { month: 'short', day: 'numeric' })
  const start = Date.UTC(2024, 3, 1)
  const days = [0, 1, 2, 9, 10, 20, 29]
  return html`${Chart({
    label: say(lang, 'Sign-ups in April', 'Inscriptions en avril'),
    categoryKey: 'date',
    data: days.map((offset, index) => ({
      date: new Date(start + offset * 86_400_000),
      signups: [12, 18, 15, 40, 38, 52, 61][index],
    })),
    series: [{ key: 'signups', label: say(lang, 'Sign-ups', 'Inscriptions') }],
    xAxis: 'time',
    type: 'area',
    curve: 'monotone',
    locale: locale(lang),
    formatCategory: (category) => (category instanceof Date ? day.format(category) : String(category)),
  })}`
}

const parts = (lang: Lang): TemplateResult => {
  const cfg = config(lang)
  const payload = [
    { name: 'desktop', dataKey: 'desktop', value: 305 },
    { name: 'mobile', dataKey: 'mobile', value: 200 },
  ]
  return html`<div class="flex w-full max-w-sm flex-col items-start gap-4">
    ${ChartContainer({
      config: cfg,
      class: 'aspect-auto h-auto w-full flex-col items-start gap-4',
      children: html`
        ${ChartTooltipContent({ payload, label: 'Feb', config: cfg, indicator: 'line' })}
        ${ChartLegend({ payload: payload.map((item) => ({ value: item.name, dataKey: item.dataKey })), config: cfg })}
      `,
    })}
  </div>`
}

export const CHART: Record<string, Demo> = {
  'chart-pie': pie,
  'chart-donut': donut,
  'chart-radar': radar,
  'chart-radial': radial,
  'chart-scatter': scatter,
  'chart-horizontal': horizontal,
  'chart-stacked-bars': stackedBars,
  'chart-stacked-area': stackedArea,
  'chart-numeric': numeric,
  'chart-time': time,
  'chart-parts': parts,
}
