# Collapsible

Un déclencheur qui montre et cache un panneau : « afficher plus », un bloc de réglages avancés, une liste qui se replie. Un [Accordion](/fr/nebula/components/accordion), c'est plusieurs de ceux-ci qui se connaissent ; un collapsible, c'en est un, tout seul.

Comme celui de Radix, le panneau fermé n'est pas montré : il porte `hidden`, que le serveur écrit aussi, si bien qu'il n'est ni peint, ni tabulable, ni lu. Sans classes d'animation, il s'ouvre et se ferme d'un coup. Avec elles, il s'anime comme celui de Radix : le panneau se mesure à chaque bascule, publie `--radix-collapsible-content-height` et `--radix-collapsible-content-width` par le CSSOM (une Content-Security-Policy stricte l'autorise, pas un attribut `style`), et reste affiché jusqu'à la fin de l'animation de fermeture. Un panneau ouvert au premier rendu s'affiche d'un coup, sans animation. [Trace](/fr/nebula/components/trace) s'en sert ainsi.

La racine et le déclencheur sont volontairement nus. Ils n'ont aucune classe à eux : ni mise en page, ni bordure, ni remplissage, ni anneau de focus. Leur allure dépend de l'endroit où ils se trouvent. Stylez-les avec `class`.

```sh
ream nebula:add collapsible
```

Molécule · `molecules/Collapsible.ts` · aucune dépendance

## Utilisation

<Demo name="collapsible" />

```ts
import { html, signal } from '@c9up/aurora'
import {
  buttonVariants,
  ChevronsUpDownIcon,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@c9up/nebula'

const open = signal(false)

Collapsible({
  open,
  onOpenChange: open,
  class: 'flex w-[350px] flex-col gap-2',
  children: () => html`
    <div class="flex items-center justify-between gap-4 px-4">
      <h4 class="text-sm font-semibold">Commande n° 4189</h4>
      ${CollapsibleTrigger({
        class: buttonVariants({ variant: 'ghost', size: 'icon', class: 'size-8' }),
        children: html`${ChevronsUpDownIcon()}<span class="sr-only">Afficher les détails</span>`,
      })}
    </div>
    <div class="flex items-center justify-between rounded-md border px-4 py-2 text-sm">
      <span class="text-muted-foreground">Statut</span>
      <span class="font-medium">Expédiée</span>
    </div>
    ${CollapsibleContent({
      class: 'flex flex-col gap-2',
      children: html`
        <div class="rounded-md border px-4 py-2 text-sm">
          <p class="font-medium">Adresse de livraison</p>
          <p class="text-muted-foreground">100 Market St, San Francisco</p>
        </div>
        <div class="rounded-md border px-4 py-2 text-sm">
          <p class="font-medium">Articles</p>
          <p class="text-muted-foreground">2 × casque Studio</p>
        </div>
      `,
    })}
  `,
})
```

Les pièces vont dans `() =>` : elles lisent l'état ouvert dans le contexte de `Collapsible` — voir [composition](/fr/nebula/composition).

## Exemples

### Ouvert au premier rendu

```ts
Collapsible({
  defaultOpen: true,
  children: () => html`
    ${CollapsibleTrigger({ children: 'Détail de la commande' })}
    ${CollapsibleContent({ children: 'Trois articles, expédiés ensemble.' })}
  `,
})
```

### Contrôlé

Passez `open` et c'est l'application qui détient l'état ; le déclencheur demande un changement par `onOpenChange`. Un signal fait les deux, si bien que le panneau peut s'ouvrir depuis n'importe où ailleurs dans la page :

```ts
import { signal } from '@c9up/aurora'
import { Button } from '@c9up/nebula'

const open = signal(false)

Collapsible({
  open,
  onOpenChange: open,
  children: () => html`
    ${CollapsibleTrigger({ children: 'Réglages avancés' })}
    ${CollapsibleContent({ children: 'Proxy, délais, nouvelles tentatives.' })}
  `,
})

Button({ variant: 'link', children: 'Afficher les réglages avancés', onClick: () => open(true) })
```

