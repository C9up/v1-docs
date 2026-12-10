/**
 * The demos of nebula's organisms that stay in the page (tables, calendars,
 * charts, forms…), by registry name. The ones that open a surface over the
 * page are in overlays.ts.
 */

import { component, each, form, html, memo, onMount, onUnmount, signal, type TemplateResult } from '@c9up/aurora'
import {
  Agenda,
  Separator,
  BreadcrumbSeparator,
  BreadcrumbPage,
  BreadcrumbList,
  BreadcrumbLink,
  BreadcrumbItem,
  Breadcrumb,
  sidebarMenuButtonVariants,
  Trash2Icon,
  SquareTerminalIcon,
  SparklesIcon,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarMenuSub,
  SidebarHeader,
  SidebarFooter,
  Settings2Icon,
  PieChartIcon,
  MapIcon,
  LogOutIcon,
  GalleryVerticalEndIcon,
  FrameIcon,
  ForwardIcon,
  FolderIcon,
  DropdownMenuShortcut,
  CommandIcon,
  CollapsibleTrigger,
  CollapsibleContent,
  Collapsible,
  ChevronsUpDownIcon,
  ChevronRightIcon,
  BotIcon,
  BookOpenIcon,
  BellIcon,
  BadgeCheckIcon,
  AvatarImage,
  AvatarFallback,
  Avatar,
  AudioWaveformIcon,
  UserIcon,
  TelescopeIcon,
  SmileIcon,
  SettingsIcon,
  RotateCwIcon,
  PlusIcon,
  PaperclipIcon,
  MessageCircleDashedIcon,
  ImageIcon,
  GlobeIcon,
  EmptyMedia,
  CreditCardIcon,
  CalculatorIcon,
  ArrowUpIcon,
  type AgendaChange,
  type AgendaEvent,
  type Answers,
  Button,
  Calendar,
  CalendarIcon,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  Chart,
  type ChartDatum,
  type Column,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandItems,
  FileCodeIcon,
  CommandList,
  CommitGraph,
  Tree,
  VirtualGrid,
  DiffView,
  LogView,
  type LogEntry,
  type DiffFile,
  type DiffLayout,
  diffTexts,
  parseUnifiedDiff,
  ToggleGroup,
  ToggleGroupItem,
  FileIcon,
  FolderOpenIcon,
  CommandSeparator,
  CommandShortcut,
  DataTable,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  Form,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  Message,
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerItems,
  MessageScrollerProvider,
  MessageScrollerViewport,
  MoreHorizontalIcon,
  type Question,
  useMessageScroller,
  useMessageScrollerVisibility,
  Questionnaire,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  Sonner,
  SubmitButton,
  sonnerToast,
  TextField,
  Toaster,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  bind,
  buttonVariants,
  cn,
  inputGroupButtonVariants,
  toast,
} from '@c9up/nebula'
import { commitHistory, type DemoCommit } from './commits'
import { type Demo, type Lang, say } from './shared'

/** The locale a demo formats dates and numbers in. */
const localeOf = (lang: Lang): string => (lang === 'fr' ? 'fr-CH' : 'en-GB')

interface Payment {
  id: string
  amount: number
  status: 'pending' | 'processing' | 'success' | 'failed'
  email: string
}

const PAYMENTS: readonly Payment[] = [
  { id: 'm5gr84i9', amount: 316, status: 'success', email: 'ken99@example.com' },
  { id: '3u1reuv4', amount: 242, status: 'success', email: 'Abe45@example.com' },
  { id: 'derv1ws0', amount: 837, status: 'processing', email: 'Monserrat44@example.com' },
  { id: '5kma53ae', amount: 874, status: 'success', email: 'Silas22@example.com' },
  { id: 'bhqecj4p', amount: 721, status: 'failed', email: 'carmella@example.com' },
]

const STATUS_FR: Record<Payment['status'], string> = {
  pending: 'en attente',
  processing: 'en cours',
  success: 'réussi',
  failed: 'échoué',
}

function dataTable(lang: Lang): TemplateResult {
  const money = new Intl.NumberFormat(lang === 'fr' ? 'fr-CH' : 'en-US', { style: 'currency', currency: 'USD' })
  const actions = (payment: Payment): TemplateResult =>
    DropdownMenu({
      children: () => html`${DropdownMenuTrigger({
        class: buttonVariants({ variant: 'ghost', size: 'icon-xs' }),
        children: html`<span class="sr-only">${say(lang, 'Open menu', 'Ouvrir le menu')}</span>${MoreHorizontalIcon()}`,
      })}${DropdownMenuContent({
        align: 'end',
        class: 'w-40',
        children: () => html`
          ${DropdownMenuGroup({
            children: html`
              ${DropdownMenuLabel({ children: 'Actions' })}
              ${DropdownMenuItem({
                onSelect: () => void navigator.clipboard?.writeText(payment.id),
                children: say(lang, 'Copy payment ID', 'Copier l’ID du paiement'),
              })}
            `,
          })}
          ${DropdownMenuGroup({
            children: html`
              ${DropdownMenuItem({ children: say(lang, 'View customer', 'Voir le client') })}
              ${DropdownMenuItem({ children: say(lang, 'View payment details', 'Voir le paiement') })}
            `,
          })}
        `,
      })}`,
    })
  const columns: readonly Column<Payment>[] = [
    {
      key: 'status',
      header: say(lang, 'Status', 'Statut'),
      menuLabel: say(lang, 'status', 'statut'),
      sortable: false,
      hideable: true,
      cell: (payment) =>
        html`<div class="capitalize">${lang === 'fr' ? STATUS_FR[payment.status] : payment.status}</div>`,
    },
    {
      key: 'email',
      header: 'Email',
      menuLabel: say(lang, 'email', 'e-mail'),
      hideable: true,
      cell: (payment) => html`<div class="lowercase">${payment.email}</div>`,
      sortValue: (payment) => payment.email.toLowerCase(),
    },
    {
      key: 'amount',
      header: html`<div class="text-right">${say(lang, 'Amount', 'Montant')}</div>`,
      menuLabel: say(lang, 'amount', 'montant'),
      sortable: false,
      hideable: true,
      cell: (payment) => html`<div class="text-right font-medium">${money.format(payment.amount)}</div>`,
    },
    { key: 'actions', header: '', sortable: false, cell: actions },
  ]
  return DataTable<Payment>({
    class: 'w-full',
    columns,
    rows: PAYMENTS,
    rowKey: (payment) => payment.id,
    selectable: true,
    selectAllLabel: say(lang, 'Select all', 'Tout sélectionner'),
    selectRowLabel: () => say(lang, 'Select row', 'Sélectionner la ligne'),
    pageSize: 10,
    pagination: 'simple',
    selectionSummary: (selected, total) =>
      say(lang, `${selected} of ${total} row(s) selected.`, `${selected} sur ${total} ligne(s) sélectionnée(s).`),
    filterPlaceholder: say(lang, 'Filter emails...', 'Filtrer les e-mails...'),
    filterMatch: (payment, query) => payment.email.toLowerCase().includes(query),
    columnsLabel: say(lang, 'Columns', 'Colonnes'),
    emptyMessage: say(lang, 'No results.', 'Aucun résultat.'),
    ...(lang === 'fr' ? { paginationLabels: { previous: 'Précédent', next: 'Suivant' } } : {}),
  })
}

function agenda(lang: Lang): TemplateResult {
  const events = signal<readonly AgendaEvent[]>([
    {
      key: 'a1',
      column: 'mon',
      start: '08:30',
      end: '09:15',
      title: 'Ada Martin',
      detail: say(lang, 'Check-up', 'Contrôle'),
      tone: 'primary',
      movable: true,
      resizable: true,
    },
    {
      key: 'a2',
      column: 'mon',
      start: '10:00',
      end: '11:00',
      title: 'Alan Weber',
      detail: say(lang, 'First visit', 'Première visite'),
      movable: true,
      resizable: true,
    },
    {
      key: 'a3',
      column: 'tue',
      start: '09:00',
      end: '09:30',
      title: 'Grace Rossi',
      tone: 'success',
      movable: true,
      resizable: true,
    },
  ])
  const place = (change: AgendaChange): void =>
    events(
      events().map((event) =>
        event.key === change.event.key
          ? { ...event, column: change.column, start: change.start, end: change.end }
          : event,
      ),
    )
  return html`<div class="w-full">${Agenda({
    label: say(lang, 'Week of 16 November', 'Semaine du 16 novembre'),
    columns: [
      { key: 'mon', label: say(lang, 'Mon 16', 'Lun 16'), date: '2026-11-16' },
      { key: 'tue', label: say(lang, 'Tue 17', 'Mar 17'), date: '2026-11-17' },
      { key: 'wed', label: say(lang, 'Wed 18', 'Mer 18'), date: '2026-11-18', holiday: true },
    ],
    events,
    ranges: [
      {
        key: 'r1',
        column: 'tue',
        start: '08:00',
        end: '12:00',
        label: say(lang, 'Consultations', 'Consultations'),
        tone: 'primary',
      },
      { key: 'r2', column: 'wed', start: '08:00', end: '12:00', label: say(lang, 'Away', 'Absent'), hatched: true },
    ],
    hours: [8, 12],
    bodyClass: 'max-h-96',
    locale: localeOf(lang),
    onMove: place,
    onResize: place,
    ...(lang === 'fr'
      ? {
          labels: {
            keyboardHint: 'Les flèches passent d’un rendez-vous à l’autre. Entrée l’ouvre, Espace le prend.',
            grabbed:
              '{title} pris. Les flèches le déplacent, Maj avec Haut ou Bas change sa fin, Entrée le pose, Échap le remet.',
            moved: '{title} : {column}, de {start} à {end}.',
            cancelled: '{title} remis en place.',
            now: 'Maintenant',
            resize: 'Changer la fin de {title}',
          },
        }
      : {}),
  })}</div>`
}

