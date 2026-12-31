# Calendar

Une grille mensuelle pour choisir un jour ou une période. Elle ne s'appuie que sur `Date` et `Intl` : la longueur des mois et les années bissextiles viennent de `Date`, les noms des mois et des jours d'`Intl.DateTimeFormat` dans la `locale` que vous lui donnez — une page en français affiche des noms français sans table de traduction à entretenir.

Toute date que rend le calendrier est à minuit, heure locale. Une case veut dire « ce jour », pas « cet instant », et mélanger les deux est ce qui décale un sélecteur de date d'un jour à l'ouest d'UTC : `new Date("2026-03-14")` se lit comme minuit UTC, déjà le 13 à New York. Construisez les dates avec `new Date(2026, 2, 14)`, ou passez-les par `startOfDay`.

La grille montre les semaines que le mois touche, de quatre à six. `fixedWeeks` en garde six, pour que la hauteur ne change pas d'un mois à l'autre — utile dans un popover qui ne doit pas sauter à chaque changement de mois.

```sh
ream nebula:add calendar
```

Organisme · `organisms/Calendar.ts` · [Button](/fr/nebula/components/button)

## Utilisation

<Demo name="calendar" />

```ts
import { signal } from '@c9up/aurora'
import { Calendar } from '@c9up/nebula'

const date = signal<Date | undefined>(new Date())

Calendar({
  value: date,
  onValueChange: date,
  class: 'rounded-lg border',
  captionLayout: 'dropdown',
  locale: 'fr-CH',
  labels: {
    previousMonth: 'Mois précédent',
    nextMonth: 'Mois suivant',
    monthDropdown: 'Choisir le mois',
    yearDropdown: 'Choisir l’année',
  },
})
```

En mode simple, le calendrier dessine la `value` que vous lui donnez et signale un clic par `onValueChange`. Sans `value`, ou tant qu'elle lit `undefined`, le calendrier garde lui-même le jour cliqué. Un second clic sur le jour choisi le laisse choisi : `onValueChange` rend toujours une `Date`.

`captionLayout: 'dropdown'` remplace le titre du mois par une liste des mois et une liste des années. Chacune est un `<select>` natif, posé invisible sur son libellé.

## Exemples

### Une période

`mode: 'range'` choisit une période en deux clics, et le calendrier la garde lui-même :

```ts
Calendar({
  mode: 'range',
  onRangeChange: (range) => {
    if (range.to !== undefined) book(range.from, range.to)
  },
})
```

`onRangeChange` est appelé aux deux clics — après le premier, `to` est absent. Tant qu'une seule borne est fixée, la bande suit le pointeur : l'utilisateur voit la période avant de la fermer. Un second clic *avant* le premier recommence la période au lieu de la retourner : qui clique le 3 après le 10 voulait presque toujours recommencer. Cliquer deux fois le même jour donne une période d'un jour, et un clic après une période complète en commence une nouvelle.

### Garder la période vous-même

```ts
import { signal } from '@c9up/aurora'
import { type DateRange } from '@c9up/nebula'

const stay = signal<DateRange | undefined>(undefined)

Calendar({ mode: 'range', range: stay, onRangeChange: stay })
```

`DateRange` vaut `{ from, to? }` : l'état à moitié ouvert fait partie du type, parce que c'est contre lui que l'aperçu se dessine. Un `range` qui lit `undefined` rend le dessin à la période que le calendrier garde lui-même.

### Plusieurs mois

```ts
Calendar({ mode: 'range', numberOfMonths: 2, range: sejour, onRangeChange: sejour })
```

<Demo name="calendar-months" />

`numberOfMonths` affiche ce nombre de mois côte à côte sur un grand écran et empilés sur un petit, sous une seule paire de flèches qui les fait défiler ensemble. Chaque mois est sa propre grille `role="grid"`, nommée par son propre titre, et le clavier passe d'un mois à l'autre : <kbd>→</kbd> sur le 30 novembre atterrit sur le 1er décembre dans la grille suivante, et la vue ne défile que quand le curseur sort des mois affichés. Un jour qu'un mois voisin affiché montre déjà n'est pas dessiné deux fois : chaque date est un seul bouton. Avec les listes de `captionLayout`, chaque mois a les siennes ; `min` et `max` arrêtent les flèches au dernier mois affiché.

