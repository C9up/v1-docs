# TimeField

Une heure de la journée, saisie segment par segment : heures, minutes, et au besoin secondes et AM/PM. shadcn n’en a pas ; le composant suit le `TimeField` de React Aria et le clavier de l’`<input type=time>` natif, sans l’apparence du contrôle natif, qui change d’un navigateur à l’autre et ne se laisse pas styliser.

Les segments suivent l’ordre et les séparateurs de la langue, lus dans `Intl.DateTimeFormat` : `14:05` en français, `2:05 PM` en anglais américain, `오후 2:05` en coréen, où AM/PM vient en premier. `hourCycle` impose une horloge sur 12 ou 24 heures, quoi que dise la langue. Quel que soit l’affichage, la valeur est `HH:mm` (ou `HH:mm:ss`) sur 24 heures, ce qu’attendent un serveur comme `<input type=time>`, et un champ caché la porte.

```sh
ream nebula:add time-field
```

Molécule · `molecules/TimeField.ts` · [Input](/fr/nebula/components/input)

## Utilisation

<Demo name="time-field" :min-height="220" />

```ts
import { Field, FieldLabel, fieldIds, TimeField } from '@c9up/nebula'

const ids = fieldIds()

Field({
  ids,
  children: () => html`
    ${FieldLabel({ children: 'Ouverture' })}
    ${TimeField({ id: ids.control, name: 'opens', locale: 'fr-CH', describedBy: ids.describedBy })}
  `,
})
```

Dans un `<form>`, cela envoie `opens=09:30`, ou `opens=` tant qu’un segment est vide.

## Exemples

### Suivre un signal

```ts
import { signal } from '@c9up/aurora'

const opens = signal('09:30')

TimeField({ value: opens, onValueChange: opens })
```

Sans `value`, le champ garde l’heure lui-même, en partant de `defaultValue`. `onValueChange` reçoit `""` dès qu’un segment est vidé, puis l’heure complète une fois tous les segments remplis. Une valeur égale à la dernière transmise ne touche pas aux segments : renvoyer `""` n’efface donc pas les heures que l’utilisateur a gardées.

### Pas et bornes

```ts
TimeField({ name: 'slot', min: '08:00', max: '18:00', step: 15 })
```

`step` est en minutes : les flèches déplacent le segment des minutes de ce pas. `min` et `max` n’arrêtent pas les flèches — une heure peut dépasser une borne en chemin vers une heure valide — mais une heure hors des bornes pose `aria-invalid`, comme le ferait la validité du champ natif. Avant le script, les trois vont au champ natif.

### Secondes, et horloge imposée

```ts
TimeField({ name: 'alarm', granularity: 'second', hourCycle: 12 })
```

Sur 12 heures, AM/PM est un segment comme les autres : <kbd>A</kbd> ou <kbd>P</kbd> (ou la première lettre des mots de la langue) le choisit, les flèches l’inversent, et la valeur reste vide tant qu’il n’est pas renseigné.

### Avec un Form

```ts
import { form } from '@c9up/aurora'

const booking = form({ initial: { at: '' }, validate, submit })
const at = booking.field('at')

TimeField({
  name: 'at',
  value: () => at.value(),
  onValueChange: (time) => booking.set('at', time),
  onBlur: () => at.markTouched(),
  invalid: () => at.touched() && at.error() != null,
})
```

`onBlur` se déclenche quand le focus quitte le champ entier, pas quand il passe d’un segment au suivant.

### Dans une autre langue

```ts
TimeField({
  locale: 'fr-CH',
  labels: { hour: 'Heures', minute: 'Minutes', second: 'Secondes', dayPeriod: 'Matin ou après-midi', empty: 'Vide' },
})
```

## Avant le script

Le serveur rend un `<input type="time">` natif avec les mêmes `id`, `name`, `value`, `min`, `max` et `step` (en secondes cette fois) : un formulaire envoie donc une heure avant que la page soit hydratée, ou si son script ne se charge jamais. Une fois monté, le composant met ses segments à la place et garde ce qui y avait été saisi ; si le focus s’y trouvait, il passe au premier segment. Un champ contrôlé (`value` fourni) garde la valeur de l'app : l'heure saisie avant le script est signalée par `onValueChange`, et n'est affichée que si l'app la reprend comme valeur.

## API

