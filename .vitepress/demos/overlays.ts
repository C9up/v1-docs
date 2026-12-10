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
  CalculatorIcon,
  CalendarIcon,
  Chart,
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItems,
  ComboboxList,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  CreditCardIcon,
  DatePicker,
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
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  Field,
  FieldGroup,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Input,
  Kbd,
  Label,
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
  MinusIcon,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
  PlusIcon,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectItems,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  SettingsIcon,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SmileIcon,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  type DatePickerLabels,
  type DateRange,
  UserIcon,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

function dialog(lang: Lang): TemplateResult {
  return Dialog({
    children: () => html`
      ${DialogTrigger({
        class: buttonVariants({ variant: 'outline' }),
        children: say(lang, 'Open Dialog', 'Ouvrir la boîte de dialogue'),
      })}
      ${DialogContent({
        class: 'sm:max-w-sm',
        closeLabel: say(lang, 'Close', 'Fermer'),
        children: () => html`
          ${DialogHeader({
            children: html`
              ${DialogTitle({ children: say(lang, 'Edit profile', 'Modifier le profil') })}
              ${DialogDescription({
                children: say(
                  lang,
                  'Make changes to your profile here. Click save when you’re done.',
                  'Modifiez votre profil ici. Cliquez sur Enregistrer quand vous avez terminé.',
                ),
              })}
            `,
          })}
          ${FieldGroup({
            children: html`
              ${Field({
                children: () => html`
                  ${Label({ for: 'name-1', children: say(lang, 'Name', 'Nom') })}
                  ${Input({ id: 'name-1', name: 'name', value: 'Pedro Duarte' })}
                `,
              })}
              ${Field({
                children: () => html`
                  ${Label({ for: 'username-1', children: say(lang, 'Username', 'Nom d’utilisateur') })}
                  ${Input({ id: 'username-1', name: 'username', value: '@peduarte' })}
                `,
              })}
            `,
          })}
          ${DialogFooter({
            children: html`
              ${DialogClose({
                class: buttonVariants({ variant: 'outline' }),
                children: say(lang, 'Cancel', 'Annuler'),
              })}
              ${Button({ type: 'submit', children: say(lang, 'Save changes', 'Enregistrer') })}
            `,
          })}
        `,
      })}
    `,
  })
}

function select(lang: Lang): TemplateResult {
  const fruits = [
    { value: 'apple', label: say(lang, 'Apple', 'Pomme') },
    { value: 'banana', label: say(lang, 'Banana', 'Banane') },
    { value: 'blueberry', label: say(lang, 'Blueberry', 'Myrtille') },
    { value: 'grapes', label: say(lang, 'Grapes', 'Raisin') },
    { value: 'pineapple', label: say(lang, 'Pineapple', 'Ananas') },
  ]
  return Select({
    children: () => html`
      ${SelectTrigger({
        class: 'w-full max-w-48',
        label: say(lang, 'Fruit', 'Fruit'),
        children: SelectValue({ placeholder: say(lang, 'Select a fruit', 'Choisissez un fruit') }),
      })}
      ${SelectContent({
        children: () =>
          SelectGroup({
            children: html`
              ${SelectLabel({ children: say(lang, 'Fruits', 'Fruits') })}
              ${fruits.map((fruit) => SelectItem({ value: fruit.value, children: fruit.label }))}
            `,
          }),
      })}
    `,
  })
}

function alertDialog(lang: Lang): TemplateResult {
  return AlertDialog({
    children: () => html`
      ${AlertDialogTrigger({
        class: buttonVariants({ variant: 'outline' }),
        children: say(lang, 'Show Dialog', 'Afficher la boîte de dialogue'),
      })}
      ${AlertDialogContent({
        children: () => html`
          ${AlertDialogHeader({
            children: html`
              ${AlertDialogTitle({ children: say(lang, 'Are you absolutely sure?', 'Êtes-vous absolument sûr ?') })}
              ${AlertDialogDescription({
                children: say(
                  lang,
                  'This action cannot be undone. This will permanently delete your account from our servers.',
                  'Cette action est irréversible. Elle supprimera définitivement votre compte de nos serveurs.',
                ),
              })}
            `,
          })}
          ${AlertDialogFooter({
            children: html`
              ${AlertDialogCancel({ children: say(lang, 'Cancel', 'Annuler') })}
              ${AlertDialogAction({ children: say(lang, 'Continue', 'Continuer') })}
            `,
          })}
        `,
      })}
    `,
  })
}