### Plusieurs jours

```ts
Calendar({
  mode: 'multiple',
  values: jours,
  onValuesChange: jours,
  minSelected: 1,
  maxSelected: 5,
})
```

<Demo name="calendar-multiple" />

Un clic choisit un jour ou le retire, et `onValuesChange` reçoit toute la liste, dans l'ordre des clics. `values` et `defaultValues` la portent comme `value` et `defaultValue` portent un jour. react-day-picker nomme `min` et `max` les bornes sur le nombre ; ici ces deux-là bornent déjà les dates, comme sur [DatePicker](/fr/nebula/components/date-picker), donc le nombre se règle par `minSelected` et `maxSelected`. À `maxSelected`, les jours non choisis sont désactivés et le clavier passe d'un jour choisi à l'autre ; à `minSelected`, un jour choisi reste.

### Un jour sur mesure

```ts
import { Calendar, CalendarDayButton } from '@c9up/nebula'

Calendar({
  components: {
    DayButton: (props) =>
      CalendarDayButton({
        ...props,
        children: [props.day.date.getDate(), props.day.outside ? null : html`<span>100 €</span>`],
      }),
  },
})
```

<Demo name="calendar-day-button" />

`components.DayButton` remplace le bouton de chaque case, comme dans react-day-picker et shadcn ; l'exemple « prix sous le jour » est le code ci-dessus, avec un autre prix le week-end. Il reçoit `day` (`{ date, displayMonth, outside }`), `modifiers` (`selected`, `today`, `outside`, `disabled`, `focused`, `range_start`, `range_middle`, `range_end`), les gestionnaires d'événements, `tabIndex`, `ariaLabel` et `locale`. Les modifiers se lisent en direct : lisez-les dans un accesseur de gabarit et ils suivent la sélection. `CalendarDayButton` est le bouton par défaut ; passez-lui les props en entier, avec vos propres `children`, et l'anneau de focus, la bande de période et le clavier continuent de marcher. Un bouton à vous qui ne passe pas par `CalendarDayButton` doit reprendre `tabIndex` dans `tabindex`, appeler `onFocus`, `onBlur` et `onClick`, respecter `disabled`, et porter un attribut `data-cursor` tant que `tabIndex` vaut `0` : le calendrier retrouve par lui le jour à mettre au focus, et les flèches ne déplacent rien sans lui. Le texte sous le nombre est petit et atténué par `[&>span]` sur le bouton.

### Exclure des jours

```ts
import { addMonths, isSameDay } from '@c9up/nebula'

Calendar({
  value: day,
  onValueChange: day,
  min: new Date(),
  max: addMonths(new Date(), 3),
  disabled: (date) =>
    date.getDay() === 0 || date.getDay() === 6 || holidays.some((holiday) => isSameDay(holiday, date)),
})
```

`min` et `max` comparent des jours, pas des instants — `new Date()` à 15 h autorise encore aujourd'hui. Un jour exclu est grisé et ne peut être ni cliqué ni choisi au clavier.

`disabled` accepte aussi les matchers de react-day-picker, seuls ou en liste : une `Date`, une liste de dates, un intervalle `{ from, to }` (bornes comprises, dans l'ordre qu'on veut), `{ before }`, `{ after }`, `{ after, before }` (strictement entre les deux), `{ dayOfWeek: [0, 6] }` et une fonction :

```ts
Calendar({
  disabled: [{ dayOfWeek: [0, 6] }, new Date(2026, 11, 25), { from: new Date(2026, 6, 1), to: new Date(2026, 6, 14) }, estFerie],
})
```

`matchesDate(date, matcher)` est le même test, exporté par `organisms/Calendar.ts`.

