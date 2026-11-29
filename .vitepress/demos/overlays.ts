/**
 * The demos of nebula's organisms that open a surface over the page (dialogs,
 * menus, popovers, pickers…), by registry name.
 */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  buttonVariants,
  Combobox,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
  type DatePickerLabels,
  DatePicker,
  type DateRange,
  DateRangePicker,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Input,
  Kbd,
  Label,
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SearchIcon,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Switch,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

function dialog(lang: Lang): TemplateResult {
  return Dialog({
    children: () => html`
      ${DialogTrigger({
        class: buttonVariants({ variant: 'outline' }),
        children: say(lang, 'Edit profile', 'Modifier le profil'),
      })}
      ${DialogContent({
        closeLabel: say(lang, 'Close', 'Fermer'),
        children: () => html`
          ${DialogHeader({
            children: html`
              ${DialogTitle({ children: say(lang, 'Edit profile', 'Modifier le profil') })}
              ${DialogDescription({
                children: say(lang, 'Change your name and email.', 'Changez votre nom et votre e-mail.'),
              })}
            `,
          })}
          <div class="grid gap-3">
            ${Label({ for: 'name', children: say(lang, 'Name', 'Nom') })}
            ${Input({ id: 'name', name: 'name', value: 'Ada Lovelace' })}
          </div>
          ${DialogFooter({
            children: html`
              ${DialogClose({
                class: buttonVariants({ variant: 'outline' }),
                children: say(lang, 'Cancel', 'Annuler'),
              })}
              ${DialogClose({ class: buttonVariants(), children: say(lang, 'Save', 'Enregistrer') })}
            `,
          })}
        `,
      })}
    `,
  })
}

function select(lang: Lang): TemplateResult {
  const fruit = signal<string | undefined>(undefined)
  const fruits = [
    { value: 'apple', label: say(lang, 'Apple', 'Pomme') },
    { value: 'banana', label: say(lang, 'Banana', 'Banane') },
    { value: 'cherry', label: say(lang, 'Cherry', 'Cerise') },
  ]
  return html`<div class="flex flex-col gap-3">
    ${Select({
      name: 'fruit',
      value: fruit,
      onValueChange: (picked) => fruit(picked),
      children: () => html`
        ${SelectTrigger({
          label: say(lang, 'Fruit', 'Fruit'),
          children: SelectValue({ placeholder: say(lang, 'Pick a fruit', 'Choisissez un fruit') }),
        })}
        ${SelectContent({
          children: () => html`${fruits.map((item) =>
            SelectItem({ value: item.value, children: item.label }),
          )}`,
        })}
      `,
    })}
    <p class="text-muted-foreground text-sm">${() => `${say(lang, 'Value: ', 'Valeur : ')}${fruit() ?? '—'}`}</p>
  </div>`
}

/** A line under a demo that tells what the last action did. */
function status(lang: Lang, last: () => string | undefined): TemplateResult {
  return html`<p class="text-muted-foreground text-sm">${() =>
    `${say(lang, 'Last action: ', 'Dernière action : ')}${last() ?? '—'}`}</p>`
}

function alertDialog(lang: Lang): TemplateResult {
  const last = signal<string | undefined>(undefined)
  return html`<div class="flex flex-col gap-3">
    ${AlertDialog({
      onConfirm: () => last(say(lang, 'project deleted', 'projet supprimé')),
      onCancel: () => last(say(lang, 'cancelled', 'annulé')),
      children: () => html`
        ${AlertDialogTrigger({
          class: buttonVariants({ variant: 'destructive' }),
          children: say(lang, 'Delete project', 'Supprimer le projet'),
        })}
        ${AlertDialogContent({
          children: () => html`
            ${AlertDialogHeader({
              children: html`
                ${AlertDialogTitle({ children: say(lang, 'Delete this project?', 'Supprimer ce projet ?') })}
                ${AlertDialogDescription({
                  children: say(
                    lang,
                    'Its files and history go with it. This cannot be undone.',
                    'Ses fichiers et son historique partent avec lui. Impossible de revenir en arrière.',
                  ),
                })}
              `,
            })}
            ${AlertDialogFooter({
              children: html`
                ${AlertDialogCancel({ children: say(lang, 'Cancel', 'Annuler') })}
                ${AlertDialogAction({ variant: 'destructive', children: say(lang, 'Delete', 'Supprimer') })}
              `,
            })}
          `,
        })}
      `,
    })}
    ${status(lang, last)}
  </div>`
}

