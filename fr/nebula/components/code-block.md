# CodeBlock

Un morceau de code encadré : un en-tête avec un titre et des actions, le code avec ou sans numéros de ligne, et un pied facultatif. Pour une commande à copier, un fichier à lire, un diff à relire, ou la sortie de quelque chose qui a échoué.

Le composant ne colore pas la syntaxe. Chez shadcn, la coloration vient d'un hook séparé construit sur shiki, et nebula ne prend aucune dépendance. Une application qui colore passe les lignes déjà colorées par `lines`, un `Child` par ligne — un template ou un nœud de son propre colorieur, jamais une chaîne HTML : un balisage que le code contiendrait est montré, pas exécuté. Du code brut se passe comme une chaîne.

Les numéros de ligne diffèrent de ceux de shadcn sur un point. shadcn fait partir son compteur CSS de `startLine` par un attribut `style`, qu'une Content-Security-Policy stricte bloque. Les lignes que `CodeBlockContent` construit lui-même portent leur numéro dans `data-line`, et la feuille de style l'affiche. Les lignes écrites à la main gardent le compteur CSS, qui part de 1, ou prennent un `number`.

```sh
ream nebula:add code-block
```

Molécule · `molecules/CodeBlock.ts` · aucune dépendance

## Utilisation

<Demo name="code-block" />