### Le mois d'ouverture

Le premier mois affiché est celui de `defaultValue`, puis de `defaultRange.from`, puis `defaultMonth`, puis le mois courant. `value` n'est pas consultée : un calendrier piloté par `value` seule s'ouvre sur le mois courant ; donnez-lui `defaultMonth` quand la valeur tombe ailleurs :

```ts
Calendar({ value: day, onValueChange: day, defaultMonth: new Date(2026, 11, 1) })
```

### Listes des mois et des années

```ts
Calendar({ value: day, onValueChange: day, captionLayout: 'dropdown-years', min: new Date(2020, 0, 1) })
```

`'dropdown'` montre les deux listes, `'dropdown-months'` seulement celle des mois, `'dropdown-years'` seulement celle des années ; l'autre partie reste du texte. Les années vont de `min` à `max`. Sans `min`, elles commencent cent ans plus tôt ; sans `max`, elles finissent cette année. Les flèches s'arrêtent aux mêmes mois.

### Langue et premier jour de la semaine

```ts
Calendar({
  value: day,
  onValueChange: day,
  locale: 'fr-CH',
  labels: {
    previousMonth: 'Mois précédent',
    nextMonth: 'Mois suivant',
    monthDropdown: 'Choisir le mois',
    yearDropdown: 'Choisir l’année',
  },
})
```

`locale` nomme les mois et les jours et choisit le premier jour de la semaine, lu dans `Intl.Locale` quand le moteur l'expose, lundi sinon — y compris côté serveur sans `locale`. `weekStartsOn` le remplace : `0` pour dimanche, `1` pour lundi.

```ts
Calendar({ value: day, onValueChange: day, weekStartsOn: 0 })
```

### Les props de react-day-picker qu'utilisent les exemples shadcn

| react-day-picker | nebula |
|---|---|
| `showOutsideDays` | `showOutsideDays`, `true` par défaut ; `false` laisse vides les cases extérieures. Avec plusieurs mois, un jour que le mois voisin montre est laissé vide dans tous les cas. |
| `captionLayout` | Mêmes valeurs : `'label'`, `'dropdown'`, `'dropdown-months'`, `'dropdown-years'`. |
| `weekStartsOn` | Identique, de `0` à `6` ; par défaut le premier jour de la locale. |
| `showWeekNumber` | `showWeekNumber` : une colonne de numéros de semaine ISO, chacun compté sur le jeudi de la ligne. react-day-picker numérote selon la locale ; nebula suit toujours les semaines ISO. |
| `fixedWeeks` | Identique, `false` par défaut. |
| `numberOfMonths` | Identique. `pagedNavigation` et `reverseMonths` ne sont pas gérés ; les flèches avancent d'un mois. |
| `timeZone` | Non géré, volontairement : toute date est minuit local, et un fuseau mettrait le même clic sur deux jours différents. Pour un fuseau, utilisez [DateTimePicker](/fr/nebula/components/date-time-picker). |
| `components.DayButton` | Identique, avec `CalendarDayButton`. Les autres `components` (`Root`, `Chevron`, `Day`…) ne sont pas remplaçables. |

## API

