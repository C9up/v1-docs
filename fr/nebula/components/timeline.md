# Timeline

Des événements datés le long d'un fil : un nœud par événement, son heure à côté, un titre par jour, et le contenu de votre choix sous chaque titre. Pour un registre, l'historique d'une commande, le suivi d'un ticket. Pour des étapes à franchir, voir [Stepper](/fr/nebula/components/stepper).

```sh
ream nebula:add timeline
```

Molécule · `molecules/Timeline.ts` · [marker](/fr/nebula/components/marker)

Les parties et leurs noms sont ceux de la timeline d'origin-ui, avec `TimelineTime` pour son `TimelineDate` et `TimelineGroup` pour un jour. Aucun script n'est nécessaire : la page du serveur est déjà la bonne.

## Utilisation

<Demo name="timeline" />

```ts
import { html } from '@c9up/aurora'
import {
  Timeline,
  TimelineContent,
  TimelineGroup,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
  TimelineTime,
  TimelineTitle,
} from '@c9up/nebula'

Timeline({
  label: 'Registre',
  children: TimelineGroup({
    label: 'Aujourd’hui',
    children: html`
      ${TimelineItem({
        state: 'current',
        children: html`
          ${TimelineIndicator()}
          ${TimelineSeparator()}
          ${TimelineHeader({
            children: html`
              ${TimelineTitle({ children: 'Ada répare la pompe' })}
              ${TimelineTime({ dateTime: '2026-12-20T09:12', children: '09:12' })}
            `,
          })}
          ${TimelineContent({ children: 'Vanne remplacée.' })}
        `,
      })}
    `,
  }),
})
```

Placez `TimelineIndicator`, `TimelineSeparator` et les autres parties directement dans leur `TimelineItem` : la mise en page et le fil en dépendent. Le titre et l'heure vont dans un `TimelineHeader`. Laissez une espace ou un retour à la ligne entre deux parties écrites côte à côte.

Une timeline sans jours est une liste d'items :

```ts
Timeline({ children: html`${TimelineItem({ … })}${TimelineItem({ … })}` })
```

## Exemples

### Les états

`state` est écrit dans le `data-state` de l'item : `completed` (par défaut), `current`, `upcoming` ou `muted`. Chacun donne au nœud sa propre forme : un point plein, un point cerclé, un cercle en pointillés, un petit point. Passez un accesseur pour le faire changer.

```ts
const state = signal<TimelineState>('upcoming')

TimelineItem({ state, children: … })
```

Habillez à partir de cet état, sans classe conditionnelle :

```ts
TimelineContent({ class: 'group-data-[state=muted]/timeline-item:line-through', children: … })
```

### Une icône ou un avatar comme nœud

```ts
TimelineIndicator({ children: CheckIcon() })
TimelineIndicator({ children: Avatar({ children: () => AvatarFallback({ children: 'AD' }) }) })
```

Le nœud est masqué aux lecteurs d'écran : nommez l'auteur dans le titre.

### L'heure sous le titre, à l'horizontale

```ts
Timeline({ timePosition: 'below', children: … })
Timeline({ orientation: 'horizontal', children: … })
```

À la verticale, les heures occupent une seule colonne, aussi large que la plus longue, d'un jour à l'autre. À l'horizontale, `left` met l'heure au-dessus du fil, chaque événement fait `w-48` de large (à changer par `class`) et la rangée défile quand elle ne tient pas. À l'horizontale, l'heure doit rester dans son en-tête ou son item, ni l'un ni l'autre positionné.

## API

### Timeline

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `orientation` | `Reactive<'vertical' \| 'horizontal'>` | `'vertical'` | Une colonne ou une rangée. |
| `timePosition` | `Reactive<'left' \| 'below'>` | `'left'` | L'heure à côté du fil, ou sous le titre. |
| `label` | `Reactive<string>` | — | Nomme la liste. |
| `class` | `Reactive<string>` | — | Fusionnée à ses classes. |
| `children` | `Child` | — | Des groupes ou des items. |

### TimelineGroup

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `label` | `Child` | — | Le titre du jour, dessiné par un `Marker`. |
| `level` | `number` | `2` | Le niveau de ce titre. |
| `class` | `Reactive<string>` | — | Fusionnée à ses classes. |
| `children` | `Child` | — | Les items du jour. |

### TimelineItem

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `state` | `Reactive<'completed' \| 'current' \| 'upcoming' \| 'muted'>` | `'completed'` | Écrit dans `data-state`. |
| `stateLabel` | `Reactive<string>` | `"Upcoming"` si à venir, sinon rien | Lu avant l'événement par un lecteur d'écran. |
| `class` | `Reactive<string>` | — | Fusionnée à ses classes. |
| `children` | `Child` | — | Ses parties. |

### Autres parties

| Partie | Élément | Props |
|---|---|---|
| `TimelineIndicator` | le nœud | `children` (une icône, un avatar ; un point sinon), `class` |
| `TimelineSeparator` | le fil jusqu'au nœud suivant | `class` |
| `TimelineHeader` | `div` | `children`, `class` |
| `TimelineTitle` | `h3` | `level` (un autre niveau de titre), `children`, `class` |
| `TimelineTime` | `time`, chiffres tabulaires | `dateTime` (obligatoire, l'attribut `datetime`), `children`, `class` |
| `TimelineContent` | `div` | `children`, `class` |

## Accessibilité

Une timeline est une liste ordonnée. Avec des jours, chaque jour en est un élément, qui contient un titre et sa propre liste, nommée par ce titre. L'heure est un `<time datetime>`. L'événement en cours porte `aria-current="true"` ; un événement à venir est précédé de « Upcoming », à traduire par `stateLabel`. L'état `muted` n'a pas de mot à lui : donnez-lui un `stateLabel` si le texte ne le dit pas déjà. Le fil et les nœuds sont masqués au lecteur. Une timeline n'est pas interactive et ne gère aucune touche.
