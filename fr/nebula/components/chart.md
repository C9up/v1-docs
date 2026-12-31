# Chart

Des graphiques en courbes, en aires et en barres dessinés en SVG intégré, sur un axe de catégories, de nombres ou de dates et un axe numérique, plus des graphiques en secteurs, en anneau, en radar, en radial et en nuage de points polaire. Les barres peuvent être groupées, empilées, ramenées à 100 % ou couchées, et les aires peuvent être empilées. Les parties du graphique de shadcn (`ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend`, `ChartLegendContent`) portent les mêmes noms. Double axe, sélection de plage, chandeliers, cartes de chaleur et entonnoirs restent le travail d'une bibliothèque de graphiques. Voir le [périmètre](/fr/nebula/scope).

Les couleurs viennent de `--chart-1` … `--chart-5` : un graphique change de thème avec le reste du système de design au lieu de transporter sa propre palette. L'axe des valeurs est gradué par pas ronds — 1, 2, 2,5 ou 5 fois une puissance de dix — et part de zéro sauf indication contraire ; les barres, toujours, puisqu'une barre dont l'axe part de la plus petite valeur exagère chaque écart.

Le texte n'est jamais étiré : les libellés des axes sont dessinés à leur vraie taille, et seuls les courbes et les barres s'étirent à la largeur, avec des traits qui gardent leur épaisseur. Tout est attribut SVG — aucun attribut `style`, qu'une Content-Security-Policy stricte bloque — si bien que le balisage du serveur est le graphique fini.

Un graphique SVG est invisible pour un lecteur d'écran, quel que soit l'ARIA qu'on y met : les mêmes nombres sont donc aussi écrits dans un vrai `<table>`, visuellement masqué. Le lecteur reçoit des lignes et des valeurs qu'il peut parcourir, pas une image décrite. Le tracé prend aussi le focus : les flèches parcourent les catégories, et ce que le pointeur ou le clavier désigne est montré dans une bulle et annoncé.

```sh
ream nebula:add chart
```

Organisme · `organisms/Chart.ts`, `ChartParts.ts`, `ChartPolar.ts`, `ChartHorizontal.ts` et `lib/chart-math.ts` · aucune dépendance

## Utilisation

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
  desktop: { key: 'desktop', label: 'Ordinateur', color: 'var(--chart-2)' },
  mobile: { key: 'mobile', label: 'Mobile', color: 'var(--chart-1)' },
}
const total = {
  desktop: visitors.reduce((sum, [desktop]) => sum + desktop, 0),
  mobile: visitors.reduce((sum, [, mobile]) => sum + mobile, 0),
}
const day = new Intl.DateTimeFormat('fr-CH', { month: 'short', day: 'numeric' })
const activeChart = signal<'desktop' | 'mobile'>('desktop')

const tab = (key: 'desktop' | 'mobile') => html`<button
  type="button"
  data-active="${() => (activeChart() === key ? 'true' : 'false')}"
  class="relative z-30 flex flex-1 flex-col justify-center gap-1 border-t px-6 py-4 text-left even:border-l data-[active=true]:bg-muted/50 sm:border-t-0 sm:border-l sm:px-8 sm:py-6"
  @click="${() => activeChart(key)}"
>
  <span class="text-xs text-muted-foreground">${series[key].label}</span>
  <span class="text-lg leading-none font-bold sm:text-3xl">${total[key].toLocaleString('fr-CH')}</span>
</button>`

