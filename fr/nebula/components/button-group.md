# ButtonGroup

Des boutons soudés en un seul contrôle : un jeu d'alignements, une pagination, un bouton d'enregistrement et ses options à côté. Le groupe est `role="group"` avec un libellé : un lecteur d'écran annonce l'ensemble avant ses membres, plutôt que trois boutons sans rapport alignés.

L'arrondi et les bordures partagées sont posés par des sélecteurs `:first-child` et `:last-child` sur le groupe, pas par des props sur chaque bouton. C'est ce qui permet aux membres de rester de simples appels à [Button](/fr/nebula/components/button) : en ajouter un n'oblige pas à redécider quel bouton se trouve désormais au bout.

```sh
ream nebula:add button-group
```

Molécule · `molecules/ButtonGroup.ts` · aucune dépendance

## Utilisation

<Demo name="button-group" />

```ts
import { html, signal } from '@c9up/aurora'
import {
  ArchiveIcon,
  ArrowLeftIcon,
  Button,
  ButtonGroup,
  buttonVariants,
  CalendarPlusIcon,
  ClockIcon,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  ListFilterIcon,
  MailCheckIcon,
  MoreHorizontalIcon,
  TagIcon,
  Trash2Icon,
} from '@c9up/nebula'

const label = signal('personal')

ButtonGroup({
  children: html`
    ${ButtonGroup({
      class: 'hidden sm:flex',
      children: Button({ variant: 'outline', size: 'icon', label: 'Retour', children: ArrowLeftIcon() }),
    })}
    ${ButtonGroup({
      children: html`
        ${Button({ variant: 'outline', children: 'Archiver' })}
        ${Button({ variant: 'outline', children: 'Signaler' })}
      `,
    })}
    ${ButtonGroup({
      children: html`
        ${Button({ variant: 'outline', children: 'Reporter' })}
        ${DropdownMenu({
          children: () => html`
            ${DropdownMenuTrigger({
              class: buttonVariants({ variant: 'outline', size: 'icon' }),
              children: html`${MoreHorizontalIcon()}<span class="sr-only">Plus d’options</span>`,
            })}
            ${DropdownMenuContent({
              align: 'end',
              class: 'w-40',
              children: () => html`
                ${DropdownMenuGroup({
                  children: html`
                    ${DropdownMenuItem({ children: html`${MailCheckIcon()}Marquer comme lu` })}
                    ${DropdownMenuItem({ children: html`${ArchiveIcon()}Archiver` })}
                  `,
                })}
                ${DropdownMenuSeparator()}
                ${DropdownMenuGroup({
                  children: html`
                    ${DropdownMenuItem({ children: html`${ClockIcon()}Reporter` })}
                    ${DropdownMenuItem({ children: html`${CalendarPlusIcon()}Ajouter à l’agenda` })}
                    ${DropdownMenuItem({ children: html`${ListFilterIcon()}Ajouter à une liste` })}
                    ${DropdownMenuSub({
                      children: () => html`
                        ${DropdownMenuSubTrigger({ children: html`${TagIcon()}Étiqueter...` })}
                        ${DropdownMenuSubContent({
                          children: () =>
                            DropdownMenuRadioGroup({
                              value: label,
                              onValueChange: label,
                              children: () => html`
                                ${DropdownMenuRadioItem({ value: 'personal', children: 'Personnel' })}
                                ${DropdownMenuRadioItem({ value: 'work', children: 'Travail' })}
                                ${DropdownMenuRadioItem({ value: 'other', children: 'Autre' })}
                              `,
                            }),
                        })}
                      `,
                    })}
                  `,
                })}
                ${DropdownMenuSeparator()}
                ${DropdownMenuGroup({
                  children: DropdownMenuItem({
                    variant: 'destructive',
                    children: html`${Trash2Icon()}Corbeille`,
                  }),
                })}
              `,
            })}
          `,
        })}
      `,
    })}
  `,
})
```