function calendar(lang: Lang): TemplateResult {
  const date = signal<Date | undefined>(new Date())
  return Calendar({
    value: date,
    onValueChange: date,
    class: 'rounded-lg border',
    captionLayout: 'dropdown',
    locale: localeOf(lang),
    ...(lang === 'fr'
      ? {
          labels: {
            previousMonth: 'Mois précédent',
            nextMonth: 'Mois suivant',
            monthDropdown: 'Choisir le mois',
            yearDropdown: 'Choisir l’année',
          },
        }
      : {}),
  })
}

function carousel(lang: Lang): TemplateResult {
  const french = lang === 'fr'
  return Carousel({
    class: 'w-full max-w-[12rem] sm:max-w-xs',
    ...(french ? { label: 'Carrousel', roleDescription: 'carrousel' } : {}),
    children: () => html`
      ${CarouselContent({
        children: Array.from({ length: 5 }, (_unused, index) =>
          CarouselItem({
            ...(french
              ? { roleDescription: 'diapositive', label: (position: number, count: number) => `${position} sur ${count}` }
              : {}),
            children: html`<div class="p-1">${Card({
              children: CardContent({
                class: 'flex aspect-square items-center justify-center p-6',
                children: html`<span class="text-4xl font-semibold">${index + 1}</span>`,
              }),
            })}</div>`,
          }),
        ),
      })}
      ${CarouselPrevious(french ? { label: 'Diapositive précédente' } : {})}
      ${CarouselNext(french ? { label: 'Diapositive suivante' } : {})}
    `,
  })
}

/** shadcn's carousel-api example: a "Slide n of m" counter read from the API. */
function carouselApi(lang: Lang): TemplateResult {
  const french = lang === 'fr'
  const api = signal<CarouselApi | undefined>(undefined)
  return html`<div class="mx-auto max-w-[10rem] sm:max-w-xs">
    ${Carousel({
      setApi: api,
      class: 'w-full max-w-xs',
      ...(french
        ? {
            label: 'Carrousel',
            roleDescription: 'carrousel',
            announcement: (position: number, count: number) => `Diapositive ${position} sur ${count}`,
          }
        : {}),
      children: () => html`
        ${CarouselContent({
          children: Array.from({ length: 5 }, (_unused, index) =>
            CarouselItem({
              ...(french
                ? { roleDescription: 'diapositive', label: (position: number, count: number) => `${position} sur ${count}` }
                : {}),
              children: Card({
                class: 'm-px',
                children: CardContent({
                  class: 'flex aspect-square items-center justify-center p-6',
                  children: html`<span class="text-4xl font-semibold">${index + 1}</span>`,
                }),
              }),
            }),
          ),
        })}
        ${CarouselPrevious(french ? { label: 'Diapositive précédente' } : {})}
        ${CarouselNext(french ? { label: 'Diapositive suivante' } : {})}
      `,
    })}
    <div class="py-2 text-center text-sm text-muted-foreground">${() => {
      const carousel = api()
      if (carousel === undefined) return ''
      const current = carousel.selectedIndex() + 1
      const count = carousel.count()
      return say(lang, `Slide ${current} of ${count}`, `Diapositive ${current} sur ${count}`)
    }}</div>
  </div>`
}

/** Visitors per day, desktop then mobile, for April 2024. */
const VISITORS: readonly (readonly [number, number])[] = [
  [222, 150], [97, 180], [167, 120], [242, 260], [373, 290], [301, 340], [245, 180], [409, 320],
  [59, 110], [261, 190], [327, 350], [292, 210], [342, 380], [137, 220], [120, 170], [138, 190],
  [446, 360], [364, 410], [243, 180], [89, 150], [137, 200], [224, 170], [138, 230], [387, 290],
  [215, 250], [75, 130], [383, 420], [122, 180], [315, 240], [454, 380],
]

function chart(lang: Lang): TemplateResult {
  const data: ChartDatum[] = VISITORS.map(([desktop, mobile], index) => ({
    date: new Date(2024, 3, index + 1),
    desktop,
    mobile,
  }))
  const series = {
    desktop: { key: 'desktop', label: say(lang, 'Desktop', 'Ordinateur'), color: 'var(--chart-2)' },
    mobile: { key: 'mobile', label: say(lang, 'Mobile', 'Mobile'), color: 'var(--chart-1)' },
  }
  const total = {
    desktop: VISITORS.reduce((sum, [desktop]) => sum + desktop, 0),
    mobile: VISITORS.reduce((sum, [, mobile]) => sum + mobile, 0),
  }
  const day = new Intl.DateTimeFormat(localeOf(lang), { month: 'short', day: 'numeric' })
  const count = new Intl.NumberFormat(localeOf(lang))
  const activeChart = signal<'desktop' | 'mobile'>('desktop')
  const tab = (key: 'desktop' | 'mobile'): TemplateResult => html`<button
    type="button"
    data-active="${() => (activeChart() === key ? 'true' : 'false')}"
    class="relative z-30 flex flex-1 flex-col justify-center gap-1 border-t px-6 py-4 text-left even:border-l data-[active=true]:bg-muted/50 sm:border-t-0 sm:border-l sm:px-8 sm:py-6"
    @click="${() => activeChart(key)}"
  >
    <span class="text-xs text-muted-foreground">${series[key].label}</span>
    <span class="text-lg leading-none font-bold sm:text-3xl">${count.format(total[key])}</span>
  </button>`
  // The preview stretches the card to the page's width, as shadcn's does.
  return html`<div class="w-full">${Card({
    class: 'py-0 pb-4',
    children: html`
      ${CardHeader({
        class: 'flex flex-col items-stretch border-b p-0! sm:flex-row',
        children: html`
          <div class="flex flex-1 flex-col justify-center gap-1 px-6 pt-4 pb-3 sm:py-0!">
            ${CardTitle({ children: say(lang, 'Bar Chart - Interactive', 'Graphique en barres - Interactif') })}
            ${CardDescription({
              children: say(
                lang,
                'Showing total visitors for the last 3 months',
                'Total des visiteurs sur les 3 derniers mois',
              ),
            })}
          </div>
          <div class="flex">${tab('desktop')}${tab('mobile')}</div>
        `,
      })}
      ${CardContent({
        class: 'px-2 sm:p-6',
        children: html`${() =>
          Chart({
            type: 'bar',
            label: say(lang, 'Visitors per day', 'Visiteurs par jour'),
            categoryKey: 'date',
            data,
            series: [series[activeChart()]],
            height: 250,
            valueAxis: false,
            legend: false,
            locale: localeOf(lang),
            formatCategory: (category) => (category instanceof Date ? day.format(category) : String(category)),
            class: 'aspect-auto h-[250px] w-full',
            ...(lang === 'fr'
              ? { roleDescription: 'graphique', keyboardHint: 'Les flèches lisent chaque catégorie.' }
              : {}),
          })}`,
      })}
    `,
  })}</div>`
}

function command(lang: Lang): TemplateResult {
  const entry = (
    value: string,
    text: string,
    options: { icon?: TemplateResult; shortcut?: string; disabled?: boolean } = {},
  ): TemplateResult =>
    CommandItem({
      value,
      textValue: text,
      disabled: options.disabled,
      children: html`${options.icon ?? null}<span>${text}</span>${
        options.shortcut === undefined ? null : CommandShortcut({ children: options.shortcut })
      }`,
    })
  return Command({
    class: 'max-w-sm rounded-lg border',
    children: () => html`
      ${CommandInput({ placeholder: say(lang, 'Type a command or search...', 'Tapez une commande ou cherchez...') })}
      ${CommandList({
        children: () => html`
          ${CommandEmpty({ children: say(lang, 'No results found.', 'Aucun résultat.') })}
          ${CommandGroup({
            heading: say(lang, 'Suggestions', 'Suggestions'),
            children: () => html`
              ${entry('calendar', say(lang, 'Calendar', 'Agenda'), { icon: CalendarIcon() })}
              ${entry('emoji', say(lang, 'Search Emoji', 'Chercher un emoji'), { icon: SmileIcon() })}
              ${entry('calculator', say(lang, 'Calculator', 'Calculatrice'), { icon: CalculatorIcon(), disabled: true })}
            `,
          })}
          ${CommandSeparator({})}
          ${CommandGroup({
            heading: say(lang, 'Settings', 'Réglages'),
            children: () => html`
              ${entry('profile', say(lang, 'Profile', 'Profil'), { icon: UserIcon(), shortcut: '⌘P' })}
              ${entry('billing', say(lang, 'Billing', 'Facturation'), { icon: CreditCardIcon(), shortcut: '⌘B' })}
              ${entry('settings', say(lang, 'Settings', 'Réglages'), { icon: SettingsIcon(), shortcut: '⌘S' })}
            `,
          })}
        `,
      })}
    `,
  })
}

interface ProjectFile {
  path: string
  folder: string
  name: string
}

/** Five thousand files in five folders, the same on every load. */
function projectFiles(count: number): ProjectFile[] {
  const folders = ['components', 'lib', 'pages', 'stores', 'tests']
  const first = ['account', 'billing', 'chart', 'dialog', 'editor', 'invoice', 'menu', 'order', 'search', 'upload']
  const second = ['card', 'form', 'list', 'panel', 'table', 'view', 'utils', 'hooks']
  return Array.from({ length: count }, (_, index) => {
    const folder = folders[Math.floor((index * folders.length) / count)] ?? 'lib'
    const name = `${first[index % first.length]}-${second[(index * 7) % second.length]}-${String(index).padStart(4, '0')}.ts`
    return { path: `src/${folder}/${name}`, folder, name }
  })
}