```ts
import { html, signal } from '@c9up/aurora'
import {
  Button,
  buttonVariants,
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
  DownloadIcon,
  FileCodeIcon,
  WrapTextIcon,
} from '@c9up/nebula'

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

html`<div class="w-full max-w-lg">${CodeBlock({
  children: html`
    ${CodeBlockHeader({
      children: html`
        ${CodeBlockTitle({ children: html`${FileCodeIcon()}app/api/chat/route.ts` })}
        ${CodeBlockActions({
          children: html`
            <button
              type="button"
              aria-label="Couper les lignes"
              aria-pressed="${() => (wrap() ? 'true' : 'false')}"
              class="${buttonVariants({ variant: 'ghost', size: 'icon-xs', class: 'aria-pressed:text-foreground' })}"
              @click="${() => wrap(!wrap())}"
            >${WrapTextIcon()}</button>
            ${Button({ variant: 'ghost', size: 'icon-xs', label: 'Télécharger', onClick: download, children: DownloadIcon() })}
            ${CodeBlockCopyButton({ value: code, label: 'Copier', copiedLabel: 'Copié' })}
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
```

Les parties ne partagent aucun état : elles prennent leur contenu comme de simples valeurs. `lines` prend le code coupé en lignes ; `lineVariant` choisit l'allure de chaque ligne d'après son index.

## Exemples

### Du code brut

Une chaîne est montrée telle qu'elle est écrite. Avec `lineNumbers`, elle est coupée en lignes numérotées ; un saut de ligne final n'ajoute pas de ligne vide.

```ts
import { CodeBlock, CodeBlockContent } from '@c9up/nebula'

CodeBlock({
  children: CodeBlockContent({ lineNumbers: true, children: 'pnpm add @c9up/nebula\nream nebula:add code-block\n' }),
})
```

### Les lignes de votre colorieur

Tout colorieur qui rend un template ou un nœud par ligne se branche par `lines`. Une liste qui change va dans un accesseur :

```ts
import { signal, type TemplateResult } from '@c9up/aurora'
import { CodeBlock, CodeBlockContent } from '@c9up/nebula'

const highlighted = signal<TemplateResult[]>([])
highlight(source).then((lines) => highlighted(lines))

CodeBlock({
  children: CodeBlockContent({ lineNumbers: true, lines: highlighted }),
})
```

`highlight` est à vous : construisez les jetons comme des templates (``html`<span class="text-sky-600">${token}</span>` ``), pas comme du texte HTML.

### Un diff

`'added'` et `'removed'` teintent une ligne et la marquent d'un `+` ou d'un `−` dans la marge ; `'highlighted'` la teinte seulement :

```ts
import { html } from '@c9up/aurora'
import { CodeBlock, CodeBlockContent, CodeBlockLine } from '@c9up/nebula'

CodeBlock({
  children: CodeBlockContent({
    lineNumbers: true,
    children: html`
      ${CodeBlockLine({ children: 'const limit = 10' })}
      ${CodeBlockLine({ variant: 'removed', children: 'fetchAll(limit)' })}
      ${CodeBlockLine({ variant: 'added', children: 'fetchPage(limit, cursor)' })}
    `,
  }),
})
```

### Commencer plus bas

`startLine` numérote la première ligne ; il s'applique aux lignes que le contenu construit d'une chaîne ou de `lines` :

```ts
CodeBlockContent({ lineNumbers: true, startLine: 42, lines })
```

### Des actions flottantes

Placé directement dans le `CodeBlock` plutôt que dans un en-tête, `CodeBlockActions` flotte au-dessus du coin haut du code et apparaît au survol ou au focus — toujours sur un écran tactile :

```ts
import { html } from '@c9up/aurora'
import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton } from '@c9up/nebula'

const command = 'ream nebula:add code-block'

CodeBlock({
  children: html`
    ${CodeBlockActions({ children: CodeBlockCopyButton({ value: command, label: 'Copier', copiedLabel: 'Copié' }) })}
    ${CodeBlockContent({ children: command })}
  `,
})
```

### Une sortie en erreur

`variant: 'destructive'` dessine le cadre, l'en-tête et le code dans la couleur destructive ; `size: 'sm'` resserre les marges et le texte :

```ts
import { html } from '@c9up/aurora'
import { CodeBlock, CodeBlockContent, CodeBlockFooter, CodeBlockHeader, CodeBlockTitle } from '@c9up/nebula'

CodeBlock({
  variant: 'destructive',
  size: 'sm',
  children: html`
    ${CodeBlockHeader({ children: CodeBlockTitle({ children: 'Échec du build' }) })}
    ${CodeBlockContent({ wrap: true, children: "error TS2304: Cannot find name 'cursor'." })}
    ${CodeBlockFooter({ children: 'Code de sortie 2' })}
  `,
})
```

## API

### CodeBlock

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | L'en-tête, le contenu, le pied, ou des actions flottantes. |
| `variant` | `Reactive<'default' \| 'destructive'>` | `'default'` | L'allure du cadre. Écrite dans `data-variant`. |
| `size` | `Reactive<'default' \| 'sm'>` | `'default'` | `'sm'` resserre les marges et le texte. Écrite dans `data-size`. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier : un utilitaire en conflit l'emporte. |
| `id` | `string` | — | L'`id` de l'élément. |

### CodeBlockHeader, CodeBlockTitle, CodeBlockFooter

La rangée au-dessus du code, son titre — un nom de fichier, précédé d'une icône si vous voulez — et la rangée sous le code. Chacune est un `<div>` avec son `data-slot` et prend `children?: Slot`, `class?: Reactive<string>` et `id?: string`.

### CodeBlockActions

Un `<div>` pour les boutons. Dans un en-tête, il se place en fin de rangée ; directement dans le `CodeBlock`, il flotte au-dessus du coin haut du code. Mêmes props que `CodeBlockHeader`.

### CodeBlockCopyButton

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `value` | `Reactive<string>` | — | Obligatoire. Le texte mis dans le presse-papiers : le code tel qu'écrit, pas tel que coloré. |
| `label` | `string` | `'Copy'` | Le nom accessible du bouton. |
| `copiedLabel` | `string` | `'Copied'` | Son nom pendant `timeout` après une copie, annoncé aussi. |
| `variant` | `ButtonVariants['variant']` | `'ghost'` | Une variante de [Button](/fr/nebula/components/button). |
| `size` | `ButtonVariants['size']` | `'icon-xs'` | Une taille de Button. |
| `onClick` | `(event: MouseEvent) => void` | — | Appelé avant la copie. |
| `onCopy` | `() => void` | — | Appelé une fois le texte dans le presse-papiers. |
| `onError` | `(error: Error) => void` | — | Appelé quand le presse-papiers manque ou refuse. |
| `timeout` | `number` | `2000` | Combien de temps le bouton affiche « copié », en ms. |
| `children` | `Slot` | — | À la place des glyphes de copie et de coche. |
| `dataSlot` | `string` | `'code-block-copy-button'` | Le `data-slot`. Une partie construite sur le bouton le renomme, comme `TerminalCopyButton`. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |

### CodeBlockContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le code comme une chaîne, ou des `CodeBlockLine` écrites à la main. |
| `lines` | `Reactive<readonly Child[]>` | — | Le code en lignes déjà colorées, une par ligne. L'emporte sur `children`. |
| `lineVariant` | `(index: number) => CodeBlockLineVariant` | — | L'allure de chaque ligne construite depuis `lines`, ou depuis une chaîne quand `lineNumbers` est actif, selon son index. |
| `lineNumbers` | `boolean` | `false` | Affiche un numéro devant chaque ligne, et coupe une chaîne en lignes. |
| `startLine` | `number` | `1` | Le numéro de la première ligne que le contenu construit. |
| `wrap` | `Reactive<boolean>` | `false` | Renvoie les longues lignes à la ligne au lieu de défiler de côté. Écrite dans `data-wrap`. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |

### CodeBlockLine

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le contenu de la ligne. Une ligne vide tient un saut de ligne, pour qu'une sélection copiée le garde. |
| `variant` | `Reactive<'default' \| 'added' \| 'removed' \| 'highlighted'>` | `'default'` | `'added'` et `'removed'` marquent un diff, `'highlighted'` une ligne à lire. |
| `number` | `number` | — | Le numéro affiché, pour des lignes qui ne partent pas de 1. Écrit dans `data-line`. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |

### codeBlockVariants, codeBlockLineVariants

`codeBlockVariants({ variant?, class? })` et `codeBlockLineVariants({ variant?, class? })` renvoient les listes de classes du cadre et d'une ligne.

## Accessibilité

Le code est un `<pre>` avec `tabindex="0"` : un utilisateur au clavier peut l'atteindre et le faire défiler aux flèches ; le cadre dessine un anneau de focus quand il a le focus. Il est toujours en `dir="ltr"`, car le code se lit de gauche à droite dans n'importe quelle page. Les numéros de ligne et les marques `+` / `−` sont du contenu généré qu'une sélection ne copie pas, et, là où le navigateur le permet, ils portent un texte de remplacement vide pour qu'un lecteur d'écran ne les lise pas avant chaque ligne.

Le bouton de copie est un `<button>` natif nommé « Copy », puis « Copied » pendant deux secondes une fois que le presse-papiers a pris le texte. Une région live polie à côté dit « Copied » elle aussi : un lecteur d'écran n'annonce pas un nom qui change sur le bouton qui a le focus. Quand le presse-papiers refuse — pas de permission, une page hors contexte sécurisé — rien ne change, puisque rien n'a été copié. Les textes sont des props — voir [langues](/fr/nebula/languages).

| Touche | Action |
|---|---|
| <kbd>Tab</kbd> | Passe aux actions, puis dans le code. |
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Active le bouton qui a le focus. |
| Flèches | Font défiler le code qui a le focus. |
