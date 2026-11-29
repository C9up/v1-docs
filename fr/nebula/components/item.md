# Item

Une rangée dans une liste de choses : un emplacement de média en tête, un titre et une description, des actions en fin. Les lignes de réglages, les résultats de recherche, les membres d'une équipe et les fichiers d'une liste d'envoi ont tous cette forme, et construire chacune à la main est la façon dont un même produit finit avec quatre rythmes verticaux différents.

`ItemContent` est `min-w-0` : il se réduit à la place qui reste, un long titre est coupé à une ligne et une description à deux, au lieu de pousser les actions hors de la rangée — le bug le plus courant d'une rangée flex faite à la main. Toutes les parties sauf `Item` sont de simples `<div>` stylés : elles s'imbriquent comme des valeurs, sans `() =>`.

```sh
ream nebula:add item
```

Molécule · `molecules/Item.ts` · aucune dépendance

## Utilisation

<Demo name="item" />

```ts
import { html } from '@c9up/aurora'
import {
  BadgeCheckIcon,
  Button,
  ChevronRightIcon,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@c9up/nebula'

html`<div class="flex w-full max-w-md flex-col gap-6">
  ${Item({
    variant: 'outline',
    children: html`
      ${ItemContent({
        children: html`
          ${ItemTitle({ children: 'Élément simple' })}
          ${ItemDescription({ children: 'Un élément simple, avec un titre et une description.' })}
        `,
      })}
      ${ItemActions({ children: Button({ variant: 'outline', size: 'sm', children: 'Action' }) })}
    `,
  })}
  ${Item({
    variant: 'outline',
    size: 'sm',
    href: '#',
    children: html`
      ${ItemMedia({ children: BadgeCheckIcon({ class: 'size-5' }) })}
      ${ItemContent({ children: ItemTitle({ children: 'Votre profil a été vérifié.' }) })}
      ${ItemActions({ children: ChevronRightIcon({ class: 'size-4' }) })}
    `,
  })}
</div>`
```

## Exemples

### Variantes et tailles

```ts
Item({ children: 'Ni bordure ni fond' })                    // default
Item({ variant: 'outline', children: 'Une bordure à elle' })
Item({ variant: 'muted', children: 'Un fond teinté' })
Item({ size: 'sm', children: 'Une image plus petite, des rangées plus proches' })
Item({ size: 'xs', children: 'Marges resserrées, description plus petite' })
```

### Média

`ItemMedia` contient une icône, un avatar ou une vignette, et ne rétrécit jamais. Avec `variant: 'icon'`, une icône fait 16 px, sauf si elle porte sa propre classe `size-*`. Les icônes de nebula n'ont pas de taille à elles : une icône dans la variante par défaut a besoin d'une classe `size-*` :

```ts
import { Avatar, AvatarFallback, AvatarImage, ItemMedia, SearchIcon } from '@c9up/nebula'

Item({
  variant: 'outline',
  size: 'sm',
  children: html`
    ${ItemMedia({ variant: 'icon', children: SearchIcon() })}
    ${ItemContent({ children: ItemTitle({ children: 'Recherche enregistrée : factures ouvertes' }) })}
  `,
})

Item({
  children: html`
    ${ItemMedia({ children: Avatar({ children: () => html`
      ${AvatarImage({ src: user.avatarUrl, alt: user.name })}
      ${AvatarFallback({ children: user.initials })}
    ` }) })}
    ${ItemContent({ children: html`
      ${ItemTitle({ children: user.name })}
      ${ItemDescription({ children: user.email })}
    ` })}
  `,
})
```

L'[Avatar](/fr/nebula/components/avatar) prend ses parties dans un thunk parce qu'il fournit un contexte ; les parties d'Item autour de lui, non.

### Une liste qui suit un signal

`ItemGroup` empile les rangées ; `ItemSeparator` trace le filet entre deux d'entre elles. Son `children` est un accesseur : la liste suit `people`.

```ts
import { ItemGroup, ItemSeparator } from '@c9up/nebula'

ItemGroup({
  children: () => people().map((person, index) => html`
    ${index > 0 ? ItemSeparator() : null}
    ${Item({ children: html`
      ${ItemContent({ children: html`
        ${ItemTitle({ children: person.name })}
        ${ItemDescription({ children: person.role })}
      ` })}
      ${ItemActions({ children: Button({ variant: 'ghost', size: 'sm', children: 'Retirer', onClick: () => remove(person.id) }) })}
    ` })}
  `),
})
```

### Une rangée qui est un lien

Donnez `href` et la rangée est rendue comme un `<a>`, comme l'`asChild` de shadcn autour d'un lien : les variantes portent déjà un fond au survol et un anneau de focus prévus pour ce cas :