function combobox(lang: Lang): TemplateResult {
  const frameworks = ['Next.js', 'SvelteKit', 'Nuxt.js', 'Remix', 'Astro']
  return Combobox({
    options: frameworks.map((framework) => ({ value: framework, label: framework })),
    label: say(lang, 'Framework', 'Framework'),
    placeholder: say(lang, 'Select a framework', 'Choisissez un framework'),
    emptyMessage: say(lang, 'No items found.', 'Aucun élément trouvé.'),
  })
}

interface TimeZone {
  id: string
  city: string
  region: string
}

/** Every time zone the browser knows, a few hundred: the list builds only those in view. */
function timeZones(): TimeZone[] {
  return Intl.supportedValuesOf('timeZone').map((id) => {
    const parts = id.split('/')
    return {
      id,
      city: (parts.at(-1) ?? id).replaceAll('_', ' '),
      region: parts.length > 1 ? (parts[0] ?? '') : 'Etc',
    }
  })
}

function comboboxItems(lang: Lang): TemplateResult {
  const zones = timeZones()
  const chosen = signal<string | undefined>('Europe/Zurich')
  return html`<div class="flex max-w-xs flex-col gap-3">
    ${Combobox({
      value: chosen,
      onValueChange: (zone: string | undefined) => chosen(zone),
      label: say(lang, 'Time zone', 'Fuseau horaire'),
      children: () => html`
        ${ComboboxInput({ placeholder: say(lang, 'Pick a time zone', 'Choisissez un fuseau'), showClear: true })}
        ${ComboboxContent({
          children: () => html`
            ${ComboboxEmpty({ children: say(lang, 'No time zone found.', 'Aucun fuseau trouvé.') })}
            ${ComboboxList({
              children: () =>
                ComboboxItems<TimeZone>({
                  items: zones,
                  value: (zone) => zone.id,
                  textValue: (zone) => zone.city,
                  keywords: (zone) => [zone.id, zone.region],
                  group: (zone) => zone.region,
                  render: (zone) =>
                    html`<span class="truncate">${zone.city}</span> <span class="ml-auto text-xs text-muted-foreground">${zone.id}</span>`,
                }),
            })}
          `,
        })}
      `,
    })}
    <p class="text-sm text-muted-foreground">${() =>
      chosen() === undefined ? say(lang, 'No time zone chosen.', 'Aucun fuseau choisi.') : chosen()}</p>
  </div>`
}

function selectItems(lang: Lang): TemplateResult {
  const zones = timeZones()
  const chosen = signal<string | undefined>('Europe/Zurich')
  return html`<div class="flex flex-col items-start gap-3">
    ${Select({
      value: chosen,
      onValueChange: (zone: string) => chosen(zone),
      children: () => html`
        ${SelectTrigger({
          class: 'w-64',
          label: say(lang, 'Time zone', 'Fuseau horaire'),
          children: SelectValue({ placeholder: say(lang, 'Pick a time zone', 'Choisissez un fuseau') }),
        })}
        ${SelectContent({
          children: () =>
            SelectItems<TimeZone>({
              items: zones,
              value: (zone) => zone.id,
              textValue: (zone) => zone.city,
              group: (zone) => zone.region,
            }),
        })}
      `,
    })}
    <p class="text-sm text-muted-foreground">${() =>
      say(lang, `${zones.length} time zones — `, `${zones.length} fuseaux — `) + (chosen() ?? '')}</p>
  </div>`
}

