# Open In Chat

Un menu qui ouvre la question de la personne dans un autre assistant. Chaque ligne est un lien qui ouvre le service dans un nouvel onglet, avec la question dans son URL.

Les parties, leurs props et les URL des services suivent les AI Elements de Vercel (licence Apache 2.0). Les lignes nomment chaque service en texte : un logo appartient à sa marque, aucun n'est donc fourni.

```sh
ream nebula:add open-in-chat
```

Organisme · `organisms/OpenInChat.ts` · [Dropdown Menu](/fr/nebula/components/dropdown-menu) · [Button](/fr/nebula/components/button)

## Utilisation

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
  query: 'Comment mettre en place l’authentification dans Next.js ?',
  newTabLabel: ' (s’ouvre dans un nouvel onglet)',
  children: () => html`
    ${OpenInTrigger({ children: 'Ouvrir dans un chat' })}
    ${OpenInContent({
      children: () => html`
        ${OpenInLabel({ children: 'Demander à un autre assistant' })}
        ${OpenInChatGPT({ children: 'Ouvrir dans ChatGPT' })}
        ${OpenInClaude({ children: 'Ouvrir dans Claude' })}
        ${OpenInT3({ children: 'Ouvrir dans T3 Chat' })}
        ${OpenInScira({ children: 'Ouvrir dans Scira' })}
        ${OpenInSeparator({})}
        ${OpenInv0({ children: 'Ouvrir dans v0' })}
        ${OpenInCursor({ children: 'Ouvrir dans Cursor' })}
      `,
    })}
  `,
})
```

La question est encodée dans chaque URL. Passez-la sous forme de fonction et les liens la suivent, par exemple la dernière question d'une conversation.

## Exemples

### Un autre service

```ts
OpenInItem({
  href: (query) => `https://example.com/search?q=${encodeURIComponent(query)}`,
  children: 'Ouvrir dans Example',
})
```

Avec `href`, `OpenInItem` est un lien qui s'ouvre dans un nouvel onglet ; sans, c'est un élément de menu ordinaire avec `onSelect`. Seule une URL `http:` ou `https:` devient un lien.

### Une autre URL pour une ligne prête

```ts
OpenInClaude({ createUrl: (query) => `https://claude.ai/new?q=${encodeURIComponent(query)}` })
```

`openInProviders` exporte les titres et les URL de Vercel, pour s'en servir : `openInProviders.chatgpt.createUrl(query)`.

### Un logo

```ts
OpenInChatGPT({ icon: html`<img src="/logos/chatgpt.svg" alt="" class="size-4" />` })
```

`icon` se place avant le texte. Utilisez un logo que votre application a le droit d'employer, avec un `alt` vide : le texte nomme déjà le service.

## API

### OpenIn

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `query` | `Reactive<string>` | — | La question, placée dans l'URL de chaque service. |
| `children` | `Parts` | — | Le déclencheur et le contenu, dans un `() =>`. |
| `open` | `Reactive<boolean>` | — | Si le menu est ouvert, quand vous le tenez. |
| `defaultOpen` | `boolean` | `false` | Ouvre le menu au départ. |
| `onOpenChange` | `(open: boolean) => void` | — | Appelée quand le menu s'ouvre ou se ferme. |
| `newTabLabel` | `string` | `" (opens in a new tab)"` | Lu après le texte de chaque lien. |

### OpenInTrigger

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | `"Open in chat"` | Le texte du bouton. |
| `label` | `Reactive<string \| undefined>` | — | `aria-label`, qui remplace le texte pour un lecteur d'écran. |
| `variant` | `ButtonVariants['variant']` | `"outline"` | Comme [Button](/fr/nebula/components/button). |
| `size` | `ButtonVariants['size']` | `"default"` | Comme [Button](/fr/nebula/components/button). |
| `hideChevron` | `boolean` | `false` | Masque le chevron après le texte. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du bouton. |

### OpenInContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Parts` | — | Les lignes, dans un `() =>`. |
| `align` | `Align` | `"start"` | Comme [Dropdown Menu](/fr/nebula/components/dropdown-menu). |
| `side` | `Side` | `"bottom"` | Comme [Dropdown Menu](/fr/nebula/components/dropdown-menu). |
| `sideOffset` | `number` | — | Comme [Dropdown Menu](/fr/nebula/components/dropdown-menu). |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du panneau (`w-60`). |

### OpenInItem

Les props de `DropdownMenuItem`, et :

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `href` | `string \| ((query: string) => string)` | — | Fait de la ligne un lien qui s'ouvre dans un nouvel onglet. Encodez la question. |
| `icon` | `Child` | — | Avant le texte. |
| `newTabLabel` | `string` | celui d'`OpenIn` | Lu après le texte. |

### OpenInChatGPT, OpenInClaude, OpenInT3, OpenInScira, OpenInv0, OpenInCursor

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | `"Open in ChatGPT"`… | Le texte de la ligne. |
| `createUrl` | `(query: string) => string` | celle de Vercel | Remplace l'URL du service. |
| `icon` | `Child` | — | Avant le texte. |
| `newTabLabel` | `string` | celui d'`OpenIn` | Lu après le texte. |
| `onSelect` | `() => void` | — | Appelée quand le lien est suivi. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la ligne. |

### OpenInLabel, OpenInSeparator

`DropdownMenuLabel` et `DropdownMenuSeparator`, sous les noms de ce menu.

## Accessibilité

Le menu est un [Dropdown Menu](/fr/nebula/components/dropdown-menu) : ses touches, son focus et ses rôles. Ses lignes sont des liens avec `role="menuitem"` : Entrée les suit comme un clic, et le menu se ferme une fois un lien suivi.

Un lien qui ouvre un nouvel onglet le dit : chacun se lit « Open in ChatGPT (opens in a new tab) » pour un lecteur d'écran, et la flèche après le texte lui est masquée. Chaque lien porte `rel="noopener noreferrer"` : l'autre site n'obtient ni accès à cette page ni son adresse.

Comme tout Dropdown Menu, le menu a besoin de son script pour s'ouvrir. Avant, le bouton est là mais pas les liens.
