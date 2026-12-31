# Badge

Un petit marqueur d'état ou de compte : dix variantes, une taille, un point facultatif, des icônes à la taille du texte. Les variantes sont exportées en plus du composant, pour la même raison que celles de [Button](/fr/nebula/components/button) : un badge est souvent un lien vers ce qu'il compte, et une ancre a besoin des classes sans l'élément.

```sh
ream nebula:add badge
```

Atome · `atoms/Badge.ts` · aucune dépendance

## Utilisation

<Demo name="badge" />

```ts
import { html } from '@c9up/aurora'
import { Badge } from '@c9up/nebula'

html`<div class="flex w-full flex-wrap justify-center gap-2">
  ${Badge({ children: 'Badge' })}
  ${Badge({ variant: 'secondary', children: 'Secondaire' })}
  ${Badge({ variant: 'destructive', children: 'Destructif' })}
  ${Badge({ variant: 'outline', children: 'Contour' })}
</div>`
```

## Exemples

### Variantes

```ts
Badge({ children: 'Actif' })                              // default
Badge({ variant: 'secondary', children: 'Brouillon' })
Badge({ variant: 'destructive', children: 'En retard' })
Badge({ variant: 'outline', children: 'v2.4' })
Badge({ variant: 'ghost', children: 'Archivé' })
Badge({ variant: 'link', children: 'Journal des versions' })
```

### Tons d'état

`success`, `warning`, `info` et `neutral` disent un état ; `destructive` reste le ton de l'échec. Avec `dot`, une marque est dessinée avant le texte, avec une forme propre à chaque ton.

<Demo name="badge-tones" />

```ts
Badge({ variant: 'success', dot: true, children: 'Déployé' })
Badge({ variant: 'warning', dot: true, children: 'Expire bientôt' })
Badge({ variant: 'info', dot: true, children: 'En relecture' })
Badge({ variant: 'neutral', dot: true, children: 'Archivé' })
Badge({ variant: 'destructive', dot: true, children: 'Échec' })
```

`dot` peut suivre un signal, comme `variant`. Écrivez toujours l'état dans le texte : un badge avec un point et sans mot n'est pas prévu.

### Avec une icône

Un SVG placé dans le badge fait 12 px et ne capte pas le pointeur. Une icône créée avec `placement: 'inline-start'` ou `'inline-end'` resserre le remplissage de son côté.

```ts
import { html } from '@c9up/aurora'
import { Badge, CheckIcon } from '@c9up/nebula'

Badge({ variant: 'secondary', children: html`${CheckIcon({ placement: 'inline-start' })} Vérifié` })
```

### Un compte qui suit un signal

`children` prend un accesseur, `variant` aussi :

```ts
Badge({
  variant: () => (unread() > 0 ? 'default' : 'outline'),
  children: () => `${unread()} non lus`,
})
```

### Un badge qui est un lien

Il n'y a pas d'`asChild`. Posez les variantes vous-même sur l'ancre — la couleur de survol est écrite pour un `<a>` et ne s'applique qu'à lui :

```ts
import { html } from '@c9up/aurora'
import { badgeVariants } from '@c9up/nebula'

html`<a href="/inbox" class="${badgeVariants({ variant: 'secondary' })}">3 non lus</a>`
```

## API

### Badge

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Du texte, une icône, ou les deux. |
| `variant` | `Reactive<'default' \| 'secondary' \| 'destructive' \| 'outline' \| 'ghost' \| 'link' \| 'success' \| 'warning' \| 'info' \| 'neutral'>` | `'default'` | L'allure. |
| `dot` | `Reactive<boolean>` | `false` | Une marque avant le texte, dont la forme suit la variante. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier : une utilitaire en conflit l'emporte. |

Le badge porte `data-variant`, et la marque `data-slot="badge-dot"`.

### badgeVariants

`badgeVariants({ variant?, class? }): string` — la liste de classes que porterait un `Badge`, pour un élément qui doit en avoir l'air sans en être un. `BadgeVariants` est cet argument sans `class` : `{ variant? }`.

## Accessibilité

Le point est caché aux lecteurs d'écran. Sa forme distingue les tons sans la couleur :

| Variante | Forme du point |
|---|---|
| `success` | Disque |
| `warning` | Losange |
| `info` | Anneau |
| `neutral` | Tiret |
| `destructive` | Carré |
| Les autres | Disque |

La forme ne remplace pas les mots : l'état s'écrit toujours dans le texte.

Un `<span>` sans rôle : il est lu comme le texte qu'il contient, là où il se trouve. Une couleur ne dit rien à un lecteur d'écran, ce sont donc les mots qui portent le sens — `"En retard"`, pas un point rouge. Un compte est plus clair avec son nom (`"3 non lus"`, pas `"3"`). Sur une ancre faite avec `badgeVariants`, l'anneau de focus est dessiné sur `:focus-visible`, et `aria-invalid` le dessine dans la couleur destructive.
