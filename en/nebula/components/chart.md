# Chart

Line, area and bar charts drawn as inline SVG, over one category, numeric or time axis and one numeric axis, plus pie, donut, radar, radial and polar scatter charts. Bars can be grouped, stacked, scaled to 100% or laid horizontally, and areas can be stacked. The parts of shadcn's chart (`ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend`, `ChartLegendContent`) go by the same names. Dual axes, brushes, candlesticks, heatmaps and funnels are still a charting library's job. See [scope](/en/nebula/scope).

The colours come from `--chart-1` … `--chart-5`, so a chart re-themes with the rest of the design system instead of carrying its own palette. The value axis is graduated in round steps — 1, 2, 2.5 or 5 times a power of ten — and starts at zero unless told otherwise; bars always do, since a bar whose axis starts at the smallest value exaggerates every difference.

Text is never stretched: the axis labels are drawn at their real size, and only the curves and bars stretch to the width, with lines that keep their thickness. Everything is an SVG attribute — no `style` attribute, which a strict Content-Security-Policy blocks — so the server's markup is the finished chart.

An SVG chart is invisible to a screen reader whatever ARIA is put on it, so the same numbers are also written out as a real `<table>`, visually hidden. The reader gets rows and values it can walk through, not a described picture. The plot also takes focus: the arrow keys walk the categories, and what the pointer or the keyboard points at is shown in a tooltip and announced.

```sh
ream nebula:add chart
```

Organism · `organisms/Chart.ts`, `ChartParts.ts`, `ChartPolar.ts`, `ChartHorizontal.ts` and `lib/chart-math.ts` · no dependencies

## Usage

<Demo name="chart" />

```ts
import { html, signal } from '@c9up/aurora'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Chart, type ChartDatum } from '@c9up/nebula'

// Visitors per day in April 2024: [desktop, mobile].
const visitors: [number, number][] = [[222, 150], [97, 180], [167, 120], /* … */ [454, 380]]

const data: ChartDatum[] = visitors.map(([desktop, mobile], index) => ({
  date: new Date(2024, 3, index + 1),
  desktop,
  mobile,
}))
const series = {
  desktop: { key: 'desktop', label: 'Desktop', color: 'var(--chart-2)' },
  mobile: { key: 'mobile', label: 'Mobile', color: 'var(--chart-1)' },
}
const total = {
  desktop: visitors.reduce((sum, [desktop]) => sum + desktop, 0),
  mobile: visitors.reduce((sum, [, mobile]) => sum + mobile, 0),
}
const day = new Intl.DateTimeFormat('en-GB', { month: 'short', day: 'numeric' })
const activeChart = signal<'desktop' | 'mobile'>('desktop')

const tab = (key: 'desktop' | 'mobile') => html`<button
  type="button"
  data-active="${() => (activeChart() === key ? 'true' : 'false')}"
  class="relative z-30 flex flex-1 flex-col justify-center gap-1 border-t px-6 py-4 text-left even:border-l data-[active=true]:bg-muted/50 sm:border-t-0 sm:border-l sm:px-8 sm:py-6"
  @click="${() => activeChart(key)}"
>
  <span class="text-xs text-muted-foreground">${series[key].label}</span>
  <span class="text-lg leading-none font-bold sm:text-3xl">${total[key].toLocaleString('en-GB')}</span>
