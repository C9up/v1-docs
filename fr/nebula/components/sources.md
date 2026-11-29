# Sources

Les pages qu'une réponse a utilisées, repliées sous une seule ligne : « 3 sources consultées ». Une fois ouverte, chaque source est un lien qui s'ouvre dans un nouvel onglet.

Le composant repose sur [Trace](/fr/nebula/components/trace) : `Sources` est une étape qui se déplie, `SourcesTrigger` sa ligne, `SourcesContent` la liste. Pour citer une source au milieu d'une phrase, utilisez [InlineCitation](/fr/nebula/components/inline-citation).

Une source vient de la sortie du modèle : son URL n'est donc pas sûre. Seule une URL `http:` ou `https:` devient un lien. Une URL `javascript:` s'exécuterait dans la page au clic.

```sh
ream nebula:add sources
```

Organisme · `organisms/Sources.ts` · [Trace](/fr/nebula/components/trace)

## Utilisation

<Demo name="sources" :min-height="360" />

```ts
import { html } from '@c9up/aurora'
import {
  Bubble,
  BubbleContent,
  Message,
  MessageContent,
  Source,
  Sources,
  SourcesContent,
  SourcesTrigger,
} from '@c9up/nebula'

const cited = [
  { url: 'https://docs.astro.build/en/install-and-setup/', title: 'Install Astro | docs.astro.build' },
  { url: 'https://www.npmjs.com/package/create-astro', title: 'create-astro | npmjs.com' },
  { url: 'https://docs.astro.build/en/install-and-setup/', title: 'Install Astro | docs.astro.build' },
  { url: 'https://pnpm.io/cli/create', title: 'pnpm create | pnpm.io' },
]
// L'agent a cité deux fois la même page : un lien par URL.
const unique = cited.filter((source, index) => cited.findIndex((other) => other.url === source.url) === index)

html`<div class="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
  ${Message({
    align: 'end',
    children: MessageContent({
      children: Bubble({
        align: 'end',
        variant: 'muted',
        composed: true,
        children: BubbleContent({ children: 'Comment démarrer un projet Astro avec pnpm ?' }),
      }),
    }),
  })}
  ${Message({
    children: MessageContent({
      class: 'gap-4',
      children: html`
        <p>Lancez pnpm create astro@latest et suivez les questions. La commande crée le projet et installe les dépendances.</p>
        ${Sources({
          defaultOpen: true,
          children: () => html`
            ${SourcesTrigger({ count: unique.length, children: `${unique.length} sources consultées` })}
            ${SourcesContent({
              children: unique.map((source) =>
                Source({ href: source.url, title: source.title, newTabLabel: ' (s’ouvre dans un nouvel onglet)' }),
              ),
            })}
          `,
        })}
      `,
    }),
  })}
</div>`
```

`Sources` s'écrit dans `() =>` : son déclencheur et son contenu lisent l'état ouvert dans son contexte — voir [composition](/fr/nebula/composition).

## Exemples

### Votre propre titre

`SourcesTrigger` écrit « Used 3 sources » à partir de `count`. Donnez-lui des enfants pour dire autre chose, dans votre langue par exemple :

```ts
SourcesTrigger({ children: '3 sources consultées' })
```

### Sans titre

Sans `title`, `Source` affiche l'hôte de l'URL :

```ts
Source({ href: 'https://pnpm.io/cli/create' }) // « pnpm.io »
```

## API

### Sources

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `open` | `Reactive<boolean>` | — | État contrôlé. Exige `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Appelé à chaque bascule. |
| `defaultOpen` | `boolean` | `false` | État de départ, hors contrôle. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la colonne. |
| `children` | `Parts` | — | Le déclencheur et le contenu, construits dans `() =>`. |

### SourcesTrigger

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `count` | `Reactive<number>` | `0` | Le nombre de sources de la liste, pour le titre par défaut. |
| `children` | `Slot` | « Used 3 sources » | Le titre. |
| `icon` | `Slot` | un globe | Le pictogramme avant le titre. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du déclencheur. |

### SourcesContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les liens `Source`. |
| `class` | `Reactive<string>` | — | Sur la boîte intérieure, qui porte le filet gauche et le retrait. |

### Source

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `href` | `Reactive<string \| undefined>` | — | La page. Seule une URL `http:` ou `https:` devient un lien. |
| `title` | `Reactive<string \| undefined>` | l'hôte de l'URL | Le nom de la page. |
| `newTabLabel` | `string` | `" (opens in a new tab)"` | Lu après le titre par un lecteur d'écran. |
| `children` | `Slot` | — | Remplace le contenu de la ligne : le titre et la flèche. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du lien. |

## Accessibilité

Le déclencheur est un `<button>` natif avec `aria-expanded` et `aria-controls`. Son titre, « 3 sources consultées », dit ce qui s'ouvre avant l'ouverture. Une liste fermée est `hidden`. Chaque source est un simple lien : le titre lui donne son nom, la flèche est masquée aux lecteurs d'écran, et une note invisible indique qu'il s'ouvre dans un nouvel onglet.

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Ouvre ou ferme la liste. |
| <kbd>Tab</kbd> | Parcourt les liens d'une liste ouverte. |
