# Web Preview

Une page dans un cadre, avec une barre d'adresse, des boutons de navigation et une console qui se déplie : l'aperçu de ce qu'a construit un modèle, ou de toute page que vous lui indiquez.

`WebPreview` garde l'adresse. `WebPreviewUrl` charge ce qui est saisi à l'appui sur <kbd>Entrée</kbd>, `WebPreviewBody` est le cadre, et `WebPreviewConsole` liste les lignes que la page a écrites dans sa console, repliées sous une barre dans un [Collapsible](/fr/nebula/components/collapsible).

Les parties et leurs props suivent les AI Elements de Vercel (licence Apache 2.0). Le bac à sable du cadre est plus strict que celui de Vercel, voir [Sécurité](#securite).

```sh
ream nebula:add web-preview
```

Organisme · `organisms/WebPreview.ts` · [button](/fr/nebula/components/button) · [input](/fr/nebula/components/input) · [tooltip](/fr/nebula/components/tooltip) · [collapsible](/fr/nebula/components/collapsible)

## Utilisation

<Demo name="web-preview" :min-height="500" />

```ts
import { html, signal } from '@c9up/aurora'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  RotateCwIcon,
  WebPreview,
  WebPreviewBody,
  WebPreviewConsole,
  type WebPreviewLog,
  WebPreviewNavigation,
  WebPreviewNavigationButton,
  WebPreviewUrl,
} from '@c9up/nebula'

const history = signal<readonly string[]>(['https://example.com/'])
const index = signal(0)
const blank = signal(false)
const url = (): string => history()[index()] ?? ''
const logs = signal<readonly WebPreviewLog[]>([
  { level: 'log', message: 'Page chargée', timestamp: new Date() },
  { level: 'warn', message: 'Image sans texte alternatif', timestamp: new Date() },
])

const go = (next: string): void => {
  history([...history().slice(0, index() + 1), next])
  index(history().length - 1)
}
// Le cadre se recharge quand on lui retire son adresse puis qu'on la lui rend.
const reload = (): void => {
  blank(true)
  setTimeout(() => blank(false), 50)
}

html`<div class="flex h-[28rem] w-full py-6">
  ${WebPreview({
    url,
    onUrlChange: go,
    children: () => html`
      ${WebPreviewNavigation({
        children: html`
          ${WebPreviewNavigationButton({ tooltip: 'Précédente', disabled: () => index() === 0, onClick: () => index(index() - 1), children: ArrowLeftIcon() })}
          ${WebPreviewNavigationButton({ tooltip: 'Suivante', disabled: () => index() >= history().length - 1, onClick: () => index(index() + 1), children: ArrowRightIcon() })}
          ${WebPreviewNavigationButton({ tooltip: 'Recharger', onClick: reload, children: RotateCwIcon() })}
          ${WebPreviewUrl({ label: 'Adresse', placeholder: 'Saisissez une URL...', invalidMessage: 'Saisissez une adresse http ou https.' })}
        `,
      })}
      ${WebPreviewBody({ src: () => (blank() ? '' : undefined), title: 'Aperçu' })}
      ${WebPreviewConsole({
        logs,
        emptyLabel: 'Aucune sortie de console',
        levelLabels: { log: 'Journal : ', warn: 'Avertissement : ', error: 'Erreur : ' },
      })}
    `,
  })}
</div>`
```

Les parties se placent dans `() =>` : elles lisent l'adresse dans le contexte de `WebPreview`. Voir [composition](/fr/nebula/composition).

## Exemples

### Laissé à lui-même

Avec `defaultUrl` et sans `url`, l'aperçu garde l'adresse lui-même. `onUrlChange` vous transmet chaque adresse que charge le lecteur.

```ts
WebPreview({
  defaultUrl: 'https://preview.example.com/',
  onUrlChange: (url) => console.info(url),
  children: () => html`
    ${WebPreviewNavigation({ children: WebPreviewUrl({}) })}
    ${WebPreviewBody({})}
  `,
})
```

### Pendant que la page se construit

`loading` se place par-dessus le cadre, par exemple un [Spinner](/fr/nebula/components/spinner) pendant que le modèle écrit la page.

```ts
WebPreviewBody({ loading: () => (building() ? html`<div class="absolute inset-0 grid place-items-center bg-background">${Spinner({ label: 'Construction de la page' })}</div>` : null) })
```

## API

### WebPreview

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `defaultUrl` | `string` | `""` | L'adresse chargée au départ. |
| `url` | `Reactive<string \| undefined>` | — | Adresse contrôlée. Va avec `onUrlChange`. |
| `onUrlChange` | `(url: string) => void` | — | Appelée avec l'adresse que charge le lecteur. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la racine. |
| `children` | `Parts` | — | Les parties, construites dans `() =>`. |

### WebPreviewNavigation

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les boutons et la barre d'adresse. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la barre. |

### WebPreviewNavigationButton

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `tooltip` | `string` | — | L'infobulle, et le nom du bouton sans `label`. |
| `label` | `Reactive<string>` | l'infobulle | Le nom du bouton. `tooltip` ou `label` est obligatoire. |
| `onClick` | `(event: MouseEvent) => void` | — | Appelée au clic. |
| `disabled` | `Reactive<boolean>` | — | Par exemple « Précédente » sur la première page. |
| `variant`, `size` | `ButtonVariants` | `"ghost"`, `"icon-sm"` | Comme [Button](/fr/nebula/components/button). |
| `children` | `Slot` | — | Le pictogramme. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du bouton. |

### WebPreviewUrl

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `value` | `Reactive<string>` | l'adresse | Texte contrôlé du champ. |
| `onChange` | `(value: string, event: Event) => void` | — | Appelée à chaque frappe. |
| `onKeyDown` | `(event: KeyboardEvent) => void` | — | Appelée à chaque touche, après que <kbd>Entrée</kbd> a chargé l'adresse. |
| `label` | `Reactive<string>` | `"Address"` | Le nom du champ. |
| `placeholder` | `Reactive<string>` | `"Enter URL..."` | Le texte indicatif du champ. |
| `invalidMessage` | `Reactive<string>` | `"Enter an http or https address."` | Dit quand <kbd>Entrée</kbd> tombe sur une autre adresse. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du champ. |

### WebPreviewBody

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `src` | `Reactive<string \| undefined>` | l'adresse | Une page à charger à la place de l'adresse. |
| `title` | `Reactive<string>` | `"Preview"` | Le nom du cadre. |
| `sandbox` | `Reactive<string>` | `"allow-scripts"` | Le bac à sable du cadre, exporté sous le nom `WEB_PREVIEW_SANDBOX`. |
| `allow` | `Reactive<string \| undefined>` | — | Les fonctions que le cadre peut utiliser, par exemple `"clipboard-write"`. |
| `loading` | `Slot` | — | Par-dessus le cadre. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du cadre. |

### WebPreviewConsole

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `logs` | `Reactive<readonly WebPreviewLog[]>` | `[]` | Les lignes, de la plus ancienne à la plus récente : `{ level: 'log' \| 'warn' \| 'error', message, timestamp: Date }`. |
| `label` | `Reactive<string>` | `"Console"` | Le texte de la barre, et le nom du journal. |
| `emptyLabel` | `Reactive<string>` | `"No console output"` | Affiché quand il n'y a aucune ligne. |
| `levelLabels` | `Partial<WebPreviewLevelLabels>` | `"Log: "`, `"Warning: "`, `"Error: "` | Lu avant chaque ligne. |
| `formatTime` | `(date: Date) => string` | `toLocaleTimeString()` | L'heure d'une ligne. |
| `defaultOpen` | `boolean` | `false` | Ouverte au départ. |
| `onOpenChange` | `(open: boolean) => void` | — | Appelée à chaque ouverture ou fermeture. |
| `children` | `Slot` | — | Après les lignes. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la console. |

La console montre les lignes que vous lui donnez. Une page d'une autre origine ne transmet pas sa console à l'hôte : recueillez les lignes dans la page que vous construisez, et envoyez-les à l'hôte avec `postMessage`.

## Sécurité

La page dans le cadre n'est pas digne de confiance : le modèle l'a écrite, ou le lecteur a saisi son adresse.

- **Le bac à sable.** Par défaut, le cadre peut exécuter ses scripts et rien d'autre. Il n'a pas la même origine que l'hôte : il ne peut lire ni ses cookies, ni son stockage, ni son DOM. Il ne peut ni envoyer de formulaire, ni ouvrir de fenêtre, ni faire naviguer la page hôte. Le bac à sable par défaut de Vercel autorise aussi `allow-same-origin`, les formulaires, les fenêtres et la présentation ; celui de nebula non. `sandbox` remplace le défaut pour une page qui a besoin de plus, mais ne mettez jamais `allow-same-origin` à côté de `allow-scripts` pour une page servie depuis l'origine de l'hôte : ensemble, ils permettent à la page de retirer son propre bac à sable.
- **L'adresse.** Seule une adresse `http:` ou `https:` est chargée, qu'elle vienne de la barre d'adresse, de `url` ou de `src`. Une adresse `javascript:` ou `data:` est refusée, et le champ dit pourquoi.
- **Ce que reçoit le cadre.** Le cadre n'envoie aucun référent (`referrerpolicy="no-referrer"`), et rien de la page hôte ne lui est transmis.
- **Une page écrite par le modèle.** Aurora refuse une liaison dans `srcdoc` : aucun échappement ne rend du HTML sûr dans un attribut qui est un document entier. Servez la page à une adresse, de préférence sur une autre origine que votre application, par exemple un domaine d'aperçu séparé.

## Accessibilité

Le cadre a un `title`, que les lecteurs d'écran annoncent comme son nom. La barre d'adresse est un champ nommé de type `url`. Quand <kbd>Entrée</kbd> tombe sur une adresse qui n'est ni `http:` ni `https:`, le champ est marqué `aria-invalid` et un statut, relié par `aria-describedby`, dit pourquoi.

Les boutons de navigation sont nommés par leur `label` ou leur infobulle. La barre de la console est un `<button>` natif avec `aria-expanded` ; ses lignes forment un journal nommé « Console », où chaque nouvelle ligne est lue une fois. Chaque ligne commence par son niveau, écrit en toutes lettres plutôt que signalé par sa seule couleur, et son heure est un `<time>`. Le chevron ne tourne pas quand les animations sont réduites.

| Touche | Action |
|---|---|
| <kbd>Entrée</kbd> | Dans la barre d'adresse, charge l'adresse. |
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Sur la barre de la console, l'ouvre ou la ferme. |