Card({
  class: 'py-0 pb-4',
  children: html`
    ${CardHeader({
      class: 'flex flex-col items-stretch border-b p-0! sm:flex-row',
      children: html`
        <div class="flex flex-1 flex-col justify-center gap-1 px-6 pt-4 pb-3 sm:py-0!">
          ${CardTitle({ children: 'Graphique en barres - Interactif' })}
          ${CardDescription({ children: 'Total des visiteurs sur les 3 derniers mois' })}
        </div>
        <div class="flex">${tab('desktop')}${tab('mobile')}</div>
      `,
    })}
    ${CardContent({
      class: 'px-2 sm:p-6',
      // Reconstruit quand l’onglet change : un graphique lit ses séries une fois.
      children: html`${() =>
        Chart({
          type: 'bar',
          label: 'Visiteurs par jour',
          categoryKey: 'date',
          data,
          series: [series[activeChart()]],
          height: 250,
          valueAxis: false,
          legend: false,
          locale: 'fr-CH',
          formatCategory: (category) => (category instanceof Date ? day.format(category) : String(category)),
          class: 'aspect-auto h-[250px] w-full',
          roleDescription: 'graphique',
          keyboardHint: 'Les flèches lisent chaque catégorie.',
        })}`,
    })}
  `,
})
```

Chaque donnée est une catégorie : `categoryKey` nomme la propriété qui porte son libellé — une chaîne, un nombre ou une `Date` — et chaque série la propriété qui porte sa valeur. Une valeur absente, `null` ou qui n'est pas un nombre fini est un trou : la courbe s'interrompt, l'aire s'arrête, aucune barre n'est dessinée, et le tableau écrit `—`. La dessiner à `0` inventerait un chiffre. Une valeur entourée de deux trous est dessinée comme un point. La légende sous le graphique liste les séries avec leurs couleurs ; `legend: false` la retire, et `valueAxis: false` retire les graduations des valeurs : le tracé prend toute la largeur et seules les lignes de grille restent.

Les libellés des catégories sont éclaircis selon la place : un sur deux, sur cinq ou sur dix est écrit, ce qui empêche le plus large de toucher son voisin. Le serveur éclaircit pour 600 px nominaux ; le navigateur recommence pour la largeur réelle du tracé, et à chaque fois qu'elle change.

## Exemples

### Aires et barres

```ts
Chart({ type: 'area', label: 'Visiteurs par mois', categoryKey: 'month', data: visits, series })
Chart({ type: 'bar', label: 'Visiteurs par mois', categoryKey: 'month', data: visits, series })
```

`area` remplit sous chaque tronçon de courbe jusqu'à la ligne du zéro — ou jusqu'au bas de l'axe quand zéro n'y figure pas. `bar` groupe les séries côte à côte dans chaque catégorie, sur les trois quarts de sa largeur.

### Hors de zéro, bornes fixes, à l'envers

```ts
// Une latence entre 480 et 520 ms : zéro l'aplatirait.
Chart({ label: 'Latence', categoryKey: 'day', data: latency, series: [{ key: 'ms', label: 'p95' }], zero: false })

// Une position de recherche : 1 est le mieux, donc en haut, et l'axe part exactement de 1.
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

`domain` vaut `[min, max]`, chaque borne un nombre ou `'auto'`. Une borne `'auto'` suit les données et s'arrondit vers l'extérieur jusqu'à la graduation suivante ; un nombre est gardé tel quel et écrit comme une graduation à part entière. `zero: false` laisse une borne `'auto'` quitter zéro — les barres l'ignorent. `reversed` dessine la plus petite valeur en haut. `tickCount` demande environ autant de graduations (`5` par défaut) ; le pas reste rond, donc le nombre est approximatif.

### Formats

```ts
Chart({
  label: 'Chiffre d\'affaires',
  categoryKey: 'day',
  data: [{ day: new Date('2026-11-02'), revenue: 12500 }, { day: new Date('2026-11-03'), revenue: null }],
  series: [{ key: 'revenue', label: 'Chiffre d\'affaires' }],
  locale: 'fr-CH',
  formatValue: (value) => new Intl.NumberFormat('fr-CH', { style: 'currency', currency: 'CHF' }).format(value),
})
```