function commandDialog(lang: Lang): TemplateResult {
  const open = signal(false)
  return html`
    <p class="text-muted-foreground text-sm">
      ${say(lang, 'Press ', 'Appuyez sur ')}${Kbd({ children: html`<span class="text-xs">⌘</span>J` })}
    </p>
    ${CommandDialog({
      shortcut: 'j',
      open,
      onOpenChange: (next) => open(next),
      title: say(lang, 'Command Palette', 'Palette de commandes'),
      description: say(lang, 'Search for a command to run...', 'Cherchez une commande à lancer…'),
      children: () => html`
        ${CommandInput({ placeholder: say(lang, 'Type a command or search...', 'Tapez une commande ou cherchez…') })}
        ${CommandList({
          children: () => html`
            ${CommandEmpty({ children: say(lang, 'No results found.', 'Aucun résultat.') })}
            ${CommandGroup({
              heading: say(lang, 'Suggestions', 'Suggestions'),
              children: () => html`
                ${CommandItem({
                  value: 'calendar',
                  textValue: say(lang, 'Calendar', 'Calendrier'),
                  children: html`${CalendarIcon()}<span>${say(lang, 'Calendar', 'Calendrier')}</span>`,
                })}
                ${CommandItem({
                  value: 'emoji',
                  textValue: say(lang, 'Search Emoji', 'Chercher un emoji'),
                  children: html`${SmileIcon()}<span>${say(lang, 'Search Emoji', 'Chercher un emoji')}</span>`,
                })}
                ${CommandItem({
                  value: 'calculator',
                  textValue: say(lang, 'Calculator', 'Calculatrice'),
                  children: html`${CalculatorIcon()}<span>${say(lang, 'Calculator', 'Calculatrice')}</span>`,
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
                  children: html`${UserIcon()}<span>${say(lang, 'Profile', 'Profil')}</span>${CommandShortcut({ children: '⌘P' })}`,
                })}
                ${CommandItem({
                  value: 'billing',
                  textValue: say(lang, 'Billing', 'Facturation'),
                  children: html`${CreditCardIcon()}<span>${say(lang, 'Billing', 'Facturation')}</span>${CommandShortcut({ children: '⌘B' })}`,
                })}
                ${CommandItem({
                  value: 'settings',
                  textValue: say(lang, 'Settings', 'Réglages'),
                  children: html`${SettingsIcon()}<span>${say(lang, 'Settings', 'Réglages')}</span>${CommandShortcut({ children: '⌘S' })}`,
                })}
              `,
            })}
          `,
        })}
      `,
    })}
  `
}

function contextMenu(lang: Lang): TemplateResult {
  const bookmarks = signal(true)
  const fullUrls = signal(false)
  const person = signal<string | undefined>('pedro')
  return ContextMenu({
    children: () => html`
      ${ContextMenuTrigger({
        class: 'flex aspect-video w-full max-w-xs items-center justify-center rounded-xl border border-dashed text-sm',
        children: html`
          <span class="hidden pointer-fine:inline-block">${say(lang, 'Right click here', 'Clic droit ici')}</span>
          <span class="hidden pointer-coarse:inline-block">${say(lang, 'Long press here', 'Appui long ici')}</span>
        `,
      })}
      ${ContextMenuContent({
        class: 'w-48',
        children: () => html`
          ${ContextMenuGroup({
            children: html`
              ${ContextMenuItem({
                children: html`${say(lang, 'Back', 'Précédent')}${ContextMenuShortcut({ children: '⌘[' })}`,
              })}
              ${ContextMenuItem({
                disabled: true,
                children: html`${say(lang, 'Forward', 'Suivant')}${ContextMenuShortcut({ children: '⌘]' })}`,
              })}
              ${ContextMenuItem({
                children: html`${say(lang, 'Reload', 'Actualiser')}${ContextMenuShortcut({ children: '⌘R' })}`,
              })}
              ${ContextMenuSub({
                children: () => html`
                  ${ContextMenuSubTrigger({ children: say(lang, 'More Tools', 'Plus d’outils') })}
                  ${ContextMenuSubContent({
                    class: 'w-44',
                    children: () => html`
                      ${ContextMenuGroup({
                        children: html`
                          ${ContextMenuItem({ children: say(lang, 'Save Page...', 'Enregistrer la page…') })}
                          ${ContextMenuItem({ children: say(lang, 'Create Shortcut...', 'Créer un raccourci…') })}
                          ${ContextMenuItem({ children: say(lang, 'Name Window...', 'Nommer la fenêtre…') })}
                        `,
                      })}
                      ${ContextMenuSeparator({})}
                      ${ContextMenuGroup({
                        children: ContextMenuItem({ children: say(lang, 'Developer Tools', 'Outils de développement') }),
                      })}
                      ${ContextMenuSeparator({})}
                      ${ContextMenuGroup({
                        children: ContextMenuItem({ variant: 'destructive', children: say(lang, 'Delete', 'Supprimer') }),
                      })}
                    `,
                  })}
                `,
              })}
            `,
          })}
          ${ContextMenuSeparator({})}
          ${ContextMenuGroup({
            children: html`
              ${ContextMenuCheckboxItem({
                checked: bookmarks,
                onCheckedChange: (next) => bookmarks(next),
                children: say(lang, 'Show Bookmarks', 'Afficher les favoris'),
              })}
              ${ContextMenuCheckboxItem({
                checked: fullUrls,
                onCheckedChange: (next) => fullUrls(next),
                children: say(lang, 'Show Full URLs', 'Afficher les URL complètes'),
              })}
            `,
          })}
          ${ContextMenuSeparator({})}
          ${ContextMenuGroup({
            children: ContextMenuRadioGroup({
              value: person,
              onValueChange: (next) => person(next),
              children: () => html`
                ${ContextMenuLabel({ children: say(lang, 'People', 'Personnes') })}
                ${ContextMenuRadioItem({ value: 'pedro', children: 'Pedro Duarte' })}
                ${ContextMenuRadioItem({ value: 'colm', children: 'Colm Tuite' })}
              `,
            }),
          })}
        `,
      })}
    `,
  })
}