### Calendar

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `mode` | `'single' \| 'range' \| 'multiple'` | `'single'` | Un jour, une période en deux clics, ou autant de jours qu'on veut. Lue une fois, à la construction. |
| `value` | `Reactive<Date \| undefined>` | — | Le jour choisi, en mode `'single'`. |
| `defaultValue` | `Date` | — | Le jour choisi au départ quand `value` lit `undefined` ; place aussi le premier mois et le curseur clavier. |
| `values` | `Reactive<readonly Date[] \| undefined>` | — | Les jours choisis, en mode `'multiple'`, dans l'ordre des clics. |
| `defaultValues` | `readonly Date[]` | — | Les jours choisis au départ quand `values` lit `undefined`. |
| `minSelected` | `number` | — | En mode `'multiple'`, le moins de jours : un jour choisi ne peut être retiré en dessous. |
| `maxSelected` | `number` | — | En mode `'multiple'`, le plus de jours : à ce nombre, les autres jours sont désactivés. |
| `range` | `Reactive<DateRange \| undefined>` | — | La période choisie, en mode `'range'`. |
| `defaultRange` | `DateRange` | — | La période de départ quand le calendrier la garde lui-même. |
| `defaultMonth` | `Date` | le mois courant | Le premier mois affiché, et le jour où part le curseur clavier, quand il n'y a ni `defaultValue` ni `defaultRange` — ces deux-là priment. |
| `min` | `Date` | — | Les jours antérieurs sont exclus. |
| `max` | `Date` | — | Les jours postérieurs sont exclus. |
| `disabled` | `DateMatcher \| readonly DateMatcher[]` | — | Exclut des jours — une date, une liste, un intervalle, `before`, `after`, `dayOfWeek` ou une fonction. |
| `numberOfMonths` | `number` | `1` | Mois côte à côte, empilés sur un petit écran, sous une seule navigation. |
| `showOutsideDays` | `boolean` | `true` | Dessine les jours des mois voisins aux bords de la grille. |
| `showWeekNumber` | `boolean` | `false` | Une colonne de numéros de semaine ISO. |
| `components` | `{ DayButton?: (props: CalendarDayButtonProps) => Child }` | — | Remplace le bouton de la case de chaque jour. |
| `weekStartsOn` | `number` | le premier jour de la locale, lundi s'il est illisible | `0` dimanche … `6` samedi. |
| `captionLayout` | `'label' \| 'dropdown' \| 'dropdown-months' \| 'dropdown-years'` | `'label'` | Le titre du mois, ou des listes pour sauter à un mois, à une année, ou aux deux. |
| `fixedWeeks` | `boolean` | `false` | Toujours six semaines, pour que la hauteur ne change pas. |
| `locale` | `string` | celle du navigateur | Noms des mois et des jours, date complète annoncée par chaque case, premier jour de la semaine. |
| `labels` | `Partial<CalendarLabels>` | `{ previousMonth: 'Previous month', nextMonth: 'Next month', monthDropdown: 'Choose the Month', yearDropdown: 'Choose the Year' }` | Les noms accessibles des flèches de mois et des listes. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la racine. |
| `onValueChange` | `(date: Date) => void` | — | Un jour a été choisi, en mode `'single'`. Minuit local. |
| `onValuesChange` | `(dates: Date[]) => void` | — | Un clic en mode `'multiple'`, avec la liste qui en résulte. |
| `onRangeChange` | `(range: DateRange) => void` | — | Un clic en mode `'range'` — aux deux clics, `to` absent après le premier. |

`DateRange` vaut `{ readonly from: Date; readonly to?: Date }`. `CalendarLabels` vaut `{ previousMonth: string; nextMonth: string; monthDropdown: string; yearDropdown: string; weekNumber?: string }`, où `weekNumber` (`'Week'` par défaut) nomme la colonne des numéros de semaine.

### CalendarDayButton

`CalendarDayButton(props: CalendarDayButtonProps)` est le bouton de jour par défaut. `CalendarDayButtonProps` vaut `{ day: CalendarDay; modifiers: DayModifiers; locale?; class?: Reactive<string>; children?: Slot; ariaLabel?; tabIndex?: Reactive<number>; disabled?: Reactive<boolean>; onClick?; onFocus?; onBlur?; onPointerEnter? }`, avec `CalendarDay` `{ date; displayMonth; outside }`. `children` vaut par défaut le jour du mois.

### Fonctions de date

Le calcul de dates qu'utilise le calendrier, exporté pour le code qui doit tomber d'accord avec lui :