function combobox(lang: Lang): TemplateResult {
  const framework = signal<string | undefined>(undefined)
  return html`<div class="flex flex-col gap-2">
    ${Label({ for: 'framework', children: say(lang, 'Framework', 'Framework') })}
    ${Combobox({
      id: 'framework',
      name: 'framework',
      class: 'w-64',
      options: [
        { value: 'ream', label: 'Ream' },
        { value: 'next', label: 'Next.js' },
        { value: 'svelte', label: 'SvelteKit' },
        { value: 'astro', label: 'Astro' },
        { value: 'nuxt', label: 'Nuxt' },
      ],
      value: framework,
      onValueChange: (picked) => framework(picked),
      placeholder: say(lang, 'Select a framework…', 'Choisissez un framework…'),
      searchPlaceholder: say(lang, 'Search…', 'Rechercher…'),
      emptyMessage: say(lang, 'No framework found.', 'Aucun framework trouvé.'),
    })}
  </div>`
}

function commandDialog(lang: Lang): TemplateResult {
  const open = signal(false)
  const last = signal<string | undefined>(undefined)
  const run = (what: string) => () => last(what)
  return html`<div class="flex flex-col gap-3">
    <p class="text-muted-foreground text-sm">
      ${say(lang, 'Press ', 'Appuyez sur ')}${Kbd({ children: 'Ctrl' })} + ${Kbd({ children: 'K' })}${say(
        lang,
        ', or:',
        ', ou :',
      )}
    </p>
    <div>${Button({
      variant: 'outline',
      onClick: () => open(true),
      children: html`${SearchIcon()} ${say(lang, 'Search commands', 'Chercher une commande')}`,
    })}</div>
    ${CommandDialog({
      shortcut: 'k',
      open,
      onOpenChange: (next) => open(next),
      title: say(lang, 'Command palette', 'Palette de commandes'),
      description: say(lang, 'Search for a command to run.', 'Cherchez une commande à lancer.'),
      children: () => html`
        ${CommandInput({ placeholder: say(lang, 'Type a command or search…', 'Tapez une commande ou cherchez…') })}
        ${CommandList({
          children: () => html`
            ${CommandEmpty({ children: say(lang, 'No results found.', 'Aucun résultat.') })}
            ${CommandGroup({
              heading: say(lang, 'Files', 'Fichiers'),
              children: () => html`
                ${CommandItem({
                  value: 'new',
                  textValue: say(lang, 'New file', 'Nouveau fichier'),
                  onSelect: run(say(lang, 'new file', 'nouveau fichier')),
                  children: html`${say(lang, 'New file', 'Nouveau fichier')}${CommandShortcut({ children: '⌘N' })}`,
                })}
                ${CommandItem({
                  value: 'open',
                  textValue: say(lang, 'Open recent', 'Ouvrir un fichier récent'),
                  onSelect: run(say(lang, 'open recent', 'ouvrir un fichier récent')),
                  children: say(lang, 'Open recent', 'Ouvrir un fichier récent'),
                })}
              `,
            })}
            ${CommandSeparator({})}
            ${CommandGroup({
              heading: say(lang, 'Settings', 'Réglages'),
              children: () => html`
                ${CommandItem({
                  value: 'profile',
                  textValue: say(lang, 'Profile', 'Profil'),
                  onSelect: run(say(lang, 'profile', 'profil')),
                  children: say(lang, 'Profile', 'Profil'),
                })}
                ${CommandItem({
                  value: 'theme',
                  textValue: say(lang, 'Toggle theme', 'Changer de thème'),
                  onSelect: run(say(lang, 'toggle theme', 'changer de thème')),
                  children: say(lang, 'Toggle theme', 'Changer de thème'),
                })}
              `,
            })}
          `,
        })}
      `,
    })}
    ${status(lang, last)}
  </div>`
}

function contextMenu(lang: Lang): TemplateResult {
  const last = signal<string | undefined>(undefined)
  return html`<div class="flex w-full flex-col gap-3">
    ${ContextMenu({
      children: () => html`
        ${ContextMenuTrigger({
          class: 'text-muted-foreground flex h-32 w-full max-w-sm items-center justify-center rounded-md border border-dashed text-sm',
          children: say(lang, 'Right-click here', 'Clic droit ici'),
        })}
        ${ContextMenuContent({
          children: () => html`
            ${ContextMenuItem({
              onSelect: () => last(say(lang, 'cut', 'couper')),
              children: html`${say(lang, 'Cut', 'Couper')}${ContextMenuShortcut({ children: '⌘X' })}`,
            })}
            ${ContextMenuItem({
              onSelect: () => last(say(lang, 'copy', 'copier')),
              children: html`${say(lang, 'Copy', 'Copier')}${ContextMenuShortcut({ children: '⌘C' })}`,
            })}
            ${ContextMenuItem({
              onSelect: () => last(say(lang, 'paste', 'coller')),
              children: html`${say(lang, 'Paste', 'Coller')}${ContextMenuShortcut({ children: '⌘V' })}`,
            })}
            ${ContextMenuSeparator({})}
            ${ContextMenuItem({
              variant: 'destructive',
              onSelect: () => last(say(lang, 'delete', 'supprimer')),
              children: say(lang, 'Delete', 'Supprimer'),
            })}
          `,
        })}
      `,
    })}
    ${status(lang, last)}
  </div>`
}

