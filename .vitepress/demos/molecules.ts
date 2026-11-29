/** The demos of nebula's molecules, by registry name. */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDescription,
  AlertTitle,
  Attachment,
  Blockquote,
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Bubble,
  Button,
  ButtonGroup,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  fieldIds,
  H2,
  InfoIcon,
  InlineCode,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
  Label,
  Lead,
  List,
  Message,
  P,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PasswordInput,
  PasswordStrength,
  Picture,
  PieceMap,
  PieceMapLegend,
  type Piece,
  REGEXP_ONLY_DIGITS,
  RadioGroup,
  RadioGroupItem,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  SearchIcon,
  setImageResolver,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ToggleGroup,
  ToggleGroupItem,
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  TriangleAlertIcon,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

function password(lang: Lang): TemplateResult {
  const value = signal('')
  return html`<div class="flex w-full max-w-sm flex-col gap-2">
    ${Label({ for: 'password', children: say(lang, 'New password', 'Nouveau mot de passe') })}
    ${PasswordInput({
      id: 'password',
      name: 'password',
      autocomplete: 'new-password',
      value,
      onInput: (typed) => value(typed),
      describedBy: 'password-strength',
      showLabel: say(lang, 'Show password', 'Afficher le mot de passe'),
      hideLabel: say(lang, 'Hide password', 'Masquer le mot de passe'),
    })}
    ${PasswordStrength({
      password: value,
      id: 'password-strength',
      label: say(lang, 'Password strength', 'Force du mot de passe'),
      labels:
        lang === 'fr'
          ? ['Très faible', 'Faible', 'Moyen', 'Fort', 'Très fort']
          : ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'],
    })}
  </div>`
}

function accordion(lang: Lang): TemplateResult {
  const questions = [
    {
      value: 'shipping',
      question: say(lang, 'How long does shipping take?', 'Combien de temps prend la livraison ?'),
      answer: say(lang, 'Two to four working days.', 'Deux à quatre jours ouvrables.'),
    },
    {
      value: 'returns',
      question: say(lang, 'Can I return an item?', 'Puis-je renvoyer un article ?'),
      answer: say(lang, 'Thirty days, in the original packaging.', 'Trente jours, dans l’emballage d’origine.'),
    },
    {
      value: 'payment',
      question: say(lang, 'Which payments do you take?', 'Quels paiements acceptez-vous ?'),
      answer: say(lang, 'Card, TWINT and invoice.', 'Carte, TWINT et facture.'),
    },
  ]
  return html`<div class="w-full max-w-lg">${Accordion({
    defaultValue: 'shipping',
    collapsible: true,
    children: () => html`${questions.map((entry) =>
      AccordionItem({
        value: entry.value,
        children: () => html`
          ${AccordionTrigger({ children: entry.question })}
          ${AccordionContent({ children: entry.answer })}
        `,
      }),
    )}`,
  })}</div>`
}

function alert(lang: Lang): TemplateResult {
  return html`<div class="flex w-full max-w-lg flex-col gap-3">
    ${Alert({
      children: html`
        ${InfoIcon({})}
        ${AlertTitle({ children: say(lang, 'Heads up', 'À noter') })}
        ${AlertDescription({
          children: say(
            lang,
            'Invoices are now sent on the first of the month.',
            'Les factures partent désormais le premier du mois.',
          ),
        })}
      `,
    })}
    ${Alert({
      variant: 'destructive',
      children: html`
        ${TriangleAlertIcon({})}
        ${AlertTitle({ children: say(lang, 'Payment failed', 'Le paiement a échoué') })}
        ${AlertDescription({
          children: say(lang, 'Your card was declined. Try another one.', 'Votre carte a été refusée. Essayez-en une autre.'),
        })}
      `,
    })}
  </div>`
}

function attachments(lang: Lang): TemplateResult {
  return html`<div class="flex flex-wrap items-start gap-2">
    ${Attachment({
      name: say(lang, 'workshop.webp', 'atelier.webp'),
      size: 18_204,
      type: 'image/webp',
      href: '/images/features/frontend.webp',
    })}
    ${Attachment({ name: say(lang, 'contract.pdf', 'contrat.pdf'), size: 248_312, type: 'application/pdf' })}
    ${Attachment({ name: say(lang, 'budget-2026.xlsx', 'budget-2026.xlsx'), size: 1_482_113 })}
  </div>`
}