| Fonction | Rend |
|---|---|
| `startOfDay(date: Date): Date` | Minuit local de ce jour — la forme que prend toute date du calendrier. |
| `isSameDay(a: Date, b: Date): boolean` | Si deux dates tombent le même jour, quelle que soit leur heure. |
| `addDays(date: Date, days: number): Date` | Par le constructeur de `Date` : le 32 mars est le 1er avril, et un jour de changement d'heure compte toujours pour un. |
| `addMonths(date: Date, months: number): Date` | Ramené dans le mois visé : le 31 janvier plus un mois donne le 28 février, pas le 3 mars. |
| `monthGrid(month: Date, weekStartsOn: number, fixedWeeks = true): Date[]` | Les jours des semaines qui couvrent `month` : 42 avec `fixedWeeks`, sinon seulement les semaines que le mois touche. |

Les règles de période vivent dans le même fichier sous forme de fonctions pures — `nextRange(current, date)`, la période après un clic, et `rangePosition(date, range, end)`, la place d'un jour dans une période (un `RangePosition` : `'single' | 'start' | 'end' | 'middle' | 'none'`). `organisms/Calendar.ts` les exporte ; le paquet, non.

## Accessibilité

Avec plusieurs mois, chaque mois est sa propre grille, nommée par son propre titre. Les jours forment un `role="grid"` nommé par le titre du mois, et ce titre est `aria-live="polite"` : changer de mois annonce le nouveau. Les en-têtes de jours sont `role="columnheader"`, écrits en deux lettres et nommés par le jour complet. Chaque jour est une `role="gridcell"` qui contient un `<button>` nommé par sa date complète dans la `locale` (« samedi 14 mars 2026 »), avec `aria-selected` sur les jours choisis et `aria-current="date"` sur aujourd'hui ; un jour exclu est un bouton désactivé. Les flèches de mois et les listes portent leurs `labels`.

Un seul jour est dans l'ordre de tabulation : <kbd>Tab</kbd> quitte donc la grille au lieu de parcourir trente et un boutons. C'est le curseur clavier tant que son mois est affiché et que son jour peut être choisi, sinon le premier jour affiché qui peut l'être ; un mois sans aucun jour de ce genre n'a pas de jour dans l'ordre de tabulation. Le curseur part de là où s'ouvre le premier mois : `defaultValue`, `defaultRange.from` ou `defaultMonth`, sinon aujourd'hui ; une `value` seule ne le déplace pas. Quand le clavier franchit la limite d'un mois, la grille affiche ce mois, et le focus suit le curseur. Les flèches de mois et les listes changent la vue sans déplacer le curseur.

| Touche | Action |
|---|---|
| <kbd>←</kbd> / <kbd>→</kbd> | Jour précédent / suivant. |
| <kbd>↑</kbd> / <kbd>↓</kbd> | Même jour de la semaine, semaine précédente / suivante. |
| <kbd>Page préc.</kbd> / <kbd>Page suiv.</kbd> | Même jour, mois précédent / suivant, ramené à la longueur du mois. |
| <kbd>Début</kbd> / <kbd>Fin</kbd> | Premier / dernier jour de la semaine. |
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Choisit le jour qui a le focus. |

Un jour désactivé ne peut pas recevoir le focus : les touches passent donc par-dessus, comme dans react-day-picker. Les flèches continuent dans le même sens, de jour en jour ou de semaine en semaine, à travers tout un mois désactivé s'il le faut. <kbd>Début</kbd> et <kbd>Fin</kbd> s'arrêtent sur le jour actif le plus proche du bout de la semaine. <kbd>Page préc.</kbd> et <kbd>Page suiv.</kbd> prennent le jour actif le plus proche dans le mois atteint, ou dans un mois plus loin quand tout le mois est désactivé (jusqu'à douze mois). Quand il n'y a rien à atteindre, au-delà de `min` ou de `max` par exemple, le focus reste où il est.

En mode période, le clavier n'a pas d'aperçu : la période apparaît à <kbd>Entrée</kbd>, car une bande qui suivrait le curseur annoncerait une sélection qui n'a pas eu lieu.

Les noms des mois et des jours suivent `locale` ; les noms des flèches et des listes non, et `labels` les remplace — voir [langues](/fr/nebula/languages).