</button>`

Card({
  class: 'py-0 pb-4',
  children: html`
    ${CardHeader({
      class: 'flex flex-col items-stretch border-b p-0! sm:flex-row',
      children: html`
        <div class="flex flex-1 flex-col justify-center gap-1 px-6 pt-4 pb-3 sm:py-0!">
          ${CardTitle({ children: 'Bar Chart - Interactive' })}
          ${CardDescription({ children: 'Showing total visitors for the last 3 months' })}
        </div>
        <div class="flex">${tab('desktop')}${tab('mobile')}</div>
      `,
    })}
    ${CardContent({
      class: 'px-2 sm:p-6',
      // Rebuilt when the tab changes: a chart reads its series once.
      children: html`${() =>
        Chart({
          type: 'bar',
          label: 'Visitors per day',
          categoryKey: 'date',
          data,
          series: [series[activeChart()]],
          height: 250,
          valueAxis: false,
          legend: false,
          locale: 'en-GB',
          formatCategory: (category) => (category instanceof Date ? day.format(category) : String(category)),
          class: 'aspect-auto h-[250px] w-full',
        })}`,
    })}
  `,
})
```

Each datum is one category: `categoryKey` names the property holding its label — a string, a number or a `Date` — and each series names the property holding its value. A value that is missing, `null` or not a finite number is a gap: the line breaks, the area stops, no bar is drawn, and the table writes `—`. Drawing it as `0` would invent a number. A value with a gap on both sides is drawn as a dot. The legend under the chart lists the series with their colours; `legend: false` leaves it out, and `valueAxis: false` leaves out the value ticks, so the plot takes the whole width and only the gridlines remain.

Category labels are thinned to the room they have: every second, fifth or tenth one is written, whichever keeps the widest from touching its neighbour. The server thins for a nominal 600 px; the browser thins again for the plot's real width, and again whenever it changes.

## Examples

### Area and bars

```ts
Chart({ type: 'area', label: 'Visitors per month', categoryKey: 'month', data: visits, series })
Chart({ type: 'bar', label: 'Visitors per month', categoryKey: 'month', data: visits, series })
```

`area` fills under each stretch of line down to the zero line — or to the bottom of the axis when zero is not on it. `bar` groups the series side by side within each category, sharing three quarters of its width.

### Off zero, fixed ends, upside down

```ts
// A latency between 480 and 520 ms: zero would flatten it.
Chart({ label: 'Latency', categoryKey: 'day', data: latency, series: [{ key: 'ms', label: 'p95' }], zero: false })

// A search position: 1 is best, so it goes at the top, and the axis starts exactly at 1.
Chart({
  label: 'Position',
  categoryKey: 'day',
  data: positions,
  series: [{ key: 'position', label: 'Position' }],
  zero: false,
  reversed: true,
  domain: [1, 'auto'],
})
```

`domain` is `[min, max]`, each end a number or `'auto'`. An `'auto'` end fits the data and is rounded outwards to the next tick; a number is kept exactly and written as a tick of its own. `zero: false` lets an `'auto'` end leave zero — bars ignore it. `reversed` draws the smallest value at the top. `tickCount` asks for about that many ticks (default `5`); the step stays round, so the count is approximate.

### Formats

```ts
Chart({
  label: 'Revenue',
  categoryKey: 'day',
  data: [{ day: new Date('2026-11-02'), revenue: 12500 }, { day: new Date('2026-11-03'), revenue: null }],
  series: [{ key: 'revenue', label: 'Revenue' }],
  locale: 'fr-CH',
  formatValue: (value) => new Intl.NumberFormat('fr-CH', { style: 'currency', currency: 'CHF' }).format(value),
})
```

`formatValue` writes every value — on the axis, in the tooltip, in the table; `formatCategory` every category. Without them, numbers go through `Intl.NumberFormat` and dates through `Intl.DateTimeFormat` (`dateStyle: 'medium'`) in `locale`. Pass `locale` explicitly when the page is rendered on the server: the server's default locale is not the reader's.

### Colours, height, gridlines

```ts
Chart({
  type: 'bar',
  label: 'Balance per month',
  categoryKey: 'month',
  data: [
    { month: 'Jan', balance: 1200 },
    { month: 'Feb', balance: -300 },
  ],
  series: [{ key: 'balance', label: 'Balance', color: 'var(--primary)' }],
  height: 160,
  grid: false,
})
```

