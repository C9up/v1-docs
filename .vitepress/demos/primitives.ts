/**
 * The demos of nebula's headless primitives, by registry name: behaviour with
 * just enough markup to see it work.
 */

import { component, each, html, onMount, onUnmount, type TemplateResult } from '@c9up/aurora'
import { cn, virtualActive, virtualList } from '@c9up/nebula'
import { type Lang, say } from './shared'

/**
 * A hundred thousand options, of which about fifteen exist at a time. A
 * component, because `onMount` and `onUnmount` only run inside one.
 */
const VirtualListDemo = component<{ lang: Lang }>(({ lang }) => {
  const count = 100_000
  let listbox: HTMLElement | null = null
  const list = virtualList({
    container: () => listbox,
    count,
    size: 36,
    overscan: 4,
    initialViewport: 288,
  })
  const keys = virtualActive({
    list,
    container: () => listbox,
    count,
    id: (index) => `virtual-demo-${index}`,
    initial: 0,
  })
  onMount(() => {
    listbox = document.getElementById('virtual-demo')
    list.attach()
  })
  onUnmount(() => {
    keys.destroy()
    list.destroy()
  })

  return html`<div class="flex w-full max-w-sm flex-col gap-2">
    <div
      id="virtual-demo"
      role="listbox"
      tabindex="0"
      aria-label="${say(lang, 'Rows', 'Lignes')}"
      aria-activedescendant="${() => keys.activeDescendant()}"
      class="relative h-72 overflow-auto rounded-md border outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <div class="relative" .style="${() => `height:${list.totalSize()}px`}">
        ${each(
          list.items,
          (item) => item.key,
          (item) => html`<div
            role="option"
            id="${() => `virtual-demo-${item().index}`}"
            data-index="${() => item().index}"
            aria-setsize="${count}"
            aria-posinset="${() => item().index + 1}"
            aria-selected="${() => String(keys.active() === item().index)}"
            class="${() =>
              cn(
                'absolute inset-x-0 top-0 flex h-9 items-center px-3 text-sm',
                keys.active() === item().index && 'bg-accent text-accent-foreground',
              )}"
            .style="${() => `transform:translateY(${item().start}px)`}"
            @click="${() => keys.setActive(item().index)}"
          >
            ${() => say(lang, `Row ${item().index + 1}`, `Ligne ${item().index + 1}`)}
          </div>`,
        )}
      </div>
    </div>
    <p class="text-muted-foreground text-sm">
      ${() =>
        say(
          lang,
          `${list.items().length} of ${count.toLocaleString('en')} rows in the page`,
          `${list.items().length} lignes sur ${count.toLocaleString('fr')} dans la page`,
        )}
    </p>
  </div>`
})

function virtualListDemo(lang: Lang): TemplateResult {
  return VirtualListDemo({ lang })
}

export const PRIMITIVES = {
  'virtual-list': virtualListDemo,
}
