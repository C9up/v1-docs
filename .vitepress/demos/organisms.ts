/**
 * The demos of nebula's organisms that stay in the page (tables, calendars,
 * charts, forms…), by registry name. The ones that open a surface over the
 * page are in overlays.ts.
 */

import { form, html, signal, type TemplateResult } from '@c9up/aurora'
import {
  Agenda,
  type AgendaChange,
  type AgendaEvent,
  type Answers,
  Badge,
  Button,
  Calendar,
  CalendarIcon,
  Carousel,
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
  CommandList,
  CommandSeparator,
  CommandShortcut,
  DataTable,
  Form,
  Message,
  MessageScroller,
  type Question,
  Questionnaire,
  SearchIcon,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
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
  bind,
  toast,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

/** The locale a demo formats dates and numbers in. */
const localeOf = (lang: Lang): string => (lang === 'fr' ? 'fr-CH' : 'en-GB')

/** A line under a demo that tells what the last action did. */
function status(lang: Lang, last: () => string | undefined): TemplateResult {
  return html`<p class="text-muted-foreground text-sm">${() =>
    `${say(lang, 'Last action: ', 'Dernière action : ')}${last() ?? '—'}`}</p>`
}

interface Member {
  name: string
  email: string
  role: string
  joined: Date
}

const MEMBERS: readonly Member[] = [
  { name: 'Ada Lovelace', email: 'ada@example.ch', role: 'Admin', joined: new Date(2024, 2, 4) },
  { name: 'Alan Turing', email: 'alan@example.ch', role: 'Editor', joined: new Date(2025, 0, 17) },
  { name: 'Grace Hopper', email: 'grace@example.ch', role: 'Editor', joined: new Date(2023, 8, 29) },
  { name: 'Margaret Hamilton', email: 'margaret@example.ch', role: 'Viewer', joined: new Date(2025, 5, 2) },
  { name: 'Edsger Dijkstra', email: 'edsger@example.ch', role: 'Viewer', joined: new Date(2024, 10, 11) },
  { name: 'Barbara Liskov', email: 'barbara@example.ch', role: 'Admin', joined: new Date(2022, 4, 23) },
]

function dataTable(lang: Lang): TemplateResult {
  const joined = new Intl.DateTimeFormat(lang, { dateStyle: 'medium' })
  const columns: readonly Column<Member>[] = [
    { key: 'name', header: say(lang, 'Name', 'Nom') },
    { key: 'email', header: 'Email' },
    {
      key: 'role',
      header: say(lang, 'Role', 'Rôle'),
      cell: (member) => Badge({ variant: 'secondary', children: member.role }),
    },
    {
      key: 'joined',
      header: say(lang, 'Joined', 'Arrivée'),
      cell: (member) => joined.format(member.joined),
      sortValue: (member) => member.joined.getTime(),
    },
  ]
  return html`<div class="w-full">${DataTable<Member>({
    columns,
    rows: MEMBERS,
    rowKey: (member) => member.email,
    pageSize: 4,
    filterPlaceholder: say(lang, 'Filter by name or email…', 'Filtrer par nom ou e-mail…'),
    filterLabel: say(lang, 'Filter members', 'Filtrer les membres'),
    ...(lang === 'fr'
      ? {
          paginationLabels: {
            navigation: 'Pagination',
            previous: 'Précédent',
            previousPage: 'Page précédente',
            next: 'Suivant',
            nextPage: 'Page suivante',
            morePages: 'Autres pages',
          },
        }
      : {}),
    filterMatch: (member, query) =>
      member.name.toLowerCase().includes(query) || member.email.toLowerCase().includes(query),
  })}</div>`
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
  const day = signal<Date | undefined>(undefined)
  const long = new Intl.DateTimeFormat(localeOf(lang), { dateStyle: 'full' })
  return html`<div class="flex flex-col gap-3">
    ${Calendar({
      value: day,
      onValueChange: (picked) => day(picked),
      locale: localeOf(lang),
      class: 'rounded-md border',
      ...(lang === 'fr' ? { labels: { previousMonth: 'Mois précédent', nextMonth: 'Mois suivant' } } : {}),
    })}
    <p class="text-muted-foreground text-sm">${() => {
      const picked = day()
      return `${say(lang, 'Picked: ', 'Choisi : ')}${picked === undefined ? '—' : long.format(picked)}`
    }}</p>
  </div>`
}

function carousel(lang: Lang): TemplateResult {
  const slides = [
    { title: say(lang, 'Starter', 'Découverte'), price: 'CHF 0' },
    { title: say(lang, 'Team', 'Équipe'), price: 'CHF 12' },
    { title: say(lang, 'Business', 'Entreprise'), price: 'CHF 49' },
    { title: say(lang, 'Enterprise', 'Grand compte'), price: say(lang, 'On request', 'Sur demande') },
  ]
  const french = lang === 'fr'
  // The arrows sit 3rem outside the strip: room for them.
  return html`<div class="w-full" style="padding-inline: 3rem">${Carousel({
    label: say(lang, 'Plans', 'Formules'),
    ...(french ? { roleDescription: 'carrousel' } : {}),
    children: () => html`
      ${CarouselContent({
        children: slides.map((slide) =>
          CarouselItem({
            ...(french
              ? { roleDescription: 'diapositive', label: (position: number, count: number) => `${position} sur ${count}` }
              : {}),
            children: html`<div class="bg-muted flex h-32 flex-col items-center justify-center gap-1 rounded-lg border">
              <span class="text-lg font-semibold">${slide.title}</span>
              <span class="text-muted-foreground text-sm">${slide.price}</span>
            </div>`,
          }),
        ),
      })}
      ${CarouselPrevious(french ? { label: 'Diapositive précédente' } : {})}
      ${CarouselNext(french ? { label: 'Diapositive suivante' } : {})}
    `,
  })}</div>`
}

function chart(lang: Lang): TemplateResult {
  const months =
    lang === 'fr'
      ? ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin']
      : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
  const desktop = [186, 305, 237, 73, 209, 214]
  const mobile = [80, 200, 120, 190, 130, 140]
  const data: ChartDatum[] = months.map((month, index) => ({
    month,
    desktop: desktop[index],
    mobile: mobile[index],
  }))
  const series = [
    { key: 'desktop', label: say(lang, 'Desktop', 'Ordinateur') },
    { key: 'mobile', label: say(lang, 'Mobile', 'Mobile') },
  ]
  return html`<div class="w-full">${Chart({
    type: 'bar',
    label: say(lang, 'Visitors per month', 'Visiteurs par mois'),
    categoryKey: 'month',
    data,
    series,
    height: 220,
    locale: localeOf(lang),
    ...(lang === 'fr'
      ? { roleDescription: 'graphique', keyboardHint: 'Les flèches lisent chaque catégorie.' }
      : {}),
  })}</div>`
}

function command(lang: Lang): TemplateResult {
  const last = signal<string | undefined>(undefined)
  const item = (value: string, en: string, fr: string, shortcut?: string): TemplateResult =>
    CommandItem({
      value,
      textValue: say(lang, en, fr),
      onSelect: () => last(say(lang, en, fr)),
      children:
        shortcut === undefined
          ? say(lang, en, fr)
          : html`${say(lang, en, fr)}${CommandShortcut({ children: shortcut })}`,
    })
  return html`<div class="flex w-full max-w-lg flex-col gap-3">
    ${Command({
      class: 'rounded-lg border shadow-md',
      children: () => html`
        ${CommandInput({ placeholder: say(lang, 'Type a command or search…', 'Tapez une commande ou cherchez…') })}
        ${CommandList({
          children: () => html`
            ${CommandEmpty({ children: say(lang, 'No results found.', 'Aucun résultat.') })}
            ${CommandGroup({
              heading: say(lang, 'Files', 'Fichiers'),
              children: () => html`
                ${item('new', 'New file', 'Nouveau fichier', '⌘N')}
                ${item('save', 'Save', 'Enregistrer', '⌘S')}
              `,
            })}
            ${CommandSeparator({})}
            ${CommandGroup({
              heading: say(lang, 'Help', 'Aide'),
              children: () => html`
                ${item('docs', 'Documentation', 'Documentation')}
                ${item('shortcuts', 'Keyboard shortcuts', 'Raccourcis clavier')}
              `,
            })}
          `,
        })}
      `,
    })}
    ${status(lang, last)}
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

interface Turn {
  id: number
  author: string
  mine: boolean
  text: string
  sentAt: Date
}

function messageScroller(lang: Lang): TemplateResult {
  const time = new Intl.DateTimeFormat(localeOf(lang), { timeStyle: 'short' })
  const at = (minutes: number): Date => new Date(2026, 10, 16, 9, minutes)
  const turns = signal<readonly Turn[]>([
    { id: 1, author: 'Ada', mine: false, text: say(lang, 'Hi! Is the report ready?', 'Salut ! Le rapport est prêt ?'), sentAt: at(2) },
    { id: 2, author: say(lang, 'You', 'Vous'), mine: true, text: say(lang, 'Almost, one chart left.', 'Presque, il reste un graphique.'), sentAt: at(3) },
    { id: 3, author: 'Ada', mine: false, text: say(lang, 'Great, send it when it is done.', 'Parfait, envoie-le quand il est fini.'), sentAt: at(4) },
    { id: 4, author: say(lang, 'You', 'Vous'), mine: true, text: say(lang, 'Will do.', 'Ça marche.'), sentAt: at(5) },
    { id: 5, author: 'Ada', mine: false, text: say(lang, 'Thanks!', 'Merci !'), sentAt: at(6) },
  ])
  const replies = [
    say(lang, 'Here it is.', 'Le voici.'),
    say(lang, 'I added the March figures.', 'J’ai ajouté les chiffres de mars.'),
    say(lang, 'Tell me if anything is missing.', 'Dis-moi s’il manque quelque chose.'),
  ]
  const send = (): void => {
    const list = turns()
    const last = list.at(-1)
    turns([
      ...list,
      {
        id: (last?.id ?? 0) + 1,
        author: say(lang, 'You', 'Vous'),
        mine: true,
        text: replies[list.length % replies.length] ?? '',
        sentAt: at(list.length + 2),
      },
    ])
  }
  return html`<div class="flex w-full max-w-lg flex-col gap-3">
    <div style="height: 16rem">${MessageScroller({
      label: say(lang, 'Conversation with Ada', 'Conversation avec Ada'),
      jumpLabel: say(lang, 'Jump to latest', 'Aller au dernier message'),
      class: 'h-full rounded-lg border',
      children: () =>
        turns().map((turn) =>
          Message({
            author: turn.mine ? undefined : turn.author,
            align: turn.mine ? 'end' : 'start',
            variant: turn.mine ? 'accent' : 'default',
            timestamp: turn.sentAt,
            formatTime: (date) => time.format(date),
            children: turn.text,
          }),
        ),
    })}</div>
    <div>${Button({ variant: 'outline', onClick: send, children: say(lang, 'Send a reply', 'Envoyer une réponse') })}</div>
  </div>`
}

function questionnaire(lang: Lang): TemplateResult {
  const done = signal<Answers | undefined>(undefined)
  const questions: Question[] = [
    { id: 'name', type: 'text', prompt: say(lang, 'Your name?', 'Votre nom ?'), required: true },
    {
      id: 'plan',
      type: 'single',
      prompt: say(lang, 'Which plan are you on?', 'Quelle formule avez-vous ?'),
      options: [
        { value: 'free', label: say(lang, 'Free', 'Gratuite') },
        { value: 'team', label: say(lang, 'Team', 'Équipe'), description: say(lang, 'Up to 20 seats', 'Jusqu’à 20 places') },
      ],
    },
    {
      id: 'features',
      type: 'multiple',
      prompt: say(lang, 'What do you use?', 'Qu’utilisez-vous ?'),
      description: say(lang, 'Tick everything that applies.', 'Cochez tout ce qui s’applique.'),
      options: [
        { value: 'reports', label: say(lang, 'Reports', 'Rapports') },
        { value: 'exports', label: say(lang, 'Exports', 'Exports') },
        { value: 'api', label: say(lang, 'The API', 'L’API') },
      ],
    },
  ]
  return html`<div class="flex w-full max-w-lg flex-col gap-3">
    ${Questionnaire({
      questions,
      onComplete: (answers) => done(answers),
      ...(lang === 'fr'
        ? {
            backLabel: 'Retour',
            nextLabel: 'Suivant',
            skipLabel: 'Passer',
            submitLabel: 'Envoyer',
            progressLabel: 'Progression',
            counterLabel: (position: number, total: number) => `Question ${position} sur ${total}`,
          }
        : {}),
    })}
    <p class="text-muted-foreground text-sm" role="status">${() => {
      const answers = done()
      return answers === undefined ? '' : `${say(lang, 'Sent: ', 'Envoyé : ')}${JSON.stringify(answers)}`
    }}</p>
  </div>`
}

function sidebar(lang: Lang): TemplateResult {
  const path = signal('/inbox')
  const entry = (href: string, en: string, fr: string, icon?: TemplateResult): TemplateResult =>
    SidebarMenuButton({
      href: `#${href}`,
      tooltip: say(lang, en, fr),
      active: () => path() === href,
      onClick: () => path(href),
      children: html`${icon ?? null}<span>${say(lang, en, fr)}</span>`,
    })
  return html`<div class="w-full overflow-hidden rounded-lg border" style="height: 18rem">${SidebarProvider({
    class: 'min-h-0 h-full',
    children: () => html`
      ${Sidebar({
        label: say(lang, 'Main navigation', 'Navigation principale'),
        closeLabel: say(lang, 'Close', 'Fermer'),
        class: 'h-full',
        children: () => html`
          ${SidebarContent({
            children: SidebarGroup({
              children: html`
                ${SidebarGroupLabel({ children: say(lang, 'Workspace', 'Espace de travail') })}
                ${SidebarGroupContent({
                  children: SidebarMenu({
                    children: html`
                      ${SidebarMenuItem({
                        children: html`${entry('/inbox', 'Inbox', 'Boîte de réception', SearchIcon())}${SidebarMenuBadge({ children: '3' })}`,
                      })}
                      ${SidebarMenuItem({ children: entry('/calendar', 'Calendar', 'Agenda', CalendarIcon()) })}
                      ${SidebarMenuItem({ children: entry('/reports', 'Reports', 'Rapports') })}
                    `,
                  }),
                })}
              `,
            }),
          })}
          ${SidebarRail({ label: say(lang, 'Toggle the menu', 'Afficher ou masquer le menu') })}
        `,
      })}
      ${SidebarInset({
        children: html`
          <header class="flex h-12 items-center gap-2 border-b px-2">
            ${SidebarTrigger({ label: say(lang, 'Toggle the menu', 'Afficher ou masquer le menu') })}
            <span class="text-sm font-medium">${() => path()}</span>
          </header>
          <div class="text-muted-foreground p-4 text-sm">${say(
            lang,
            'The page sits here. Below 768 px wide, the menu opens as a sheet from the trigger.',
            'La page se place ici. Sous 768 px de large, le menu s’ouvre en panneau depuis le bouton.',
          )}</div>
        `,
      })}
    `,
  })}</div>`
}