function commandItems(lang: Lang): TemplateResult {
  const files = projectFiles(5000)
  const opened = signal<string | undefined>(undefined)
  return html`<div class="flex max-w-sm flex-col gap-3">
    ${Command({
      class: 'rounded-lg border',
      onSelect: (path) => opened(path),
      children: () => html`
        ${CommandInput({ placeholder: say(lang, 'Go to a file…', 'Aller à un fichier…') })}
        ${CommandList({
          children: () => html`
            ${CommandEmpty({ children: say(lang, 'No file found.', 'Aucun fichier.') })}
            ${CommandItems<ProjectFile>({
              items: files,
              value: (file) => file.path,
              textValue: (file) => file.name,
              keywords: (file) => [file.folder],
              group: (file) => `src/${file.folder}`,
              render: (file) => html`${FileCodeIcon()}<span class="truncate">${file.name}</span>`,
            })}
          `,
        })}
      `,
    })}
    <p class="text-sm text-muted-foreground">${() =>
      opened() === undefined
        ? say(lang, '5,000 files. Only those in view are built.', '5 000 fichiers. Seuls ceux qui sont visibles sont construits.')
        : say(lang, `Opened ${opened()}`, `Ouvert : ${opened()}`)}</p>
  </div>`
}

/** Ten thousand payments, the same on every load. */
function manyPayments(count: number): Payment[] {
  const names = ['ada', 'grace', 'alan', 'edsger', 'barbara', 'donald', 'margaret', 'ken', 'radia', 'linus']
  const hosts = ['example.com', 'mail.ch', 'post.io', 'acme.org']
  const statuses: Payment['status'][] = ['success', 'success', 'processing', 'pending', 'failed']
  return Array.from({ length: count }, (_, index) => ({
    id: `pay_${String(index + 1).padStart(5, '0')}`,
    amount: ((index * 7919) % 100_000) / 100 + 5,
    status: statuses[(index * 31) % statuses.length] ?? 'success',
    email: `${names[index % names.length]}.${index % 97}@${hosts[(index * 13) % hosts.length]}`,
  }))
}

function dataTableVirtual(lang: Lang): TemplateResult {
  const rows = manyPayments(10_000)
  const money = new Intl.NumberFormat(localeOf(lang), { style: 'currency', currency: 'USD' })
  const count = new Intl.NumberFormat(localeOf(lang))
  return DataTable<Payment>({
    class: 'w-full',
    columns: [
      { key: 'id', header: 'ID', class: 'w-32 font-mono text-xs text-muted-foreground', sortable: false },
      {
        key: 'status',
        header: say(lang, 'Status', 'Statut'),
        class: 'w-28',
        cell: (payment) => html`<span class="capitalize">${lang === 'fr' ? STATUS_FR[payment.status] : payment.status}</span>`,
      },
      { key: 'email', header: 'Email', cell: (payment) => html`<span class="lowercase">${payment.email}</span>` },
      {
        key: 'amount',
        header: say(lang, 'Amount', 'Montant'),
        class: 'w-32 text-right',
        cell: (payment) => html`<span class="font-medium">${money.format(payment.amount)}</span>`,
      },
    ],
    rows,
    rowKey: (payment) => payment.id,
    selectable: true,
    selectAllLabel: say(lang, 'Select all', 'Tout sélectionner'),
    selectRowLabel: (payment) => say(lang, `Select ${payment.id}`, `Sélectionner ${payment.id}`),
    selectionSummary: (selected, total) =>
      say(
        lang,
        `${count.format(selected)} of ${count.format(total)} row(s) selected.`,
        `${count.format(selected)} sur ${count.format(total)} ligne(s) sélectionnée(s).`,
      ),
    filterPlaceholder: say(lang, 'Filter emails...', 'Filtrer les e-mails...'),
    filterMatch: (payment, query) => payment.email.includes(query),
    emptyMessage: say(lang, 'No results.', 'Aucun résultat.'),
    scrollClass: 'max-h-80',
    initialViewport: 320,
  })
}

function commitGraph(lang: Lang): TemplateResult {
  const commits = commitHistory(50_000)
  const count = new Intl.NumberFormat(localeOf(lang))
  const day = new Intl.DateTimeFormat(localeOf(lang), { day: 'numeric', month: 'short', year: 'numeric' })
  const query = signal('')
  const selected = signal<string | undefined>(commits[0]?.id)
  const matches = (commit: DemoCommit, text: string): boolean =>
    commit.summary.toLowerCase().includes(text) || commit.id.startsWith(text)
  // The footer's count: the graph filters with the same test.
  const shown = memo(() => {
    const text = query().trim().toLowerCase()
    return text === '' ? commits.length : commits.filter((commit) => matches(commit, text)).length
  })
  const picked = memo(() => commits.find((commit) => commit.id === selected()))
  return html`<div class="flex w-full flex-col gap-3">
    ${Input({
      type: 'search',
      placeholder: say(lang, 'Search a message or a hash...', 'Chercher un message ou un hash...'),
      label: say(lang, 'Search the commits', 'Chercher dans les commits'),
      onInput: (value) => query(value),
    })}
    ${CommitGraph<DemoCommit>({
      rows: commits,
      commit: (row) => row,
      refs: (row) => row.refs,
      columns: [
        { key: 'summary', header: 'Message' },
        { key: 'author', header: say(lang, 'Author', 'Auteur'), class: 'hidden w-28 text-muted-foreground sm:block' },
        { key: 'date', header: 'Date', class: 'hidden w-28 text-muted-foreground md:block', cell: (row) => day.format(row.date) },
        { key: 'id', header: 'Hash', class: 'w-16 font-mono text-xs text-muted-foreground', cell: (row) => row.id.slice(0, 7) },
      ],
      selected,
      onSelect: (row) => selected(row.id),
      filter: query,
      filterMatch: matches,
      footer: html`${() =>
        say(lang, `${count.format(shown())} of ${count.format(commits.length)} commits`, `${count.format(shown())} commits sur ${count.format(commits.length)}`)}`,
      label: say(lang, 'History of main', 'Historique de main'),
      mergeLabel: say(lang, 'merge', 'fusion'),
      headLabel: say(lang, 'current', 'actuelle'),
      emptyMessage: say(lang, 'No commit matches.', 'Aucun commit ne correspond.'),
      class: 'h-80',
    })}
    <p class="text-sm text-muted-foreground">${() => {
      const commit = picked()
      return commit === undefined
        ? say(lang, 'No commit selected.', 'Aucun commit choisi.')
        : html`<span class="font-mono">${commit.id.slice(0, 7)}</span> ${commit.summary}`
    }}</p>
  </div>`
}

interface DemoEntry {
  id: string
  name: string
  folder: boolean
  children?: DemoEntry[]
}

/** 50 packages of 20 folders of 99 files, and their folders: 100,050 nodes. */
function demoFiles(): DemoEntry[] {
  const kinds = ['button', 'dialog', 'table', 'chart', 'form', 'menu', 'list', 'card', 'tabs', 'toast']
  return Array.from({ length: 50 }, (_, p) => {
    const pkg = `package-${String(p + 1).padStart(2, '0')}`
    return {
      id: pkg,
      name: pkg,
      folder: true,
      children: Array.from({ length: 20 }, (_, f) => {
        const dir = `${pkg}/${kinds[f % kinds.length]}-${Math.floor(f / kinds.length) + 1}`
        return {
          id: dir,
          name: dir.slice(pkg.length + 1),
          folder: true,
          children: Array.from({ length: 99 }, (_, n) => {
            const name = n % 3 === 2 ? `notes-${n}.md` : `part-${n}.ts`
            return { id: `${dir}/${name}`, name, folder: false }
          }),
        }
      }),
    }
  })
}

/** A commit of the CommitGraph demo, as `git show` would print its changes. */
const DEMO_PATCH = `diff --git a/src/ui/dialog.ts b/src/ui/dialog.ts
index 3f1c2a0..8b9d4e1 100644
--- a/src/ui/dialog.ts
+++ b/src/ui/dialog.ts
@@ -12,9 +12,11 @@ export function openDialog(options: DialogOptions) {
   const panel = document.createElement('div')
   panel.setAttribute('role', 'dialog')
   panel.setAttribute('aria-modal', 'true')
-  panel.className = 'dialog outline-none'
+  panel.className = 'dialog outline-none focus-visible:ring-2 focus-visible:ring-ring'
   panel.tabIndex = -1
-  document.body.append(panel)
-  panel.focus()
+  const previous = document.activeElement
+  document.body.append(panel)
+  panel.focus({ preventScroll: true })
+  options.signal?.addEventListener('abort', () => close(panel, previous))
   return panel
 }
 
diff --git a/src/ui/focus.ts b/src/ui/focus-ring.ts
similarity index 88%
rename from src/ui/focus.ts
rename to src/ui/focus-ring.ts
index 51ab0c3..77e0d12 100644
--- a/src/ui/focus.ts
+++ b/src/ui/focus-ring.ts
@@ -1,4 +1,4 @@
-export const FOCUS = 'ring-2 ring-offset-2'
+export const FOCUS_RING = 'focus-visible:ring-2 focus-visible:ring-ring'
 
 export function restoreFocus(target: Element | null): void {
   if (target instanceof HTMLElement) target.focus()
diff --git a/tests/dialog.test.ts b/tests/dialog.test.ts
new file mode 100644
index 0000000..c4d1e9a
--- /dev/null
+++ b/tests/dialog.test.ts
@@ -0,0 +1,6 @@
+import { expect, it } from 'vitest'
+import { openDialog } from '../src/ui/dialog'
+
+it('moves the focus into the dialog', () => {
+  expect(document.activeElement).toBe(openDialog({}))
+})
diff --git a/assets/logo.png b/assets/logo.png
Binary files a/assets/logo.png and b/assets/logo.png differ
`