`formatValue` écrit chaque valeur — sur l'axe, dans la bulle, dans le tableau ; `formatCategory` chaque catégorie. Sans eux, les nombres passent par `Intl.NumberFormat` et les dates par `Intl.DateTimeFormat` (`dateStyle: 'medium'`) dans `locale`. Donnez `locale` explicitement quand la page est rendue côté serveur : la langue par défaut du serveur n'est pas celle du lecteur.

### Couleurs, hauteur, quadrillage

```ts
Chart({
  type: 'bar',
  label: 'Solde par mois',
  categoryKey: 'month',
  data: [
    { month: 'janv.', balance: 1200 },
    { month: 'févr.', balance: -300 },
  ],
  series: [{ key: 'balance', label: 'Solde', color: 'var(--primary)' }],
  height: 160,
  grid: false,
})
```

`color` accepte n'importe quelle couleur CSS ; sans elle, une série prend `--chart-1` à `--chart-5` selon sa position, et recommence après la cinquième. Une valeur négative dessine sa barre sous la ligne du zéro. Le graphique occupe la largeur de son conteneur ; `height` est sa hauteur en pixels, libellés des catégories compris. Une ligne horizontale traverse le tracé à chaque graduation de l'axe des valeurs.

### Barres et aires empilées, ou à 100 %

<Demo name="chart-stacked-bars" />

```ts
Chart({ type: 'bar', stacked: true, label: 'Visiteurs', categoryKey: 'month', data, series })
Chart({ type: 'area', stacked: true, stackOffset: 'expand', curve: 'monotone', label: 'Part', categoryKey: 'month', data, series })
```

`stacked` empile les séries : les valeurs positives vers le haut, les négatives vers le bas, et l'axe des valeurs s'ajuste aux totaux. Un trou compte pour rien dans la pile. `stackOffset: 'expand'` ramène chaque catégorie à 100 % : l'axe se lit en pourcentage, tandis que l'infobulle et le tableau gardent les vrais nombres.

<Demo name="chart-stacked-area" />

### Barres horizontales

<Demo name="chart-horizontal" />

```ts
Chart({ type: 'bar', layout: 'vertical', label: 'Visiteurs', categoryKey: 'month', data, series })
```

Comme dans Recharts, `layout: 'vertical'` place les catégories le long du côté et les barres vont de gauche à droite. Elles se groupent, `stacked` les empile et `stackOffset: 'expand'` les ramène à 100 %, comme en disposition verticale. Les flèches parcourent les catégories de haut en bas.

### Axes numérique et temporel

<Demo name="chart-numeric" />

```ts
Chart({ label: 'Latence', categoryKey: 'load', data, series, xAxis: 'number', dots: true })
```

Par défaut chaque catégorie reçoit une place égale. Avec `xAxis: 'number'`, les points sont placés selon la valeur de `categoryKey`, triés, et l'axe est écrit en graduations rondes ; une donnée sans valeur finie est écartée. `xAxis: 'time'` fait de même avec des dates (une `Date` ou des millisecondes), avec des graduations calendaires : des secondes aux heures, puis jours, mois et années. Le pointeur lit le point le plus proche. Les barres gardent l'axe de catégories.

<Demo name="chart-time" />

### Courbes et points

`curve` vaut `'linear'` (par défaut), `'monotone'` (une courbe lisse qui ne dépasse jamais les données) ou `'step'`. `dots: true` marque chaque valeur, utile sur un axe numérique irrégulier.

### Secteurs et anneau

<Demo name="chart-pie" />

```ts
PieChart({ label: 'Visiteurs par navigateur', data, dataKey: 'visitors', nameKey: 'browser', config })
```

Chaque donnée est un secteur ; sa couleur est le `fill` de la donnée, puis celle de la config, puis `--chart-N`. Les secteurs sont séparés par un trait de la couleur du fond : les voisins se distinguent sans reposer sur la teinte. `labels: 'value' | 'name'` écrit du texte autour du dessin, `highlight` sort un secteur, et `startAngle` / `endAngle` donnent un demi-cercle.

