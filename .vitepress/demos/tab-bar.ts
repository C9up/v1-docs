/** The demo of nebula's TabBar: four places of an application, two of them with a count. */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import { BellIcon, FolderIcon, MapIcon, SettingsIcon, TabBar, TabBarItem } from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

function tabBar(lang: Lang): TemplateResult {
  const places = [
    { id: 'projects', icon: FolderIcon, label: say(lang, 'Projects', 'Projets') },
    { id: 'alerts', icon: BellIcon, label: say(lang, 'Alerts', 'Alertes') },
    { id: 'map', icon: MapIcon, label: say(lang, 'Map', 'Carte') },
    { id: 'settings', icon: SettingsIcon, label: say(lang, 'Settings', 'Réglages') },
  ]
  const here = signal('projects')
  const unread = signal(128)
  return html`<div class="w-full max-w-sm overflow-hidden rounded-lg border">
    <p class="px-4 py-8 text-center text-sm text-muted-foreground">
      ${() => places.find((place) => place.id === here())?.label}
    </p>
    ${TabBar({
      label: say(lang, 'Main places', 'Lieux principaux'),
      children: html`${places.map((place) =>
        TabBarItem({
          href: `#${place.id}`,
          icon: place.icon(),
          label: place.label,
          active: () => here() === place.id,
          count:
            place.id === 'alerts' ? () => unread() : place.id === 'map' ? 3 : undefined,
          countLabel: (n) => say(lang, `${n} unread`, `${n} non lues`),
          tone: place.id === 'map' ? 'muted' : 'primary',
          onClick: (event) => {
            event.preventDefault()
            here(place.id)
            if (place.id === 'alerts') unread(0)
          },
        }),
      )}`,
    })}
  </div>`
}

export const TAB_BAR: Record<string, Demo> = {
  'tab-bar': tabBar,
}
