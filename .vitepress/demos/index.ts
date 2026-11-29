/**
 * The demos the docs' nebula pages show, by the component's registry name.
 *
 * Each one builds what the page's usage shows, in the page's language, and
 * runs in its own iframe (theme/Demo.vue). A demo is real use, not a mount
 * check: what a reader would write, with a little data.
 */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import {
  Badge,
  Button,
  buttonVariants,
  type Column,
  DataTable,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
  PasswordInput,
  PasswordStrength,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@c9up/nebula'

export type Lang = 'en' | 'fr'

type Demo = (lang: Lang) => TemplateResult

/** The English and the French of one text. */
const say = (lang: Lang, en: string, fr: string): string => (lang === 'fr' ? fr : en)

function buttons(lang: Lang): TemplateResult {
  return html`<div class="flex flex-wrap items-center gap-3">
    ${Button({ children: say(lang, 'Save', 'Enregistrer') })}
    ${Button({ variant: 'secondary', children: say(lang, 'Secondary', 'Secondaire') })}
    ${Button({ variant: 'outline', children: say(lang, 'Outline', 'Contour') })}
    ${Button({ variant: 'ghost', children: say(lang, 'Ghost', 'Discret') })}
    ${Button({ variant: 'destructive', children: say(lang, 'Delete', 'Supprimer') })}
    ${Button({ variant: 'link', children: say(lang, 'Link', 'Lien') })}
    ${Button({ disabled: true, children: say(lang, 'Disabled', 'Désactivé') })}
  </div>`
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

function dialog(lang: Lang): TemplateResult {
  return Dialog({
    children: () => html`
      ${DialogTrigger({
        class: buttonVariants({ variant: 'outline' }),
        children: say(lang, 'Edit profile', 'Modifier le profil'),
      })}
      ${DialogContent({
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
          class: 'w-48',
          children: SelectValue({ placeholder: say(lang, 'Pick a fruit', 'Choisissez un fruit') }),
        })}
        ${SelectContent({
          children: () => html`${fruits.map((item) =>
            SelectItem({ value: item.value, children: item.label }),
          )}`,
        })}
      `,
    })}
    <p class="text-muted-foreground text-sm">${() => `${say(lang, 'Value: ', 'Valeur\u00a0: ')}${fruit() ?? '—'}`}</p>
  </div>`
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

const DEMOS: Record<string, Demo> = {
  button: buttons,
  'password-input': password,
  'password-strength': password,
  dialog,
  select,
  'data-table': dataTable,
}

/** The demo of that name, if there is one. */
export function demo(name: string): Demo | undefined {
  return Object.hasOwn(DEMOS, name) ? DEMOS[name] : undefined
}