<Demo name="chart-donut" />

```ts
PieChart({ /* … */ innerRadius: 0.6, centerValue: '925', centerLabel: 'Visiteurs' })
```

`innerRadius` est une part du rayon ; `centerValue` et `centerLabel` s'écrivent dans le trou.

### Radar

<Demo name="chart-radar" />

```ts
RadarChart({ label: 'Visiteurs par mois', data, series, categoryKey: 'month', dots: true })
```

Un axe par donnée, un polygone par série. `grid` vaut `'polygon'` (par défaut), `'circle'` ou `'none'` ; `gridFill` la teinte, `radialLines: false` retire les rayons, `filled: false` ne dessine que des lignes, `levels` est le nombre d'anneaux.

### Radial

<Demo name="chart-radial" />

```ts
RadialChart({ label: 'Visiteurs par navigateur', data, dataKey: 'visitors', nameKey: 'browser', centerValue: '925', centerLabel: 'Visiteurs' })
RadialChart({ label: 'Visiteurs', data: [{ desktop: 1260, mobile: 570 }], series, startAngle: -90, endAngle: 90 })
```

Un anneau par donnée, le premier au centre, chacun sur une piste vide ; `max` est la valeur d'un tour complet (la plus grande par défaut). Avec `series`, une seule donnée est dessinée en segments d'un anneau empilé.

### Les parties

<Demo name="chart-parts" />

```ts
const config: ChartConfig = {
  desktop: { label: 'Ordinateur', theme: { light: '#2563eb', dark: '#60a5fa' } },
  mobile: { label: 'Mobile', color: 'var(--chart-2)' },
}

ChartContainer({ config, children: Chart({ /* … */ config }) })
```

`ChartConfig` donne à chaque série un `label`, une `icon` et soit une `color`, soit un `theme` (`{ light, dark }`). `Chart`, `PieChart`, `RadarChart` et `RadialChart` prennent la même `config` : elle nomme et colore les séries, la `color` propre à une série garde la priorité. `ChartContainer` pose `--color-<clé>` pour chaque entrée et suit le thème de la page (`.dark`). Là où shadcn écrit un élément `<style>`, nebula utilise `light-dark()` dans un attribut SVG et pose les propriétés personnalisées par le CSSOM, car une Content-Security-Policy stricte bloque les styles en ligne. Contrairement au contexte React de shadcn, `config` se passe explicitement à chaque partie.

Chaque graphique est lui-même construit sur `ChartContainer` : `var(--color-desktop)` y vaut donc la couleur configurée.

`ChartTooltipContent` et `ChartLegendContent` sont le contenu de l'infobulle et de la légende. On peut les utiliser seuls, ou les donner à sa propre infobulle, comme dans shadcn. `ChartTooltip` positionne son contenu sur le tracé, à `x` et `y` exprimés en parts de celui-ci (0 à 1), bascule de côté près d'un bord, et trace un repère vertical à `x`, sauf avec `cursor: false`.

L'infobulle propre à un graphique reçoit, par la prop `tooltip`, ce que shadcn écrit sur `<ChartTooltip>` : `cursor: false` retire le repère (ligne ou bande) sous le pointeur, et `content` remplace le corps.

```ts
Chart({
  /* … */
  tooltip: {
    cursor: false,
    content: (props) => ChartTooltipContent({ ...props, indicator: 'line', hideLabel: true }),
  },
})
```

`formatter` écrit une ligne entière et il est appelé comme dans shadcn, `formatter(value, name, item, index, item.payload)` : `name` est la clé de la série (ou le nom du secteur) et `item.payload` la donnée. Un trou ne lui est pas passé ; sa ligne se lit `—`.

### Nuage de points polaire

<Demo name="chart-scatter" />

