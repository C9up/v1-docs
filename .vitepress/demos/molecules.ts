/** The demos of nebula's molecules, by registry name. */

import { html, memo, signal, type TemplateResult } from '@c9up/aurora'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDescription,
  AlertTitle,
  ArchiveIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  Avatar,
  AvatarFallback,
  AvatarImage,
  BadgeCheckIcon,
  BellIcon,
  BentoGrid,
  BentoItem,
  BentoItemDescription,
  BentoItemFooter,
  BentoItemHeader,
  BentoItemIcon,
  BentoItemMedia,
  BentoItemTitle,
  Blockquote,
  BoldIcon,
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleReactions,
  Button,
  ButtonGroup,
  buttonVariants,
  CalendarIcon,
  CalendarPlusIcon,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  ClockIcon,
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
  Collapsible,
  CommitGraphCell,
  DataTable,
  laneCount,
  layoutCommits,
  CollapsibleContent,
  CollapsibleTrigger,
  DownloadIcon,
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
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Field,
  FieldDescription,
  FieldGroup,
  fieldIds,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FileCodeIcon,
  FolderCodeIcon,
  FolderIcon,
  GlobeIcon,
  H1,
  H2,
  H3,
  InfoIcon,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  ItalicIcon,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  Label,
  Lead,
  List,
  ListFilterIcon,
  LoaderCircleIcon,
  MailCheckIcon,
  Marker,
  Markdown,
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MoreHorizontalIcon,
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
  type Piece,
  PieceMap,
  PieceMapLegend,
  RadioGroup,
  RadioGroupItem,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  SearchIcon,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  setImageResolver,
  Spinner,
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
  TagIcon,
  Textarea,
  ToggleGroup,
  ToggleGroupItem,
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
  Trash2Icon,
  UnderlineIcon,
  WrapTextIcon,
  XIcon,
} from '@c9up/nebula'
import { commitHistory, type DemoCommit } from './commits'
import { type Demo, type Lang, say } from './shared'

/** Pictures from the docs' own public folder, so a demo needs no network. */
const PICTURES = {
  database: '/images/features/database.webp',
  frontend: '/images/features/frontend.webp',
  realtime: '/images/features/realtime.webp',
}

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
      question: say(lang, 'What are your shipping options?', 'Quelles sont vos options de livraison ?'),
      answer: say(
        lang,
        'We offer standard (5-7 days), express (2-3 days), and overnight shipping. Free shipping on international orders.',
        'Nous proposons la livraison standard (5 à 7 jours), express (2 à 3 jours) et en 24 h. Livraison offerte à l’international.',
      ),
    },
    {
      value: 'returns',
      question: say(lang, 'What is your return policy?', 'Quelle est votre politique de retour ?'),
      answer: say(
        lang,
        'Returns accepted within 30 days. Items must be unused and in original packaging. Refunds processed within 5-7 business days.',
        'Retours acceptés sous 30 jours. Les articles doivent être neufs et dans leur emballage d’origine. Remboursement sous 5 à 7 jours ouvrables.',
      ),
    },
    {
      value: 'support',
      question: say(lang, 'How can I contact customer support?', 'Comment joindre le service client ?'),
      answer: say(
        lang,
        'Reach us via email, live chat, or phone. We respond within 24 hours during business days.',
        'Écrivez-nous par e-mail, par chat ou par téléphone. Nous répondons sous 24 h les jours ouvrables.',
      ),
    },
  ]
  return Accordion({
    type: 'single',
    collapsible: true,
    defaultValue: 'shipping',
    class: 'max-w-lg',
    children: () =>
      questions.map((entry) =>
        AccordionItem({
          value: entry.value,
          children: () => html`
            ${AccordionTrigger({ children: entry.question })}
            ${AccordionContent({ children: entry.answer })}
          `,
        }),
      ),
  })
}

function alert(lang: Lang): TemplateResult {
  return html`<div class="grid w-full max-w-md items-start gap-4">
    ${Alert({
      children: html`
        ${CircleCheckIcon()}
        ${AlertTitle({ children: say(lang, 'Payment successful', 'Paiement réussi') })}
        ${AlertDescription({
          children: say(
            lang,
            'Your payment of $29.99 has been processed. A receipt has been sent to your email address.',
            'Votre paiement de 29,99 $ a été traité. Un reçu a été envoyé à votre adresse e-mail.',
          ),
        })}
      `,
    })}
    ${Alert({
      children: html`
        ${InfoIcon()}
        ${AlertTitle({ children: say(lang, 'New feature available', 'Nouvelle fonctionnalité') })}
        ${AlertDescription({
          children: say(
            lang,
            'We’ve added dark mode support. You can enable it in your account settings.',
            'Le mode sombre est arrivé. Vous pouvez l’activer dans les réglages de votre compte.',
          ),
        })}
      `,
    })}
  </div>`
}

function attachments(lang: Lang): TemplateResult {
  const images = [
    { name: 'workspace.webp', meta: 'WEBP · 820 KB', src: PICTURES.frontend, alt: say(lang, 'Workspace', 'Espace de travail') },
    { name: 'desk-reference.webp', meta: 'WEBP · 1.1 MB', src: PICTURES.database, alt: say(lang, 'Desk', 'Bureau') },
    { name: 'office-reference.webp', meta: 'WEBP · 940 KB', src: PICTURES.realtime, alt: say(lang, 'Office', 'Locaux') },
  ]
  return html`<div class="mx-auto flex w-full max-w-sm flex-col gap-3 py-12">
    ${AttachmentGroup({
      children: images.map((image) =>
        Attachment({
          orientation: 'vertical',
          children: html`
            ${AttachmentMedia({ variant: 'image', children: html`<img src="${image.src}" alt="${image.alt}" />` })}
            ${AttachmentContent({
              children: html`
                ${AttachmentTitle({ children: image.name })}
                ${AttachmentDescription({ children: image.meta })}
              `,
            })}
          `,
        }),
      ),
    })}
    ${Attachment({
      state: 'uploading',
      class: 'w-full',
      children: html`
        ${AttachmentMedia({ children: Spinner() })}
        ${AttachmentContent({
          children: html`
            ${AttachmentTitle({ children: 'sales-dashboard.pdf' })}
            ${AttachmentDescription({ children: say(lang, 'Uploading · 64%', 'Envoi · 64 %') })}
          `,
        })}
        ${AttachmentActions({
          children: AttachmentAction({ label: say(lang, 'Cancel upload', 'Annuler l’envoi'), children: XIcon() }),
        })}
      `,
    })}
    ${Attachment({
      class: 'w-full',
      children: html`
        ${AttachmentMedia({ children: FileCodeIcon() })}
        ${AttachmentContent({
          children: html`
            ${AttachmentTitle({ children: 'message-renderer.tsx' })}
            ${AttachmentDescription({ children: 'TypeScript · 12 KB' })}
          `,
        })}
        ${AttachmentActions({
          children: AttachmentAction({
            label: say(lang, 'Remove message-renderer.tsx', 'Retirer message-renderer.tsx'),
            children: XIcon(),
          }),
        })}
      `,
    })}
  </div>`
}

