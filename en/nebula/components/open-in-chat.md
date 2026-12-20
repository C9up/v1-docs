# Open In Chat

A menu that opens the person's question in another assistant. Each row is a link that opens the service in a new tab, with the question in its URL.

The parts, their props and the services' URLs follow Vercel's AI Elements (Apache License 2.0). The rows name each service in text: a logo belongs to its brand owner, so none is bundled.

```sh
ream nebula:add open-in-chat
```

Organism · `organisms/OpenInChat.ts` · [Dropdown Menu](/en/nebula/components/dropdown-menu) · [Button](/en/nebula/components/button)

## Usage

<Demo name="open-in-chat" :min-height="360" />

```ts
import { html } from '@c9up/aurora'
import {
  OpenIn,
  OpenInChatGPT,
  OpenInClaude,
  OpenInContent,
  OpenInCursor,
  OpenInLabel,
  OpenInScira,
  OpenInSeparator,
  OpenInT3,
  OpenInTrigger,
  OpenInv0,
} from '@c9up/nebula'

OpenIn({
  query: 'How can I implement authentication in Next.js?',
  children: () => html`
    ${OpenInTrigger({})}
    ${OpenInContent({
      children: () => html`
        ${OpenInLabel({ children: 'Ask another assistant' })}
        ${OpenInChatGPT({})}
        ${OpenInClaude({})}
        ${OpenInT3({})}
        ${OpenInScira({})}
        ${OpenInSeparator({})}
        ${OpenInv0({})}
        ${OpenInCursor({})}
      `,
    })}
  `,
})
```

The query is encoded into each URL. Give it as a function and the links follow it, such as the last question of a conversation.

## Examples

### Another service

```ts
OpenInItem({
  href: (query) => `https://example.com/search?q=${encodeURIComponent(query)}`,
  children: 'Open in Example',
})
```

With `href`, `OpenInItem` is a link that opens in a new tab; without it, it is a plain menu item with `onSelect`. Only an `http:` or `https:` URL becomes a link.

### Another URL for a ready row

```ts
OpenInClaude({ createUrl: (query) => `https://claude.ai/new?q=${encodeURIComponent(query)}` })
```

`openInProviders` exports Vercel's titles and URLs, to build on: `openInProviders.chatgpt.createUrl(query)`.

### A logo

```ts
OpenInChatGPT({ icon: html`<img src="/logos/chatgpt.svg" alt="" class="size-4" />` })
```

`icon` sits before the text. Use a logo your app is allowed to use, with an empty `alt`: the text already names the service.

## API

### OpenIn

| Prop | Type | Default | Description |
|---|---|---|---|
| `query` | `Reactive<string>` | — | The question, put in every service's URL. |
| `children` | `Parts` | — | The trigger and the content, in a `() =>`. |
| `open` | `Reactive<boolean>` | — | Whether the menu is open, when you hold it. |
| `defaultOpen` | `boolean` | `false` | Opens the menu at first. |
| `onOpenChange` | `(open: boolean) => void` | — | Called when the menu opens or closes. |
| `newTabLabel` | `string` | `" (opens in a new tab)"` | Read after each link's text. |

### OpenInTrigger

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | `"Open in chat"` | The button's text. |
| `label` | `Reactive<string \| undefined>` | — | `aria-label`, which replaces the text for a screen reader. |
| `variant` | `ButtonVariants['variant']` | `"outline"` | As [Button](/en/nebula/components/button). |
| `size` | `ButtonVariants['size']` | `"default"` | As [Button](/en/nebula/components/button). |
| `hideChevron` | `boolean` | `false` | Hides the chevron after the text. |
| `class` | `Reactive<string>` | — | Merged with the button's classes. |

### OpenInContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Parts` | — | The rows, in a `() =>`. |
| `align` | `Align` | `"start"` | As [Dropdown Menu](/en/nebula/components/dropdown-menu). |
| `side` | `Side` | `"bottom"` | As [Dropdown Menu](/en/nebula/components/dropdown-menu). |
| `sideOffset` | `number` | — | As [Dropdown Menu](/en/nebula/components/dropdown-menu). |
| `class` | `Reactive<string>` | — | Merged with the panel's classes (`w-60`). |

### OpenInItem

The props of `DropdownMenuItem`, and:

| Prop | Type | Default | Description |
|---|---|---|---|
| `href` | `string \| ((query: string) => string)` | — | Makes the row a link that opens in a new tab. Encode the query. |
| `icon` | `Child` | — | Before the text. |
| `newTabLabel` | `string` | the `OpenIn`'s | Read after the text. |

### OpenInChatGPT, OpenInClaude, OpenInT3, OpenInScira, OpenInv0, OpenInCursor

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | `"Open in ChatGPT"`… | The row's text. |
| `createUrl` | `(query: string) => string` | Vercel's | Replaces the service's URL. |
| `icon` | `Child` | — | Before the text. |
| `newTabLabel` | `string` | the `OpenIn`'s | Read after the text. |
| `onSelect` | `() => void` | — | Called when the link is followed. |
| `class` | `Reactive<string>` | — | Merged with the row's classes. |

### OpenInLabel, OpenInSeparator

`DropdownMenuLabel` and `DropdownMenuSeparator`, under the names of this menu.

## Accessibility

The menu is a [Dropdown Menu](/en/nebula/components/dropdown-menu): its keys, its focus and its roles. Its rows are links with `role="menuitem"`, so Enter follows them like a click, and the menu closes once a link is followed.

A link that opens a new tab says so: each one reads "Open in ChatGPT (opens in a new tab)" to a screen reader, and the arrow after the text is hidden from it. Each link carries `rel="noopener noreferrer"`: the other site gets neither a handle on this page nor its address.

The menu needs its script to open, as every Dropdown Menu. Before it runs, the button is there but the links are not.