### TimeField

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `id` | `string` | généré | Sur le premier segment, et sur le champ natif avant le script. Dans un `Field`, passez `ids.control`. |
| `name` | `string` | — | Le `name` du champ caché. Sa valeur est `HH:mm[:ss]`, ou vide. |
| `value` | `Reactive<string \| undefined>` | — | L’heure, quand vous la tenez : `HH:mm` ou `HH:mm:ss`, `''` pour aucune. |
| `defaultValue` | `string` | — | L’heure de départ, quand le champ la tient. |
| `granularity` | `'minute' \| 'second'` | `'minute'` | `'second'` ajoute un segment des secondes. |
| `hourCycle` | `12 \| 24` | celle de la langue | Impose une horloge sur 12 ou 24 heures. |
| `locale` | `string` | celle du navigateur | L’ordre des segments, les séparateurs et les mots AM/PM. |
| `min` | `string` | — | Heure la plus tôt, `HH:mm[:ss]`. Plus tôt rend le champ invalide. |
| `max` | `string` | — | Heure la plus tard, `HH:mm[:ss]`. Plus tard rend le champ invalide. |
| `step` | `number` | `1` | Minutes dont les flèches déplacent le segment des minutes, de 1 à 59. |
| `disabled` | `Reactive<boolean>` | `false` | Désactive tous les segments. |
| `readonly` | `Reactive<boolean>` | `false` | Les segments se lisent et prennent le focus, sans changer. |
| `required` | `boolean` | `false` | `aria-required` sur les segments, `required` sur le champ natif. |
| `invalid` | `Reactive<boolean>` | `false` | Pose `aria-invalid`, dont dépendent la bordure et l’anneau. |
| `describedBy` | `Reactive<string \| undefined>` | — | Ids de la description et de l’erreur. Dans un `Field`, passez `ids.describedBy`. |
| `label` | `string` | — | Le nom accessible du groupe, quand rien d’autre ne le nomme. |
| `labelledBy` | `string` | trouvé par `<label for>` | Id de l’élément qui nomme le groupe. |
| `labels` | `Partial<TimeFieldLabels>` | `{ hour: 'Hour', minute: 'Minute', second: 'Second', dayPeriod: 'AM/PM', empty: 'Empty' }` | Les noms des segments, et ce qu’entend un lecteur d’écran pour un segment vide. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la racine. |
| `onValueChange` | `(value: string) => void` | — | L’heure a changé : `HH:mm[:ss]`, ou `''` dès qu’un segment est vidé. |
| `onBlur` | `(event: FocusEvent) => void` | — | Le focus a quitté le champ entier. |

### Fonctions utilitaires

`parseTime(text: string): TimeOfDay | undefined` lit `H:mm`, `HH:mm` ou `HH:mm:ss` en `{ hours, minutes, seconds }`. `formatTime(time: TimeOfDay, withSeconds: boolean): string` la réécrit sur 24 heures. `localeHourCycle(locale?: string): 12 | 24` donne l’horloge de la langue.

## Accessibilité

Les segments sont dans un `role="group"` nommé par le libellé du champ : un `<label for>` qui pointe sur l’`id` du champ est retrouvé au montage et devient l’`aria-labelledby` du groupe — un clic dessus donne le focus au premier segment, qui porte cet `id`. Chaque segment est un `<input>` avec `role="spinbutton"`, son propre nom (`labels.hour`…), `aria-valuemin`, `aria-valuemax`, `aria-valuenow` et un `aria-valuetext` (`labels.empty` s’il est vide), ainsi que `inputmode="numeric"` pour qu’un téléphone ouvre son pavé numérique. Les séparateurs sont du texte masqué aux lecteurs d’écran, pour que le groupe se lise comme une seule heure. `describedBy` et `invalid` vont sur chaque segment.

| Touche | Action |
|---|---|
| <kbd>Tab</kbd> / <kbd>Maj</kbd>+<kbd>Tab</kbd> | Parcourt les segments, puis sort du champ. |
| <kbd>←</kbd> / <kbd>→</kbd> | Segment précédent ou suivant. |
| <kbd>↑</kbd> / <kbd>↓</kbd> | Fait varier le segment, en bouclant ; les minutes de `step` en `step`. Un segment vide part de sa première valeur, ou de sa dernière en descendant. |
| <kbd>Début</kbd> / <kbd>Fin</kbd> | La plus petite ou la plus grande valeur du segment. |
| Chiffres | Remplissent le segment et passent au suivant dès qu’aucun autre chiffre ne peut suivre : <kbd>1</kbd> <kbd>4</kbd> donne 14, <kbd>3</kbd> donne 03 tout de suite. |
| <kbd>A</kbd> / <kbd>P</kbd> | Choisit AM ou PM dans ce segment (ou la première lettre des mots de la langue). |
| <kbd>Retour arrière</kbd> / <kbd>Suppr</kbd> | Vide le segment ; dans un segment vide, revient au précédent. |
| Coller | Une heure entière (`17:45`) collée dans n’importe quel segment les remplit tous. |

Les noms des segments et le mot pour un segment vide sont en anglais par défaut : `labels` les remplace — voir [langues](/fr/nebula/languages).