/** The calendar's words and the popup's name, in French; English is nebula's default. */
function pickerLabels(lang: Lang, dialog: string): Partial<DatePickerLabels> {
  return lang === 'fr' ? { dialog, previousMonth: 'Mois précédent', nextMonth: 'Mois suivant' } : {}
}

const locale = (lang: Lang): string => (lang === 'fr' ? 'fr-CH' : 'en-US')

function datePicker(lang: Lang): TemplateResult {
  const due = signal<Date | undefined>(undefined)
  const format = new Intl.DateTimeFormat(locale(lang), { dateStyle: 'long' })
  return html`<div class="flex flex-col gap-2">
    ${Label({ children: say(lang, 'Due date', 'Échéance') })}
    ${DatePicker({
      name: 'due',
      value: due,
      onValueChange: (picked) => due(picked),
      locale: locale(lang),
      placeholder: say(lang, 'Pick a date', 'Choisissez une date'),
      labels: pickerLabels(lang, 'Choisir une date'),
    })}
    <p class="text-muted-foreground text-sm">${() => {
      const picked = due()
      return `${say(lang, 'Due: ', 'Échéance : ')}${picked === undefined ? '—' : format.format(picked)}`
    }}</p>
  </div>`
}

function dateRangePicker(lang: Lang): TemplateResult {
  const stay = signal<DateRange | undefined>(undefined)
  const format = new Intl.DateTimeFormat(locale(lang), { dateStyle: 'medium' })
  return html`<div class="flex flex-col gap-2">
    ${Label({ children: say(lang, 'Stay', 'Séjour') })}
    ${DateRangePicker({
      name: 'stay',
      value: stay,
      onValueChange: (picked) => stay(picked),
      locale: locale(lang),
      placeholder: say(lang, 'Pick a date range', 'Choisissez une période'),
      labels: pickerLabels(lang, 'Choisir une période'),
    })}
    <p class="text-muted-foreground text-sm">${() => {
      const picked = stay()
      if (picked === undefined) return `${say(lang, 'Stay: ', 'Séjour : ')}—`
      const to = picked.to === undefined ? '…' : format.format(picked.to)
      return `${say(lang, 'Stay: ', 'Séjour : ')}${format.format(picked.from)} – ${to}`
    }}</p>
  </div>`
}

function drawer(lang: Lang): TemplateResult {
  const notify = signal(true)
  return Drawer({
    children: () => html`
      ${DrawerTrigger({ class: buttonVariants({ variant: 'outline' }), children: say(lang, 'Share', 'Partager') })}
      ${DrawerContent({
        children: () => html`
          <div class="mx-auto w-full max-w-sm">
            ${DrawerHeader({
              children: html`
                ${DrawerTitle({ children: say(lang, 'Share this page', 'Partager cette page') })}
                ${DrawerDescription({
                  children: say(lang, 'Anyone with the link can view it.', 'Toute personne qui a le lien peut la voir.'),
                })}
              `,
            })}
            <div class="flex flex-col gap-3 px-4">
              ${Input({ value: 'https://reamjs.com/p/4f2a', readonly: true, label: say(lang, 'Link', 'Lien') })}
              <div class="flex items-center gap-2">
                ${Switch({
                  id: 'notify',
                  checked: notify,
                  onCheckedChange: (next) => notify(next),
                })}
                ${Label({ for: 'notify', children: say(lang, 'Notify me of new views', 'Me prévenir des nouvelles vues') })}
              </div>
            </div>
            ${DrawerFooter({
              children: html`
                ${DrawerClose({ class: buttonVariants(), children: say(lang, 'Copy link', 'Copier le lien') })}
                ${DrawerClose({ class: buttonVariants({ variant: 'outline' }), children: say(lang, 'Cancel', 'Annuler') })}
              `,
            })}
          </div>
        `,
      })}
    `,
  })
}