function breadcrumb(lang: Lang): TemplateResult {
  return Breadcrumb({
    'aria-label': say(lang, 'breadcrumb', 'fil d’Ariane'),
    children: BreadcrumbList({
      children: html`
        ${BreadcrumbItem({ children: BreadcrumbLink({ href: '#', children: say(lang, 'Home', 'Accueil') }) })}
        ${BreadcrumbSeparator({})}
        ${BreadcrumbItem({ children: BreadcrumbEllipsis({ label: say(lang, 'More', 'Plus') }) })}
        ${BreadcrumbSeparator({})}
        ${BreadcrumbItem({ children: BreadcrumbLink({ href: '#', children: say(lang, 'Settings', 'Réglages') }) })}
        ${BreadcrumbSeparator({})}
        ${BreadcrumbItem({ children: BreadcrumbPage({ children: say(lang, 'Profile', 'Profil') }) })}
      `,
    }),
  })
}

function bubbles(lang: Lang): TemplateResult {
  const liked = signal(false)
  return html`<div class="flex w-full max-w-lg flex-col gap-2">
    ${Bubble({ children: say(lang, 'Are we still on for Thursday?', 'On se voit toujours jeudi ?') })}
    ${() =>
      Bubble({
        variant: 'accent',
        align: 'end',
        children: say(lang, 'Yes, 2 pm at the office.', 'Oui, 14 h au bureau.'),
        reactions: [{ emoji: '👍', count: liked() ? 2 : 1, active: liked(), onToggle: () => liked(!liked()) }],
      })}
  </div>`
}

function buttonGroup(lang: Lang): TemplateResult {
  return ButtonGroup({
    label: say(lang, 'Text alignment', 'Alignement du texte'),
    children: html`
      ${Button({ variant: 'outline', children: say(lang, 'Left', 'Gauche') })}
      ${Button({ variant: 'outline', children: say(lang, 'Center', 'Centre') })}
      ${Button({ variant: 'outline', children: say(lang, 'Right', 'Droite') })}
    `,
  })
}

function card(lang: Lang): TemplateResult {
  return html`<div class="w-full max-w-sm">${Card({
    children: html`
      ${CardHeader({
        children: html`
          ${CardTitle({ children: say(lang, 'Storage', 'Stockage') })}
          ${CardDescription({ children: say(lang, '12 GB of 50 GB used', '12 Go utilisés sur 50 Go') })}
        `,
      })}
      ${CardContent({
        children: say(lang, 'Your files are synced on 3 devices.', 'Vos fichiers sont synchronisés sur 3 appareils.'),
      })}
      ${CardFooter({
        children: Button({ variant: 'outline', size: 'sm', children: say(lang, 'Upgrade', 'Augmenter') }),
      })}
    `,
  })}</div>`
}

function collapsible(lang: Lang): TemplateResult {
  return html`<div class="w-full max-w-sm">${Collapsible({
    class: 'gap-2',
    children: () => html`
      ${CollapsibleTrigger({
        class: buttonVariants({ variant: 'outline', size: 'sm' }),
        children: say(lang, 'Show the delivery address', 'Afficher l’adresse de livraison'),
      })}
      ${CollapsibleContent({
        class: 'rounded-md border px-4 py-3 text-sm',
        children: '12 Rue du Lac, 1003 Lausanne',
      })}
    `,
  })}</div>`
}

function empty(lang: Lang): TemplateResult {
  return html`<div class="w-full">${Empty({
    class: 'border border-dashed',
    children: html`
      ${EmptyHeader({
        children: html`
          ${EmptyTitle({ children: say(lang, 'No invoices yet', 'Pas encore de facture') })}
          ${EmptyDescription({ children: say(lang, 'Invoices you send appear here.', 'Les factures que vous envoyez apparaissent ici.') })}
        `,
      })}
      ${EmptyContent({ children: Button({ size: 'sm', children: say(lang, 'New invoice', 'Nouvelle facture') }) })}
    `,
  })}</div>`
}