/** 50,000 lines of strings, a few of them reworded: compared in the page. */
function demoStrings(): DiffFile {
  const before: string[] = []
  for (let i = 0; i < 50_000; i++) before.push(`  "key.${i}": "Label number ${i}",`)
  const after = [...before]
  for (const at of [7, 12_000, 31_415, 49_990]) after[at] = `  "key.${at}": "Label ${at}, reworded",`
  after.splice(25_000, 0, '  "key.focus": "Focus ring",')
  return diffTexts(before.join('\n'), after.join('\n'), { oldPath: 'locales/strings.json', newPath: 'locales/strings.json' })
}

function diffView(lang: Lang): TemplateResult {
  const commit = commitHistory(40).find((entry) => entry.summary === 'Fix the focus ring on dialogs')
  const files = [...parseUnifiedDiff(DEMO_PATCH), demoStrings()]
  const layout = signal<DiffLayout>('unified')
  return html`<div class="flex w-full flex-col gap-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <p class="text-sm">
        <span class="font-mono text-xs text-muted-foreground">${commit?.id ?? '8b9d4e1'}</span>
        <span class="font-medium">${commit?.summary ?? 'Fix the focus ring on dialogs'}</span>
      </p>
      ${ToggleGroup({
        type: 'single',
        variant: 'outline',
        size: 'sm',
        label: say(lang, 'Layout', 'Disposition'),
        value: () => layout(),
        onValueChange: (value) => {
          const next = value[0]
          if (next === 'unified' || next === 'split') layout(next)
        },
        children: () => html`
          ${ToggleGroupItem({ value: 'unified', children: say(lang, 'Unified', 'Unifié') })}
          ${ToggleGroupItem({ value: 'split', children: say(lang, 'Split', 'Côte à côte') })}
        `,
      })}
    </div>
    ${DiffView({
      files,
      layout,
      label: say(lang, 'Changes of the commit', 'Modifications du commit'),
      labels:
        lang === 'fr'
          ? {
              added: 'ajouté',
              removed: 'supprimé',
              unchanged: (count) => `${new Intl.NumberFormat('fr-CH').format(count)} ${count === 1 ? 'ligne inchangée' : 'lignes inchangées'}`,
              summary: (plus, minus) => `${plus} ${plus === 1 ? 'ajout' : 'ajouts'}, ${minus} ${minus === 1 ? 'suppression' : 'suppressions'}`,
              status: { added: 'nouveau', deleted: 'supprimé', renamed: 'renommé', binary: 'binaire' },
              columns: { oldLine: 'Ancienne ligne', newLine: 'Nouvelle ligne', change: 'Changement', code: 'Code', before: 'Avant', after: 'Après' },
            }
          : undefined,
      class: 'h-[26rem]',
    })}
  </div>`
}

const ESC = '\u001b'
const ROUTES = ['/api/orders', '/api/users/me', '/health', '/api/search?q=lamp', '/assets/app.js', '/api/cart'] as const

/** One line of a made-up web server, from a counter: the same on every run. */
function serverLine(n: number, time: Date): LogEntry {
  const route = ROUTES[n % ROUTES.length] ?? '/'
  const ms = 3 + ((n * 37) % 180)
  if (n % 97 === 0) {
    return { time, level: 'error', text: `${ESC}[31mPOST ${route} 500${ESC}[0m ${ms}ms  ${ESC}[1mTimeoutError${ESC}[22m: upstream did not answer in 5000ms` }
  }
  if (n % 23 === 0) return { time, level: 'warn', text: `GET ${route} ${ESC}[33m429${ESC}[0m ${ms}ms  rate limit reached for 10.0.${n % 255}.${(n * 7) % 255}` }
  if (n % 11 === 0) return { time, level: 'debug', text: `${ESC}[2mcache ${n % 2 === 0 ? 'hit' : 'miss'} ${route}${ESC}[22m` }
  const status = n % 5 === 0 ? `${ESC}[36m304${ESC}[0m` : `${ESC}[32m200${ESC}[0m`
  return { time, level: 'info', text: `GET ${route} ${status} ${ms}ms\t${ESC}[38;5;245mreq=${(n * 2654435761 % 4294967296).toString(16).padStart(8, '0')}${ESC}[0m` }
}

/**
 * A server log of 200,000 lines that keeps growing: a component, because the
 * timer starts in `onMount` and stops in `onUnmount`.
 */
const LogViewDemo = component<{ lang: Lang }>(({ lang }) => {
  const start = Date.UTC(2026, 11, 5, 6, 0, 0)
  const initial: LogEntry[] = []
  for (let n = 1; n <= 200_000; n++) initial.push(serverLine(n, new Date(start + n * 97)))
  const lines = signal<readonly LogEntry[]>(initial)
  const running = signal(true)
  let timer: ReturnType<typeof setInterval> | undefined
  onMount(() => {
    timer = setInterval(() => {
      if (!running()) return
      const current = lines()
      const next = current.length + 1
      // A burst now and then, as a real server does.
      const burst = next % 9 === 0 ? 6 : 1
      const added: LogEntry[] = []
      for (let i = 0; i < burst; i++) added.push(serverLine(next + i, new Date(start + (next + i) * 97)))
      lines([...current, ...added])
    }, 400)
  })
  onUnmount(() => clearInterval(timer))
  const count = new Intl.NumberFormat(localeOf(lang))
  return html`<div class="flex w-full flex-col gap-3">
    <div class="flex items-center justify-between gap-2">
      <p class="text-sm font-medium">${say(lang, 'api-server — production', 'api-server — production')}</p>
      ${Button({
        size: 'sm',
        variant: 'outline',
        onClick: () => running(!running()),
        children: () => (running() ? say(lang, 'Pause', 'Pause') : say(lang, 'Resume', 'Reprendre')),
      })}
    </div>
    ${LogView({
      lines,
      label: say(lang, 'Server log', 'Journal du serveur'),
      class: 'h-[26rem]',
      labels:
        lang === 'fr'
          ? {
              filter: 'Filtrer',
              levels: { error: 'Erreurs', warn: 'Alertes', info: 'Infos', debug: 'Débogage' },
              jumpToEnd: 'Aller à la fin',
              newLines: (n) => `${count.format(n)} nouvelles lignes`,
              lineCount: (shown, total) =>
                shown === total ? `${count.format(total)} lignes` : `${count.format(shown)} sur ${count.format(total)} lignes`,
              line: (n) => `Ligne ${n}`,
              noMatch: 'Aucune ligne ne correspond au filtre.',
            }
          : undefined,
    })}
  </div>`
})

const logView = (lang: Lang): TemplateResult => LogViewDemo({ lang })

/** The tiles of the gallery: literal classes, so the demos' CSS has them. */
const galleryTones = [
  'bg-linear-to-br from-sky-300 to-indigo-500',
  'bg-linear-to-br from-amber-200 to-rose-400',
  'bg-linear-to-br from-emerald-200 to-teal-500',
  'bg-linear-to-br from-fuchsia-300 to-violet-600',
  'bg-linear-to-br from-orange-200 to-red-500',
  'bg-linear-to-br from-lime-200 to-green-600',
  'bg-linear-to-br from-slate-300 to-slate-600',
  'bg-linear-to-br from-cyan-200 to-blue-600',
]
const galleryPlaces = ['Lisbon', 'Kyoto', 'Oslo', 'Montreal', 'Valparaíso', 'Tbilisi', 'Hobart', 'Dakar', 'Reykjavík', 'Lausanne']

