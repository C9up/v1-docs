# Composition et réactivité

Deux règles façonnent chaque appel dans nebula : les composants composés s'assemblent à partir de **parties construites dans un thunk**, et tout ce qui peut changer se passe sous forme d'**accesseur**. Les deux découlent du même fait à propos d'[Aurora](/fr/guides/frontend/aurora/) : un composant exécute son setup une seule fois et ne re-rend jamais.

## Les composants composés prennent leurs parties dans un thunk

Un composant composé — `Tabs`, `Dialog`, `Select`, `DropdownMenu` — partage son état avec ses parties par le contexte d'Aurora, comme les parties de shadcn le partagent par celui de React. Les parties sont les mêmes, avec les mêmes noms et le même balisage :

```ts
import { html } from '@c9up/aurora'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@c9up/nebula'

Tabs({
  defaultValue: 'account',
  children: () => html`
    ${TabsList({ children: () => html`
      ${TabsTrigger({ value: 'account', children: 'Compte' })}
      ${TabsTrigger({ value: 'password', children: 'Mot de passe' })}
    ` })}
    ${TabsContent({ value: 'account', children: 'Votre profil.' })}
    ${TabsContent({ value: 'password', children: 'Changez votre mot de passe.' })}
  `,
})
```

Le `() =>` n'est pas décoratif. Le contexte n'atteint que ce que le fournisseur construit **pendant son propre setup**, et Aurora évalue tout de suite : un `TabsTrigger` construit comme simple valeur s'exécuterait avant que `Tabs` existe et ne trouverait rien auprès de quoi s'enregistrer. Une prop typée `Parts` est le signal — écrivez `() =>` là, et une simple valeur partout ailleurs :

```ts
Tooltip({ children: TooltipTrigger({ … }) })       // ✗ construit trop tôt
Tooltip({ children: () => TooltipTrigger({ … }) }) // ✓ le setup l'appelle
```

Le thunk est appelé **une seule fois**, pendant le setup. Ce qui change va dans un accesseur placé à l'intérieur, et les parties construites là atteignent quand même leur fournisseur — Aurora appelle l'accesseur avec les fournisseurs sous lesquels il a été écrit :

```ts
SelectContent({
  children: () => html`${() => roles().map((role) => SelectItem({ value: role.id, children: role.name }))}`,
})
```

Un rôle ajouté à `roles` apparaît dans la liste, un rôle retiré quitte la liste et le parcours au clavier, et le déclencheur affiche toujours le nom actuel du rôle choisi.

Une partie qui doit être **connue au setup** fait exception. `DialogTitle` nomme le panneau, et le panneau regarde s'il y a un titre avant de rendre ses enfants, donc un titre construit plus tard dans un accesseur le laisse sans nom :

```ts
DialogHeader({ children: html`${DialogTitle({ children: 'Modifier le profil' })}` })       // ✓ une valeur
DialogHeader({ children: () => html`${DialogTitle({ children: 'Modifier le profil' })}` }) // ✗ trop tard
```

La page de chaque composant dit lesquelles de ses props sont des `Parts`.

## Quels composants prennent des parties

Ces composants partagent un état avec leurs parties, et leur racine prend ses enfants en `Parts` : `Accordion`, `AlertDialog`, `Avatar`, `Carousel`, `Collapsible`, `Combobox`, `Command`, `ContextMenu`, `Dialog`, `Drawer`, `DropdownMenu`, `Field`, `HoverCard`, `InputOTP`, `Menubar`, `MessageScrollerProvider`, `NavigationMenu`, `Popover`, `RadioGroup`, `ResizablePanelGroup`, `Select`, `Sheet`, `Sidebar`, `SidebarProvider`, `Tabs`, `Toaster`, `ToggleGroup`, `Tooltip` et `TraceCollapsible`. Certaines de leurs parties fournissent à leur tour un contexte et prennent aussi des `Parts` : `SelectContent`, `ComboboxContent`, `ComboboxGroup`, `DialogContent`…

Les composants qui ne font que disposer leurs parties — `Card`, `Alert`, `Item`, `Empty`, `Table`, `Breadcrumb`, `Pagination`, `Bubble`, `Message`, `Attachment`, `CodeBlock`, `Trace`, les sections du `Sidebar` — prennent leurs parties comme simple valeur, un `Slot`.