function breadcrumb(lang: Lang): TemplateResult {
  return Breadcrumb({
    'aria-label': say(lang, 'breadcrumb', 'fil d’Ariane'),
    children: BreadcrumbList({
      children: html`
        ${BreadcrumbItem({ children: BreadcrumbLink({ href: '#', children: say(lang, 'Home', 'Accueil') }) })}
        ${BreadcrumbSeparator()}
        ${BreadcrumbItem({
          children: DropdownMenu({
            children: () => html`
              ${DropdownMenuTrigger({
                class: buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
                children: BreadcrumbEllipsis({ label: say(lang, 'Toggle menu', 'Ouvrir le menu') }),
              })}
              ${DropdownMenuContent({
                align: 'start',
                children: () =>
                  DropdownMenuGroup({
                    children: html`
                      ${DropdownMenuItem({ children: 'Documentation' })}
                      ${DropdownMenuItem({ children: say(lang, 'Themes', 'Thèmes') })}
                      ${DropdownMenuItem({ children: 'GitHub' })}
                    `,
                  }),
              })}
            `,
          }),
        })}
        ${BreadcrumbSeparator()}
        ${BreadcrumbItem({ children: BreadcrumbLink({ href: '#', children: say(lang, 'Components', 'Composants') }) })}
        ${BreadcrumbSeparator()}
        ${BreadcrumbItem({ children: BreadcrumbPage({ children: say(lang, 'Breadcrumb', 'Fil d’Ariane') }) })}
      `,
    }),
  })
}

function bubbles(lang: Lang): TemplateResult {
  return html`<div class="flex w-full max-w-sm flex-col gap-8 py-12">
    ${Bubble({ align: 'end', children: say(lang, 'Hey there! what’s up?', 'Salut ! Quoi de neuf ?') })}
    ${BubbleGroup({
      children: html`
        ${Bubble({ variant: 'muted', children: say(lang, 'Hey! Want to see chat bubbles?', 'Salut ! Vous voulez voir des bulles de chat ?') })}
        ${Bubble({
          variant: 'muted',
          composed: true,
          children: html`
            ${BubbleContent({
              children: say(
                lang,
                'I can group messages, switch sides, and keep the whole thread easy to scan.',
                'Je regroupe les messages, je change de côté et le fil reste facile à parcourir.',
              ),
            })}
            ${BubbleReactions({ label: say(lang, 'Reaction: thumbs up', 'Réaction : pouce levé'), children: html`<span>👍</span>` })}
          `,
        })}
      `,
    })}
    ${Bubble({ align: 'end', children: say(lang, 'Sure. Hit me with your best demo.', 'Allez. Montrez-moi votre meilleure démo.') })}
    ${Bubble({
      variant: 'muted',
      composed: true,
      children: html`
        ${BubbleContent({
          children: say(
            lang,
            'Yes. You are reading a demo that is demoing itself. Very meta. Very on-brand.',
            'Oui. Vous lisez une démo qui se démontre elle-même. Très méta. Très dans le ton.',
          ),
        })}
        ${BubbleReactions({
          label: say(lang, 'Reactions: thumbs up, fire, eyes, and 2 more', 'Réactions : pouce levé, feu, yeux et 2 autres'),
          children: html`<span>👍</span><span>🔥</span><span>👀</span><span>+2</span>`,
        })}
      `,
    })}
  </div>`
}