function dropdownMenu(lang: Lang): TemplateResult {
  const last = signal<string | undefined>(undefined)
  return html`<div class="flex flex-col gap-3">
    ${DropdownMenu({
      children: () => html`
        <div>${DropdownMenuTrigger({
          class: buttonVariants({ variant: 'outline' }),
          children: say(lang, 'My account', 'Mon compte'),
        })}</div>
        ${DropdownMenuContent({
          align: 'start',
          class: 'w-64',
          children: () => html`
            ${DropdownMenuLabel({ children: 'ada@example.ch' })}
            ${DropdownMenuSeparator({})}
            ${DropdownMenuItem({
              onSelect: () => last(say(lang, 'profile', 'profil')),
              children: html`${say(lang, 'Profile', 'Profil')}${DropdownMenuShortcut({ children: '⇧⌘P' })}`,
            })}
            ${DropdownMenuItem({
              onSelect: () => last(say(lang, 'settings', 'réglages')),
              children: html`${say(lang, 'Settings', 'Réglages')}${DropdownMenuShortcut({ children: '⌘,' })}`,
            })}
            ${DropdownMenuSeparator({})}
            ${DropdownMenuItem({
              variant: 'destructive',
              onSelect: () => last(say(lang, 'log out', 'déconnexion')),
              children: say(lang, 'Log out', 'Se déconnecter'),
            })}
          `,
        })}
      `,
    })}
    ${status(lang, last)}
  </div>`
}

function hoverCard(lang: Lang): TemplateResult {
  return html`<p class="text-sm">
    ${say(lang, 'Written by ', 'Écrit par ')}${HoverCard({
      children: () => html`
        ${HoverCardTrigger({ href: '#ada', class: 'font-medium underline-offset-4 hover:underline', children: '@ada' })}
        ${HoverCardContent({
          class: 'w-72',
          children: html`<div class="flex flex-col gap-1">
            <p class="text-sm font-semibold">Ada Lovelace</p>
            <p class="text-sm">${say(
              lang,
              'Wrote the first published program, for the Analytical Engine.',
              'A écrit le premier programme publié, pour la machine analytique.',
            )}</p>
            <p class="text-muted-foreground text-xs">${say(lang, 'Joined March 2024', 'Arrivée en mars 2024')}</p>
          </div>`,
        })}
      `,
    })}
  </p>`
}

function menubar(lang: Lang): TemplateResult {
  const last = signal<string | undefined>(undefined)
  const item = (en: string, fr: string, shortcut?: string): TemplateResult =>
    MenubarItem({
      onSelect: () => last(say(lang, en, fr)),
      children: html`${say(lang, en, fr)}${shortcut === undefined ? null : MenubarShortcut({ children: shortcut })}`,
    })
  return html`<div class="flex flex-col gap-3">
    ${Menubar({
      children: () => html`
        ${MenubarMenu({
          children: () => html`
            ${MenubarTrigger({ children: say(lang, 'File', 'Fichier') })}
            ${MenubarContent({
              children: () => html`
                ${item('New tab', 'Nouvel onglet', '⌘T')}
                ${item('New window', 'Nouvelle fenêtre', '⌘N')}
                ${MenubarSeparator({})}
                ${item('Print…', 'Imprimer…', '⌘P')}
              `,
            })}
          `,
        })}
        ${MenubarMenu({
          children: () => html`
            ${MenubarTrigger({ children: say(lang, 'Edit', 'Édition') })}
            ${MenubarContent({
              children: () => html`
                ${item('Undo', 'Annuler', '⌘Z')}
                ${item('Redo', 'Rétablir', '⇧⌘Z')}
              `,
            })}
          `,
        })}
        ${MenubarMenu({
          children: () => html`
            ${MenubarTrigger({ children: say(lang, 'View', 'Affichage') })}
            ${MenubarContent({
              children: () => html`
                ${item('Zoom in', 'Zoom avant', '⌘+')}
                ${item('Zoom out', 'Zoom arrière', '⌘−')}
              `,
            })}
          `,
        })}
      `,
    })}
    ${status(lang, last)}
  </div>`
}