`color` takes any CSS colour; without it a series takes `--chart-1` to `--chart-5` by position, starting over after the fifth. A negative value draws its bar below the zero line. The chart fills its container's width; `height` is its height in pixels, category labels included. A gridline runs across at each tick of the value axis.

### Stacked and 100% bars and areas

<Demo name="chart-stacked-bars" />

```ts
Chart({ type: 'bar', stacked: true, label: 'Visitors', categoryKey: 'month', data, series })
Chart({ type: 'area', stacked: true, stackOffset: 'expand', curve: 'monotone', label: 'Share', categoryKey: 'month', data, series })
```

`stacked` piles the series on one another: positive values upwards, negative ones downwards, and the value axis is fitted to the totals. A gap counts as nothing in the stack. `stackOffset: 'expand'` scales every category to 100%: the axis reads in percent, while the tooltip and the table keep the real numbers.

<Demo name="chart-stacked-area" />

### Horizontal bars

<Demo name="chart-horizontal" />

```ts
Chart({ type: 'bar', layout: 'vertical', label: 'Visitors', categoryKey: 'month', data, series })
```

As in Recharts, `layout: 'vertical'` puts the categories down the side and the bars run left to right. It groups, `stacked` stacks and `stackOffset: 'expand'` scales just as in the vertical layout. The arrow keys walk the categories from top to bottom.

### Numeric and time axes

<Demo name="chart-numeric" />

```ts
Chart({ label: 'Latency', categoryKey: 'load', data, series, xAxis: 'number', dots: true })
```

By default each category gets an equal slot. With `xAxis: 'number'` the points are placed by the value of `categoryKey`, sorted, and the axis is written in round ticks; a datum without a finite value is left out. `xAxis: 'time'` does the same with dates (a `Date`, or milliseconds), with ticks on the calendar: seconds to hours, then days, months and years. The pointer reads the nearest point. Bars keep the category axis.

<Demo name="chart-time" />

### Curves and dots

`curve` is `'linear'` (default), `'monotone'` (a smooth curve that never overshoots the data) or `'step'`. `dots: true` marks every value, which is useful with an uneven numeric axis.

### Pie and donut

<Demo name="chart-pie" />

```ts
PieChart({ label: 'Visitors by browser', data, dataKey: 'visitors', nameKey: 'browser', config })
```

Each datum is a slice; its colour is the datum's `fill`, then the config's, then `--chart-N`. Slices are separated by a stroke in the background colour, so neighbours are told apart without relying on hue. `labels: 'value' | 'name'` writes text around the drawing, `highlight` pushes one slice out, and `startAngle` / `endAngle` give a half pie.

<Demo name="chart-donut" />

```ts
PieChart({ /* … */ innerRadius: 0.6, centerValue: '925', centerLabel: 'Visitors' })
```

`innerRadius` is a share of the radius; `centerValue` and `centerLabel` are written in the hole.

### Radar

<Demo name="chart-radar" />

```ts
RadarChart({ label: 'Visitors per month', data, series, categoryKey: 'month', dots: true })
```

One axis per datum, one polygon per series. `grid` is `'polygon'` (default), `'circle'` or `'none'`; `gridFill` shades it, `radialLines: false` leaves out the spokes, `filled: false` draws lines only, `levels` is the number of rings.

### Radial

<Demo name="chart-radial" />

```ts
RadialChart({ label: 'Visitors by browser', data, dataKey: 'visitors', nameKey: 'browser', centerValue: '925', centerLabel: 'Visitors' })
RadialChart({ label: 'Visitors', data: [{ desktop: 1260, mobile: 570 }], series, startAngle: -90, endAngle: 90 })
```

One ring per datum, the first innermost, each over an empty track; `max` is the value of a full turn (the largest by default). With `series`, a single datum is drawn as segments of one stacked ring.

### The parts

<Demo name="chart-parts" />