function virtualGrid(lang: Lang): TemplateResult {
  const count = new Intl.NumberFormat(localeOf(lang))
  const photos = Array.from({ length: 100_000 }, (_, index) => index)
  const opened = signal<number | null>(null)
  return html`<div class="flex w-full flex-col gap-3">
    ${VirtualGrid<number>({
      items: photos,
      minItemWidth: 160,
      rowHeight: 180,
      label: say(lang, 'Photos', 'Photos'),
      class: 'h-[26rem] rounded-xl border',
      onActivate: (photo) => opened(photo),
      render: (photo) => html`<figure class="flex flex-col gap-1.5">
        <div class="${`aspect-[4/3] rounded-lg ${galleryTones[photo % galleryTones.length]}`}"></div>
        <figcaption class="flex flex-col px-0.5 text-sm">
          <span class="font-medium">${say(lang, 'Photo', 'Photo')} ${count.format(photo + 1)}</span>
          <span class="text-muted-foreground">${galleryPlaces[(photo * 7) % galleryPlaces.length]}</span>
        </figcaption>
      </figure>`,
    })}
    <p class="text-sm text-muted-foreground" aria-live="polite">${() => {
      const photo = opened()
      return photo === null
        ? say(lang, `${count.format(photos.length)} photos. Tab to the grid, then the arrows, Page Up/Down, Ctrl+Home/End; Enter opens one.`, `${count.format(photos.length)} photos. Tabulation jusqu'à la grille, puis les flèches, Page préc./suiv., Ctrl+Début/Fin ; Entrée en ouvre une.`)
        : say(lang, `Opened photo ${count.format(photo + 1)}.`, `Photo ${count.format(photo + 1)} ouverte.`)
    }}</p>
  </div>`
}

function tree(lang: Lang): TemplateResult {
  const files = demoFiles()
  // A folder that loads when it opens, and fails the first time.
  let attempts = 0
  const remote: DemoEntry = { id: 'remote', name: say(lang, 'remote (loads)', 'distant (se charge)'), folder: true }
  const roots = [remote, ...files]
  const open = new Set<string>()
  for (const pkg of files) {
    open.add(pkg.id)
    for (const dir of pkg.children ?? []) open.add(dir.id)
  }
  const selected = signal<ReadonlySet<string>>(new Set())
  const count = new Intl.NumberFormat(localeOf(lang))
  return html`<div class="flex w-full flex-col gap-3">
    ${Tree<DemoEntry>({
      items: roots,
      itemId: (entry) => entry.id,
      isBranch: (entry) => entry.folder,
      childrenOf: (entry) => {
        if (entry !== remote) return entry.children
        attempts++
        const fails = attempts === 1
        return new Promise<DemoEntry[]>((resolve, reject) =>
          setTimeout(
            () =>
              fails
                ? reject(new Error('offline'))
                : resolve([
                    { id: 'remote/a.ts', name: 'a.ts', folder: false },
                    { id: 'remote/b.ts', name: 'b.ts', folder: false },
                  ]),
            900,
          ),
        )
      },
      textValue: (entry) => entry.name,
      render: (entry, node) =>
        html`${() =>
          entry().folder
            ? node().expanded
              ? FolderOpenIcon({ class: 'size-4 text-muted-foreground' })
              : FolderIcon({ class: 'size-4 text-muted-foreground' })
            : entry().name.endsWith('.ts')
              ? FileCodeIcon({ class: 'size-4 text-muted-foreground' })
              : FileIcon({ class: 'size-4 text-muted-foreground' })}<span class="truncate">${() => entry().name}</span>`,
      defaultExpanded: open,
      selected,
      onSelectedChange: selected,
      label: say(lang, 'Files of the monorepo', 'Fichiers du monorepo'),
      labels: {
        loading: say(lang, 'loading', 'chargement'),
        error: say(lang, 'could not load', 'échec du chargement'),
        loadFailed: (text) =>
          say(lang, `Could not load ${text}. Open it again to retry.`, `Impossible de charger ${text}. Rouvrez-le pour réessayer.`),
      },
      class: 'h-80',
    })}
    <p class="text-sm text-muted-foreground">${() => {
      const id = [...selected()][0]
      return id === undefined
        ? say(lang, `${count.format(100_050)} nodes, all open. Nothing selected.`, `${count.format(100_050)} nœuds, tous ouverts. Rien de choisi.`)
        : html`<span class="font-mono">${id}</span>`
    }}</p>
  </div>`
}

function formDemo(lang: Lang): TemplateResult {
  const signedIn = signal<string | undefined>(undefined)
  const login = form({
    initial: { email: '', password: '' },
    validate: (values) => ({
      ...(values.email === '' ? { email: say(lang, 'Email is required.', 'L’e-mail est requis.') } : {}),
      ...(values.password.length < 8
        ? { password: say(lang, 'At least 8 characters.', 'Au moins 8 caractères.') }
        : {}),
    }),
    submit: async (values) => {
      await new Promise((resolve) => setTimeout(resolve, 800))
      signedIn(values.email)
    },
  })
  return html`<div class="flex w-full max-w-sm flex-col gap-3">
    ${Form({
      form: login,
      children: [
        TextField({
          bind: bind(login, 'email'),
          label: say(lang, 'Email', 'E-mail'),
          type: 'email',
          autocomplete: 'email',
          placeholder: 'ada@example.ch',
        }),
        TextField({
          bind: bind(login, 'password'),
          label: say(lang, 'Password', 'Mot de passe'),
          type: 'password',
          autocomplete: 'current-password',
        }),
        SubmitButton({
          form: login,
          label: say(lang, 'Sign in', 'Se connecter'),
          pendingLabel: say(lang, 'Signing in…', 'Connexion…'),
        }),
      ],
    })}
    <p class="text-muted-foreground text-sm" role="status">${() => {
      const email = signedIn()
      return email === undefined ? '' : say(lang, `Signed in as ${email}.`, `Connecté en tant que ${email}.`)
    }}</p>
  </div>`
}

interface ChatTurn {
  id: string
  role: 'user' | 'assistant'
  text: string
}

/** The conversation shadcn's demo plays: four questions and their answers. */
function chatScript(lang: Lang): readonly ChatTurn[] {
  const turns: [string, string][] = [
    [
      "I'm building a chat for our app and the scroll behavior is driving me nuts. Every time the AI streams a reply, the whole thread jumps around.",
      'Je construis un chat pour notre application et le défilement me rend fou. Chaque fois que l’IA envoie une réponse en continu, tout le fil saute.',
    ],
    [
      "That's the classic streaming scroll problem. Wrap your message list in `MessageScroller` and turn on `autoScroll` — the viewport pins to the bottom as tokens arrive, so users always see the latest text land in place.\n\nThe important part: it only auto-scrolls while the reader is already at the bottom. The moment they scroll up to read something earlier, auto-scroll backs off and their position is preserved. You get smooth streaming without fighting the user's intent.",
      'C’est le problème classique du défilement en continu. Placez la liste des messages dans `MessageScroller` et activez `autoScroll` : la vue reste collée en bas pendant que le texte arrive, et vous voyez toujours les derniers mots se poser.\n\nLe point important : le défilement automatique n’agit que si le lecteur est déjà en bas. Dès qu’il remonte pour relire, il s’efface et la position est gardée. Le texte arrive en douceur sans aller contre l’intention du lecteur.',
    ],
    [
      'Okay, but when someone sends a new message the view still feels jarring — like the whole conversation reloads from the top.',
      'D’accord, mais quand quelqu’un envoie un nouveau message, la vue reste brutale — comme si toute la conversation se rechargeait depuis le haut.',
    ],
    [
      'MessageScrollerItem fixes that with turn anchoring. Set `scrollAnchor` on the turn that should settle near the top instead of blindly snapping to the document bottom.\n\nIt also leaves a small peek of the previous exchange visible above the anchor, so context isn\'t lost. The reply starts in view without that disorienting jump you get from a plain overflow container.',
      'MessageScrollerItem règle ça en ancrant les tours. Mettez `scrollAnchor` sur le tour qui doit se poser près du haut, au lieu de sauter tout en bas.\n\nIl laisse aussi voir un peu de l’échange précédent au-dessus de l’ancre, pour ne pas perdre le contexte. La réponse commence à l’écran, sans le saut déroutant d’un simple conteneur qui défile.',
    ],
    [
      "And if they've scrolled up to re-read an older answer? I don't want to yank them back down.",
      'Et s’il est remonté pour relire une ancienne réponse ? Je ne veux pas le ramener en bas de force.',
    ],
    [
      "You won't. Auto-scroll only runs when the viewport is already pinned to the bottom, so scrolling up is a deliberate opt-out — their place in the thread stays put even as new tokens keep arriving below.\n\nWhen there is content they haven't seen yet, `MessageScrollerButton` appears at the bottom of the viewport. One tap jumps them back to the newest message and re-engages auto-scroll. Same pattern as Slack or iMessage: quiet when you're caught up, helpful when you're not.",
      'Vous ne le ferez pas. Le défilement automatique n’agit que si la vue est déjà collée en bas : remonter est un choix délibéré, et la place du lecteur reste la même pendant que la suite arrive en dessous.\n\nQuand il reste du contenu non lu, `MessageScrollerButton` apparaît en bas de la vue. Un appui ramène au message le plus récent et relance le défilement automatique. Comme Slack ou iMessage : discret quand vous êtes à jour, utile sinon.',
    ],
    ['Last one — does this work with assistive tech?', 'Dernière question : est-ce que ça marche avec les technologies d’assistance ?'],
    [
      '`MessageScrollerContent` sets `role="log"` and `aria-relevant="additions"` by default, so screen readers announce new messages as they stream in.\n\nThe scroll button is a real `<button>` with an sr-only label, and it\'s removed from the tab order when you\'re already at the bottom — no ghost focus stops.',
      '`MessageScrollerContent` pose `role="log"` et `aria-relevant="additions"` par défaut : les lecteurs d’écran annoncent les nouveaux messages à mesure qu’ils arrivent.\n\nLe bouton de défilement est un vrai `<button>` avec un nom masqué, et il sort de l’ordre de tabulation quand vous êtes déjà en bas — pas d’arrêt de focus fantôme.',
    ],
  ]
  return turns.map(([en, fr], index) => ({
    id: `turn-${index + 1}`,
    role: index % 2 === 0 ? 'user' : 'assistant',
    text: say(lang, en, fr),
  }))
}

/** What the long conversation is made of, so the turns have their own heights. */
const LONG_CHAT_QUESTIONS: readonly (readonly [string, string])[] = [
  ['Can you check the build on the release branch?', 'Tu peux vérifier le build de la branche de release ?'],
  ['How does the migration handle the old column?', 'Comment la migration traite-t-elle l’ancienne colonne ?'],
  ['Is the cache ready after the deploy?', 'Le cache est-il prêt après le déploiement ?'],
]
const LONG_CHAT_ANSWERS: readonly (readonly [string, string])[] = [
  ['The build passes; two tests are skipped on purpose.', 'Le build passe ; deux tests sont sautés exprès.'],
  ['The migration renames the column and copies the data in batches of a thousand rows.', 'La migration renomme la colonne et copie les données par lots de mille lignes.'],
  ['Each batch commits on its own, so a failure halfway leaves the table readable.', 'Chaque lot est validé seul : un échec à mi-chemin laisse la table lisible.'],
  ['The cache is warmed after the deploy, which takes about forty seconds on the largest region.', 'Le cache est réchauffé après le déploiement, ce qui prend une quarantaine de secondes dans la plus grande région.'],
]

/** `n` modulo `m`, never negative: the history's turns have negative numbers. */
const wrap = (n: number, m: number): number => ((n % m) + m) % m

interface LongTurn {
  id: string
  n: number
  role: 'user' | 'assistant'
  text: string
}

function longTurn(n: number, lang: Lang): LongTurn {
  const user = wrap(n, 2) === 0
  const pick = (pool: readonly (readonly [string, string])[], at: number): string => {
    const [en, fr] = pool[wrap(at, pool.length)] ?? ['', '']
    return say(lang, en, fr)
  }
  // Replies of one to four sentences, picked from the number: the same on every render.
  const text = user
    ? pick(LONG_CHAT_QUESTIONS, n / 2)
    : Array.from({ length: 1 + wrap(n * 7, 4) }, (_, at) => pick(LONG_CHAT_ANSWERS, n + at)).join(' ')
  return { id: `t${n}`, n, role: user ? 'user' : 'assistant', text }
}

function messageScrollerItems(lang: Lang): TemplateResult {
  const count = new Intl.NumberFormat(localeOf(lang))
  // Turns numbered from -20,000 to -1: the last 10,000 are there, the others are history to load.
  const FIRST = -20_000
  const turns = signal<readonly LongTurn[]>(Array.from({ length: 10_000 }, (_, at) => longTurn(at - 10_000, lang)))
  const next = signal(0)
  const busy = signal(false)
  const timers = new Set<ReturnType<typeof setTimeout>>()
  const later = (ms: number, run: () => void): void => {
    const timer = setTimeout(() => {
      timers.delete(timer)
      run()
    }, ms)
    timers.add(timer)
  }
  const loadEarlier = (): void => {
    const oldest = turns()[0]?.n ?? 0
    const from = Math.max(FIRST, oldest - 1000)
    if (from === oldest) return
    turns([...Array.from({ length: oldest - from }, (_, at) => longTurn(from + at, lang)), ...turns()])
  }
  const send = (): void => {
    if (busy()) return
    busy(true)
    const question = longTurn(next(), lang)
    const reply = longTurn(next() + 1, lang)
    next(next() + 2)
    turns([...turns(), question])
    later(600, () => {
      const words = reply.text.split(/(?<=\s)/u)
      let shown = 0
      turns([...turns(), { ...reply, text: '' }])
      const tick = (): void => {
        shown += 1
        turns(turns().map((turn) => (turn.id === reply.id ? { ...turn, text: words.slice(0, shown).join('') } : turn)))
        if (shown < words.length) later(40, tick)
        else busy(false)
      }
      later(40, tick)
    })
  }
  // Inside the provider, for its commands and what is on screen.
  const Toolbar = component(() => {
    const commands = useMessageScroller()
    const seen = useMessageScrollerVisibility()
    const reading = memo(() => {
      const id = seen().visibleMessageIds[0]
      return id === undefined ? '' : say(lang, `reading #${id.slice(1)}`, `lecture : n° ${id.slice(1)}`)
    })
    return html`<div class="flex flex-wrap items-center gap-2 border-b p-3">
      ${Button({
        variant: 'outline',
        size: 'sm',
        disabled: () => turns()[0]?.n === FIRST,
        onClick: loadEarlier,
        children: say(lang, 'Load 1,000 earlier', 'Charger 1 000 plus anciens'),
      })}
      ${Button({
        variant: 'outline',
        size: 'sm',
        onClick: () => {
          const first = turns()[0]
          if (first !== undefined) commands.scrollToMessage(first.id, { align: 'start' })
        },
        children: say(lang, 'Go to the first', 'Aller au premier'),
      })}
      <span class="ms-auto text-xs text-muted-foreground tabular-nums">${() => `${count.format(turns().length)} messages`} · ${reading}</span>
    </div>`
  })
  return MessageScrollerProvider({
    autoScroll: true,
    children: () => html`${Card({
      class: 'mx-auto h-140 w-full max-w-md gap-0 py-0',
      children: html`
        ${Toolbar({})}
        <div class="min-h-0 flex-1">${MessageScroller({
          children: html`
            ${MessageScrollerViewport({
              label: say(lang, 'Messages', 'Messages'),
              children: MessageScrollerContent({
                busy,
                class: 'p-4',
                children: () =>
                  MessageScrollerItems<LongTurn>({
                    items: turns,
                    messageId: (turn) => turn.id,
                    scrollAnchor: (turn) => turn.role === 'user',
                    textValue: (turn) => turn.text,
                    render: (turn) =>
                      html`${() =>
                        turn().role === 'user'
                          ? Message({ align: 'end', variant: 'secondary', children: turn().text })
                          : Message({ variant: 'ghost', children: turn().text })}`,
                  }),
              }),
            })}
            ${MessageScrollerButton({ label: say(lang, 'Scroll to end', 'Aller à la fin') })}
          `,
        })}</div>
        <div class="flex items-center gap-2 border-t p-3">
          <span class="flex-1 truncate text-sm text-muted-foreground">${() => longTurn(next(), lang).text}</span>
          ${Button({ size: 'sm', disabled: busy, onClick: send, children: say(lang, 'Send', 'Envoyer') })}
        </div>
      `,
    })}`,
  })
}