function navigationMenu(lang: Lang): TemplateResult {
  const link = (href: string, title: string, text: string): TemplateResult =>
    NavigationMenuLink({
      href,
      children: html`<div class="text-sm font-medium">${title}</div>
        <p class="text-muted-foreground line-clamp-2 text-sm">${text}</p>`,
    })
  return NavigationMenu({
    children: () =>
      NavigationMenuList({
        children: html`
          ${NavigationMenuItem({
            children: () => html`
              ${NavigationMenuTrigger({ children: say(lang, 'Products', 'Produits') })}
              ${NavigationMenuContent({
                children: () => html`<div class="grid w-72 gap-1">
                  ${link('#analytics', say(lang, 'Analytics', 'Statistiques'), say(lang, 'Who visits, from where, and when.', 'Qui visite, d’où, et quand.'))}
                  ${link('#reports', say(lang, 'Reports', 'Rapports'), say(lang, 'A summary every Monday, by email.', 'Un résumé chaque lundi, par e-mail.'))}
                  ${link('#alerts', say(lang, 'Alerts', 'Alertes'), say(lang, 'A message when a number crosses a line.', 'Un message quand un chiffre franchit un seuil.'))}
                </div>`,
              })}
            `,
          })}
          ${NavigationMenuItem({
            children: () => NavigationMenuLink({ href: '#pricing', children: say(lang, 'Pricing', 'Tarifs') }),
          })}
          ${NavigationMenuItem({
            children: () => NavigationMenuLink({ href: '#docs', children: 'Docs' }),
          })}
        `,
      }),
  })
}

function popover(lang: Lang): TemplateResult {
  return Popover({
    children: () => html`
      ${PopoverTrigger({ class: buttonVariants({ variant: 'outline' }), children: say(lang, 'Dimensions', 'Dimensions') })}
      ${PopoverContent({
        class: 'w-72',
        align: 'start',
        children: html`<div class="grid gap-3">
          <div class="grid gap-1">
            <h4 class="leading-none font-medium">${say(lang, 'Dimensions', 'Dimensions')}</h4>
            <p class="text-muted-foreground text-sm">${say(lang, 'Set the size of the layer.', 'Réglez la taille du calque.')}</p>
          </div>
          <div class="grid gap-2">
            ${Label({ for: 'width', children: say(lang, 'Width', 'Largeur') })}
            ${Input({ id: 'width', value: '100%', class: 'h-8' })}
          </div>
          <div class="grid gap-2">
            ${Label({ for: 'height', children: say(lang, 'Height', 'Hauteur') })}
            ${Input({ id: 'height', value: '25px', class: 'h-8' })}
          </div>
        </div>`,
      })}
    `,
  })
}

function sheet(lang: Lang): TemplateResult {
  const unread = signal(false)
  return Sheet({
    children: () => html`
      ${SheetTrigger({ class: buttonVariants({ variant: 'outline' }), children: say(lang, 'Filters', 'Filtres') })}
      ${SheetContent({
        closeLabel: say(lang, 'Close', 'Fermer'),
        children: () => html`
          ${SheetHeader({
            children: html`
              ${SheetTitle({ children: say(lang, 'Filters', 'Filtres') })}
              ${SheetDescription({ children: say(lang, 'Narrow the list.', 'Affinez la liste.') })}
            `,
          })}
          <div class="flex flex-col gap-4 px-4">
            <div class="grid gap-2">
              ${Label({ for: 'author', children: say(lang, 'Author', 'Auteur') })}
              ${Input({ id: 'author', placeholder: 'Ada Lovelace' })}
            </div>
            <div class="flex items-center gap-2">
              ${Switch({ id: 'unread', checked: unread, onCheckedChange: (next) => unread(next) })}
              ${Label({ for: 'unread', children: say(lang, 'Unread only', 'Non lus seulement') })}
            </div>
          </div>
          ${SheetFooter({ children: SheetClose({ class: buttonVariants(), children: say(lang, 'Done', 'Terminé') }) })}
        `,
      })}
    `,
  })
}

function tooltip(lang: Lang): TemplateResult {
  return html`<div class="flex items-center gap-3" style="padding-top: 2.5rem">
    ${Tooltip({
      children: () => html`
        ${TooltipTrigger({
          children: Button({
            size: 'icon',
            variant: 'outline',
            label: say(lang, 'Search', 'Rechercher'),
            children: SearchIcon(),
          }),
        })}
        ${TooltipContent({ children: say(lang, 'Search the archive', 'Chercher dans les archives') })}
      `,
    })}
    ${Tooltip({
      children: () => html`
        ${TooltipTrigger({ children: Button({ variant: 'outline', children: say(lang, 'Publish', 'Publier') }) })}
        ${TooltipContent({ side: 'right', children: say(lang, 'Visible to everyone', 'Visible par tout le monde') })}
      `,
    })}
  </div>`
}

export const OVERLAYS: Record<string, Demo> = {
  dialog,
  select,
  'alert-dialog': alertDialog,
  combobox,
  'command-dialog': commandDialog,
  'context-menu': contextMenu,
  'date-picker': datePicker,
  'date-range-picker': dateRangePicker,
  drawer,
  'dropdown-menu': dropdownMenu,
  'hover-card': hoverCard,
  menubar,
  'navigation-menu': navigationMenu,
  popover,
  sheet,
  tooltip,
}