function field(lang: Lang): TemplateResult {
  const ids = fieldIds()
  const error = signal<string | undefined>(undefined)
  return html`<div class="w-full max-w-sm">${Field({
    ids,
    children: () => html`
      ${FieldLabel({ children: say(lang, 'Email', 'E-mail') })}
      ${Input({
        id: ids.control,
        type: 'email',
        name: 'email',
        autocomplete: 'email',
        describedBy: ids.describedBy,
        invalid: () => error() !== undefined,
        onInput: (typed) =>
          error(
            typed === '' || typed.includes('@')
              ? undefined
              : say(lang, 'An email address has an @.', 'Une adresse e-mail contient un @.'),
          ),
      })}
      ${FieldDescription({ children: say(lang, 'We never share it.', 'Nous ne la partageons jamais.') })}
      ${FieldError({ children: error })}
    `,
  })}</div>`
}

function inputGroup(lang: Lang): TemplateResult {
  return html`<div class="flex w-full max-w-sm flex-col gap-3">
    ${InputGroup({
      children: html`
        ${InputGroupAddon({ children: SearchIcon({}) })}
        ${InputGroupInput({
          name: 'q',
          type: 'search',
          label: say(lang, 'Search', 'Rechercher'),
          placeholder: say(lang, 'Search…', 'Rechercher…'),
        })}
      `,
    })}
    ${InputGroup({
      children: html`
        ${InputGroupInput({
          name: 'amount',
          type: 'number',
          label: say(lang, 'Amount', 'Montant'),
          placeholder: '0.00',
        })}
        ${InputGroupAddon({ align: 'inline-end', children: InputGroupText({ children: 'CHF' }) })}
      `,
    })}
  </div>`
}

function inputOtp(lang: Lang): TemplateResult {
  const status = signal('')
  return html`<fieldset class="flex flex-col gap-3">
    <legend class="mb-3 text-sm font-medium">${say(lang, 'Code from your phone', 'Code reçu sur votre téléphone')}</legend>
    ${InputOTP({
      length: 6,
      name: 'code',
      pattern: REGEXP_ONLY_DIGITS,
      slotLabel: (position, length) =>
        say(lang, `Digit ${position} of ${length}`, `Chiffre ${position} sur ${length}`),
      onValueChange: () => status(''),
      onComplete: (code) => status(say(lang, `Checking ${code}…`, `Vérification de ${code}…`)),
      children: () => html`
        ${InputOTPGroup({ children: [InputOTPSlot({}), InputOTPSlot({}), InputOTPSlot({})] })}
        ${InputOTPSeparator({})}
        ${InputOTPGroup({ children: [InputOTPSlot({}), InputOTPSlot({}), InputOTPSlot({})] })}
      `,
    })}
    <p class="text-muted-foreground text-sm" aria-live="polite">${status}</p>
  </fieldset>`
}

function items(lang: Lang): TemplateResult {
  return html`<div class="w-full max-w-lg">${ItemGroup({
    class: 'gap-3',
    children: html`
      ${Item({
        variant: 'outline',
        children: html`
          ${ItemContent({
            children: html`
              ${ItemTitle({ children: say(lang, 'Two-factor authentication', 'Authentification à deux facteurs') })}
              ${ItemDescription({
                children: say(
                  lang,
                  'Ask for a code from your phone at every sign-in.',
                  'Demander un code reçu sur votre téléphone à chaque connexion.',
                ),
              })}
            `,
          })}
          ${ItemActions({ children: Button({ variant: 'outline', size: 'sm', children: say(lang, 'Enable', 'Activer') }) })}
        `,
      })}
      ${Item({
        variant: 'muted',
        size: 'sm',
        children: html`
          ${ItemContent({
            children: ItemTitle({ children: say(lang, 'Your profile is complete.', 'Votre profil est complet.') }),
          })}
        `,
      })}
    `,
  })}</div>`
}