```ts
PolarScatterChart({
  label: 'Échéances à venir',
  data: [{ name: 'Déclaration d’impôts', angle: 40, distance: 0.8, kind: 'admin' }],
  series: [{ key: 'admin', label: 'Administratif' }, { key: 'home', label: 'Maison' }],
  angleKey: 'angle',
  radiusKey: 'distance',
  labelKey: 'name',
  seriesKey: 'kind',
  rings: [0.25, 0.5, 0.75, 1],
  ringLabels: ['7 j', '30 j', '3 mois', '6 mois'],
  sweep: true,
})
```

Ce graphique n'existe pas chez shadcn : il place des points libres sur un disque, chacun par un angle (en degrés, dans le sens horaire depuis le haut) et une distance de `0` (centre) à `1` (bord). Une distance hors de cet intervalle est ramenée dans le disque ; un point sans angle ou distance finis, ou d'une série inconnue, est écarté. Chaque série a sa forme en plus de sa couleur. `sweep` fait tourner un secteur sur le disque : c'est une animation CSS, sans style en ligne, retirée sous `prefers-reduced-motion`.

Les flèches parcourent les points par angle, puis du centre vers le bord.

### Suivre des données

`data` et `series` sont lues une seule fois, à la construction du graphique. Un graphique qui suit un signal est reconstruit depuis un accesseur :

```ts
import { html, signal } from '@c9up/aurora'
import { Chart, type ChartDatum } from '@c9up/nebula'

const live = signal<ChartDatum[]>([])

setInterval(async () => live(await fetchVisits()), 60_000)

html`${() => Chart({ label: 'Visiteurs par mois', categoryKey: 'month', data: live(), series })}`
```

## API

### Chart

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `data` | `readonly ChartDatum[]` | — | Une donnée par catégorie, dans l'ordre de l'axe. Lue une fois. |
| `series` | `readonly ChartSeries[]` | — | Les valeurs tirées de chaque donnée. Lues une fois. |
| `categoryKey` | `string` | — | La propriété de la donnée qui porte le libellé de la catégorie. |
| `label` | `string` | — | Le nom accessible du graphique, et la légende du tableau masqué. |
| `type` | `'line' \| 'area' \| 'bar'` | `'line'` | La façon de dessiner les séries. |
| `height` | `number` | `240` | La hauteur du graphique en pixels, libellés des catégories compris. |
| `grid` | `boolean` | `true` | Dessine une ligne à chaque graduation des valeurs. |
| `valueAxis` | `boolean` | `true` | Écrit les graduations des valeurs dans une marge à gauche du tracé. |
| `legend` | `boolean` | `true` | Liste les séries sous le tracé. |
| `domain` | `readonly [ChartBound, ChartBound]` | `['auto', 'auto']` | Les bornes de l'axe des valeurs ; chacune un nombre, gardé tel quel, ou `'auto'`. |
| `zero` | `boolean` | `true` | Étend une borne `'auto'` jusqu'à zéro. Toujours actif pour les barres. |
| `reversed` | `boolean` | `false` | Dessine la plus petite valeur en haut. |
| `tickCount` | `number` | `5` | Environ combien de graduations de valeurs. |
| `formatValue` | `(value: number) => string` | `Intl.NumberFormat` | Écrit une valeur sur l'axe, dans la bulle et dans le tableau. |
| `formatCategory` | `(category: ChartCategory) => string` | `Intl.DateTimeFormat` pour une date, telle quelle sinon | Écrit une catégorie sur l'axe, dans la bulle et dans le tableau. |
| `locale` | `string` | celle de l'environnement | La langue des formateurs par défaut. |
| `roleDescription` | `string` | `'chart'` | Ce qu'un lecteur d'écran appelle le tracé. |
| `keyboardHint` | `string` | `'Arrow keys read each category.'` | Comment un lecteur d'écran apprend à lire le tracé. |
| `summary` | `string` | généré, en anglais | Ce qu'un lecteur d'écran apprend du contenu du graphique. |
| `tooltip` | `ChartTooltipOptions` | — | `cursor: false`, et `content` pour remplacer le corps de l'infobulle. |
| `config` | `ChartConfig` | — | Nomme et colore les séries par clé. La `color` d'une série garde la priorité. |
| `stacked` | `boolean` | `false` | Empile barres et aires. |
| `stackOffset` | `'none' \| 'expand'` | `'none'` | `'expand'` ramène chaque pile à 100 %. |
| `curve` | `'linear' \| 'monotone' \| 'step'` | `'linear'` | Comment ligne et aire relient leurs points. |
| `xAxis` | `'category' \| 'number' \| 'time'` | `'category'` | Place les points selon leur valeur. Pas pour les barres. |
| `dots` | `boolean` | `false` | Marque chaque valeur d'une ligne ou d'une aire. |
| `layout` | `'horizontal' \| 'vertical'` | `'horizontal'` | `'vertical'` dessine des barres horizontales. Pour `type: 'bar'` seulement ; ignoré sinon. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du `<figure>`. |