Quelques composants prennent des données au lieu de parties :

| Composant | Données |
|---|---|
| `NativeSelect` | `options` |
| `Chart` | `data`, `series` |
| `DataTable` | `columns`, `rows` |
| `Agenda` | `columns`, `events` |
| `Kanban` | `columns`, `cards` |
| `Sortable` | `items` |
| `PdfView` | `pages` |
| `MapView` | `places` |
| `MessageQueue` | `items` |
| `Questionnaire` | `questions` |
| `PieceMap` | `groups` |
| `Marker` | `icon`, `label` |
| `Combobox` | `options`, un raccourci qui construit les parties quand `children` est omis |
| `Calendar`, `DatePicker`, `DateRangePicker` | pas de parties : la date est `value` (`range` dans le mode intervalle de `Calendar`) |
| `Attachment` | `name`, `size`, `type`, `href` : à partir d'un fichier, il construit ses propres parties |

Les toasts se lèvent par un appel, pas par du balisage : `toast.add(…)` pour [Toast](/fr/nebula/components/toast), `sonnerToast(…)` pour [Sonner](/fr/nebula/components/sonner).

## Props réactives

Toute prop susceptible de changer est `Reactive<T>` — passez une constante quand elle ne bouge pas, un accesseur quand elle bouge :

```ts
Button({ disabled: true })              // statique
Button({ disabled: () => !form.valid }) // suivi
```

Un signal est un accesseur, il se passe donc tel quel : `Progress({ value: uploaded })`. Ce qui ne marche **pas**, c'est de le lire vous-même — `Button({ disabled: form.pending() })` donne au bouton un booléen qui a été vrai ou faux une fois, au setup, et plus jamais ensuite.

Le contenu suit la même règle. Des `children` typés `Slot` prennent une valeur ou un accesseur ; un texte qui change est un accesseur :

```ts
Badge({ children: () => `${unread()} non lus` })
```

Les callbacks sont la seule sorte de prop fonction qui n'est pas un accesseur : `onClick`, `onValueChange`, `onOpenChange` ont leurs propres types et sont appelés, jamais lus.

## Pas d'`asChild`

L'`asChild` de shadcn clone un élément pour y fusionner des props, et un template Aurora est du balisage compilé, sans élément à cloner. Là où shadcn écrirait un bouton enveloppant un lien, nebula exporte les variantes et vous les posez vous-même sur l'élément — ce que le Slot faisait de toute façon, avec un runtime entre les deux :

```ts
html`<a href="/docs" class="${buttonVariants({ variant: 'outline' })}">Docs</a>`
```

Chaque composant qui a une variante visuelle exporte sa fonction `…Variants` pour ça : `buttonVariants`, `badgeVariants`, `toggleVariants`, `alertVariants`, `itemVariants`… `NavigationMenu` exporte `navigationMenuTriggerStyle()`, comme shadcn.

Là où shadcn met `asChild` autour d'un lien, la partie de nebula prend un `href` et rend elle-même le `<a>` : `Item`, `BreadcrumbLink`, `PaginationLink`, `NavigationMenuLink`, `HoverCardTrigger`, `SidebarMenuButton`, `SidebarMenuSubButton` et `AttachmentTrigger`. `TooltipTrigger` enveloppe le contrôle dans un `<span>`, qui reçoit les événements de pointeur et de focus du contrôle qu'il contient.

## Points d'accroche pour le style

Les parties qu'un composant rend portent un `data-slot` qui les nomme — `data-slot="button"`, `data-slot="dialog-content"` — comme les parties de shadcn. Le CSS de l'application et les tests peuvent viser une partie sans dépendre des classes utilitaires, qui sont justement la part que vous êtes censé modifier. Chaque composant prend aussi une `class`, fusionnée en dernier par `cn`, si bien qu'une utilitaire en conflit que vous passez l'emporte sur celle du composant.

Les parties portent aussi les attributs sur lesquels s'appuient les classes de radix-nova : `data-state`, `data-size`, `data-variant`, `data-highlighted`, `data-selected`…