function messages(lang: Lang): TemplateResult {
  const time = new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit' })
  return html`<div class="flex w-full max-w-lg flex-col gap-4">
    ${Message({
      author: 'Ada Lovelace',
      avatarFallback: 'AL',
      timestamp: new Date(2026, 9, 27, 9, 14),
      formatTime: (date) => time.format(date),
      children: say(lang, 'The report is ready for review.', 'Le rapport est prêt à relire.'),
    })}
    ${Message({
      author: 'Grace Hopper',
      avatarFallback: 'GH',
      align: 'end',
      variant: 'accent',
      timestamp: new Date(2026, 9, 27, 9, 16),
      formatTime: (date) => time.format(date),
      children: say(lang, 'Thanks, I’ll read it this morning.', 'Merci, je le lis ce matin.'),
    })}
  </div>`
}

function pagination(lang: Lang): TemplateResult {
  const page = signal(2)
  const last = 8
  const go = (to: number) => (event: MouseEvent) => {
    event.preventDefault()
    page(Math.min(Math.max(to, 1), last))
  }
  const link = (to: number): TemplateResult =>
    PaginationItem({
      children: PaginationLink({
        href: `?page=${to}`,
        isActive: () => page() === to,
        onSelect: go(to),
        children: String(to),
      }),
    })
  return html`<div class="flex w-full flex-col gap-2">
    ${Pagination({
      'aria-label': say(lang, 'pagination', 'Pages des résultats'),
      children: PaginationContent({
        children: [
          PaginationItem({
            children: PaginationPrevious({
              href: '?page=prev',
              onSelect: (event) => go(page() - 1)(event),
              'aria-label': say(lang, 'Go to previous page', 'Page précédente'),
              children: say(lang, 'Previous', 'Précédent'),
            }),
          }),
          link(1),
          link(2),
          link(3),
          PaginationItem({ children: PaginationEllipsis({ label: say(lang, 'More pages', 'Autres pages') }) }),
          link(last),
          PaginationItem({
            children: PaginationNext({
              href: '?page=next',
              onSelect: (event) => go(page() + 1)(event),
              'aria-label': say(lang, 'Go to next page', 'Page suivante'),
              children: say(lang, 'Next', 'Suivant'),
            }),
          }),
        ],
      }),
    })}
    <p class="text-muted-foreground text-center text-sm">${() => say(lang, `Page ${page()} of ${last}`, `Page ${page()} sur ${last}`)}</p>
  </div>`
}

function picture(lang: Lang): TemplateResult {
  // The docs have no image endpoint: this resolver hands back the file as it
  // is, with the width and format in the query string where a real endpoint
  // would read them.
  setImageResolver((src, transform) => {
    const query = new URLSearchParams({ w: String(transform.width) })
    if (transform.format !== undefined) query.set('f', transform.format)
    return `${src}?${query.toString()}`
  })
  return Picture({
    src: '/images/features/frontend.webp',
    alt: say(lang, 'A component tree on a screen', 'Un arbre de composants sur un écran'),
    width: 192,
    height: 192,
    formats: ['webp'],
  })
}

type PieceState = 'have' | 'fetching' | 'missing'

function pieceMap(lang: Lang): TemplateResult {
  const tones: Record<PieceState, string> = {
    have: 'bg-primary',
    fetching: 'bg-primary/20 border border-primary animate-pulse',
    missing: 'border border-border',
  }
  const states = (pattern: string): Piece<PieceState>[] =>
    [...pattern].map((mark) => ({ state: mark === '#' ? 'have' : mark === '~' ? 'fetching' : 'missing' }))
  const groups = [states('############'), states('########~~~.'), states('###~~.......')]
  const total = groups.reduce((sum, group) => sum + group.length, 0)
  const have = groups.reduce((sum, group) => sum + group.filter((piece) => piece.state === 'have').length, 0)
  return html`<div class="flex flex-col gap-2">
    ${PieceMap<PieceState>({
      groups,
      tones,
      size: 'lg',
      label: say(lang, `${have} of ${total} pieces`, `${have} pièces sur ${total}`),
    })}
    ${PieceMapLegend<PieceState>({
      tones,
      items: [
        { state: 'have', label: say(lang, 'Downloaded', 'Téléchargée') },
        { state: 'fetching', label: say(lang, 'On its way', 'En cours') },
        { state: 'missing', label: say(lang, 'Missing', 'Manquante') },
      ],
      children: say(lang, `${have} of ${total} pieces`, `${have} pièces sur ${total}`),
    })}
  </div>`
}