`ChartDatum` vaut `Record<string, string | number | Date | null | undefined>`, `ChartCategory` vaut `string | number | Date`, et `ChartBound` vaut `number | 'auto'`.

### ChartSeries

| Champ | Type | Défaut | Description |
|---|---|---|---|
| `key` | `string` | — | La propriété de la donnée qui porte la valeur de cette série. |
| `label` | `string` | — | Son nom dans la légende et dans le tableau masqué. |
| `color` | `string` | `var(--chart-1)` … `var(--chart-5)` selon la position | N'importe quelle couleur CSS. |

### PieChart

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `data` | `readonly ChartDatum[]` | — | Une donnée par secteur. |
| `dataKey` | `string` | — | La propriété qui porte la valeur du secteur. |
| `nameKey` | `string` | — | La propriété qui porte son nom (et sa clé de config). |
| `label` | `string` | — | Nom accessible et légende du tableau. |
| `config` | `ChartConfig` | — | Noms et couleurs par clé. |
| `innerRadius` | `number` | `0` | Trou en part du rayon ; au-dessus de `0`, c'est un anneau. |
| `startAngle`, `endAngle` | `number` | `0`, `360` | Degrés, dans le sens horaire depuis midi. |
| `padAngle` | `number` | `0` | Écart entre secteurs, en degrés. |
| `centerValue`, `centerLabel` | `string` | — | Texte dans le trou. |
| `labels` | `false \| 'value' \| 'name'` | `false` | Texte autour du dessin. |
| `highlight` | `string` | — | Le nom d'un secteur sorti. |
| `legend` | `boolean` | `true` | Liste les secteurs. |
| `formatValue`, `locale`, `roleDescription`, `keyboardHint`, `summary`, `tooltip`, `class` | comme `Chart` | | |

### RadarChart

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `data`, `series`, `categoryKey`, `label`, `config` | comme `Chart` | — | |
| `grid` | `'polygon' \| 'circle' \| 'none'` | `'polygon'` | Forme des anneaux. |
| `gridFill` | `boolean` | `false` | Teinte la grille. |
| `radialLines` | `boolean` | `true` | Trace un rayon par axe. |
| `levels` | `number` | `4` | Nombre d'anneaux. |
| `dots` | `boolean` | `false` | Marque chaque valeur. |
| `filled` | `boolean` | `true` | Remplit les polygones. |
| `legend`, `formatValue`, `locale`, `roleDescription`, `keyboardHint`, `summary`, `tooltip`, `class` | comme `Chart` | | |