function messageScroller(lang: Lang): TemplateResult {
  const script = chatScript(lang)
  // As shadcn's demo: the first exchange is there, the rest is queued.
  const initial = script.slice(0, 2)
  const turns = signal<readonly ChatTurn[]>(initial)
  const busy = signal(false)
  const timers = new Set<ReturnType<typeof setTimeout>>()
  const later = (ms: number, run: () => void): void => {
    const timer = setTimeout(() => {
      timers.delete(timer)
      run()
    }, ms)
    timers.add(timer)
  }
  const next = (): ChatTurn | undefined => {
    const list = turns()
    const queued = script[list.length]
    return queued?.role === 'user' ? queued : undefined
  }
  /** The reply arrives word by word, every 20 ms, as the demo's transport. */
  const stream = (reply: ChatTurn): void => {
    const words = reply.text.split(/(?<=\s)/u)
    let shown = 0
    turns([...turns(), { ...reply, text: '' }])
    const tick = (): void => {
      shown += 1
      turns(turns().map((turn) => (turn.id === reply.id ? { ...turn, text: words.slice(0, shown).join('') } : turn)))
      if (shown < words.length) later(20, tick)
      else busy(false)
    }
    later(20, tick)
  }
  const send = (event: Event): void => {
    event.preventDefault()
    const question = next()
    if (question === undefined || busy()) return
    busy(true)
    turns([...turns(), question])
    const reply = script[turns().length]
    if (reply === undefined) {
      busy(false)
      return
    }
    later(1000, () => stream(reply))
  }
  const reset = (): void => {
    for (const timer of timers) clearTimeout(timer)
    timers.clear()
    busy(false)
    turns(initial)
  }
  const paragraphs = (text: string): TemplateResult =>
    html`${text.split('\n\n').map((part) => html`<p>${part}</p>`)}`
  const render = (turn: () => ChatTurn): TemplateResult =>
    MessageScrollerItem({
      messageId: turn().id,
      scrollAnchor: turn().role === 'user',
      children: () =>
        turn().role === 'user'
          ? Message({ align: 'end', variant: 'secondary', children: turn().text })
          : Message({
              variant: 'ghost',
              children: html`<div class="flex flex-col gap-3">${paragraphs(turn().text)}</div>`,
            }),
    })
  return MessageScrollerProvider({
    children: () => html`<div class="relative flex w-full flex-col gap-4">
      ${Card({
        class: 'mx-auto h-140 w-full max-w-sm gap-0',
        children: html`
          ${CardHeader({
            class: 'gap-1 border-b',
            children: html`
              ${CardTitle({ children: say(lang, 'New Chat', 'Nouvelle discussion') })}
              ${CardDescription({ children: say(lang, 'How can I help you today?', 'Comment puis-je vous aider ?') })}
              ${CardAction({
                children: Tooltip({
                  children: () => html`
                    ${TooltipTrigger({
                      children: Button({
                        variant: 'outline',
                        size: 'icon',
                        label: say(lang, 'Reset conversation', 'Recommencer la conversation'),
                        disabled: busy,
                        onClick: reset,
                        children: RotateCwIcon(),
                      }),
                    })}
                    ${TooltipContent({ children: html`<p>${say(lang, 'Reset', 'Recommencer')}</p>` })}
                  `,
                }),
              })}
            `,
          })}
          ${CardContent({
            class: 'flex-1 overflow-hidden p-0',
            children: html`
              <div class="h-full" ?hidden="${() => turns().length > 0}">${Empty({
                class: 'h-full',
                children: EmptyHeader({
                  children: html`
                    ${EmptyMedia({ variant: 'icon', children: MessageCircleDashedIcon() })}
                    ${EmptyTitle({ children: say(lang, 'Morning, shadcn!', 'Bonjour, shadcn !') })}
                    ${EmptyDescription({
                      children: say(
                        lang,
                        'What are we working on today? Press send to start a new conversation',
                        'Sur quoi travaillons-nous aujourd’hui ? Appuyez sur envoyer pour commencer une conversation',
                      ),
                    })}
                  `,
                }),
              })}</div>
              <div class="h-full" ?hidden="${() => turns().length === 0}">${MessageScroller({
                children: html`
                  ${MessageScrollerViewport({
                    label: say(lang, 'Messages', 'Messages'),
                    children: MessageScrollerContent({
                      busy,
                      class: 'p-(--card-spacing)',
                      children: each(turns, (turn) => turn.id, render),
                    }),
                  })}
                  ${MessageScrollerButton({ label: say(lang, 'Scroll to end', 'Aller à la fin') })}
                `,
              })}</div>
            `,
          })}
          ${CardFooter({
            class: 'flex-col gap-2',
            children: html`<form class="w-full" @submit="${send}">${InputGroup({
              children: html`
                <div class="h-14 w-full px-3 py-2.5">
                  <span class="line-clamp-2 opacity-60 data-[status=ready]:opacity-100" data-status="${() => (busy() ? 'streaming' : 'ready')}">${() => {
                    const queued = next()
                    return queued === undefined
                      ? html`<span class="text-muted-foreground">${say(lang, 'No messages queued. Reset the conversation.', 'Plus aucun message en attente. Recommencez la conversation.')}</span>`
                      : queued.text
                  }}</span>
                </div>
                ${InputGroupAddon({
                  align: 'block-end',
                  class: 'pt-1',
                  children: html`
                    ${DropdownMenu({
                      children: () => html`${DropdownMenuTrigger({
                        class: cn(buttonVariants({ variant: 'outline' }), inputGroupButtonVariants({ size: 'icon-sm' })),
                        children: html`${PlusIcon()}<span class="sr-only">${say(lang, 'Add files', 'Ajouter des fichiers')}</span>`,
                      })}${DropdownMenuContent({
                        align: 'start',
                        side: 'top',
                        class: 'w-44',
                        children: () => html`
                          ${DropdownMenuItem({ children: html`${PaperclipIcon()}${say(lang, 'Add Photos & Files', 'Ajouter photos et fichiers')}` })}
                          ${DropdownMenuSeparator({})}
                          ${DropdownMenuItem({ children: html`${ImageIcon()}${say(lang, 'Create Image', 'Créer une image')}` })}
                          ${DropdownMenuItem({ children: html`${TelescopeIcon()}${say(lang, 'Deep Research', 'Recherche approfondie')}` })}
                          ${DropdownMenuItem({ children: html`${GlobeIcon()}${say(lang, 'Web Search', 'Recherche web')}` })}
                        `,
                      })}`,
                    })}
                    ${InputGroupButton({
                      type: 'submit',
                      variant: 'default',
                      size: 'icon-sm',
                      disabled: () => next() === undefined || busy(),
                      class: 'ml-auto',
                      children: html`${ArrowUpIcon()}<span class="sr-only">${say(lang, 'Send', 'Envoyer')}</span>`,
                    })}
                  `,
                })}
              `,
            })}</form>`,
          })}
        `,
      })}
      <div class="px-0.5 text-center text-xs text-muted-foreground">${say(
        lang,
        'Demo is read only. Press send to send messages.',
        'La démo est en lecture seule. Appuyez sur envoyer pour envoyer les messages.',
      )}</div>
    </div>`,
  })
}