`ButtonGroup` ne fournit aucun contexte : ses enfants sont une simple valeur. La variante `outline` est le choix habituel : chaque membre après le premier perd sa bordure de gauche (sa bordure du haut dans une colonne), si bien que deux bordures se rejoignent en une. Un groupe fait de groupes, comme ici, les espace de 0,5 rem au lieu de les souder.

## Exemples

### Vertical

```ts
ButtonGroup({
  label: 'Zoom',
  orientation: 'vertical',
  children: html`
    ${Button({ variant: 'outline', size: 'icon', label: 'Zoom avant', children: '+' })}
    ${Button({ variant: 'outline', size: 'icon', label: 'Zoom arrière', children: '−' })}
  `,
})
```

### Du texte entre les boutons

`ButtonGroupText` est une boîte stylée pour prendre place dans la rangée — un numéro de page, une unité, un compte :

```ts
import { ButtonGroupText, ChevronLeftIcon, ChevronRightIcon } from '@c9up/nebula'

ButtonGroup({
  label: 'Pages',
  children: html`
    ${Button({ variant: 'outline', size: 'icon', label: 'Page précédente', children: ChevronLeftIcon(), onClick: () => previous() })}
    ${ButtonGroupText({ children: () => `Page ${page()}` })}
    ${Button({ variant: 'outline', size: 'icon', label: 'Page suivante', children: ChevronRightIcon(), onClick: () => next() })}
  `,
})
```

### Un bouton scindé

Des boutons sans bordure propre — `secondary`, `default` — se fondent l'un dans l'autre. `ButtonGroupSeparator` trace la ligne entre eux :

```ts
import { ButtonGroupSeparator, ChevronDownIcon } from '@c9up/nebula'

ButtonGroup({
  label: 'Enregistrer',
  children: html`
    ${Button({ variant: 'secondary', children: 'Enregistrer' })}
    ${ButtonGroupSeparator()}
    ${Button({ variant: 'secondary', size: 'icon', label: "Plus d'options d'enregistrement", children: ChevronDownIcon() })}
  `,
})
```

Le séparateur est une ligne verticale, dessinée pour un groupe horizontal.

## API

### ButtonGroup

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les boutons, et d'éventuels `ButtonGroupText` ou `ButtonGroupSeparator`. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Dispose les membres en rangée ou en colonne. Lu une fois, à la construction. |
| `label` | `string` | — | Pose `aria-label`, annoncé avant le contenu du groupe. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du groupe. |

### ButtonGroupText

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le texte, une icône, ou les deux. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la boîte. |
| `id` | `string` | — | L'`id` de l'élément. |

### ButtonGroupSeparator

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `orientation` | `'horizontal' \| 'vertical'` | `'vertical'` | `'vertical'` est la ligne entre deux boutons en rangée ; `'horizontal'` va entre deux boutons en colonne. Écrite dans `data-orientation`. |
| `children` | `Slot` | — | Rendu dans la ligne ; normalement laissé vide. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la ligne. |
| `id` | `string` | — | L'`id` de l'élément. |

### buttonGroupVariants

`buttonGroupVariants({ orientation?, class? }): string` — la liste de classes que porte un `ButtonGroup`. `ButtonGroupVariants` est le type de ses options.

## Accessibilité

Le groupe est `role="group"` avec `label` pour `aria-label`. Donnez-lui-en un dès que les boutons ne s'expliquent pas ensemble : « Gauche, Centre, Droite » ne dit pas grand-chose avant de devenir « Alignement du texte ». `ButtonGroupSeparator` est un `<div role="none">` — une ligne dessinée, non annoncée.

Le membre qui a le focus passe au-dessus de ses voisins, pour que son anneau de focus ne soit pas caché sous le bord du bouton suivant. Le groupe n'ajoute aucune gestion du clavier : chaque bouton est son propre arrêt de tabulation, activé par <kbd>Entrée</kbd> et <kbd>Espace</kbd> comme tout bouton. Pour une rangée qui doit être un seul arrêt de tabulation avec les flèches à l'intérieur, prenez une [Toolbar](/fr/nebula/components/toolbar).
