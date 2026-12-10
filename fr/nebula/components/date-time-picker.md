# DateTimePicker

Un moment — un rendez-vous, une échéance — choisi en deux temps : un jour dans un [Calendar](/fr/nebula/components/calendar) et une heure dans un [TimeField](/fr/nebula/components/time-field), dans une seule fenêtre et dans un seul fuseau horaire. Le déclencheur et la fenêtre sont ceux du [DatePicker](/fr/nebula/components/date-picker) : un bouton qui affiche le moment en toutes lettres grâce à `Intl.DateTimeFormat`, et le focus qui revient sur ce bouton quand la fenêtre se ferme.

Les deux moitiés se remplissent d’un seul geste. Choisir un jour alors que l’heure est encore vide envoie le focus sur les heures ; choisir un jour quand l’heure est déjà là ferme la fenêtre, comme dans le DatePicker. Saisir l’heure ne la ferme jamais, pour qu’on puisse encore corriger les minutes.

```sh
ream nebula:add date-time-picker
```

Organisme · `organisms/DateTimePicker.ts` · [Button](/fr/nebula/components/button), [Calendar](/fr/nebula/components/calendar), [DatePicker](/fr/nebula/components/date-picker), [TimeField](/fr/nebula/components/time-field)

## Utilisation

<Demo name="date-time-picker" :min-height="520" />

```ts
import { DateTimePicker } from '@c9up/nebula'

DateTimePicker({ name: 'starts', timeZone: 'Europe/Zurich', locale: 'fr-CH' })
```

Dans un `<form>`, cela envoie `starts=2026-03-29T10:00:00+02:00`, ou `starts=` tant que le jour ou l’heure manque.

## Fuseaux horaires

Le jour et l’heure sont des valeurs d’horloge murale dans `timeZone` — un nom IANA, par défaut le fuseau du navigateur — et la valeur est l’instant qu’ils désignent, en ISO 8601 avec le décalage de ce fuseau **ce jour-là**. Le décalage se calcule à partir du jour choisi, pas d’aujourd’hui : une réunion à 10 h reste à 10 h quand on déplace son jour par-dessus un changement d’heure.

| Jour choisi en `Europe/Zurich` | Valeur |
|---|---|
| 28 mars 2026, 10:00 | `2026-03-28T10:00:00+01:00` |
| 29 mars 2026, 10:00 (passage à l’heure d’été) | `2026-03-29T10:00:00+02:00` |
| 24 octobre 2026, 10:00 | `2026-10-24T10:00:00+02:00` |
| 25 octobre 2026, 10:00 (retour à l’heure d’hiver) | `2026-10-25T10:00:00+01:00` |

Deux heures posent problème le jour d’un changement, et suivent la règle `"compatible"` de Temporal. Une heure que le passage à l’heure d’été saute (2 h 30 à Zurich le 29 mars, quand les horloges passent de 2 h à 3 h) avance de l’écart, à 3 h 30. Une heure que le retour à l’heure d’hiver répète (2 h 30 le 25 octobre existe deux fois) prend la première des deux, encore à l’heure d’été.

Une `value` écrite avec n’importe quel décalage — `Z`, `+05:30` — s’affiche à l’heure du fuseau et repart avec le décalage du fuseau. Quand `timeZone` est donné, le déclencheur nomme le fuseau (`UTC+1`, `EDT`), pour qu’un lecteur d’un autre pays sache de quel 10 h il s’agit.

`zonedTimeToInstant(date, time, timeZone)` et `toISOWithOffset(instant, timeZone)` sont exportées, pour un serveur ou un test qui a besoin de la même conversion.

## Exemples

### Suivre un signal

```ts
import { signal } from '@c9up/aurora'

const starts = signal('2026-03-28T10:00:00+01:00')

DateTimePicker({ timeZone: 'Europe/Zurich', value: starts, onValueChange: starts })
```

Sans `value`, le sélecteur garde le moment lui-même, en partant de `defaultValue`. `onValueChange` reçoit `''` tant qu’une moitié manque.

### Bornes, pas et secondes

```ts
DateTimePicker({
  name: 'starts',
  min: new Date(),
  step: 15,
  granularity: 'second',
  hourCycle: 24,
})
```

`min` et `max` sont des instants : les jours hors des bornes ne peuvent pas être choisis, et une heure hors des bornes pose `aria-invalid` sur le déclencheur. `step`, `granularity` et `hourCycle` vont au champ d’heure.

### Avec un Form

```ts
import { form } from '@c9up/aurora'

const meeting = form({ initial: { starts: '' }, validate, submit })
const starts = meeting.field('starts')

DateTimePicker({
  name: 'starts',
  timeZone: 'Europe/Zurich',
  value: () => starts.value(),
  onValueChange: (moment) => meeting.set('starts', moment),
  onOpenChange: (open) => { if (!open) starts.markTouched() },
  invalid: () => starts.touched() && starts.error() != null,
})
```

### Dans une autre langue

```ts
DateTimePicker({
  locale: 'fr-CH',
  placeholder: 'Choisir une date et une heure',
  labels: {
    dialog: 'Choisir une date et une heure',
    previousMonth: 'Mois précédent',
    nextMonth: 'Mois suivant',
    time: 'Heure',
    hour: 'Heures',
    minute: 'Minutes',
    empty: 'Vide',
  },
})
```