function questionnaire(lang: Lang): TemplateResult {
  const choice = (title: string, detail: string): TemplateResult =>
    html`<span class="font-medium">${title}</span><span class="text-muted-foreground">${detail}</span>`
  const questions: Question[] = [
    {
      id: 'direction',
      type: 'single',
      required: true,
      prompt: say(lang, 'What should the agent build next?', 'Que doit construire l’agent ensuite ?'),
      description: say(lang, 'Choose a direction or describe another task.', 'Choisissez une direction ou décrivez une autre tâche.'),
      options: [
        {
          value: 'tool-calls',
          label: choice(
            say(lang, 'Tool call timeline', 'Chronologie des appels d’outils'),
            say(lang, 'Show what the agent ran and what came back.', 'Montrer ce que l’agent a lancé et ce qui est revenu.'),
          ),
        },
        {
          value: 'approvals',
          label: choice(
            say(lang, 'Approval checkpoints', 'Points de validation'),
            say(lang, 'Ask before sensitive or destructive actions.', 'Demander avant les actions sensibles ou destructrices.'),
          ),
        },
        {
          value: 'handoffs',
          label: choice(
            say(lang, 'Sub-agent handoffs', 'Passages aux sous-agents'),
            say(lang, 'Make delegated work and results easier to follow.', 'Rendre le travail délégué et ses résultats plus faciles à suivre.'),
          ),
        },
      ],
    },
    {
      id: 'signals',
      type: 'multiple',
      prompt: say(lang, 'What should every progress update include?', 'Que doit contenir chaque point d’avancement ?'),
      description: say(lang, 'Select all that apply, or skip this question.', 'Cochez tout ce qui s’applique, ou passez cette question.'),
      options: [
        { value: 'progress', label: say(lang, 'Progress', 'Avancement') },
        { value: 'decisions', label: say(lang, 'Decisions', 'Décisions') },
        { value: 'risks', label: say(lang, 'Risks', 'Risques') },
        { value: 'next-step', label: say(lang, 'Next step', 'Prochaine étape') },
      ],
    },
    {
      id: 'timing',
      type: 'single',
      required: true,
      prompt: say(lang, 'When should work begin?', 'Quand le travail doit-il commencer ?'),
      description: say(lang, 'Choose when the agent should begin the work.', 'Choisissez quand l’agent doit commencer.'),
      options: [
        { value: 'now', label: say(lang, 'Start now', 'Commencer maintenant') },
        { value: 'next-cycle', label: say(lang, 'Next development cycle', 'Prochain cycle de développement') },
        { value: 'backlog', label: say(lang, 'Add it to the backlog', 'L’ajouter au backlog') },
      ],
    },
  ]
  const none = say(lang, 'None', 'Aucun')
  const text = (answer: Answers[string] | undefined): string =>
    answer === undefined ? none : typeof answer === 'string' ? answer : answer.join(', ') || none
  return html`${Sonner(lang === 'fr' ? { containerAriaLabel: 'Notifications' } : {})}${Questionnaire({
    class: 'mx-auto max-w-md',
    questions,
    nextLabel: say(lang, 'Next', 'Suivant'),
    submitLabel: say(lang, 'Save plan', 'Enregistrer le plan'),
    onComplete: (answers) =>
      sonnerToast(say(lang, 'Agent plan saved', 'Plan de l’agent enregistré'), {
        description: say(
          lang,
          `Direction: ${text(answers.direction)} · Progress signals: ${text(answers.signals)} · Timing: ${text(answers.timing)}`,
          `Direction : ${text(answers.direction)} · Points d’avancement : ${text(answers.signals)} · Moment : ${text(answers.timing)}`,
        ),
      }),
    ...(lang === 'fr'
      ? {
          backLabel: 'Retour',
          skipLabel: 'Passer',
          progressLabel: 'Progression',
          counterLabel: (position: number, total: number) => `Question ${position} sur ${total}`,
        }
      : {}),
  })}`
}