function radioGroup(lang: Lang): TemplateResult {
  const plan = signal('free')
  return html`<div class="flex flex-col gap-3">
    ${RadioGroup({
      name: 'plan',
      defaultValue: 'free',
      onValueChange: (picked) => plan(picked),
      children: () => html`
        ${RadioGroupItem({
          value: 'free',
          children: say(lang, 'Free', 'Gratuit'),
          description: say(lang, 'One project, community support.', 'Un projet, support communautaire.'),
        })}
        ${RadioGroupItem({
          value: 'pro',
          children: 'Pro',
          description: say(lang, 'Unlimited projects, email support.', 'Projets illimités, support par e-mail.'),
        })}
      `,
    })}
    <p class="text-muted-foreground text-sm">${() => `${say(lang, 'Plan: ', 'Formule : ')}${plan()}`}</p>
  </div>`
}

function resizable(lang: Lang): TemplateResult {
  return html`<div class="w-full">${ResizablePanelGroup({
    class: 'h-32 rounded-lg border',
    defaultSize: 35,
    minSize: 20,
    maxSize: 70,
    children: () => html`
      ${ResizablePanel({
        children: html`<div class="flex h-full items-center justify-center p-4 text-sm font-medium">${say(lang, 'Sidebar', 'Barre latérale')}</div>`,
      })}
      ${ResizableHandle({ withHandle: true, label: say(lang, 'Resize panes', 'Redimensionner les volets') })}
      ${ResizablePanel({
        children: html`<div class="flex h-full items-center justify-center p-4 text-sm font-medium">${say(lang, 'Content', 'Contenu')}</div>`,
      })}
    `,
  })}</div>`
}

function table(lang: Lang): TemplateResult {
  const money = new Intl.NumberFormat(lang === 'fr' ? 'fr-CH' : 'en-CH', { style: 'currency', currency: 'CHF' })
  const invoices = [
    { id: 'INV-001', status: say(lang, 'Paid', 'Payée'), amount: 250 },
    { id: 'INV-002', status: say(lang, 'Pending', 'En attente'), amount: 150 },
    { id: 'INV-003', status: say(lang, 'Unpaid', 'Impayée'), amount: 350 },
  ]
  const total = invoices.reduce((sum, invoice) => sum + invoice.amount, 0)
  return html`<div class="w-full">${Table({
    children: [
      TableCaption({ children: say(lang, 'Your recent invoices.', 'Vos dernières factures.') }),
      TableHeader({
        children: TableRow({
          children: [
            TableHead({ children: say(lang, 'Invoice', 'Facture') }),
            TableHead({ children: say(lang, 'Status', 'Statut') }),
            TableHead({ class: 'text-right', children: say(lang, 'Amount', 'Montant') }),
          ],
        }),
      }),
      TableBody({
        children: invoices.map((invoice) =>
          TableRow({
            children: [
              TableCell({ class: 'font-medium', children: invoice.id }),
              TableCell({ children: invoice.status }),
              TableCell({ class: 'text-right', children: money.format(invoice.amount) }),
            ],
          }),
        ),
      }),
      TableFooter({
        children: TableRow({
          children: [
            TableCell({ colspan: 2, children: 'Total' }),
            TableCell({ class: 'text-right', children: money.format(total) }),
          ],
        }),
      }),
    ],
  })}</div>`
}