## Avant le script

Le serveur rend un `<input type="datetime-local">` natif avec les mêmes `id` et `name`, qui porte la valeur à l’heure du fuseau (`2026-03-29T10:00`) : un formulaire s’envoie donc avant que la page soit hydratée. Ce qu’il envoie est une heure murale **sans décalage** : un serveur qui reçoit `starts=2026-03-29T10:00` la lit dans le fuseau pour lequel il a rendu le champ. Une fois monté, le sélecteur prend sa place et garde ce qui y avait été saisi, décalage calculé.

## API

### DateTimePicker

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `id` | `string` | généré | Sur le déclencheur, et sur le champ natif avant le script. |
| `name` | `string` | — | Le `name` du champ caché. Sa valeur est en ISO 8601 avec décalage, ou vide. |
| `value` | `Reactive<string \| undefined>` | — | Le moment, quand vous le tenez : une chaîne que `Date` sait lire, `''` pour aucun. |
| `defaultValue` | `string` | — | Le moment de départ, quand le sélecteur le tient. |
| `timeZone` | `string` | celui du navigateur | Le fuseau IANA dans lequel se lisent le jour et l’heure. |
| `locale` | `string` | celle du navigateur | Le format du déclencheur, les noms du calendrier, l’ordre du champ d’heure. |
| `granularity` | `'minute' \| 'second'` | `'minute'` | `'second'` ajoute un segment des secondes. |
| `hourCycle` | `12 \| 24` | celle de la langue | Impose une horloge sur 12 ou 24 heures. |
| `step` | `number` | `1` | Minutes dont les flèches déplacent le segment des minutes. |
| `min` | `Date` | — | Moment le plus tôt. |
| `max` | `Date` | — | Moment le plus tard. |
| `placeholder` | `string` | `'Pick a date and time'` | Le texte du déclencheur tant que rien n’est choisi. |
| `captionLayout` | `'label' \| 'dropdown' \| 'dropdown-months' \| 'dropdown-years'` | `'label'` | Le titre du calendrier, ou des listes, comme dans le DatePicker. |
| `disabled` | `Reactive<boolean>` | `false` | Désactive le déclencheur. |
| `required` | `boolean` | `false` | `required` sur le champ natif avant le script. |
| `invalid` | `Reactive<boolean>` | `false` | Pose `aria-invalid` sur le déclencheur. |
| `describedBy` | `Reactive<string \| undefined>` | — | Ids de la description et de l’erreur. |
| `labelledBy` | `string` | trouvé par `<label for>` | Id de l’élément qui nomme le déclencheur. |
| `labels` | `Partial<DateTimePickerLabels>` | `{ dialog: 'Choose a date and time', time: 'Time', … }` | Le nom de la fenêtre, celui du champ d’heure, et les libellés du DatePicker et du TimeField. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la racine. |
| `onValueChange` | `(value: string) => void` | — | Le moment a changé : ISO 8601 avec décalage, ou `''`. |
| `onOpenChange` | `(open: boolean) => void` | — | La fenêtre s’est ouverte ou fermée. |

`DateTimePickerLabels` réunit `DatePickerLabels` et `TimeFieldLabels`, plus `time: string`, le nom affiché au-dessus du champ d’heure.

### Fonctions utilitaires

`zonedTimeToInstant(date: string, time: string, timeZone: string): Date | undefined` — l’instant que désignent un jour `YYYY-MM-DD` et une heure `HH:mm[:ss]` dans un fuseau. `toISOWithOffset(instant: Date, timeZone: string): string` — l’ISO 8601 avec le décalage du fuseau à cet instant. `localTimeZone(): string` — le fuseau du navigateur.

## Accessibilité

Le déclencheur est un `<button>` avec `aria-haspopup="dialog"`, `aria-expanded`, et `aria-controls` qui pointe sur la fenêtre tant qu’elle est ouverte. Il est nommé par le libellé du champ suivi du moment qu’il affiche (`aria-labelledby`) : un lecteur d’écran annonce « Début de la réunion, 28 mars 2026 à 10:00 ». La fenêtre est un `role="dialog"` nommé par `labels.dialog`, non modal : le focus peut en sortir, et en sortir la ferme. À l’intérieur, le champ d’heure est un groupe nommé par `labels.time`, avec les spinbuttons du [TimeField](/fr/nebula/components/time-field#accessibilite).

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> sur le déclencheur | Ouvre ou ferme la fenêtre. |
| <kbd>Tab</kbd> / <kbd>Maj</kbd>+<kbd>Tab</kbd> | Passe des flèches de mois à la grille puis aux segments de l’heure ; au-delà, le focus quitte la fenêtre, qui se ferme. |
| <kbd>Échap</kbd> | Ferme la fenêtre et rend le focus au déclencheur. |
| Dans le calendrier | Comme dans le [Calendar](/fr/nebula/components/calendar#accessibilite) ; <kbd>Entrée</kbd> choisit le jour. |
| Dans le champ d’heure | Comme dans le [TimeField](/fr/nebula/components/time-field#accessibilite). |

Le texte d’attente, le nom de la fenêtre et tous les libellés sont en anglais par défaut : `placeholder` et `labels` les remplacent — voir [langues](/fr/nebula/languages).
