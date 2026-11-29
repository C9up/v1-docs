/**
 * The demos of nebula's page templates, by registry name.
 *
 * A template is a whole page: `h-svh` or `min-h-svh`. In a demo's iframe, a
 * height that follows the viewport follows the iframe, which grows to fit it,
 * so each demo pins the template to a fixed height through its `class`.
 */

import { html, type TemplateResult } from '@c9up/aurora'
import {
  AppShell,
  AuthLayout,
  Badge,
  Button,
  Input,
  Label,
  SettingsLayout,
  Switch,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

function appShell(lang: Lang): TemplateResult {
  const invoices = [
    { number: '1042', client: 'Atelier Rossi', amount: 'CHF 1 240.00', paid: true },
    { number: '1043', client: 'Weber & Fils', amount: 'CHF 860.50', paid: false },
    { number: '1044', client: 'Lovelace SA', amount: 'CHF 3 105.00', paid: false },
  ]
  const links = [
    { href: '#dashboard', label: say(lang, 'Dashboard', 'Tableau de bord') },
    { href: '#invoices', label: say(lang, 'Invoices', 'Factures'), current: true },
    { href: '#clients', label: say(lang, 'Clients', 'Clients') },
  ]
  return html`<div class="w-full overflow-hidden rounded-lg border" style="height: 18rem">${AppShell({
    class: 'h-full',
    sidebar: html`<nav aria-label="${say(lang, 'Main', 'Principale')}" class="bg-muted/40 flex w-40 shrink-0 flex-col gap-1 border-r p-3">
      <span class="px-2 pb-2 text-sm font-semibold">Acme</span>
      ${links.map(
        (link) => html`<a
          href="${link.href}"
          aria-current="${link.current === true ? 'page' : undefined}"
          class="hover:bg-accent aria-[current=page]:bg-accent rounded-md px-2 py-1.5 text-sm"
        >${link.label}</a>`,
      )}
    </nav>`,
    header: html`<h1 class="text-sm font-medium">${say(lang, 'Invoices', 'Factures')}</h1>`,
    children: html`<ul class="flex flex-col gap-1 rounded-md border py-1">
      ${invoices.map(
        (invoice) => html`<li class="flex items-center justify-between gap-3 px-3 py-2 text-sm">
          <span class="font-medium">#${invoice.number}</span>
          <span class="text-muted-foreground flex-1 truncate">${invoice.client}</span>
          <span>${invoice.amount}</span>
          ${Badge({
            variant: invoice.paid ? 'secondary' : 'outline',
            children: invoice.paid ? say(lang, 'Paid', 'Payée') : say(lang, 'Open', 'Ouverte'),
          })}
        </li>`,
      )}
    </ul>`,
  })}</div>`
}

function authLayout(lang: Lang): TemplateResult {
  return html`<div class="w-full overflow-hidden rounded-lg border">${AuthLayout({
    class: 'min-h-0 md:p-6',
    brand: html`<a href="#" class="text-lg font-semibold">Acme</a>`,
    title: say(lang, 'Create an account', 'Créer un compte'),
    description: say(lang, 'Enter your email to get started.', 'Saisissez votre e-mail pour commencer.'),
    children: html`<form method="post" action="#" class="flex flex-col gap-4" @submit="${(event: Event) => event.preventDefault()}">
      <div class="grid gap-2">
        ${Label({ for: 'signup-email', children: say(lang, 'Email', 'E-mail') })}
        ${Input({
          id: 'signup-email',
          name: 'email',
          type: 'email',
          autocomplete: 'email',
          placeholder: 'ada@example.ch',
          required: true,
        })}
      </div>
      ${Button({ type: 'submit', class: 'w-full', children: say(lang, 'Continue', 'Continuer') })}
    </form>`,
    footer: html`${say(lang, 'Already have an account? ', 'Déjà un compte ? ')}<a href="#" class="underline-offset-4" style="text-decoration-line: underline">${say(
      lang,
      'Sign in',
      'Se connecter',
    )}</a>`,
  })}</div>`
}

function settingsLayout(lang: Lang): TemplateResult {
  return html`<div class="w-full overflow-hidden rounded-lg border">${SettingsLayout({
    class: 'md:p-6',
    title: say(lang, 'Settings', 'Réglages'),
    description: say(lang, 'Manage your account and your email preferences.', 'Gérez votre compte et vos préférences d’e-mail.'),
    navLabel: say(lang, 'Settings sections', 'Rubriques des réglages'),
    sections: [
      { label: say(lang, 'Profile', 'Profil'), href: '#profile', active: true },
      { label: say(lang, 'Account', 'Compte'), href: '#account' },
      { label: say(lang, 'Notifications', 'Notifications'), href: '#notifications' },
    ],
    children: html`<div class="flex max-w-sm flex-col gap-4">
      <div class="grid gap-2">
        ${Label({ for: 'display-name', children: say(lang, 'Display name', 'Nom affiché') })}
        ${Input({ id: 'display-name', name: 'name', value: 'Ada Lovelace' })}
      </div>
      <div class="flex items-center gap-2">
        ${Switch({ id: 'newsletter', name: 'newsletter', checked: true })}
        ${Label({ for: 'newsletter', children: say(lang, 'Monthly newsletter', 'Lettre mensuelle') })}
      </div>
      <div>${Button({ children: say(lang, 'Save', 'Enregistrer') })}</div>
    </div>`,
  })}</div>`
}

export const TEMPLATES: Record<string, Demo> = {
  'app-shell': appShell,
  'auth-layout': authLayout,
  'settings-layout': settingsLayout,
}