```ts
const config: ChartConfig = {
  desktop: { label: 'Desktop', theme: { light: '#2563eb', dark: '#60a5fa' } },
  mobile: { label: 'Mobile', color: 'var(--chart-2)' },
}

ChartContainer({ config, children: Chart({ /* … */ config }) })
```

`ChartConfig` gives each series a `label`, an `icon` and either a `color` or a `theme` (`{ light, dark }`). `Chart`, `PieChart`, `RadarChart` and `RadialChart` take the same `config`: it names and colours the series, a series' own `color` still wins. `ChartContainer` sets `--color-<key>` for each entry and switches theme with the page (`.dark`). Where shadcn writes a `<style>` element, nebula uses `light-dark()` in an SVG attribute and sets the custom properties through the CSSOM, since a strict Content-Security-Policy blocks inline styles. Unlike shadcn's React context, `config` is passed explicitly to each part.

Every chart is itself built on `ChartContainer`, so `var(--color-desktop)` works inside it for a configured colour.

`ChartTooltipContent` and `ChartLegendContent` are the content of the tooltip and of the legend. They can be used alone, or given to your own tooltip, as in shadcn. `ChartTooltip` positions its content over the plot, at `x` and `y` as shares of it (0 to 1), flips sideways near an edge, and draws a vertical cursor line at `x` unless `cursor: false`.

A chart's own tooltip takes what shadcn writes on `<ChartTooltip>`, through the `tooltip` prop: `cursor: false` leaves out the guide line or band under the pointer, and `content` replaces the body.

```ts
Chart({
  /* … */
  tooltip: {
    cursor: false,
    content: (props) => ChartTooltipContent({ ...props, indicator: 'line', hideLabel: true }),
  },
})
```

`formatter` writes a whole row and is called as in shadcn, `formatter(value, name, item, index, item.payload)`: `name` is the series' key (or the slice's name) and `item.payload` the datum. A gap is not passed to it; its row reads `—`.

### Polar scatter

<Demo name="chart-scatter" />

```ts
PolarScatterChart({
  label: 'Upcoming deadlines',
  data: [{ name: 'Tax return', angle: 40, distance: 0.8, kind: 'admin' }],
  series: [{ key: 'admin', label: 'Admin' }, { key: 'home', label: 'Home' }],
  angleKey: 'angle',
  radiusKey: 'distance',
  labelKey: 'name',
  seriesKey: 'kind',
  rings: [0.25, 0.5, 0.75, 1],
  ringLabels: ['7 d', '30 d', '3 months', '6 months'],
  sweep: true,
})
```

Not one of shadcn's charts: it places free points on a disc, each by an angle (degrees, clockwise from the top) and a distance from `0` (centre) to `1` (edge). A larger or smaller distance is brought back to the disc; a point without a finite angle or distance, or whose series is unknown, is left out. Each series has its own shape as well as its colour. `sweep` turns a wedge round the disc; it is a CSS animation, without inline style, and is removed under `prefers-reduced-motion`.

The arrow keys walk the points by angle, then from the centre outwards.

### Following data

`data` and `series` are read once, when the chart is built. A chart that follows a signal is rebuilt from an accessor:

```ts
import { html, signal } from '@c9up/aurora'
import { Chart, type ChartDatum } from '@c9up/nebula'

const live = signal<ChartDatum[]>([])

setInterval(async () => live(await fetchVisits()), 60_000)

html`${() => Chart({ label: 'Visitors per month', categoryKey: 'month', data: live(), series })}`
```

## API