function buttonGroup(lang: Lang): TemplateResult {
  const label = signal('personal')
  return ButtonGroup({
    children: html`
      ${ButtonGroup({
        class: 'hidden sm:flex',
        children: Button({ variant: 'outline', size: 'icon', label: say(lang, 'Go Back', 'Retour'), children: ArrowLeftIcon() }),
      })}
      ${ButtonGroup({
        children: html`
          ${Button({ variant: 'outline', children: say(lang, 'Archive', 'Archiver') })}
          ${Button({ variant: 'outline', children: say(lang, 'Report', 'Signaler') })}
        `,
      })}
      ${ButtonGroup({
        children: html`
          ${Button({ variant: 'outline', children: say(lang, 'Snooze', 'Reporter') })}
          ${DropdownMenu({
            children: () => html`
              ${DropdownMenuTrigger({
                class: buttonVariants({ variant: 'outline', size: 'icon' }),
                children: html`${MoreHorizontalIcon()}<span class="sr-only">${say(lang, 'More Options', 'Plus d’options')}</span>`,
              })}
              ${DropdownMenuContent({
                align: 'end',
                class: 'w-40',
                children: () => html`
                  ${DropdownMenuGroup({
                    children: html`
                      ${DropdownMenuItem({ children: html`${MailCheckIcon()}${say(lang, 'Mark as Read', 'Marquer comme lu')}` })}
                      ${DropdownMenuItem({ children: html`${ArchiveIcon()}${say(lang, 'Archive', 'Archiver')}` })}
                    `,
                  })}
                  ${DropdownMenuSeparator()}
                  ${DropdownMenuGroup({
                    children: html`
                      ${DropdownMenuItem({ children: html`${ClockIcon()}${say(lang, 'Snooze', 'Reporter')}` })}
                      ${DropdownMenuItem({ children: html`${CalendarPlusIcon()}${say(lang, 'Add to Calendar', 'Ajouter à l’agenda')}` })}
                      ${DropdownMenuItem({ children: html`${ListFilterIcon()}${say(lang, 'Add to List', 'Ajouter à une liste')}` })}
                      ${DropdownMenuSub({
                        children: () => html`
                          ${DropdownMenuSubTrigger({ children: html`${TagIcon()}${say(lang, 'Label As...', 'Étiqueter...')}` })}
                          ${DropdownMenuSubContent({
                            children: () =>
                              DropdownMenuRadioGroup({
                                value: label,
                                onValueChange: label,
                                children: () => html`
                                  ${DropdownMenuRadioItem({ value: 'personal', children: say(lang, 'Personal', 'Personnel') })}
                                  ${DropdownMenuRadioItem({ value: 'work', children: say(lang, 'Work', 'Travail') })}
                                  ${DropdownMenuRadioItem({ value: 'other', children: say(lang, 'Other', 'Autre') })}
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
                      children: html`${Trash2Icon()}${say(lang, 'Trash', 'Corbeille')}`,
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
}

function card(lang: Lang): TemplateResult {
  return Card({
    class: 'w-full max-w-sm',
    children: html`
      ${CardHeader({
        children: html`
          ${CardTitle({ children: say(lang, 'Login to your account', 'Connectez-vous à votre compte') })}
          ${CardDescription({
            children: say(lang, 'Enter your email below to login to your account', 'Saisissez votre e-mail ci-dessous pour vous connecter'),
          })}
          ${CardAction({ children: Button({ variant: 'link', children: say(lang, 'Sign Up', 'Créer un compte') }) })}
        `,
      })}
      ${CardContent({
        children: html`<form>
          <div class="flex flex-col gap-6">
            <div class="grid gap-2">
              ${Label({ for: 'email', children: say(lang, 'Email', 'E-mail') })}
              ${Input({ id: 'email', type: 'email', placeholder: 'm@example.com', required: true })}
            </div>
            <div class="grid gap-2">
              <div class="flex items-center">
                ${Label({ for: 'password', children: say(lang, 'Password', 'Mot de passe') })}
                <a href="#" class="ml-auto inline-block text-sm underline-offset-4 hover:underline">${say(lang, 'Forgot your password?', 'Mot de passe oublié ?')}</a>
              </div>
              ${Input({ id: 'password', type: 'password', required: true })}
            </div>
          </div>
        </form>`,
      })}
      ${CardFooter({
        class: 'flex-col gap-2',
        children: html`
          ${Button({ type: 'submit', class: 'w-full', children: say(lang, 'Login', 'Se connecter') })}
          ${Button({ variant: 'outline', class: 'w-full', children: say(lang, 'Login with Google', 'Se connecter avec Google') })}
        `,
      })}
    `,
  })
}

function codeBlock(lang: Lang): TemplateResult {
  const code = `import { streamText } from "ai"

export async function POST(request: Request) {
  const { messages } = await request.json()

  const result = streamText({
    model: "anthropic/claude-sonnet-4.5",
    system: "You are a helpful assistant. Answer in one short paragraph.",
    messages,
  })

  return result.toUIMessageStreamResponse()
}`
  const wrap = signal(false)
  const download = (): void => {
    const url = URL.createObjectURL(new Blob([code], { type: 'text/plain' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'route.ts'
    link.click()
    URL.revokeObjectURL(url)
  }
  return html`<div class="w-full max-w-lg">${CodeBlock({
    children: html`
      ${CodeBlockHeader({
        children: html`
          ${CodeBlockTitle({ children: html`${FileCodeIcon()}app/api/chat/route.ts` })}
          ${CodeBlockActions({
            children: html`
              <button
                type="button"
                aria-label="${say(lang, 'Wrap lines', 'Couper les lignes')}"
                aria-pressed="${() => (wrap() ? 'true' : 'false')}"
                class="${buttonVariants({ variant: 'ghost', size: 'icon-xs', class: 'aria-pressed:text-foreground' })}"
                @click="${() => wrap(!wrap())}"
              >${WrapTextIcon()}</button>
              ${Button({ variant: 'ghost', size: 'icon-xs', label: say(lang, 'Download', 'Télécharger'), onClick: download, children: DownloadIcon() })}
              ${CodeBlockCopyButton({ value: code, label: say(lang, 'Copy', 'Copier'), copiedLabel: say(lang, 'Copied', 'Copié') })}
            `,
          })}
        `,
      })}
      ${CodeBlockContent({
        wrap,
        lineNumbers: true,
        lines: code.split('\n'),
        lineVariant: (index) => (index >= 5 && index <= 9 ? 'highlighted' : 'default'),
      })}
    `,
  })}</div>`
}

function commitGraphCell(lang: Lang): TemplateResult {
  // Ten commits around the first merge: a branch leaves main and comes back.
  const history = commitHistory(400)
  const merge = Math.max(0, history.findIndex((commit) => commit.parents.length > 1))
  const commits = history.slice(merge, merge + 10)
  // Laid out once, on the whole list: a row's lanes depend on the rows above.
  const layout = layoutCommits(commits)
  const lanes = Math.max(...layout.map(laneCount))
  const rowOf = new Map(commits.map((commit, index) => [commit.id, layout[index]]))
  return DataTable<DemoCommit>({
    class: 'w-full',
    rows: commits,
    rowKey: (commit) => commit.id,
    columns: [
      {
        key: 'graph',
        header: html`<span class="sr-only">${say(lang, 'Graph', 'Graphe')}</span>`,
        // No vertical padding: the lanes run from one row into the next.
        class: 'w-0 py-0',
        sortable: false,
        cell: (commit) =>
          CommitGraphCell({
            row: rowOf.get(commit.id) ?? { lane: 0, before: [], after: [] },
            parents: commit.parents,
            lanes,
            rowHeight: 36,
          }),
      },
      { key: 'summary', header: 'Message', class: 'max-w-64 truncate', sortable: false },
      { key: 'id', header: 'Hash', class: 'font-mono text-xs text-muted-foreground', sortable: false, cell: (commit) => commit.id.slice(0, 7) },
    ],
  })
}

function collapsible(lang: Lang): TemplateResult {
  const open = signal(false)
  return Collapsible({
    open,
    onOpenChange: open,
    class: 'flex w-[350px] flex-col gap-2',
    children: () => html`
      <div class="flex items-center justify-between gap-4 px-4">
        <h4 class="text-sm font-semibold">${say(lang, 'Order #4189', 'Commande n° 4189')}</h4>
        ${CollapsibleTrigger({
          class: buttonVariants({ variant: 'ghost', size: 'icon', class: 'size-8' }),
          children: html`${ChevronsUpDownIcon()}<span class="sr-only">${say(lang, 'Toggle details', 'Afficher les détails')}</span>`,
        })}
      </div>
      <div class="flex items-center justify-between rounded-md border px-4 py-2 text-sm">
        <span class="text-muted-foreground">${say(lang, 'Status', 'Statut')}</span>
        <span class="font-medium">${say(lang, 'Shipped', 'Expédiée')}</span>
      </div>
      ${CollapsibleContent({
        class: 'flex flex-col gap-2',
        children: html`
          <div class="rounded-md border px-4 py-2 text-sm">
            <p class="font-medium">${say(lang, 'Shipping address', 'Adresse de livraison')}</p>
            <p class="text-muted-foreground">100 Market St, San Francisco</p>
          </div>
          <div class="rounded-md border px-4 py-2 text-sm">
            <p class="font-medium">${say(lang, 'Items', 'Articles')}</p>
            <p class="text-muted-foreground">${say(lang, '2x Studio Headphones', '2 × casque Studio')}</p>
          </div>
        `,
      })}
    `,
  })
}

function empty(lang: Lang): TemplateResult {
  return Empty({
    children: html`
      ${EmptyHeader({
        children: html`
          ${EmptyMedia({ variant: 'icon', children: FolderCodeIcon() })}
          ${EmptyTitle({ children: say(lang, 'No Projects Yet', 'Aucun projet') })}
          ${EmptyDescription({
            children: say(
              lang,
              'You haven’t created any projects yet. Get started by creating your first project.',
              'Vous n’avez encore créé aucun projet. Commencez par créer votre premier projet.',
            ),
          })}
        `,
      })}
      ${EmptyContent({
        class: 'flex-row justify-center gap-2',
        children: html`
          ${Button({ children: say(lang, 'Create Project', 'Créer un projet') })}
          ${Button({ variant: 'outline', children: say(lang, 'Import Project', 'Importer un projet') })}
        `,
      })}
      <a href="#" class="${buttonVariants({ variant: 'link', size: 'sm', class: 'text-muted-foreground' })}">${say(lang, 'Learn More', 'En savoir plus')} ${ArrowUpRightIcon()}</a>
    `,
  })
}

function field(lang: Lang): TemplateResult {
  const name = fieldIds()
  const number = fieldIds()
  const month = fieldIds()
  const year = fieldIds()
  const cvv = fieldIds()
  const same = fieldIds()
  const comments = fieldIds()
  const months = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12']
  const years = ['2024', '2025', '2026', '2027', '2028', '2029']
  const select = (ids: typeof month, placeholder: string, values: string[]): TemplateResult =>
    Select({
      children: () => html`
        ${SelectTrigger({ id: ids.control, children: SelectValue({ placeholder }) })}
        ${SelectContent({
          children: () => SelectGroup({ children: () => values.map((value) => SelectItem({ value, children: value })) }),
        })}
      `,
    })
  return html`<div class="w-full max-w-md"><form>${FieldGroup({
    children: html`
      ${FieldSet({
        children: html`
          ${FieldLegend({ children: say(lang, 'Payment Method', 'Moyen de paiement') })}
          ${FieldDescription({ children: say(lang, 'All transactions are secure and encrypted', 'Toutes les transactions sont sécurisées et chiffrées') })}
          ${FieldGroup({
            children: html`
              ${Field({
                ids: name,
                children: () => html`
                  ${FieldLabel({ children: say(lang, 'Name on Card', 'Nom sur la carte') })}
                  ${Input({ id: name.control, placeholder: 'Evil Rabbit', required: true })}
                `,
              })}
              ${Field({
                ids: number,
                children: () => html`
                  ${FieldLabel({ children: say(lang, 'Card Number', 'Numéro de carte') })}
                  ${Input({ id: number.control, placeholder: '1234 5678 9012 3456', required: true, describedBy: number.describedBy })}
                  ${FieldDescription({ children: say(lang, 'Enter your 16-digit card number', 'Saisissez les 16 chiffres de votre carte') })}
                `,
              })}
              <div class="grid grid-cols-3 gap-4">
                ${Field({
                  ids: month,
                  children: () => html`
                    ${FieldLabel({ children: say(lang, 'Month', 'Mois') })}
                    ${select(month, say(lang, 'MM', 'MM'), months)}
                  `,
                })}
                ${Field({
                  ids: year,
                  children: () => html`
                    ${FieldLabel({ children: say(lang, 'Year', 'Année') })}
                    ${select(year, say(lang, 'YYYY', 'AAAA'), years)}
                  `,
                })}
                ${Field({
                  ids: cvv,
                  children: () => html`
                    ${FieldLabel({ children: 'CVV' })}
                    ${Input({ id: cvv.control, placeholder: '123', required: true })}
                  `,
                })}
              </div>
            `,
          })}
        `,
      })}
      ${FieldSeparator()}
      ${FieldSet({
        children: html`
          ${FieldLegend({ children: say(lang, 'Billing Address', 'Adresse de facturation') })}
          ${FieldDescription({
            children: say(lang, 'The billing address associated with your payment method', 'L’adresse de facturation liée à votre moyen de paiement'),
          })}
          ${FieldGroup({
            children: Field({
              ids: same,
              orientation: 'horizontal',
              children: () => html`
                ${Checkbox({ id: same.control, defaultChecked: true })}
                ${FieldLabel({ class: 'font-normal', children: say(lang, 'Same as shipping address', 'Identique à l’adresse de livraison') })}
              `,
            }),
          })}
        `,
      })}
      ${FieldSet({
        children: FieldGroup({
          children: Field({
            ids: comments,
            children: () => html`
              ${FieldLabel({ children: say(lang, 'Comments', 'Commentaires') })}
              ${Textarea({
                id: comments.control,
                placeholder: say(lang, 'Add any additional comments', 'Ajoutez un commentaire si besoin'),
                class: 'resize-none',
              })}
            `,
          }),
        }),
      })}
      ${Field({
        orientation: 'horizontal',
        children: () => html`
          ${Button({ type: 'submit', children: say(lang, 'Submit', 'Envoyer') })}
          ${Button({ variant: 'outline', type: 'button', children: say(lang, 'Cancel', 'Annuler') })}
        `,
      })}
    `,
  })}</form></div>`
}

function inputGroup(lang: Lang): TemplateResult {
  return InputGroup({
    class: 'max-w-xs',
    children: html`
      ${InputGroupInput({ label: say(lang, 'Search', 'Rechercher'), placeholder: say(lang, 'Search...', 'Rechercher...') })}
      ${InputGroupAddon({ children: SearchIcon() })}
      ${InputGroupAddon({ align: 'inline-end', children: say(lang, '12 results', '12 résultats') })}
    `,
  })
}

function inputOtp(lang: Lang): TemplateResult {
  return InputOTP({
    length: 6,
    defaultValue: '123456',
    slotLabel: (position, length) => say(lang, `Digit ${position} of ${length}`, `Chiffre ${position} sur ${length}`),
    children: () =>
      InputOTPGroup({
        children: [InputOTPSlot(), InputOTPSlot(), InputOTPSlot(), InputOTPSlot(), InputOTPSlot(), InputOTPSlot()],
      }),
  })
}

function items(lang: Lang): TemplateResult {
  return html`<div class="flex w-full max-w-md flex-col gap-6">
    ${Item({
      variant: 'outline',
      children: html`
        ${ItemContent({
          children: html`
            ${ItemTitle({ children: say(lang, 'Basic Item', 'Élément simple') })}
            ${ItemDescription({ children: say(lang, 'A simple item with title and description.', 'Un élément simple, avec un titre et une description.') })}
          `,
        })}
        ${ItemActions({ children: Button({ variant: 'outline', size: 'sm', children: say(lang, 'Action', 'Action') }) })}
      `,
    })}
    ${Item({
      variant: 'outline',
      size: 'sm',
      href: '#',
      children: html`
        ${ItemMedia({ children: BadgeCheckIcon({ class: 'size-5' }) })}
        ${ItemContent({ children: ItemTitle({ children: say(lang, 'Your profile has been verified.', 'Votre profil a été vérifié.') }) })}
        ${ItemActions({ children: ChevronRightIcon({ class: 'size-4' }) })}
      `,
    })}
  </div>`
}

/** shadcn's Markdown demo, shown written. "Stream it" writes it again word by word. */
function markdown(lang: Lang): TemplateResult {
  const source = say(
    lang,
    `## Getting started

Markdown lets you write formatted text with a simple syntax.

### Features

- **Bold** and *italic* text
- [Links](https://example.com) and \`inline code\`
- Ordered and unordered lists
- Tables, blockquotes, and code blocks

| Syntax | Result |
| --- | --- |
| \`**bold**\` | **bold** |
| \`*italic*\` | *italic* |
| \`\`code\`\` | \`code\` |

How about a quote? How does this look?

> The best way to learn markdown is to write it. Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quos.

Now let's try a code block. It should have line numbers and a copy button.

\`\`\`tsx
export function Greeting({ name }: { name: string }) {
  return <p>Hello, {name}!</p>
}
\`\`\`

If you need syntax highlighting, pass a \`highlight\` function to the \`Markdown\` component.
`,
    `## Premiers pas

Markdown permet d’écrire du texte mis en forme avec une syntaxe simple.

### Fonctionnalités

- Texte en **gras** et en *italique*
- [Liens](https://example.com) et \`code en ligne\`
- Listes ordonnées et non ordonnées
- Tableaux, citations et blocs de code

| Syntaxe | Résultat |
| --- | --- |
| \`**gras**\` | **gras** |
| \`*italique*\` | *italique* |
| \`\`code\`\` | \`code\` |

Et une citation ? Voyons le rendu.

> La meilleure façon d’apprendre Markdown, c’est de l’écrire. Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quos.

Essayons maintenant un bloc de code. Il doit avoir des numéros de ligne et un bouton de copie.

\`\`\`tsx
export function Greeting({ name }: { name: string }) {
  return <p>Hello, {name}!</p>
}
\`\`\`

Pour la coloration syntaxique, passez une fonction \`highlight\` au composant \`Markdown\`.
`,
  )
  const words = source.split(/(?<=\s)/)
  const shown = signal(words.length)
  const busy = (): boolean => shown() < words.length
  let timer: ReturnType<typeof setTimeout> | undefined
  const tick = (): void => {
    shown(shown() + 1)
    timer = busy() ? setTimeout(tick, 25) : undefined
  }
  const stream = (): void => {
    clearTimeout(timer)
    shown(0)
    timer = setTimeout(tick, 25)
  }

  return html`<div class="flex w-full max-w-md flex-col gap-4">
    ${Markdown({
      children: () => words.slice(0, shown()).join(''),
      newTabLabel: say(lang, ' (opens in a new tab)', ' (s’ouvre dans un nouvel onglet)'),
      copyLabel: say(lang, 'Copy', 'Copier'),
      copiedLabel: say(lang, 'Copied', 'Copié'),
    })}
    ${Button({ variant: 'outline', size: 'sm', class: 'self-start', disabled: busy, onClick: stream, children: say(lang, 'Stream it', 'Le diffuser') })}
  </div>`
}

function messages(lang: Lang): TemplateResult {
  const me = (): TemplateResult =>
    MessageAvatar({
      children: Avatar({
        children: () => html`${AvatarImage({ src: PICTURES.frontend, alt: '@me' })}${AvatarFallback({ children: 'ME' })}`,
      }),
    })
  const rabbit = (): TemplateResult =>
    MessageAvatar({
      children: Avatar({
        children: () => html`${AvatarImage({ src: PICTURES.database, alt: '@rabbit' })}${AvatarFallback({ children: 'R' })}`,
      }),
    })
  return html`<div class="flex w-full max-w-sm flex-col gap-6 py-12">
    ${Message({
      align: 'end',
      children: html`${me()}${MessageContent({
        children: Bubble({ children: say(lang, 'Deploying to prod real quick.', 'Je déploie en prod vite fait.') }),
      })}`,
    })}
    ${Message({
      children: html`${rabbit()}${MessageContent({
        children: Bubble({ variant: 'muted', children: say(lang, 'It’s 4:55 PM. On a Friday.', 'Il est 16 h 55. Un vendredi.') }),
      })}`,
    })}
    ${Message({
      align: 'end',
      children: html`${me()}${MessageContent({
        children: html`
          ${Bubble({ children: say(lang, 'It’s a one-line change.', 'C’est une ligne à changer.') })}
          ${MessageFooter({ children: say(lang, 'Delivered', 'Distribué') })}
        `,
      })}`,
    })}
    ${Message({
      children: html`${rabbit()}${MessageContent({
        children: BubbleGroup({
          children: html`
            ${Bubble({ variant: 'muted', children: say(lang, 'It’s always a one-line change 😭.', 'C’est toujours une ligne à changer 😭.') })}
            ${Bubble({
              variant: 'muted',
              composed: true,
              children: html`
                ${BubbleContent({ children: say(lang, 'Alright, let me take a look.', 'Bon, je regarde.') })}
                ${BubbleReactions({ label: say(lang, 'Reactions: thumbs up', 'Réactions : pouce levé'), children: html`<span>👍</span>` })}
              `,
            })}
          `,
        }),
      })}`,
    })}
    ${Marker({
      label: html`<span class="shimmer"><span class="font-medium">Oliver</span>${say(lang, ' is typing...', ' écrit...')}</span>`,
    })}
  </div>`
}

function pagination(lang: Lang): TemplateResult {
  return Pagination({
    'aria-label': say(lang, 'pagination', 'pagination'),
    children: PaginationContent({
      children: [
        PaginationItem({
          children: PaginationPrevious({
            href: '#',
            'aria-label': say(lang, 'Go to previous page', 'Page précédente'),
            children: say(lang, 'Previous', 'Précédent'),
          }),
        }),
        PaginationItem({ children: PaginationLink({ href: '#', children: '1' }) }),
        PaginationItem({ children: PaginationLink({ href: '#', isActive: true, children: '2' }) }),
        PaginationItem({ children: PaginationLink({ href: '#', children: '3' }) }),
        PaginationItem({ children: PaginationEllipsis({ label: say(lang, 'More pages', 'Autres pages') }) }),
        PaginationItem({
          children: PaginationNext({
            href: '#',
            'aria-label': say(lang, 'Go to next page', 'Page suivante'),
            children: say(lang, 'Next', 'Suivant'),
          }),
        }),
      ],
    }),
  })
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
  return RadioGroup({
    name: 'density',
    defaultValue: 'comfortable',
    class: 'w-fit',
    children: () => html`
      ${RadioGroupItem({ value: 'default', children: say(lang, 'Default', 'Par défaut') })}
      ${RadioGroupItem({ value: 'comfortable', children: say(lang, 'Comfortable', 'Confortable') })}
      ${RadioGroupItem({ value: 'compact', children: say(lang, 'Compact', 'Compact') })}
    `,
  })
}

function resizable(lang: Lang): TemplateResult {
  return ResizablePanelGroup({
    orientation: 'horizontal',
    class: 'max-w-sm rounded-lg border',
    children: () => html`
      ${ResizablePanel({
        defaultSize: '50%',
        children: html`<div class="flex h-[200px] items-center justify-center p-6"><span class="font-semibold">${say(lang, 'One', 'Un')}</span></div>`,
      })}
      ${ResizableHandle({ withHandle: true, label: say(lang, 'Resize panes', 'Redimensionner les volets') })}
      ${ResizablePanel({
        defaultSize: '50%',
        children: ResizablePanelGroup({
          orientation: 'vertical',
          children: () => html`
            ${ResizablePanel({
              defaultSize: '25%',
              children: html`<div class="flex h-full items-center justify-center p-6"><span class="font-semibold">${say(lang, 'Two', 'Deux')}</span></div>`,
            })}
            ${ResizableHandle({ withHandle: true, label: say(lang, 'Resize panes', 'Redimensionner les volets') })}
            ${ResizablePanel({
              defaultSize: '75%',
              children: html`<div class="flex h-full items-center justify-center p-6"><span class="font-semibold">${say(lang, 'Three', 'Trois')}</span></div>`,
            })}
          `,
        }),
      })}
    `,
  })
}

function table(lang: Lang): TemplateResult {
  const paid = say(lang, 'Paid', 'Payée')
  const pending = say(lang, 'Pending', 'En attente')
  const unpaid = say(lang, 'Unpaid', 'Impayée')
  const card = say(lang, 'Credit Card', 'Carte de crédit')
  const transfer = say(lang, 'Bank Transfer', 'Virement')
  const invoices = [
    { invoice: 'INV001', status: paid, amount: '$250.00', method: card },
    { invoice: 'INV002', status: pending, amount: '$150.00', method: 'PayPal' },
    { invoice: 'INV003', status: unpaid, amount: '$350.00', method: transfer },
    { invoice: 'INV004', status: paid, amount: '$450.00', method: card },
    { invoice: 'INV005', status: paid, amount: '$550.00', method: 'PayPal' },
    { invoice: 'INV006', status: pending, amount: '$200.00', method: transfer },
    { invoice: 'INV007', status: unpaid, amount: '$300.00', method: card },
  ]
  return Table({
    children: [
      TableCaption({ children: say(lang, 'A list of your recent invoices.', 'La liste de vos dernières factures.') }),
      TableHeader({
        children: TableRow({
          children: [
            TableHead({ class: 'w-[100px]', children: say(lang, 'Invoice', 'Facture') }),
            TableHead({ children: say(lang, 'Status', 'Statut') }),
            TableHead({ children: say(lang, 'Method', 'Moyen') }),
            TableHead({ class: 'text-right', children: say(lang, 'Amount', 'Montant') }),
          ],
        }),
      }),
      TableBody({
        children: invoices.map((invoice) =>
          TableRow({
            children: [
              TableCell({ class: 'font-medium', children: invoice.invoice }),
              TableCell({ children: invoice.status }),
              TableCell({ children: invoice.method }),
              TableCell({ class: 'text-right', children: invoice.amount }),
            ],
          }),
        ),
      }),
      TableFooter({
        children: TableRow({
          children: [
            TableCell({ colspan: 3, children: 'Total' }),
            TableCell({ class: 'text-right', children: '$2,500.00' }),
          ],
        }),
      }),
    ],
  })
}

function tabs(lang: Lang): TemplateResult {
  const panels = [
    {
      value: 'overview',
      title: say(lang, 'Overview', 'Aperçu'),
      description: say(
        lang,
        'View your key metrics and recent project activity. Track progress across all your active projects.',
        'Vos indicateurs clés et l’activité récente. Suivez l’avancement de tous vos projets en cours.',
      ),
      body: say(lang, 'You have 12 active projects and 3 pending tasks.', 'Vous avez 12 projets actifs et 3 tâches en attente.'),
    },
    {
      value: 'analytics',
      title: say(lang, 'Analytics', 'Statistiques'),
      description: say(
        lang,
        'Track performance and user engagement metrics. Monitor trends and identify growth opportunities.',
        'Suivez les performances et l’engagement. Repérez les tendances et les occasions de croissance.',
      ),
      body: say(lang, 'Page views are up 25% compared to last month.', 'Les pages vues sont en hausse de 25 % sur le mois dernier.'),
    },
    {
      value: 'reports',
      title: say(lang, 'Reports', 'Rapports'),
      description: say(
        lang,
        'Generate and download your detailed reports. Export data in multiple formats for analysis.',
        'Générez et téléchargez vos rapports détaillés. Exportez les données en plusieurs formats.',
      ),
      body: say(lang, 'You have 5 reports ready and available to export.', 'Vous avez 5 rapports prêts à exporter.'),
    },
    {
      value: 'settings',
      title: say(lang, 'Settings', 'Réglages'),
      description: say(
        lang,
        'Manage your account preferences and options. Customize your experience to fit your needs.',
        'Gérez les préférences de votre compte. Adaptez l’outil à vos besoins.',
      ),
      body: say(lang, 'Configure notifications, security, and themes.', 'Configurez les notifications, la sécurité et les thèmes.'),
    },
  ]
  return Tabs({
    defaultValue: 'overview',
    class: 'w-[400px]',
    children: () => html`
      ${TabsList({ children: panels.map((panel) => TabsTrigger({ value: panel.value, children: panel.title })) })}
      ${panels.map((panel) =>
        TabsContent({
          value: panel.value,
          children: Card({
            children: html`
              ${CardHeader({
                children: html`${CardTitle({ children: panel.title })}${CardDescription({ children: panel.description })}`,
              })}
              ${CardContent({ class: 'text-sm text-muted-foreground', children: panel.body })}
            `,
          }),
        }),
      )}
    `,
  })
}

function toggleGroup(lang: Lang): TemplateResult {
  return ToggleGroup({
    variant: 'outline',
    type: 'multiple',
    children: () => html`
      ${ToggleGroupItem({ value: 'bold', ariaLabel: say(lang, 'Toggle bold', 'Gras'), children: BoldIcon() })}
      ${ToggleGroupItem({ value: 'italic', ariaLabel: say(lang, 'Toggle italic', 'Italique'), children: ItalicIcon() })}
      ${ToggleGroupItem({ value: 'strikethrough', ariaLabel: say(lang, 'Toggle strikethrough', 'Barré'), children: UnderlineIcon() })}
    `,
  })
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
    <p class="text-muted-foreground text-sm">${() => `${say(lang, 'Last action: ', 'Dernière action : ')}${last() || '—'}`}</p>
  </div>`
}

function typography(lang: Lang): TemplateResult {
  const cell = 'border px-4 py-2 text-left [&[align=center]]:text-center [&[align=right]]:text-right'
  const head = 'border px-4 py-2 text-left font-bold [&[align=center]]:text-center [&[align=right]]:text-right'
  const rows = [
    [say(lang, 'Empty', 'Vide'), say(lang, 'Overflowing', 'Débordant')],
    [say(lang, 'Modest', 'Modeste'), say(lang, 'Satisfied', 'Satisfait')],
    [say(lang, 'Full', 'Plein'), say(lang, 'Ecstatic', 'Extatique')],
  ]
  return html`<div>
    ${H1({ children: say(lang, 'Taxing Laughter: The Joke Tax Chronicles', 'Taxer le rire : chroniques de l’impôt sur les blagues') })}
    ${Lead({
      children: say(
        lang,
        'Once upon a time, in a far-off land, there was a very lazy king who spent all day lounging on his throne. One day, his advisors came to him with a problem: the kingdom was running out of money.',
        'Il était une fois, dans un pays lointain, un roi très paresseux qui passait ses journées vautré sur son trône. Un jour, ses conseillers vinrent lui annoncer un problème : le royaume manquait d’argent.',
      ),
    })}
    ${H2({ children: say(lang, 'The King’s Plan', 'Le plan du roi') })}
    ${P({
      children: html`${say(lang, 'The king thought long and hard, and finally came up with ', 'Le roi réfléchit longuement et trouva enfin ')}<a href="#" class="font-medium text-primary underline underline-offset-4">${say(lang, 'a brilliant plan', 'un plan brillant')}</a>${say(lang, ': he would tax the jokes in the kingdom.', ' : il taxerait les blagues du royaume.')}`,
    })}
    ${Blockquote({
      children: say(
        lang,
        '“After all,” he said, “everyone enjoys a good joke, so it’s only fair that they should pay for the privilege.”',
        '« Après tout, dit-il, tout le monde aime une bonne blague : il est juste d’en payer le privilège. »',
      ),
    })}
    ${H3({ children: say(lang, 'The Joke Tax', 'L’impôt sur les blagues') })}
    ${P({
      children: say(
        lang,
        'The king’s subjects were not amused. They grumbled and complained, but the king was firm:',
        'Les sujets du roi ne rirent pas. Ils grognèrent et se plaignirent, mais le roi resta ferme :',
      ),
    })}
    ${List({
      children: html`
        <li>${say(lang, '1st level of puns: 5 gold coins', '1er niveau de jeux de mots : 5 pièces d’or')}</li>
        <li>${say(lang, '2nd level of jokes: 10 gold coins', '2e niveau de blagues : 10 pièces d’or')}</li>
        <li>${say(lang, '3rd level of one-liners : 20 gold coins', '3e niveau de bons mots : 20 pièces d’or')}</li>
      `,
    })}
    ${P({
      children: say(
        lang,
        'As a result, people stopped telling jokes, and the kingdom fell into a gloom. But there was one person who refused to let the king’s foolishness get him down: a court jester named Jokester.',
        'Les gens cessèrent donc de raconter des blagues, et le royaume sombra dans la morosité. Mais quelqu’un refusa de se laisser abattre par la sottise du roi : un bouffon nommé Farceur.',
      ),
    })}
    ${H3({ children: say(lang, 'Jokester’s Revolt', 'La révolte de Farceur') })}
    ${P({
      children: say(
        lang,
        'Jokester began sneaking into the castle in the middle of the night and leaving jokes all over the place: under the king’s pillow, in his soup, even in the royal toilet. The king was furious, but he couldn’t seem to stop Jokester.',
        'Farceur se mit à entrer au château en pleine nuit et à semer des blagues partout : sous l’oreiller du roi, dans sa soupe, jusque dans les toilettes royales. Le roi était furieux, mais rien n’arrêtait Farceur.',
      ),
    })}
    ${P({
      children: say(
        lang,
        'And then, one day, the people of the kingdom discovered that the jokes left by Jokester were so funny that they couldn’t help but laugh. And once they started laughing, they couldn’t stop.',
        'Puis, un jour, le peuple découvrit que les blagues de Farceur étaient si drôles qu’il ne pouvait s’empêcher de rire. Et une fois lancé, il ne put plus s’arrêter.',
      ),
    })}
    ${H3({ children: say(lang, 'The People’s Rebellion', 'La rébellion du peuple') })}
    ${P({
      children: say(
        lang,
        'The people of the kingdom, feeling uplifted by the laughter, started to tell jokes and puns again, and soon the entire kingdom was in on the joke.',
        'Porté par les rires, le peuple se remit aux blagues et aux jeux de mots, et bientôt tout le royaume fut dans le coup.',
      ),
    })}
    <div class="my-6 w-full overflow-y-auto">
      <table class="w-full">
        <thead>
          <tr class="m-0 border-t p-0 even:bg-muted">
            <th class="${head}">${say(lang, 'King’s Treasury', 'Trésor du roi')}</th>
            <th class="${head}">${say(lang, 'People’s happiness', 'Bonheur du peuple')}</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(
            ([treasury, happiness]) => html`<tr class="m-0 border-t p-0 even:bg-muted">
              <td class="${cell}">${treasury}</td>
              <td class="${cell}">${happiness}</td>
            </tr>`,
          )}
        </tbody>
      </table>
    </div>
    ${P({
      children: say(
        lang,
        'The king, seeing how much happier his subjects were, realized the error of his ways and repealed the joke tax. Jokester was declared a hero, and the kingdom lived happily ever after.',
        'Voyant ses sujets bien plus heureux, le roi comprit son erreur et abolit l’impôt sur les blagues. Farceur fut déclaré héros, et le royaume vécut heureux pour toujours.',
      ),
    })}
    ${P({
      children: say(
        lang,
        'The moral of the story is: never underestimate the power of a good laugh and always be careful of bad ideas.',
        'Morale de l’histoire : ne sous-estimez jamais le pouvoir d’un bon rire, et méfiez-vous toujours des mauvaises idées.',
      ),
    })}
  </div>`
}

/**
 * An agent's answer and the steps it took. Shown finished, as shadcn's; Replay
 * plays it again step by step, each row turning from running to done.
 */
function trace(lang: Lang): TemplateResult {
  const reasoning = say(
    lang,
    'CI installs with a frozen lockfile, so the install stops when package.json and pnpm-lock.yaml disagree. I should check what the last commit changed, then reproduce the install.',
    'La CI installe avec un lockfile figé : l’installation s’arrête quand package.json et pnpm-lock.yaml ne concordent pas. Je dois voir ce qu’a changé le dernier commit, puis reproduire l’installation.',
  )
  const tools = [
    { command: 'pnpm --version', output: '10.18.0' },
    {
      command: 'git diff --stat HEAD~1 -- package.json pnpm-lock.yaml',
      output: ' package.json | 2 +-\n 1 file changed, 1 insertion(+), 1 deletion(-)',
    },
    {
      command: 'pnpm install --frozen-lockfile',
      error: 'ERR_PNPM_OUTDATED_LOCKFILE  Cannot install with "frozen-lockfile" because pnpm-lock.yaml is not up to date with package.json',
    },
  ]
  const sources = [
    { url: 'https://pnpm.io/cli/install#--frozen-lockfile', title: 'pnpm install | pnpm.io' },
    { url: 'https://pnpm.io/continuous-integration', title: 'Continuous Integration | pnpm.io' },
  ]

  // How far the answer has got: 0 thinking, 1 to 3 running each command,
  // 4 reading the sources, 5 written.
  const step = signal(5)
  const busy = (): boolean => step() < 5
  // Each row re-renders only when its own phase changes.
  const phase = (at: number) => memo(() => (step() < at ? 'hidden' : step() === at ? 'running' : 'done'))
  const thinking = phase(0)
  const toolPhases = tools.map((_, index) => phase(index + 1))
  const sourcesPhase = phase(4)
  // The reasoning is open while it runs, then closes, unless the reader chose.
  const thoughtOpen = signal<boolean | undefined>(undefined)
  let timers: ReturnType<typeof setTimeout>[] = []
  const replay = (): void => {
    for (const timer of timers) clearTimeout(timer)
    thoughtOpen(undefined)
    step(0)
    timers = [1800, 2500, 3400, 4600, 5600].map((at, index) => setTimeout(() => step(index + 1), at))
  }

  const thinkingRow = (): TemplateResult =>
    TraceCollapsible({
      open: () => thoughtOpen() ?? thinking() === 'running',
      onOpenChange: thoughtOpen,
      children: () => html`
        ${TraceCollapsibleTrigger({
          children: TraceLine({
            status: () => (thinking() === 'running' ? 'running' : undefined),
            children: html`
              ${TraceIcon({ children: () => (thinking() === 'running' ? LoaderCircleIcon({ class: 'animate-spin' }) : CircleCheckIcon()) })}
              ${TraceTitle({ children: () => (thinking() === 'running' ? say(lang, 'Thinking', 'Réflexion') : say(lang, 'Thought for 5s', 'Réflexion : 5 s')) })}
            `,
          }),
        })}
        ${TraceCollapsibleContent({ class: 'whitespace-pre-wrap', children: reasoning })}
      `,
    })

  const toolRow = (index: number): TemplateResult | null => {
    const tool = tools[index]
    const current = toolPhases[index]?.()
    if (tool === undefined || current === undefined || current === 'hidden') return null
    if (current === 'running') {
      return TraceLine({
        status: 'running',
        children: html`
          ${TraceIcon({ children: LoaderCircleIcon({ class: 'animate-spin' }) })}
          ${TraceTitle({ children: `${say(lang, 'Running', 'Exécution de')} ${tool.command}` })}
        `,
      })
    }
    const failed = tool.error !== undefined
    return TraceCollapsible({
      defaultOpen: index === 1,
      children: () => html`
        ${TraceCollapsibleTrigger({
          children: TraceLine({
            status: failed ? 'error' : undefined,
            children: html`
              ${TraceIcon({ children: failed ? CircleAlertIcon() : CircleCheckIcon() })}
              ${TraceTitle({ children: `${failed ? say(lang, 'Failed to run', 'Échec de') : say(lang, 'Ran', 'Exécuté')} ${tool.command}` })}
            `,
          }),
        })}
        ${TraceCollapsibleContent({
          children: CodeBlock({
            size: 'sm',
            variant: failed ? 'destructive' : 'default',
            children: CodeBlockContent({ wrap: true, class: 'max-h-64', children: tool.error ?? tool.output }),
          }),
        })}
      `,
    })
  }

  const sourcesRow = (): TemplateResult | null => {
    const current = sourcesPhase()
    if (current === 'hidden') return null
    const running = current === 'running'
    return TraceCollapsible({
      children: () => html`
        ${TraceCollapsibleTrigger({
          children: TraceLine({
            status: running ? 'running' : undefined,
            children: html`
              ${TraceIcon({ children: running ? LoaderCircleIcon({ class: 'animate-spin' }) : GlobeIcon() })}
              ${TraceTitle({
                children: running
                  ? say(lang, `Using ${sources.length} sources`, `Consulte ${sources.length} sources`)
                  : say(lang, `Used ${sources.length} sources`, `${sources.length} sources consultées`),
              })}
            `,
          }),
        })}
        ${TraceCollapsibleContent({
          children: Trace({
            children: sources.map(
              (source) => html`<a href="${source.url}" target="_blank" rel="noreferrer">${TraceLine({
                children: html`
                  ${TraceIcon({ children: GlobeIcon() })}
                  ${TraceTitle({
                    children: html`${source.title}<span class="sr-only">${say(lang, ' (opens in a new tab)', ' (s’ouvre dans un nouvel onglet)')}</span>`,
                  })}
                  ${TraceIcon({ children: ArrowUpRightIcon() })}
                `,
              })}</a>`,
            ),
          }),
        })}
      `,
    })
  }

  return html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
    ${Message({
      align: 'end',
      children: MessageContent({
        children: Bubble({
          align: 'end',
          variant: 'muted',
          composed: true,
          children: BubbleContent({ children: say(lang, 'Why does pnpm install fail in CI?', 'Pourquoi pnpm install échoue-t-il en CI ?') }),
        }),
      }),
    })}
    ${Message({
      children: MessageContent({
        class: 'gap-4',
        children: html`
          ${Trace({
            children: html`
              ${thinkingRow()}
              ${() => toolRow(0)}
              ${() => toolRow(1)}
              ${() => toolRow(2)}
              ${sourcesRow}
            `,
          })}
          ${() =>
            busy()
              ? null
              : html`<p>${say(
                  lang,
                  'The last commit bumped a version in package.json without updating pnpm-lock.yaml, so the frozen install fails. Run pnpm install locally and commit the lockfile.',
                  'Le dernier commit a changé une version dans package.json sans mettre à jour pnpm-lock.yaml : l’installation figée échoue donc. Lancez pnpm install en local et committez le lockfile.',
                )}</p>`}
        `,
      }),
    })}
    ${() =>
      busy()
        ? null
        : Button({ variant: 'outline', size: 'sm', class: 'mt-auto self-start', onClick: replay, children: say(lang, 'Replay', 'Rejouer') })}
  </div>`
}

function bento(lang: Lang): TemplateResult {
  // A function: one template result renders in one place only.
  const learnMore = (): TemplateResult => html`<span class="${buttonVariants({ variant: 'link', size: 'sm', class: 'px-0' })}">
    ${say(lang, 'Learn more', 'En savoir plus')}${ArrowRightIcon({ class: 'rtl:rotate-180' })}
  </span>`
  // The visuals rise a little on hover; BentoItemMedia fades their bottom.
  const lift = 'px-4 pt-4 transition-transform duration-300 ease-out group-hover/bento-item:-translate-y-1 motion-reduce:transition-none'

  const files = html`<div class="${`grid grid-cols-3 gap-2 ${lift}`}">
    ${['q3.pdf', 'logo.svg', 'notes.md'].map(
      (name) => html`<div class="flex items-center gap-1.5 rounded-lg border bg-muted/40 px-2.5 py-2">
        ${FileCodeIcon({ class: 'size-4 shrink-0 text-muted-foreground' })}
        <span class="text-xs font-medium">${name}</span>
      </div>`,
    )}
  </div>`

  const notifications = html`<div class="${`flex flex-col gap-2 ${lift}`}">
    ${[
      [say(lang, 'Anna shared a file', 'Anna a partagé un fichier'), '2 min'],
      [say(lang, 'Leo mentioned you', 'Léo vous a mentionné'), '15 min'],
      [say(lang, 'Mia left a comment', 'Mia a commenté'), '1 h'],
      [say(lang, 'New sign-in', 'Nouvelle connexion'), '3 h'],
    ].map(
      ([text, time]) => html`<div class="flex items-center gap-3 rounded-lg border bg-background px-3 py-2">
        ${BellIcon({ class: 'size-4 shrink-0 text-muted-foreground' })}
        <span class="flex-1 text-sm">${text}</span>
        <span class="shrink-0 text-xs text-muted-foreground">${time}</span>
      </div>`,
    )}
  </div>`

  const languages = html`<div class="${`flex flex-wrap gap-2 ${lift}`}">
    ${['English', 'Français', 'Deutsch', 'Español', '日本語'].map(
      (name) => html`<span class="rounded-full border bg-muted/40 px-2.5 py-1 text-xs">${name}</span>`,
    )}
  </div>`

  const calendar = html`<div class="${`grid grid-cols-7 gap-1 text-center text-xs ${lift}`}">
    ${say(lang, 'SMTWTFS', 'LMMJVSD')
      .split('')
      .map((day) => html`<span class="text-muted-foreground">${day}</span>`)}
    ${Array.from({ length: 14 }, (_, index) => index + 1).map(
      (day) => html`<span class="${day === 11 ? 'rounded-md bg-primary py-0.5 text-primary-foreground' : 'py-0.5'}">${day}</span>`,
    )}
  </div>`

  const search = html`<div class="${`flex flex-col gap-1 ${lift}`}">
    <div class="flex items-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm">
      ${SearchIcon({ class: 'size-4 text-muted-foreground' })}
      <span>${say(lang, 'invoices 2026', 'factures 2026')}</span>
    </div>
    ${[say(lang, 'Q1 invoices.pdf', 'Factures T1.pdf'), say(lang, 'Q2 invoices.pdf', 'Factures T2.pdf')].map(
      (name) => html`<span class="px-3 py-1 text-sm text-muted-foreground">${name}</span>`,
    )}
  </div>`

  // Two columns from 36rem, three from 56rem, as Magic UI's [1, 2], [2, 1].
  const tiles = [
    {
      colSpan: 1,
      rowSpan: 1,
      wide: { colSpan: 1 },
      icon: FolderIcon(),
      title: say(lang, 'Save your files', 'Enregistrez vos fichiers'),
      description: say(lang, 'Saved as you type.', 'Enregistrés pendant que vous tapez.'),
      media: files,
    },
    {
      colSpan: 1,
      rowSpan: 2,
      wide: { colSpan: 2, rowSpan: 1 },
      icon: BellIcon(),
      title: say(lang, 'Notifications', 'Notifications'),
      description: say(lang, 'Know when a file is shared.', 'Sachez quand un fichier est partagé.'),
      media: notifications,
    },
    {
      colSpan: 1,
      rowSpan: 1,
      wide: { colSpan: 2 },
      icon: GlobeIcon(),
      title: say(lang, 'Multilingual', 'Multilingue'),
      description: say(lang, 'Over 100 languages.', 'Plus de 100 langues.'),
      media: languages,
    },
    {
      colSpan: 1,
      rowSpan: 1,
      wide: { colSpan: 1 },
      icon: CalendarIcon(),
      title: say(lang, 'Calendar', 'Calendrier'),
      description: say(lang, 'Filter your files by date.', 'Filtrez vos fichiers par date.'),
      media: calendar,
    },
    {
      colSpan: 1,
      rowSpan: 1,
      wide: { colSpan: 3 },
      icon: SearchIcon(),
      title: say(lang, 'Full text search', 'Recherche plein texte'),
      description: say(lang, 'Search all your files at once.', 'Cherchez dans tous vos fichiers.'),
      media: search,
    },
  ] as const

  return BentoGrid({
    columns: 2,
    wide: { columns: 3 },
    rowHeight: 'md',
    children: tiles.map((tile) =>
      BentoItem({
        colSpan: tile.colSpan,
        rowSpan: tile.rowSpan,
        wide: tile.wide,
        href: '#',
        children: () => html`
          ${BentoItemMedia({ children: tile.media })}
          ${BentoItemHeader({
            children: html`
              ${BentoItemIcon({ children: tile.icon })}
              ${BentoItemTitle({ children: tile.title })}
              ${BentoItemDescription({ children: tile.description })}
            `,
          })}
          ${BentoItemFooter({ children: learnMore() })}
        `,
      }),
    ),
  })
}

export const MOLECULES: Record<string, Demo> = {
  accordion,
  alert,
  attachment: attachments,
  bento,
  breadcrumb,
  bubble: bubbles,
  'button-group': buttonGroup,
  card,
  'code-block': codeBlock,
  collapsible,
  'commit-graph-cell': commitGraphCell,
  empty,
  field,
  'input-group': inputGroup,
  'input-otp': inputOtp,
  item: items,
  markdown,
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
  trace,
  typography,
}