### RadialChart

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `data`, `dataKey`, `nameKey`, `label`, `config` | comme `PieChart` | — | Un anneau par donnée. |
| `series` | `readonly ChartSeries[]` | — | Dessine la première donnée en un anneau empilé. |
| `startAngle`, `endAngle` | `number` | `0`, `360` | Degrés. |
| `innerRadius` | `number` | `0.3` (`0.6` empilé) | Part du rayon. |
| `max` | `number` | la plus grande valeur | La valeur d'un tour complet. |
| `background` | `boolean` | `true` | Dessine la piste vide. |
| `grid` | `boolean` | `false` | Trace un cercle repère. |
| `labels` | `false \| 'value' \| 'name'` | `false` | Texte à côté de chaque anneau. |
| `centerValue`, `centerLabel` | `string` | — | Texte au centre. |
| `legend` | `boolean` | s'il y a plus d'un anneau | Liste les anneaux. |
| `formatValue`, `locale`, `roleDescription`, `keyboardHint`, `summary`, `tooltip`, `class` | comme `Chart` | | |

### PolarScatterChart

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `data` | `readonly ChartDatum[]` | — | Une donnée par point. |
| `series` | `readonly ChartSeries[]` | — | Les groupes de points, chacun avec sa forme et sa couleur. |
| `angleKey` | `string` | — | L'angle, en degrés, dans le sens horaire depuis le haut. |
| `radiusKey` | `string` | — | La distance, de `0` (centre) à `1` (bord). |
| `labelKey` | `string` | — | Le nom du point, lu par les lecteurs d'écran. |
| `seriesKey` | `string` | `'series'` | La clé de la série du point ; facultative avec une seule série. |
| `label` | `string` | — | Nom accessible et légende du tableau. |
| `rings` | `readonly number[]` | `[0.25, 0.5, 0.75, 1]` | La position des anneaux, de `0` à `1`. |
| `ringLabels` | `readonly string[]` | — | Ce qui est écrit sur chaque anneau. |
| `grid` | `'circle' \| 'none'` | `'circle'` | `'none'` ne trace ni anneau ni libellé. |
| `sweep` | `boolean` | `false` | Un secteur qui tourne. |
| `formatValue` | `(value: number) => string` | un pourcentage | Écrit une distance. |
| `config`, `legend`, `locale`, `roleDescription`, `keyboardHint`, `summary`, `tooltip`, `class` | comme `Chart` | | |

### Parties

| Partie | Props |
|---|---|
| `ChartContainer` | `config`, `id`, `class`, `children` |
| `ChartTooltip` | `x`, `y`, `active`, `cursor`, `content`, `class` |
| `ChartTooltipContent` | `active`, `payload`, `label`, `config`, `indicator` (`'dot' \| 'line' \| 'dashed'`), `hideLabel`, `hideIndicator`, `labelFormatter`, `labelClassName`, `formatter`, `formatValue`, `color`, `nameKey`, `labelKey`, `class` |
| `ChartLegend` | les props de `ChartLegendContent`, plus `content` |
| `ChartLegendContent` | `payload`, `config`, `hideIcon`, `nameKey`, `verticalAlign` (`'top' \| 'bottom'`), `class` |

### Utilitaires

`timeTicks(min, max, count = 6): number[]` — des graduations calendaires rondes entre deux instants en millisecondes.


`valueAxis(data, series, { domain?, zero?, tickCount? }): { min, max, ticks }` — l'axe que dessine un graphique, bornes et graduations.

`niceTicks(min, max, count = 5): { min, max, step, ticks }` — des graduations rondes couvrant une plage, élargie vers l'extérieur jusqu'à une graduation.

`valueRange(data, series, { zero? }): { min: number; max: number }` — la plage que couvrent les données, trous ignorés. Avec `zero` (par défaut), elle inclut zéro ; une plage plate est élargie, et l'absence de données se lit `0`–`1`.

`visibleCategories(count, widestLabel, plotWidth): number[]` — les indices des libellés de catégories qui tiennent.

## Accessibilité