/** The calendar's words and the popup's name, in French; English is nebula's default. */
function pickerLabels(lang: Lang, dialog: string): Partial<DatePickerLabels> {
  return lang === 'fr' ? { dialog, previousMonth: 'Mois précédent', nextMonth: 'Mois suivant' } : {}
}

const locale = (lang: Lang): string => (lang === 'fr' ? 'fr-CH' : 'en-US')

function datePicker(lang: Lang): TemplateResult {
  return DatePicker({
    class: 'w-[212px]',
    locale: locale(lang),
    placeholder: say(lang, 'Pick a date', 'Choisissez une date'),
    labels: pickerLabels(lang, 'Choisir une date'),
  })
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

const goals = [400, 300, 200, 300, 200, 278, 189, 239, 300, 200, 278, 189, 349]

function drawer(lang: Lang): TemplateResult {
  const goal = signal(350)
  const adjust = (by: number) => () => goal(Math.max(200, Math.min(400, goal() + by)))
  return Drawer({
    children: () => html`
      ${DrawerTrigger({ class: buttonVariants({ variant: 'outline' }), children: say(lang, 'Open Drawer', 'Ouvrir le tiroir') })}
      ${DrawerContent({
        children: () => html`
          <div class="mx-auto w-full max-w-sm">
            ${DrawerHeader({
              children: html`
                ${DrawerTitle({ children: say(lang, 'Move Goal', 'Objectif d’activité') })}
                ${DrawerDescription({ children: say(lang, 'Set your daily activity goal.', 'Réglez votre objectif quotidien.') })}
              `,
            })}
            <div class="p-4 pb-0">
              <div class="flex items-center justify-center space-x-2">
                ${Button({
                  variant: 'outline',
                  size: 'icon',
                  class: 'h-8 w-8 shrink-0 rounded-full',
                  label: say(lang, 'Decrease', 'Diminuer'),
                  disabled: () => goal() <= 200,
                  onClick: adjust(-10),
                  children: MinusIcon(),
                })}
                <div class="flex-1 text-center">
                  <div class="text-7xl font-bold tracking-tighter">${() => goal()}</div>
                  <div class="text-[0.70rem] text-muted-foreground uppercase">${say(lang, 'Calories/day', 'Calories/jour')}</div>
                </div>
                ${Button({
                  variant: 'outline',
                  size: 'icon',
                  class: 'h-8 w-8 shrink-0 rounded-full',
                  label: say(lang, 'Increase', 'Augmenter'),
                  disabled: () => goal() >= 400,
                  onClick: adjust(10),
                  children: PlusIcon(),
                })}
              </div>
              <div class="mt-3 h-[120px]">
                ${Chart({
                  type: 'bar',
                  label: say(lang, 'Daily goals', 'Objectifs quotidiens'),
                  categoryKey: 'day',
                  data: goals.map((value, day) => ({ day: day + 1, goal: value })),
                  series: [{ key: 'goal', label: say(lang, 'Goal', 'Objectif'), color: 'var(--chart-1)' }],
                  height: 120,
                  grid: false,
                  valueAxis: false,
                  legend: false,
                  locale: locale(lang),
                  class: 'aspect-auto h-[120px] w-full',
                })}
              </div>
            </div>
            ${DrawerFooter({
              children: html`
                ${Button({ children: say(lang, 'Submit', 'Valider') })}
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
  const item = (en: string, fr: string, shortcut?: string): TemplateResult =>
    DropdownMenuItem({
      children: html`${say(lang, en, fr)}${shortcut === undefined ? null : DropdownMenuShortcut({ children: shortcut })}`,
    })
  return DropdownMenu({
    children: () => html`
      ${DropdownMenuTrigger({ class: buttonVariants({ variant: 'outline' }), children: say(lang, 'Open', 'Ouvrir') })}
      ${DropdownMenuContent({
        class: 'w-40',
        align: 'start',
        children: () => html`
          ${DropdownMenuGroup({
            children: html`
              ${DropdownMenuLabel({ children: say(lang, 'My Account', 'Mon compte') })}
              ${item('Profile', 'Profil', '⇧⌘P')}
              ${item('Billing', 'Facturation', '⌘B')}
              ${item('Settings', 'Réglages', '⌘S')}
            `,
          })}
          ${DropdownMenuSeparator({})}
          ${DropdownMenuGroup({
            children: html`
              ${item('Team', 'Équipe')}
              ${DropdownMenuSub({
                children: () => html`
                  ${DropdownMenuSubTrigger({ children: say(lang, 'Invite users', 'Inviter des membres') })}
                  ${DropdownMenuSubContent({
                    children: () => html`
                      ${item('Email', 'E-mail')}
                      ${item('Message', 'Message')}
                      ${DropdownMenuSeparator({})}
                      ${item('More...', 'Plus…')}
                    `,
                  })}
                `,
              })}
              ${item('New Team', 'Nouvelle équipe', '⌘+T')}
            `,
          })}
          ${DropdownMenuSeparator({})}
          ${DropdownMenuGroup({
            children: html`
              ${item('GitHub', 'GitHub')}
              ${item('Support', 'Assistance')}
              ${DropdownMenuItem({ disabled: true, children: 'API' })}
            `,
          })}
          ${DropdownMenuSeparator({})}
          ${DropdownMenuGroup({ children: item('Log out', 'Se déconnecter', '⇧⌘Q') })}
        `,
      })}
    `,
  })
}

function hoverCard(lang: Lang): TemplateResult {
  return HoverCard({
    openDelay: 10,
    closeDelay: 100,
    children: () => html`
      ${HoverCardTrigger({ children: Button({ variant: 'link', children: say(lang, 'Hover Here', 'Survolez ici') }) })}
      ${HoverCardContent({
        class: 'flex w-64 flex-col gap-0.5',
        children: html`
          <div class="font-semibold">@nextjs</div>
          <div>${say(
            lang,
            'The React Framework – created and maintained by @vercel.',
            'Le framework React – créé et maintenu par @vercel.',
          )}</div>
          <div class="mt-1 text-xs text-muted-foreground">${say(lang, 'Joined December 2021', 'Inscrit en décembre 2021')}</div>
        `,
      })}
    `,
  })
}

function menubar(lang: Lang): TemplateResult {
  const bookmarksBar = signal(false)
  const fullUrls = signal(true)
  const profile = signal<string | undefined>('benoit')
  const item = (en: string, fr: string, shortcut?: string): TemplateResult =>
    MenubarItem({
      children: html`${say(lang, en, fr)}${shortcut === undefined ? null : MenubarShortcut({ children: shortcut })}`,
    })
  return Menubar({
    class: 'w-72',
    children: () => html`
      ${MenubarMenu({
        children: () => html`
          ${MenubarTrigger({ children: say(lang, 'File', 'Fichier') })}
          ${MenubarContent({
            children: () => html`
              ${MenubarGroup({
                children: html`
                  ${item('New Tab', 'Nouvel onglet', '⌘T')}
                  ${item('New Window', 'Nouvelle fenêtre', '⌘N')}
                  ${MenubarItem({ disabled: true, children: say(lang, 'New Incognito Window', 'Nouvelle fenêtre privée') })}
                `,
              })}
              ${MenubarSeparator({})}
              ${MenubarGroup({
                children: MenubarSub({
                  children: () => html`
                    ${MenubarSubTrigger({ children: say(lang, 'Share', 'Partager') })}
                    ${MenubarSubContent({
                      children: () =>
                        MenubarGroup({
                          children: html`
                            ${item('Email link', 'Envoyer le lien')}
                            ${item('Messages', 'Messages')}
                            ${item('Notes', 'Notes')}
                          `,
                        }),
                    })}
                  `,
                }),
              })}
              ${MenubarSeparator({})}
              ${MenubarGroup({ children: item('Print...', 'Imprimer…', '⌘P') })}
            `,
          })}
        `,
      })}
      ${MenubarMenu({
        children: () => html`
          ${MenubarTrigger({ children: say(lang, 'Edit', 'Édition') })}
          ${MenubarContent({
            children: () => html`
              ${MenubarGroup({
                children: html`
                  ${item('Undo', 'Annuler', '⌘Z')}
                  ${item('Redo', 'Rétablir', '⇧⌘Z')}
                `,
              })}
              ${MenubarSeparator({})}
              ${MenubarGroup({
                children: MenubarSub({
                  children: () => html`
                    ${MenubarSubTrigger({ children: say(lang, 'Find', 'Rechercher') })}
                    ${MenubarSubContent({
                      children: () => html`
                        ${MenubarGroup({ children: item('Search the web', 'Chercher sur le web') })}
                        ${MenubarSeparator({})}
                        ${MenubarGroup({
                          children: html`
                            ${item('Find...', 'Rechercher…')}
                            ${item('Find Next', 'Suivant')}
                            ${item('Find Previous', 'Précédent')}
                          `,
                        })}
                      `,
                    })}
                  `,
                }),
              })}
              ${MenubarSeparator({})}
              ${MenubarGroup({
                children: html`
                  ${item('Cut', 'Couper')}
                  ${item('Copy', 'Copier')}
                  ${item('Paste', 'Coller')}
                `,
              })}
            `,
          })}
        `,
      })}
      ${MenubarMenu({
        children: () => html`
          ${MenubarTrigger({ children: say(lang, 'View', 'Affichage') })}
          ${MenubarContent({
            class: 'w-44',
            children: () => html`
              ${MenubarGroup({
                children: html`
                  ${MenubarCheckboxItem({
                    checked: bookmarksBar,
                    onCheckedChange: (next) => bookmarksBar(next),
                    children: say(lang, 'Bookmarks Bar', 'Barre des favoris'),
                  })}
                  ${MenubarCheckboxItem({
                    checked: fullUrls,
                    onCheckedChange: (next) => fullUrls(next),
                    children: say(lang, 'Full URLs', 'URL complètes'),
                  })}
                `,
              })}
              ${MenubarSeparator({})}
              ${MenubarGroup({
                children: html`
                  ${MenubarItem({
                    inset: true,
                    children: html`${say(lang, 'Reload', 'Actualiser')}${MenubarShortcut({ children: '⌘R' })}`,
                  })}
                  ${MenubarItem({
                    inset: true,
                    disabled: true,
                    children: html`${say(lang, 'Force Reload', 'Forcer l’actualisation')}${MenubarShortcut({ children: '⇧⌘R' })}`,
                  })}
                `,
              })}
              ${MenubarSeparator({})}
              ${MenubarGroup({ children: MenubarItem({ inset: true, children: say(lang, 'Toggle Fullscreen', 'Plein écran') }) })}
              ${MenubarSeparator({})}
              ${MenubarGroup({ children: MenubarItem({ inset: true, children: say(lang, 'Hide Sidebar', 'Masquer la barre latérale') }) })}
            `,
          })}
        `,
      })}
      ${MenubarMenu({
        children: () => html`
          ${MenubarTrigger({ children: say(lang, 'Profiles', 'Profils') })}
          ${MenubarContent({
            children: () => html`
              ${MenubarRadioGroup({
                value: profile,
                onValueChange: (next) => profile(next),
                children: () => html`
                  ${MenubarRadioItem({ value: 'andy', children: 'Andy' })}
                  ${MenubarRadioItem({ value: 'benoit', children: 'Benoit' })}
                  ${MenubarRadioItem({ value: 'luis', children: 'Luis' })}
                `,
              })}
              ${MenubarSeparator({})}
              ${MenubarGroup({ children: MenubarItem({ inset: true, children: say(lang, 'Edit...', 'Modifier…') }) })}
              ${MenubarSeparator({})}
              ${MenubarGroup({ children: MenubarItem({ inset: true, children: say(lang, 'Add Profile...', 'Ajouter un profil…') }) })}
            `,
          })}
        `,
      })}
    `,
  })
}

function navigationMenu(lang: Lang): TemplateResult {
  const components = [
    {
      href: '#alert-dialog',
      title: say(lang, 'Alert Dialog', 'Alert Dialog'),
      text: say(
        lang,
        'A modal dialog that interrupts the user with important content and expects a response.',
        'Une boîte de dialogue modale qui interrompt l’utilisateur avec un contenu important et attend une réponse.',
      ),
    },
    {
      href: '#hover-card',
      title: say(lang, 'Hover Card', 'Hover Card'),
      text: say(lang, 'For sighted users to preview content available behind a link.', 'Pour prévisualiser le contenu derrière un lien.'),
    },
    {
      href: '#progress',
      title: say(lang, 'Progress', 'Progress'),
      text: say(
        lang,
        'Displays an indicator showing the completion progress of a task, typically displayed as a progress bar.',
        'Affiche l’avancement d’une tâche, le plus souvent sous forme de barre de progression.',
      ),
    },
    {
      href: '#scroll-area',
      title: say(lang, 'Scroll-area', 'Scroll-area'),
      text: say(lang, 'Visually or semantically separates content.', 'Sépare le contenu, visuellement ou sémantiquement.'),
    },
    {
      href: '#tabs',
      title: say(lang, 'Tabs', 'Tabs'),
      text: say(
        lang,
        'A set of layered sections of content—known as tab panels—that are displayed one at a time.',
        'Des sections superposées, les panneaux d’onglets, affichées une à la fois.',
      ),
    },
    {
      href: '#tooltip',
      title: say(lang, 'Tooltip', 'Tooltip'),
      text: say(
        lang,
        'A popup that displays information related to an element when the element receives keyboard focus or the mouse hovers over it.',
        'Une bulle qui renseigne sur un élément quand il reçoit le focus du clavier ou que la souris le survole.',
      ),
    },
  ]
  const listItem = (href: string, title: string, text: string): TemplateResult =>
    html`<li>${NavigationMenuLink({
      href,
      children: html`<div class="flex flex-col gap-1 text-sm">
        <div class="leading-none font-medium">${title}</div>
        <div class="line-clamp-2 text-muted-foreground">${text}</div>
      </div>`,
    })}</li>`
  return NavigationMenu({
    children: () =>
      NavigationMenuList({
        children: html`
          ${NavigationMenuItem({
            children: () => html`
              ${NavigationMenuTrigger({ children: say(lang, 'Getting started', 'Pour commencer') })}
              ${NavigationMenuContent({
                children: () => html`<ul class="w-96">
                  ${listItem('#introduction', say(lang, 'Introduction', 'Introduction'), say(lang, 'Re-usable components built with Tailwind CSS.', 'Des composants réutilisables construits avec Tailwind CSS.'))}
                  ${listItem('#installation', say(lang, 'Installation', 'Installation'), say(lang, 'How to install dependencies and structure your app.', 'Installer les dépendances et structurer votre application.'))}
                  ${listItem('#typography', say(lang, 'Typography', 'Typographie'), say(lang, 'Styles for headings, paragraphs, lists...etc', 'Les styles des titres, paragraphes, listes…'))}
                </ul>`,
              })}
            `,
          })}
          ${NavigationMenuItem({
            class: 'hidden md:flex',
            children: () => html`
              ${NavigationMenuTrigger({ children: say(lang, 'Components', 'Composants') })}
              ${NavigationMenuContent({
                children: () => html`<ul class="grid w-[400px] gap-2 md:w-[500px] md:grid-cols-2 lg:w-[600px]">
                  ${components.map((component) => listItem(component.href, component.title, component.text))}
                </ul>`,
              })}
            `,
          })}
          ${NavigationMenuItem({
            children: () => NavigationMenuLink({ href: '#docs', class: navigationMenuTriggerStyle(), children: 'Docs' }),
          })}
        `,
      }),
  })
}

function popover(lang: Lang): TemplateResult {
  const row = (id: string, label: string, value: string): TemplateResult =>
    html`<div class="grid grid-cols-3 items-center gap-4">
      ${Label({ for: id, children: label })}
      ${Input({ id, value, class: 'col-span-2 h-8' })}
    </div>`
  return Popover({
    children: () => html`
      ${PopoverTrigger({ class: buttonVariants({ variant: 'outline' }), children: say(lang, 'Open popover', 'Ouvrir le popover') })}
      ${PopoverContent({
        class: 'w-80',
        children: html`<div class="grid gap-4">
          <div class="space-y-2">
            <h4 class="leading-none font-medium">${say(lang, 'Dimensions', 'Dimensions')}</h4>
            <p class="text-sm text-muted-foreground">${say(lang, 'Set the dimensions for the layer.', 'Réglez les dimensions du calque.')}</p>
          </div>
          <div class="grid gap-2">
            ${row('width', say(lang, 'Width', 'Largeur'), '100%')}
            ${row('maxWidth', say(lang, 'Max. width', 'Largeur max.'), '300px')}
            ${row('height', say(lang, 'Height', 'Hauteur'), '25px')}
            ${row('maxHeight', say(lang, 'Max. height', 'Hauteur max.'), 'none')}
          </div>
        </div>`,
      })}
    `,
  })
}

function sheet(lang: Lang): TemplateResult {
  return Sheet({
    children: () => html`
      ${SheetTrigger({ class: buttonVariants({ variant: 'outline' }), children: say(lang, 'Open', 'Ouvrir') })}
      ${SheetContent({
        closeLabel: say(lang, 'Close', 'Fermer'),
        children: () => html`
          ${SheetHeader({
            children: html`
              ${SheetTitle({ children: say(lang, 'Edit profile', 'Modifier le profil') })}
              ${SheetDescription({
                children: say(
                  lang,
                  'Make changes to your profile here. Click save when you’re done.',
                  'Modifiez votre profil ici. Cliquez sur Enregistrer quand vous avez terminé.',
                ),
              })}
            `,
          })}
          <div class="grid flex-1 auto-rows-min gap-6 px-4">
            <div class="grid gap-3">
              ${Label({ for: 'sheet-demo-name', children: say(lang, 'Name', 'Nom') })}
              ${Input({ id: 'sheet-demo-name', value: 'Pedro Duarte' })}
            </div>
            <div class="grid gap-3">
              ${Label({ for: 'sheet-demo-username', children: say(lang, 'Username', 'Nom d’utilisateur') })}
              ${Input({ id: 'sheet-demo-username', value: '@peduarte' })}
            </div>
          </div>
          ${SheetFooter({
            children: html`
              ${Button({ type: 'submit', children: say(lang, 'Save changes', 'Enregistrer') })}
              ${SheetClose({ class: buttonVariants({ variant: 'outline' }), children: say(lang, 'Close', 'Fermer') })}
            `,
          })}
        `,
      })}
    `,
  })
}

function tooltip(lang: Lang): TemplateResult {
  return Tooltip({
    children: () => html`
      ${TooltipTrigger({ children: Button({ variant: 'outline', children: say(lang, 'Hover', 'Survolez') }) })}
      ${TooltipContent({ children: html`<p>${say(lang, 'Add to library', 'Ajouter à la bibliothèque')}</p>` })}
    `,
  })
}

export const OVERLAYS: Record<string, Demo> = {
  dialog,
  select,
  'select-items': selectItems,
  'alert-dialog': alertDialog,
  combobox,
  'combobox-items': comboboxItems,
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