### Chart

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` | `readonly ChartDatum[]` | — | One datum per category, in axis order. Read once. |
| `series` | `readonly ChartSeries[]` | — | The values drawn from each datum. Read once. |
| `categoryKey` | `string` | — | The datum property holding the category label. |
| `label` | `string` | — | The chart's accessible name, and the hidden table's caption. |
| `type` | `'line' \| 'area' \| 'bar'` | `'line'` | How the series are drawn. |
| `height` | `number` | `240` | The chart's height in pixels, category labels included. |
| `grid` | `boolean` | `true` | Draws a gridline at each value tick. |
| `valueAxis` | `boolean` | `true` | Writes the value ticks in a gutter left of the plot. |
| `legend` | `boolean` | `true` | Lists the series under the plot. |
| `domain` | `readonly [ChartBound, ChartBound]` | `['auto', 'auto']` | The value axis' ends; each a number, kept exactly, or `'auto'`. |
| `zero` | `boolean` | `true` | Stretches an `'auto'` end to include zero. Always on for bars. |
| `reversed` | `boolean` | `false` | Draws the smallest value at the top. |
| `tickCount` | `number` | `5` | About how many value ticks. |
| `formatValue` | `(value: number) => string` | `Intl.NumberFormat` | Writes a value on the axis, in the tooltip and in the table. |
| `formatCategory` | `(category: ChartCategory) => string` | `Intl.DateTimeFormat` for a date, as is otherwise | Writes a category on the axis, in the tooltip and in the table. |
| `locale` | `string` | the runtime's | The locale of the default formatters. |
| `roleDescription` | `string` | `'chart'` | What a screen reader calls the plot. |
| `keyboardHint` | `string` | `'Arrow keys read each category.'` | How a screen reader is told to read the plot. |
| `summary` | `string` | generated, in English | What a screen reader is told the chart shows. |
| `tooltip` | `ChartTooltipOptions` | — | `cursor: false`, and `content` to replace the tooltip's body. |
| `config` | `ChartConfig` | — | Names and colours the series by key. A series' own `color` wins. |
| `stacked` | `boolean` | `false` | Stacks bars and areas. |
| `stackOffset` | `'none' \| 'expand'` | `'none'` | `'expand'` scales each stack to 100%. |
| `curve` | `'linear' \| 'monotone' \| 'step'` | `'linear'` | How line and area join their points. |
| `xAxis` | `'category' \| 'number' \| 'time'` | `'category'` | Places points by their value. Not for bars. |
| `dots` | `boolean` | `false` | Marks every value of a line or area. |
| `layout` | `'horizontal' \| 'vertical'` | `'horizontal'` | `'vertical'` draws horizontal bars. Only for `type: 'bar'`; ignored otherwise. |
| `class` | `Reactive<string>` | — | Merged into the `<figure>`'s classes. |

`ChartDatum` is `Record<string, string | number | Date | null | undefined>`, `ChartCategory` is `string | number | Date`, and `ChartBound` is `number | 'auto'`.

### ChartSeries

| Field | Type | Default | Description |
|---|---|---|---|
| `key` | `string` | — | The datum property holding this series' value. |
| `label` | `string` | — | Its name in the legend and the hidden table. |
| `color` | `string` | `var(--chart-1)` … `var(--chart-5)` by position | Any CSS colour. |

### PieChart

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` | `readonly ChartDatum[]` | — | One datum per slice. |
| `dataKey` | `string` | — | The property holding the slice's value. |
| `nameKey` | `string` | — | The property holding its name (and its config key). |
| `label` | `string` | — | Accessible name and table caption. |
| `config` | `ChartConfig` | — | Names and colours by key. |
| `innerRadius` | `number` | `0` | Hole as a share of the radius; above `0` it is a donut. |
| `startAngle`, `endAngle` | `number` | `0`, `360` | Degrees, clockwise from twelve o'clock. |
| `padAngle` | `number` | `0` | Gap between slices, in degrees. |
| `centerValue`, `centerLabel` | `string` | — | Text in the hole. |
| `labels` | `false \| 'value' \| 'name'` | `false` | Text around the drawing. |
| `highlight` | `string` | — | The name of a slice pushed out. |
| `legend` | `boolean` | `true` | Lists the slices. |
| `formatValue`, `locale`, `roleDescription`, `keyboardHint`, `summary`, `tooltip`, `class` | as `Chart` | | |