function sonner(lang: Lang): TemplateResult {
  return html`<div class="flex flex-wrap gap-3">
    ${Sonner({
      richColors: true,
      closeButton: true,
      ...(lang === 'fr'
        ? { containerAriaLabel: 'Notifications', toastOptions: { closeButtonAriaLabel: 'Fermer la notification' } }
        : {}),
    })}
    ${Button({
      variant: 'outline',
      onClick: () =>
        sonnerToast(say(lang, 'Event created', 'Événement créé'), {
          description: say(lang, 'Sunday, 9:00', 'Dimanche, 9 h 00'),
          action: { label: say(lang, 'Undo', 'Annuler'), onClick: () => {} },
        }),
      children: say(lang, 'Create an event', 'Créer un événement'),
    })}
    ${Button({
      variant: 'outline',
      onClick: () => sonnerToast.success(say(lang, 'Changes saved', 'Modifications enregistrées')),
      children: say(lang, 'Save', 'Enregistrer'),
    })}
    ${Button({
      variant: 'outline',
      onClick: () => sonnerToast.error(say(lang, 'Could not save', 'Échec de l’enregistrement')),
      children: say(lang, 'Fail', 'Échouer'),
    })}
  </div>`
}

function toaster(lang: Lang): TemplateResult {
  return html`<div class="flex flex-wrap gap-3">
    ${Toaster(lang === 'fr' ? { closeButtonAriaLabel: 'Fermer la notification' } : {})}
    ${Button({
      variant: 'outline',
      onClick: () =>
        toast.success(
          say(lang, 'Changes saved', 'Modifications enregistrées'),
          say(lang, 'They are live for everyone.', 'Elles sont visibles par tous.'),
        ),
      children: say(lang, 'Save', 'Enregistrer'),
    })}
    ${Button({
      variant: 'outline',
      onClick: () =>
        toast.error(
          say(lang, 'Could not save', 'Échec de l’enregistrement'),
          say(lang, 'The server did not answer.', 'Le serveur n’a pas répondu.'),
        ),
      children: say(lang, 'Fail', 'Échouer'),
    })}
  </div>`
}

export const ORGANISMS: Record<string, Demo> = {
  agenda,
  calendar,
  carousel,
  chart,
  command,
  'data-table': dataTable,
  form: formDemo,
  'message-scroller': messageScroller,
  questionnaire,
  sidebar,
  sonner,
  toaster,
}