function sidebar(lang: Lang): TemplateResult {
  const teams = [
    { name: 'Acme Inc', logo: GalleryVerticalEndIcon, plan: 'Enterprise' },
    { name: 'Acme Corp.', logo: AudioWaveformIcon, plan: 'Startup' },
    { name: 'Evil Corp.', logo: CommandIcon, plan: say(lang, 'Free', 'Gratuit') },
  ]
  const navMain = [
    {
      title: say(lang, 'Playground', 'Bac à sable'),
      icon: SquareTerminalIcon,
      isActive: true,
      items: [say(lang, 'History', 'Historique'), say(lang, 'Starred', 'Favoris'), say(lang, 'Settings', 'Réglages')],
    },
    {
      title: say(lang, 'Models', 'Modèles'),
      icon: BotIcon,
      items: ['Genesis', 'Explorer', 'Quantum'],
    },
    {
      title: 'Documentation',
      icon: BookOpenIcon,
      items: [
        'Introduction',
        say(lang, 'Get Started', 'Premiers pas'),
        say(lang, 'Tutorials', 'Tutoriels'),
        say(lang, 'Changelog', 'Journal des modifications'),
      ],
    },
    {
      title: say(lang, 'Settings', 'Réglages'),
      icon: Settings2Icon,
      items: [
        say(lang, 'General', 'Général'),
        say(lang, 'Team', 'Équipe'),
        say(lang, 'Billing', 'Facturation'),
        say(lang, 'Limits', 'Limites'),
      ],
    },
  ]
  const projects = [
    { name: say(lang, 'Design Engineering', 'Ingénierie du design'), icon: FrameIcon },
    { name: say(lang, 'Sales & Marketing', 'Ventes et marketing'), icon: PieChartIcon },
    { name: say(lang, 'Travel', 'Voyages'), icon: MapIcon },
  ]
  // A picture from the docs' own public folder, as the avatar demo uses.
  const user = { name: 'shadcn', email: 'm@example.com', avatar: '/images/features/frontend.webp' }
  const activeTeam = signal(teams[0])
  const openLook = 'data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'

  const teamSwitcher = (): TemplateResult =>
    SidebarMenu({
      children: SidebarMenuItem({
        children: DropdownMenu({
          children: () => html`${DropdownMenuTrigger({
            class: cn(sidebarMenuButtonVariants({ size: 'lg' }), openLook),
            children: () => {
              const team = activeTeam()
              return team === undefined
                ? null
                : html`<div class="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">${team.logo({ class: 'size-4' })}</div>
                    <div class="grid flex-1 text-left text-sm leading-tight">
                      <span class="truncate font-medium">${team.name}</span>
                      <span class="truncate text-xs">${team.plan}</span>
                    </div>
                    ${ChevronsUpDownIcon({ class: 'ml-auto' })}`
            },
          })}${DropdownMenuContent({
            class: 'min-w-56 rounded-lg',
            align: 'start',
            side: 'right',
            sideOffset: 4,
            children: () => html`
              ${DropdownMenuGroup({
                children: html`
                  ${DropdownMenuLabel({ class: 'text-xs text-muted-foreground', children: say(lang, 'Teams', 'Équipes') })}
                  ${teams.map((team, index) =>
                    DropdownMenuItem({
                      class: 'gap-2 p-2',
                      onSelect: () => activeTeam(team),
                      children: html`<div class="flex size-6 items-center justify-center rounded-md border">${team.logo({ class: 'size-3.5 shrink-0' })}</div>
                        ${team.name}${DropdownMenuShortcut({ children: `⌘${index + 1}` })}`,
                    }),
                  )}
                `,
              })}
              ${DropdownMenuSeparator({})}
              ${DropdownMenuGroup({
                children: DropdownMenuItem({
                  class: 'gap-2 p-2',
                  children: html`<div class="flex size-6 items-center justify-center rounded-md border bg-transparent">${PlusIcon({ class: 'size-4' })}</div>
                    <div class="font-medium text-muted-foreground">${say(lang, 'Add team', 'Ajouter une équipe')}</div>`,
                }),
              })}
            `,
          })}`,
        }),
      }),
    })

  const navMainGroup = (): TemplateResult =>
    SidebarGroup({
      children: html`
        ${SidebarGroupLabel({ children: say(lang, 'Platform', 'Plateforme') })}
        ${SidebarMenu({
          children: navMain.map((item) =>
            SidebarMenuItem({
              children: Collapsible({
                defaultOpen: item.isActive === true,
                class: 'group/collapsible',
                children: () => html`
                  ${CollapsibleTrigger({
                    class: sidebarMenuButtonVariants({}),
                    children: html`${item.icon()}<span>${item.title}</span>${ChevronRightIcon({
                      class: 'ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90',
                    })}`,
                  })}
                  ${CollapsibleContent({
                    children: SidebarMenuSub({
                      children: item.items.map((title) =>
                        SidebarMenuSubItem({
                          children: SidebarMenuSubButton({ href: '#', children: html`<span>${title}</span>` }),
                        }),
                      ),
                    }),
                  })}
                `,
              }),
            }),
          ),
        })}
      `,
    })

  const navProjects = (): TemplateResult =>
    SidebarGroup({
      class: 'group-data-[collapsible=icon]:hidden',
      children: html`
        ${SidebarGroupLabel({ children: say(lang, 'Projects', 'Projets') })}
        ${SidebarMenu({
          children: html`
            ${projects.map((project) =>
              SidebarMenuItem({
                children: html`
                  ${SidebarMenuButton({ href: '#', children: html`${project.icon()}<span>${project.name}</span>` })}
                  ${DropdownMenu({
                    children: () => html`${DropdownMenuTrigger({
                      class: 'absolute top-1.5 right-1 flex aspect-square w-5 items-center justify-center rounded-md p-0 text-sidebar-foreground ring-sidebar-ring outline-hidden transition-transform group-data-[collapsible=icon]:hidden peer-hover/menu-button:text-sidebar-accent-foreground peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1 after:absolute after:-inset-2 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 md:after:hidden [&>svg]:size-4 [&>svg]:shrink-0 group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 peer-data-active/menu-button:text-sidebar-accent-foreground aria-expanded:opacity-100 md:opacity-0',
                      children: html`${MoreHorizontalIcon()}<span class="sr-only">${say(lang, 'More', 'Plus')}</span>`,
                    })}${DropdownMenuContent({
                      class: 'w-48 rounded-lg',
                      side: 'right',
                      align: 'start',
                      children: () => html`
                        ${DropdownMenuGroup({
                          children: html`
                            ${DropdownMenuItem({ children: html`${FolderIcon({ class: 'text-muted-foreground' })}<span>${say(lang, 'View Project', 'Voir le projet')}</span>` })}
                            ${DropdownMenuItem({ children: html`${ForwardIcon({ class: 'text-muted-foreground' })}<span>${say(lang, 'Share Project', 'Partager le projet')}</span>` })}
                          `,
                        })}
                        ${DropdownMenuSeparator({})}
                        ${DropdownMenuGroup({
                          children: DropdownMenuItem({ children: html`${Trash2Icon({ class: 'text-muted-foreground' })}<span>${say(lang, 'Delete Project', 'Supprimer le projet')}</span>` }),
                        })}
                      `,
                    })}`,
                  })}
                `,
              }),
            )}
            ${SidebarMenuItem({
              children: SidebarMenuButton({
                class: 'text-sidebar-foreground/70',
                children: html`${MoreHorizontalIcon({ class: 'text-sidebar-foreground/70' })}<span>${say(lang, 'More', 'Plus')}</span>`,
              }),
            })}
          `,
        })}
      `,
    })

  const userAvatar = (): TemplateResult =>
    Avatar({
      class: 'h-8 w-8 rounded-lg',
      children: () => html`${AvatarImage({ src: user.avatar, alt: user.name })}${AvatarFallback({ class: 'rounded-lg', children: 'CN' })}`,
    })
  const userLines = html`<div class="grid flex-1 text-left text-sm leading-tight">
    <span class="truncate font-medium">${user.name}</span>
    <span class="truncate text-xs">${user.email}</span>
  </div>`
  const navUser = (): TemplateResult =>
    SidebarMenu({
      children: SidebarMenuItem({
        children: DropdownMenu({
          children: () => html`${DropdownMenuTrigger({
            class: cn(sidebarMenuButtonVariants({ size: 'lg' }), openLook),
            children: html`${userAvatar()}${userLines}${ChevronsUpDownIcon({ class: 'ml-auto size-4' })}`,
          })}${DropdownMenuContent({
            class: 'min-w-56 rounded-lg',
            side: 'right',
            align: 'end',
            sideOffset: 4,
            children: () => html`
              ${DropdownMenuGroup({
                children: DropdownMenuLabel({
                  class: 'p-0 font-normal',
                  children: html`<div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm">${userAvatar()}<div class="grid flex-1 text-left text-sm leading-tight">
                    <span class="truncate font-medium">${user.name}</span>
                    <span class="truncate text-xs">${user.email}</span>
                  </div></div>`,
                }),
              })}
              ${DropdownMenuSeparator({})}
              ${DropdownMenuGroup({ children: DropdownMenuItem({ children: html`${SparklesIcon()}${say(lang, 'Upgrade to Pro', 'Passer à Pro')}` }) })}
              ${DropdownMenuSeparator({})}
              ${DropdownMenuGroup({
                children: html`
                  ${DropdownMenuItem({ children: html`${BadgeCheckIcon()}${say(lang, 'Account', 'Compte')}` })}
                  ${DropdownMenuItem({ children: html`${CreditCardIcon()}${say(lang, 'Billing', 'Facturation')}` })}
                  ${DropdownMenuItem({ children: html`${BellIcon()}Notifications` })}
                `,
              })}
              ${DropdownMenuSeparator({})}
              ${DropdownMenuGroup({ children: DropdownMenuItem({ children: html`${LogOutIcon()}${say(lang, 'Log out', 'Se déconnecter')}` }) })}
            `,
          })}`,
        }),
      }),
    })

  // The demo frame stands in for the page: the provider fills it, and the
  // column, fixed to the viewport in an app, fills the provider. The frame is
  // narrower than shadcn's 768 px breakpoint, so the desktop layout is kept
  // down to 640 px; under that the column is a sheet again.
  return html`<div class="h-[36rem] w-full overflow-hidden rounded-lg border">${SidebarProvider({
    class: 'h-full min-h-0',
    mobileBreakpoint: 640,
    children: () => html`
      ${Sidebar({
        collapsible: 'icon',
        class: 'h-full',
        label: say(lang, 'Main navigation', 'Navigation principale'),
        closeLabel: say(lang, 'Close', 'Fermer'),
        children: () => html`
          ${SidebarHeader({ children: teamSwitcher() })}
          ${SidebarContent({ children: html`${navMainGroup()}${navProjects()}` })}
          ${SidebarFooter({ children: navUser() })}
          ${SidebarRail({ label: say(lang, 'Toggle Sidebar', 'Afficher ou masquer le menu') })}
        `,
      })}
      ${SidebarInset({
        children: html`<header class="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div class="flex items-center gap-2 px-4">
            ${SidebarTrigger({ class: '-ml-1', label: say(lang, 'Toggle Sidebar', 'Afficher ou masquer le menu') })}
            ${Separator({ orientation: 'vertical', class: 'mr-2 data-[orientation=vertical]:h-4' })}
            ${Breadcrumb({
              children: BreadcrumbList({
                children: html`
                  ${BreadcrumbItem({
                    class: 'hidden md:block',
                    children: BreadcrumbLink({ href: '#', children: say(lang, 'Build Your Application', 'Construire votre application') }),
                  })}
                  ${BreadcrumbSeparator({ class: 'hidden md:block' })}
                  ${BreadcrumbItem({ children: BreadcrumbPage({ children: say(lang, 'Data Fetching', 'Chargement des données') }) })}
                `,
              }),
            })}
          </div>
        </header>`,
      })}
    `,
  })}</div>`
}

function sonner(lang: Lang): TemplateResult {
  return html`${Sonner(
    lang === 'fr'
      ? { containerAriaLabel: 'Notifications', toastOptions: { closeButtonAriaLabel: 'Fermer la notification' } }
      : {},
  )}${Button({
    variant: 'outline',
    onClick: () =>
      sonnerToast(say(lang, 'Event has been created', 'L’événement a été créé'), {
        description: say(lang, 'Sunday, December 03, 2023 at 9:00 AM', 'Dimanche 3 décembre 2023 à 9 h 00'),
        action: { label: say(lang, 'Undo', 'Annuler'), onClick: () => {} },
      }),
    children: say(lang, 'Show Toast', 'Afficher le toast'),
  })}`
}

function toastDemo(lang: Lang): TemplateResult {
  function showToast(): void {
    const id = toast.add({
      title: say(lang, 'Event created', 'Événement créé'),
      description: say(lang, 'Sunday, December 3 at 9:00 AM', 'Dimanche 3 décembre à 9 h 00'),
      actionProps: {
        children: say(lang, 'Undo', 'Annuler'),
        onClick() {
          toast.close(id)
        },
      },
    })
  }

  return html`${Toaster(lang === 'fr' ? { closeLabel: 'Fermer la notification' } : {})}${Button({
    variant: 'outline',
    onClick: showToast,
    children: say(lang, 'Show Toast', 'Afficher le toast'),
  })}`
}

export const ORGANISMS: Record<string, Demo> = {
  agenda,
  calendar,
  carousel,
  'carousel-api': carouselApi,
  chart,
  command,
  'command-items': commandItems,
  'commit-graph': commitGraph,
  'data-table': dataTable,
  'data-table-virtual': dataTableVirtual,
  form: formDemo,
  'message-scroller': messageScroller,
  'message-scroller-items': messageScrollerItems,
  questionnaire,
  sidebar,
  sonner,
  toast: toastDemo,
  tree,
  'diff-view': diffView,
  'log-view': logView,
  'virtual-grid': virtualGrid,
}
