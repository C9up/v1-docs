# Marker

Une annotation dans un flux de contenu — « Hier », « 3 non lus », « Ada a rejoint la conversation », « Contexte tronqué ». Une ligne qui parle *de* la conversation plutôt qu'elle n'en fait partie : une icône et son texte en début de ligne, ou, avec `variant: 'separator'`, un libellé centré entre deux filets.

Son rôle dépend de ce qu'il dit. Un simple filet entre deux jours est de la structure, un `separator` ; un libellé comme « Contexte tronqué » est une information dont le lecteur a besoin, un `status`, et se perdrait s'il était annoncé comme une simple frontière. Les filets de part et d'autre sont des `<span>` avec un fond, pas un `<hr>` : un filet horizontal ne peut pas encadrer un libellé sans positionnement absolu et sans un fond assorti à ce qu'il y a derrière, ce qui casse dès que la surface change.

```sh
ream nebula:add marker
```

Atome · `atoms/Marker.ts` · aucune dépendance

## Utilisation

<Demo name="marker" />

```ts
import { html } from '@c9up/aurora'
import { GitBranchIcon, Marker, SearchIcon, Spinner } from '@c9up/nebula'

html`<div class="flex w-full max-w-sm flex-col gap-8 py-12">
  ${Marker({ icon: GitBranchIcon(), label: 'Passé sur une nouvelle branche' })}
  ${Marker({ icon: Spinner({}), label: html`<span class="shimmer">Réflexion...</span>` })}
  ${Marker({ variant: 'separator', label: 'Conversation compactée' })}
  ${Marker({ icon: SearchIcon(), label: '4 fichiers explorés' })}
</div>`
```

## Exemples

### Un simple filet

```ts
Marker()
```

Sans `label`, le marqueur est un filet sur toute la largeur et un `separator`.

### Variantes et icône

```ts
import { CheckIcon, Marker } from '@c9up/nebula'

Marker({ label: '3 non lus' })                                             // default
Marker({ variant: 'muted', label: 'Ada a rejoint la conversation' })
Marker({ variant: 'destructive', label: 'Contexte tronqué' })
Marker({ icon: CheckIcon(), label: 'Marqué comme résolu' })
```

Un SVG passé en `icon` fait 16 px, sauf s'il porte sa propre classe `size-*`.

### Avec filets, centré

```ts
Marker({ variant: 'muted', label: 'Modifié', rules: true, align: 'center' })
```

`rules: true` dessine une ligne de chaque côté du libellé, pour un marqueur qui prend aussi une couleur ; `align: 'center'` le centre. `variant: 'separator'` fait les deux avec ses propres lignes.

### Le balisage de shadcn, en parties

Les exemples de shadcn s'écrivent avec les mêmes parties, sauf celui qui utilise `asChild`, plus bas :

```ts
import { html } from '@c9up/aurora'
import { GitBranchIcon, Marker, MarkerContent, MarkerIcon } from '@c9up/nebula'

Marker({
  children: html`${MarkerIcon({ children: GitBranchIcon() })}${MarkerContent({ children: 'Passé sur une nouvelle branche' })}`,
})

Marker({ variant: 'separator', children: MarkerContent({ children: 'Conversation compactée' }) })
```

`icon` et `label` restent : ils construisent les deux mêmes parties.

### En lien ou en bouton

`marker-link-button` de shadcn passe `asChild`, que nebula n'a nulle part. Écrivez l'élément vous-même et donnez-lui `markerVariants`, avec les deux parties dedans : le lien ou le bouton est alors le marker. Il ne porte pas de rôle propre, étant déjà un lien ou un bouton.

<Demo name="marker-link-button" />

```ts
import { html } from '@c9up/aurora'
import { GitBranchIcon, MarkerContent, MarkerIcon, RefreshCcwIcon, markerVariants, sonnerToast } from '@c9up/nebula'

html`
  <a href="#links-and-buttons" data-slot="marker" class="${markerVariants()}">
    ${MarkerIcon({ children: GitBranchIcon() })}${MarkerContent({ children: 'Voir la pull request' })}
  </a>
  <button
    type="button"
    data-slot="marker"
    class="${markerVariants({ class: 'transition-colors hover:text-foreground' })}"
    @click="${() => sonnerToast('Vous avez cliqué sur le bouton d’annulation')}"
  >
    ${MarkerIcon({ children: RefreshCcwIcon() })}${MarkerContent({ children: 'Annuler ce changement' })}
  </button>
`
```

### Entre les tours

```ts
import { html } from '@c9up/aurora'
import { Marker, Message } from '@c9up/nebula'

html`
  ${Message({ author: 'Ada', children: 'À demain.' })}
  ${Marker({ variant: 'separator', label: "Aujourd'hui" })}
  ${Message({ author: 'Ada', children: 'Bonjour !' })}
`
```

## API

### Marker

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `label` | `Child` | — | L'annotation. À omettre pour un simple filet. |
| `icon` | `Child` | — | Dessinée avant le libellé. Affichée seulement avec un `label`. |
| `children` | `Slot` | — | Les parties, `MarkerIcon` et `MarkerContent`, à la place de `label` et `icon`. Le marqueur compte alors comme pourvu d'un libellé. |
| `variant` | `Reactive<'default' \| 'muted' \| 'destructive' \| 'separator' \| 'border'>` | `'default'` | Une couleur : texte atténué, texte plus pâle, ou couleur destructive. Ou une mise en page : `'separator'` dessine les filets en pseudo-éléments, `'border'` souligne le marqueur. Une mise en page apporte ses propres lignes : `rules` n'a alors aucun effet. |
| `align` | `Reactive<'center' \| 'start'>` | `'start'` | La place du libellé. |
| `rules` | `boolean` | `false` avec un `label`, `true` sans | Dessine un filet de chaque côté du libellé. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier : une utilitaire en conflit l'emporte. |
| `role` | `'status' \| 'separator' \| 'none'` | `'status'` avec du texte, sinon `'separator'` | `'none'` quand ce qui contient le marqueur dit déjà ce que c'est, comme un titre. |
| `contentClass` | `Reactive<string>` | — | Sur le `MarkerContent` qui tient `label`. |
| `dataSlot` | `string` | `'marker'` | Le `data-slot`. Un composant construit sur le marqueur le renomme. |

`label`, `icon` et `rules` sont lus une seule fois, à la construction — un marqueur dont le texte change est reconstruit par la liste où il vit.

### MarkerIcon, MarkerContent

Les parties, telles que shadcn les écrit : `MarkerIcon` est la boîte du glyphe, `aria-hidden`, `MarkerContent` le texte, centré entre les filets d'un marqueur `separator`. Chacune prend `children?: Slot`, `class?: Reactive<string>` et `dataSlot?: string`.

```ts
Marker({ children: html`${MarkerIcon({ children: BookmarkIcon() })}${MarkerContent({ children: 'Enregistré' })}` })
```

### markerVariants

`markerVariants({ variant?, align?, class? }): string` — la liste de classes que porte un `Marker`.

## Accessibilité

Avec un `label`, le marqueur est `role="status"` ; sans, il est `role="separator"`. `status` est une région live polie, mais une région insérée avec son texte déjà dedans n'est pas annoncée par tous les lecteurs d'écran. Un marqueur qui apparaît plus tard — « Ada a rejoint la conversation » — est annoncé de façon fiable dans un [MessageScroller](/fr/nebula/components/message-scroller), dont le fil annonce ce qu'on y ajoute. Les filets sont `aria-hidden`. Un marqueur n'est pas interactif et ne gère aucune touche.