### RadarChart

| Prop | Type | Default | Description |
|---|---|---|---|
| `data`, `series`, `categoryKey`, `label`, `config` | as `Chart` | — | |
| `grid` | `'polygon' \| 'circle' \| 'none'` | `'polygon'` | Shape of the rings. |
| `gridFill` | `boolean` | `false` | Shades the grid. |
| `radialLines` | `boolean` | `true` | Draws a spoke per axis. |
| `levels` | `number` | `4` | Number of rings. |
| `dots` | `boolean` | `false` | Marks every value. |
| `filled` | `boolean` | `true` | Fills the polygons. |
| `legend`, `formatValue`, `locale`, `roleDescription`, `keyboardHint`, `summary`, `tooltip`, `class` | as `Chart` | | |

### RadialChart

| Prop | Type | Default | Description |
|---|---|---|---|
| `data`, `dataKey`, `nameKey`, `label`, `config` | as `PieChart` | — | One ring per datum. |
| `series` | `readonly ChartSeries[]` | — | Draws the first datum as one stacked ring. |
| `startAngle`, `endAngle` | `number` | `0`, `360` | Degrees. |
| `innerRadius` | `number` | `0.3` (`0.6` stacked) | Share of the radius. |
| `max` | `number` | the largest value | The value of a full turn. |
| `background` | `boolean` | `true` | Draws the empty track. |
| `grid` | `boolean` | `false` | Draws a guide circle. |
| `labels` | `false \| 'value' \| 'name'` | `false` | Text beside each ring. |
| `centerValue`, `centerLabel` | `string` | — | Text in the middle. |
| `legend` | `boolean` | when more than one ring | Lists the rings. |
| `formatValue`, `locale`, `roleDescription`, `keyboardHint`, `summary`, `tooltip`, `class` | as `Chart` | | |