`open` l'emporte à chaque lecture tant qu'il vaut autre chose qu'`undefined` : une valeur qui n'arrive qu'après un chargement prend quand même la main. `onOpenChange` est appelé dans tous les cas, contrôlé ou non.

### Un déclencheur stylé

Le déclencheur accepte n'importe quelles classes ; `buttonVariants` lui donne l'allure d'un bouton et son anneau de focus :

```ts
import { ChevronsUpDownIcon, buttonVariants } from '@c9up/nebula'

Collapsible({
  class: 'flex flex-col gap-2',
  children: () => html`
    <div class="flex items-center justify-between">
      <h4 class="text-sm font-semibold">3 dépôts favoris</h4>
      ${CollapsibleTrigger({
        class: buttonVariants({ variant: 'ghost', size: 'icon', class: 'size-8' }),
        children: html`${ChevronsUpDownIcon()}<span class="sr-only">Déplier</span>`,
      })}
    </div>
    ${CollapsibleContent({ class: 'flex flex-col gap-2', children: html`
      <div class="rounded-md border px-4 py-2 text-sm">c9up/aurora</div>
      <div class="rounded-md border px-4 py-2 text-sm">c9up/nebula</div>
    ` })}
  `,
})
```

`class` sur `CollapsibleContent` atterrit sur le panneau lui-même : une mise en page comme `flex flex-col gap-2` s'applique aux enfants, et un panneau fermé n'en montre rien.

### Désactivé

```ts
Collapsible({
  disabled: () => !user.canSeeBilling(),
  children: () => html`
    ${CollapsibleTrigger({ children: 'Historique de facturation' })}
    ${CollapsibleContent({ children: 'Douze factures.' })}
  `,
})
```

Un collapsible désactivé garde l'état où il se trouve : le déclencheur est désactivé et un clic ne change rien.

## API

### Collapsible

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `open` | `Reactive<boolean>` | — | État contrôlé. Quand il vaut un booléen, il l'emporte sur l'état interne. |
| `defaultOpen` | `boolean` | `false` | État de départ quand il n'est pas contrôlé. |
| `disabled` | `Reactive<boolean>` | `false` | Désactive le déclencheur et refuse toute bascule. |
| `onOpenChange` | `(open: boolean) => void` | — | Appelé à chaque bascule, contrôlé ou non. |
| `class` | `Reactive<string>` | — | Les classes de la racine. Elle n'en a aucune à elle. |
| `children` | `Parts` | — | Le déclencheur et le contenu, construits en `() =>`. |
| `dataSlot` | `string` | `'collapsible'` | Le `data-slot` de la racine. Une pièce construite dessus, comme `TraceCollapsible`, le renomme. |

### CollapsibleTrigger

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le contenu du déclencheur. |
| `class` | `Reactive<string>` | — | Les classes du bouton. Il n'en a aucune à lui. |
| `dataSlot` | `string` | `'collapsible-trigger'` | Le `data-slot` du bouton. |

### CollapsibleContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le contenu du panneau. |
| `class` | `Reactive<string>` | — | Les classes du panneau. Il n'en a aucune à lui. |
| `dataSlot` | `string` | `'collapsible-content'` | Le `data-slot` du panneau. |

Pour animer le panneau, donnez-lui les keyframes `accordion-down` et `accordion-up` de la feuille de style de nebula, comme le fait Trace : `overflow-hidden [--radix-accordion-content-height:var(--radix-collapsible-content-height)] data-open:animate-accordion-down data-closed:animate-accordion-up`.

## Accessibilité

Le déclencheur est un `<button>` natif avec `aria-expanded` et `aria-controls` qui pointe vers le panneau ; le panneau ne prend aucun rôle à lui, comme celui de Radix. Un panneau fermé est `hidden` : hors de l'ordre de tabulation et de l'arbre d'accessibilité. `data-state="open"` ou `"closed"` est posé sur la racine, le déclencheur et le panneau.

Le déclencheur ne dessine aucun anneau de focus à lui : laissé sans style, il montre le contour du navigateur. Donnez-lui un anneau par `class`, comme le fait `buttonVariants` dans l'exemple plus haut.

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Ouvre ou ferme le panneau (le clic du bouton natif). |