function tabs(lang: Lang): TemplateResult {
  return html`<div class="w-full max-w-sm">${Tabs({
    defaultValue: 'account',
    children: () => html`
      ${TabsList({
        children: html`
          ${TabsTrigger({ value: 'account', children: say(lang, 'Account', 'Compte') })}
          ${TabsTrigger({ value: 'password', children: say(lang, 'Password', 'Mot de passe') })}
        `,
      })}
      ${TabsContent({
        value: 'account',
        class: 'grid gap-2',
        children: html`
          ${Label({ for: 'tabs-name', children: say(lang, 'Name', 'Nom') })}
          ${Input({ id: 'tabs-name', name: 'name', value: 'Ada Lovelace' })}
        `,
      })}
      ${TabsContent({
        value: 'password',
        class: 'grid gap-2',
        children: html`
          ${Label({ for: 'tabs-current', children: say(lang, 'Current password', 'Mot de passe actuel') })}
          ${Input({ id: 'tabs-current', name: 'current', type: 'password', autocomplete: 'current-password' })}
        `,
      })}
    `,
  })}</div>`
}

function toggleGroup(lang: Lang): TemplateResult {
  const align = signal('left')
  const names: Record<string, string> = {
    left: say(lang, 'Left', 'Gauche'),
    center: say(lang, 'Center', 'Centre'),
    right: say(lang, 'Right', 'Droite'),
  }
  return html`<div class="flex flex-col gap-3">
    ${ToggleGroup({
      type: 'single',
      variant: 'outline',
      defaultValue: 'left',
      onValueChange: (value) => align(value[0] ?? 'left'),
      children: () => html`${Object.entries(names).map(([value, name]) =>
        ToggleGroupItem({ value, children: name }),
      )}`,
    })}
    <p class="text-muted-foreground text-sm">${() => `${say(lang, 'Alignment: ', 'Alignement : ')}${names[align()] ?? ''}`}</p>
  </div>`
}

function toolbar(lang: Lang): TemplateResult {
  const last = signal('')
  const action = (name: string) => () => last(name)
  const bold = say(lang, 'Bold', 'Gras')
  const italic = say(lang, 'Italic', 'Italique')
  const link = say(lang, 'Link', 'Lien')
  return html`<div class="flex flex-col gap-3">
    ${Toolbar({
      label: say(lang, 'Formatting', 'Mise en forme'),
      class: 'rounded-md border p-1',
      children: html`
        ${ToolbarButton({ children: bold, onClick: action(bold) })}
        ${ToolbarButton({ children: italic, onClick: action(italic) })}
        ${ToolbarSeparator({})}
        ${ToolbarButton({ children: link, onClick: action(link) })}
      `,
    })}
    <p class="text-muted-foreground text-sm">${() => `${say(lang, 'Last action: ', 'Dernière action : ')}${last() || '—'}`}</p>
  </div>`
}

function typography(lang: Lang): TemplateResult {
  return html`<article class="max-w-xl">
    ${H2({ children: say(lang, 'Release notes', 'Notes de version') })}
    ${Lead({ children: say(lang, 'What changed in 2.4, and what to do about it.', 'Ce qui change en 2.4, et ce qu’il faut faire.') })}
    ${P({
      children: html`${say(lang, 'Imports are now resolved at build time. Run ', 'Les imports sont désormais résolus au build. Lancez ')}${InlineCode({ children: 'nebula diff' })}${say(lang, ' to see what moved.', ' pour voir ce qui a bougé.')}`,
    })}
    ${List({
      children: html`
        <li>${say(lang, 'Faster cold starts.', 'Démarrages à froid plus rapides.')}</li>
        <li>${say(lang, 'Smaller bundles.', 'Bundles plus légers.')}</li>
      `,
    })}
    ${Blockquote({ children: say(lang, '“The best release is the one you don’t notice.”', '« La meilleure version est celle qu’on ne remarque pas. »') })}
  </article>`
}

export const MOLECULES: Record<string, Demo> = {
  accordion,
  alert,
  attachment: attachments,
  breadcrumb,
  bubble: bubbles,
  'button-group': buttonGroup,
  card,
  collapsible,
  empty,
  field,
  'input-group': inputGroup,
  'input-otp': inputOtp,
  item: items,
  message: messages,
  pagination,
  'password-input': password,
  // The strength meter reads a password field: its demo is the same pair.
  'password-strength': password,
  picture,
  'piece-map': pieceMap,
  'radio-group': radioGroup,
  resizable,
  table,
  tabs,
  'toggle-group': toggleGroup,
  toolbar,
  typography,
}