```ts
import { ChevronRightIcon, Item, ItemActions, ItemContent, ItemTitle } from '@c9up/nebula'

Item({
  variant: 'outline',
  size: 'sm',
  href: '/settings/billing',
  children: html`
    ${ItemContent({ children: ItemTitle({ children: 'Facturation' }) })}
    ${ItemActions({ children: ChevronRightIcon({ class: 'size-4' }) })}
  `,
})
```

## API

### Item

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les parties : média, contenu, actions. |
| `variant` | `Reactive<ItemVariants['variant']>` | `'default'` | `'default'` (transparente), `'outline'` (bordée) ou `'muted'` (teintée). |
| `size` | `Reactive<ItemVariants['size']>` | `'default'` | `'default'`, `'sm'` ou `'xs'`. `'sm'` garde les marges et réduit l'image à 32 px ; `'xs'` est la plus serrée et réduit aussi la description, et l'image à 24 px. Dans un `ItemGroup`, les rangées plus petites sont plus proches. Écrite dans `data-size`. |
| `href` | `string` | — | Rend la rangée comme un `<a>` vers cette adresse. |
| `id` | `string` | — | L'`id` de l'élément. |
| `role` | `string` | — | Le rôle de la rangée, quand elle est plus qu'une boîte : `'alert'` pour une question qui interrompt, `'listitem'` dans un `role="list"`. |
| `label` | `Reactive<string \| undefined>` | — | Pose `aria-label`. |
| `labelledBy` | `Reactive<string \| undefined>` | — | Pose `aria-labelledby` : l'id de ce qui nomme la rangée. |
| `describedBy` | `Reactive<string \| undefined>` | — | Pose `aria-describedby`. |
| `live` | `Reactive<'polite' \| 'assertive' \| 'off' \| undefined>` | — | Pose `aria-live`, pour une rangée dont le contenu change pendant la lecture. |
| `dataSlot` | `string` | `'item'` | Le `data-slot`. Un composant construit sur la rangée le renomme. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier : une utilitaire en conflit l'emporte. |

### ItemGroup

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les rangées, empilées en colonne. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |
| `id` | `string` | — | L'`id` de l'élément. |

### ItemMedia

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Une icône, un avatar ou une image, en tête de rangée. |
| `variant` | `'default' \| 'icon' \| 'image'` | `'default'` | `'icon'` met une icône à 16 px ; `'image'` recadre une image en carré, à la taille de l'item. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |
| `id` | `string` | — | L'`id` de l'élément. |

### ItemContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le titre et la description. Prend la largeur libre ; un second `ItemContent` dans la même rangée garde sa propre taille. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |
| `id` | `string` | — | L'`id` de l'élément. |

### ItemTitle

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le nom de la rangée, en graisse moyenne, coupé à une ligne ; une icône ou un badge peut se placer à côté. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |
| `id` | `string` | — | L'`id` de l'élément. |

### ItemDescription

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Une ligne atténuée sous le titre, limitée à deux lignes. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |
| `id` | `string` | — | L'`id` de l'élément. |

### ItemActions

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Des boutons ou une icône, en fin de rangée. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |
| `id` | `string` | — | L'`id` de l'élément. |

### ItemHeader, ItemFooter

Des rangées pleine largeur au-dessus et en dessous du média et du contenu, avec leurs extrémités écartées. Les deux prennent `children?: Slot`, `class?: Reactive<string>` et `id?: string`.

### ItemSeparator

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | À laisser vide : le séparateur est un filet de 1 px, et un contenu en déborderait. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |
| `id` | `string` | — | L'`id` de l'élément. |

### itemMediaVariants

`itemMediaVariants({ variant?, class? }): string` — la liste de classes que porte un `ItemMedia`. `ItemMediaVariants` est le type de ses options.

### itemVariants

`itemVariants({ variant?, size?, class? }): string` — la liste de classes que porterait un `Item`, pour une rangée qui doit être un autre élément, comme un `<button>`. `ItemVariants` est le type de ses options.

## Accessibilité

Un item est un `<div>` sans rôle, et il ne gère aucune touche. L'anneau de focus sur `:focus-visible` n'apparaît que sur une rangée qui peut prendre le focus — la forme lien ci-dessus. `ItemGroup` n'est pas annoncé comme une liste et `ItemSeparator` est un trait dessiné, pas un [Separator](/fr/nebula/components/separator) : pour qu'un lecteur d'écran entende « liste, 12 éléments », rendez les rangées dans un `<ul>` avec un `<li>` chacune.