### PolarScatterChart

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` | `readonly ChartDatum[]` | — | One datum per point. |
| `series` | `readonly ChartSeries[]` | — | The groups of points, each with its shape and colour. |
| `angleKey` | `string` | — | The angle, in degrees clockwise from the top. |
| `radiusKey` | `string` | — | The distance, `0` (centre) to `1` (edge). |
| `labelKey` | `string` | — | The point's name, read by screen readers. |
| `seriesKey` | `string` | `'series'` | The key of the point's series; may be absent with a single series. |
| `label` | `string` | — | Accessible name and table caption. |
| `rings` | `readonly number[]` | `[0.25, 0.5, 0.75, 1]` | Where the rings are, `0` to `1`. |
| `ringLabels` | `readonly string[]` | — | What is written on each ring. |
| `grid` | `'circle' \| 'none'` | `'circle'` | `'none'` draws no ring, nor its label. |
| `sweep` | `boolean` | `false` | A turning wedge. |
| `formatValue` | `(value: number) => string` | a percentage | Writes a distance. |
| `config`, `legend`, `locale`, `roleDescription`, `keyboardHint`, `summary`, `tooltip`, `class` | as `Chart` | | |

### Parts

| Part | Props |
|---|---|
| `ChartContainer` | `config`, `id`, `class`, `children` |
| `ChartTooltip` | `x`, `y`, `active`, `cursor`, `content`, `class` |
| `ChartTooltipContent` | `active`, `payload`, `label`, `config`, `indicator` (`'dot' \| 'line' \| 'dashed'`), `hideLabel`, `hideIndicator`, `labelFormatter`, `labelClassName`, `formatter`, `formatValue`, `color`, `nameKey`, `labelKey`, `class` |
| `ChartLegend` | the props of `ChartLegendContent`, plus `content` |
| `ChartLegendContent` | `payload`, `config`, `hideIcon`, `nameKey`, `verticalAlign` (`'top' \| 'bottom'`), `class` |

### Helpers

`timeTicks(min, max, count = 6): number[]` — round calendar ticks between two instants in milliseconds.

`valueAxis(data, series, { domain?, zero?, tickCount? }): { min, max, ticks }` — the axis a chart draws, ends and ticks.

`niceTicks(min, max, count = 5): { min, max, step, ticks }` — round ticks covering a range, widened outwards to a tick.

`valueRange(data, series, { zero? }): { min: number; max: number }` — the range the data covers, gaps skipped. With `zero` (the default) it includes zero; a flat range is widened, and no data reads as `0`–`1`.

`visibleCategories(count, widestLabel, plotWidth): number[]` — the indexes of the category labels that fit.

## Accessibility

The chart is a `<figure>`. Its drawings are `aria-hidden`; the plot around them is a focusable `role="group"` with `aria-roledescription` (`roleDescription`), named by `label` and described by `summary` then `keyboardHint`. The generated summary gives the kind of chart, how many points it has, and each series' lowest and highest value (the total for a pie); it is in English, so give `summary` on a page in another language. Both are in the server's HTML. The `<figcaption>` holds a visually hidden `<table>` with the same numbers: `label` as its caption, the categories as row headers, one column per series under its `label`. The first column's heading is `categoryKey` as written, so a key that reads as a word (`month`) reads better than an abbreviation. The legend's colour swatches are `aria-hidden`; its labels are plain text.

| Key | Action |
|---|---|
| <kbd>→</kbd> <kbd>↓</kbd> | Next category (the first one, if none is pointed at). |
| <kbd>←</kbd> <kbd>↑</kbd> | Previous category. |
| <kbd>Home</kbd> <kbd>End</kbd> | First, last category. |
| <kbd>Esc</kbd> | Stops pointing. |

The category pointed at — by the keyboard or the pointer — gets a guide line and a dot on each value — in a bar chart, its whole slot filled in muted under the bars — and a tooltip; the same text (`Mar — Desktop: 237, Mobile: 120`) goes to a polite live region, and the tooltip itself is `aria-hidden` so it is not read twice. Leaving the plot or blurring it clears the pointing.

## Not by colour alone

With more than one series, the drawing itself tells them apart without hue: each line or area edge and each radar polygon after the first has its own dash, each bar, slice and ring its own pattern, and each dot its own shape (circle, square, triangle, diamond, cross, inverted triangle). Scattered points take their series' shape. The legend and the tooltip draw each entry the same way, next to its name. The first series keeps the plain look, so a chart with a single series is drawn as shadcn's. Past six, dashes, patterns and shapes start over. The table and the live region name every value, and `labels` writes names or values on a pie or radial chart.

The pie, radar, radial and polar scatter charts follow the same keyboard model as `Chart` (arrows, <kbd>Home</kbd>, <kbd>End</kbd>, <kbd>Esc</kbd>), wrapping around, and also have a hidden table; the pie's has a share column.

## Limits

- No gradient fills, custom point labels, per-bar colours beyond `config`, active-bar styles, dual axes or brushes.
- A numeric or time axis is for lines and areas; bars keep one slot per category.
- Context is passed explicitly (`config` prop) rather than through a React-style context.
- `ChartTooltip` is a positioning wrapper, not a Recharts `Tooltip`: the charts build their own tooltip from it. Its `cursor` is a boolean, a vertical line; Recharts also takes an element or SVG attributes. On a chart, the guide is drawn under the data and is switched off by `tooltip.cursor`.
- `ChartTooltipContent` draws unless `active: false`, where Recharts' needs `active` to be true. Its items take a `label`, written when `config` names nothing, and a `mark`, how the swatch is drawn.
- No `ChartStyle`: a `<style>` element is blocked by a strict Content-Security-Policy. `chartStyleVariables(config, theme)` returns the same custom properties.
- `ChartContainer` wraps the chart from inside: shadcn's `<BarChart>` is a child you write, `Chart` draws its container itself.