Le graphique est un `<figure>`. Ses dessins sont `aria-hidden` ; le tracé qui les entoure est un `role="group"` focalisable avec `aria-roledescription` (`roleDescription`), nommé par `label` et décrit par `summary` puis `keyboardHint`. Le résumé généré donne le type de graphique, le nombre de points et, pour chaque série, sa plus petite et sa plus grande valeur (le total pour un graphique en secteurs) ; il est en anglais : donnez `summary` sur une page dans une autre langue. Les deux sont dans le HTML du serveur. Le `<figcaption>` contient un `<table>` visuellement masqué avec les mêmes nombres : `label` comme légende, les catégories en en-têtes de ligne, une colonne par série sous son `label`. L'intitulé de la première colonne est `categoryKey` tel quel : une clé qui se lit comme un mot (`month`) passe mieux qu'une abréviation. Les pastilles de couleur de la légende sont `aria-hidden` ; ses libellés sont du texte simple.

| Touche | Action |
|---|---|
| <kbd>→</kbd> <kbd>↓</kbd> | Catégorie suivante (la première, si aucune n'est désignée). |
| <kbd>←</kbd> <kbd>↑</kbd> | Catégorie précédente. |
| <kbd>Début</kbd> <kbd>Fin</kbd> | Première, dernière catégorie. |
| <kbd>Échap</kbd> | Cesse de désigner. |

La catégorie désignée — au clavier ou au pointeur — reçoit un repère et un point sur chaque valeur — dans un graphique en barres, toute sa case remplie en gris sous les barres — et une bulle ; le même texte (`mars — Ordinateur: 237, Mobile: 120`) part dans une région live polie, et la bulle elle-même est `aria-hidden` pour ne pas être lue deux fois. Quitter le tracé ou lui retirer le focus efface la désignation.

## Pas seulement par la couleur

Dès qu'il y a plus d'une série, le dessin lui-même les distingue sans la teinte : chaque courbe, bord d'aire ou polygone de radar après le premier a son tiret, chaque barre, secteur et anneau son motif, et chaque point sa forme (rond, carré, triangle, losange, croix, triangle renversé). Les points d'un nuage prennent la forme de leur série. La légende et l'infobulle dessinent chaque entrée de la même façon, à côté de son nom. La première série garde l'aspect uni : un graphique à une seule série est dessiné comme celui de shadcn. Au-delà de six, tirets, motifs et formes recommencent. Le tableau et la zone vocale nomment chaque valeur, et `labels` écrit noms ou valeurs sur un graphique en secteurs ou radial.

Les graphiques en secteurs, radar, radial et en nuage polaire suivent le même clavier que `Chart` (flèches, <kbd>Début</kbd>, <kbd>Fin</kbd>, <kbd>Échap</kbd>), en bouclant, et ont aussi un tableau masqué ; celui des secteurs a une colonne de part.

## Limites

- Pas de dégradés, d'étiquettes de point personnalisées, de couleurs par barre au-delà de `config`, de styles de barre active, de double axe ni de sélection de plage.
- Un axe numérique ou temporel vaut pour les lignes et les aires ; les barres gardent une place par catégorie.
- Le contexte se passe explicitement (prop `config`), pas par un contexte à la React.
- `ChartTooltip` est un conteneur de positionnement, pas un `Tooltip` de Recharts : les graphiques construisent leur infobulle avec lui. Son `cursor` est un booléen, une ligne verticale ; Recharts accepte aussi un élément ou des attributs SVG. Sur un graphique, le repère est tracé sous les données et se coupe par `tooltip.cursor`.
- `ChartTooltipContent` se dessine sauf avec `active: false`, là où celui de Recharts exige `active` à vrai. Ses entrées acceptent un `label`, écrit quand `config` ne nomme rien, et un `mark`, la façon de dessiner la pastille.
- Pas de `ChartStyle` : un élément `<style>` est bloqué par une Content-Security-Policy stricte. `chartStyleVariables(config, theme)` rend les mêmes propriétés personnalisées.
- `ChartContainer` enveloppe le graphique de l'intérieur : chez shadcn, `<BarChart>` est un enfant que l'on écrit ; `Chart` dessine lui-même son conteneur.
