# Artifact

Un panneau pour un document produit par le modèle, à côté de la conversation : un fichier de code, un brouillon, une page. Un en-tête donne son nom, une ligne en dessous et ses actions ; le contenu défile seul en dessous.

Le panneau est une région nommée par son `ArtifactTitle` et décrite par son `ArtifactDescription`. `ArtifactClose` le masque et rend le focus à ce qui l'avait quand le panneau est apparu, par exemple le bouton qui l'a ouvert.

Les parties et leurs props suivent les AI Elements de Vercel (licence Apache 2.0).

```sh
ream nebula:add artifact
```

Organisme · `organisms/Artifact.ts` · [button](/fr/nebula/components/button) · [tooltip](/fr/nebula/components/tooltip)

## Utilisation

<Demo name="artifact" :min-height="480" />

```ts
import { html, signal } from '@c9up/aurora'
import {
  Artifact,
  ArtifactAction,
  ArtifactActions,
  ArtifactClose,
  ArtifactContent,
  ArtifactDescription,
  ArtifactHeader,
  ArtifactTitle,
  Button,
  CodeBlock,
  CodeBlockContent,
  CodeBlockCopyButton,
  DownloadIcon,
  Message,
  MessageContent,
} from '@c9up/nebula'

const code = `export function shortestPaths(graph: Graph, source: string): Map<string, number> {
  // ...
}`
const open = signal(true)

html`<div class="flex w-full flex-col gap-4 py-6 text-sm lg:flex-row lg:items-start">
  <div class="flex flex-col gap-4 lg:w-60 lg:shrink-0">
    ${Message({
      children: MessageContent({
        class: 'gap-3',
        children: html`
          <p>Le voici, avec une file de priorité : chaque nœud est fixé une seule fois, à sa plus courte distance.</p>
          ${Button({ variant: 'outline', size: 'sm', class: 'self-start', disabled: open, onClick: () => open(true), children: 'Ouvrir shortest-paths.ts' })}
        `,
      }),
    })}
  </div>
  ${() =>
    open()
      ? Artifact({
          class: 'h-96 flex-1',
          children: () => html`
            ${ArtifactHeader({
              children: html`
                <div class="min-w-0">
                  ${ArtifactTitle({ children: 'shortest-paths.ts' })}
                  ${ArtifactDescription({ children: 'Modifié il y a 1 minute' })}
                </div>
                ${ArtifactActions({
                  children: html`
                    ${CodeBlockCopyButton({ value: code, variant: 'ghost', size: 'icon-sm', label: 'Copier le code', copiedLabel: 'Copié' })}
                    ${ArtifactAction({ tooltip: 'Télécharger', icon: DownloadIcon(), onClick: () => download(code) })}
                    ${ArtifactClose({ label: 'Fermer', onClick: () => open(false) })}
                  `,
                })}
              `,
            })}
            ${ArtifactContent({ class: 'p-0', children: CodeBlock({ size: 'sm', class: 'rounded-none border-0', children: CodeBlockContent({ children: code }) }) })}
          `,
        })
      : null}
</div>`
```

Les parties se placent dans `() =>` : le titre et la description donnent leurs identifiants à `Artifact` par son contexte. Voir [composition](/fr/nebula/composition).

## Exemples

### Où revient le focus

Par défaut, `ArtifactClose` rend le focus à ce qui l'avait quand le panneau est apparu. Quand le panneau s'ouvre de lui-même, sans rien qui ait le focus, indiquez où il va avec `returnFocus`, par exemple le champ du prompt :

```ts
Artifact({ returnFocus: () => document.getElementById('prompt'), children: () => html`...` })
```

### N'importe quel contenu

`ArtifactContent` accepte n'importe quel contenu : un [Code Block](/fr/nebula/components/code-block), un document [Markdown](/fr/nebula/components/markdown), un [Web Preview](/fr/nebula/components/web-preview).

## API

### Artifact

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `returnFocus` | `() => HTMLElement \| null \| undefined` | ce qui avait le focus | Où `ArtifactClose` envoie le focus. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du panneau. |
| `children` | `Parts` | — | L'en-tête et le contenu, construits dans `() =>`. |

### ArtifactHeader, ArtifactActions, ArtifactContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le titre et les actions ; les boutons ; le document. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la partie. |

### ArtifactTitle, ArtifactDescription

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le nom du panneau ; une ligne en dessous, par exemple sa date de modification. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du texte. |

### ArtifactAction

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `tooltip` | `string` | — | L'infobulle, et le nom du bouton sans `label`. |
| `label` | `Reactive<string>` | l'infobulle | Le nom du bouton. `tooltip` ou `label` est obligatoire. |
| `icon` | `Slot` | — | Le pictogramme. L'emporte sur `children`. |
| `onClick` | `(event: MouseEvent) => void` | — | Appelée au clic. |
| `disabled` | `Reactive<boolean>` | — | Désactive le bouton. |
| `variant`, `size` | `ButtonVariants` | `"ghost"`, `"icon-sm"` | Comme [Button](/fr/nebula/components/button). |
| `children` | `Slot` | — | Le pictogramme, sans `icon`. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du bouton. |

### ArtifactClose

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `onClick` | `(event: MouseEvent) => void` | — | Masquez le panneau ici ; le focus revient ensuite. |
| `label` | `Reactive<string>` | `"Close"` | Le nom du bouton. |
| `variant`, `size` | `ButtonVariants` | `"ghost"`, `"icon-sm"` | Comme [Button](/fr/nebula/components/button). |
| `children` | `Slot` | une croix | À la place du pictogramme. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du bouton. |

## Accessibilité

Le panneau est une `<section>` nommée par son titre et décrite par sa description : un lecteur d'écran la range parmi les régions de la page et dit ce qu'elle contient quand on y entre. Ce n'est pas une boîte de dialogue : le reste de la page reste accessible.

Chaque action est un bouton nommé : par son `label`, ou par le texte de son infobulle. Le bouton de fermeture s'appelle « Close ». Une fois le panneau masqué, le focus revient à ce qui l'avait quand le panneau est apparu, pour qu'une personne au clavier ne se retrouve pas en haut de la page. Safari ne donne pas le focus à un bouton cliqué : dans ce cas, passez `returnFocus`.

| Touche | Action |
|---|---|
| <kbd>Tab</kbd> | Parcourt les actions, puis entre dans le contenu. |
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Déclenche l'action qui a le focus. |
