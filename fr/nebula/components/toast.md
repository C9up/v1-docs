# Toast

De courtes notifications qui apparaissent en bas de l'écran et s'en vont seules. Vous montez un `Toaster` une seule fois, près de la racine de l'application. Ensuite, vous appelez `toast.add(…)` de n'importe où : un gestionnaire d'événement, la branche d'erreur d'un formulaire, un service. Vous n'avez pas besoin d'une référence au `Toaster`.

Les notifications s'empilent derrière la plus récente. Quand le pointeur est dessus, elles se déploient et leurs minuteries s'arrêtent. Vous pouvez faire glisser une notification vers le bas ou vers la droite pour la fermer. C'est le `toast` de shadcn, construit sur le Toast de Base UI : les mêmes parties, les mêmes méthodes et le même comportement.

La pile est dessinée par le CSS. Elle lit des variables que chaque notification pose sur son élément : `--toast-index`, `--toast-height`, `--toast-offset-y` et la distance du glissement. nebula les pose par le CSSOM (`element.style.setProperty`), jamais comme attribut `style`. Une Content-Security-Policy stricte, sans `'unsafe-inline'`, bloque les attributs `style` mais pas le CSSOM : la pile fonctionne donc aussi sous cette politique.

```sh
ream nebula:add toast
```

Organisme · `organisms/Toast.ts` · [Button](/fr/nebula/components/button)

## Utilisation

<Demo name="toast" :min-height="240" />

```ts
import { Button, Toaster, toast } from '@c9up/nebula'

// Une fois, dans la mise en page de l'application.
Toaster({ closeLabel: 'Fermer la notification' })

// N'importe où.
function showToast(): void {
  const id = toast.add({
    title: 'Événement créé',
    description: 'Dimanche 3 décembre à 9 h 00',
    actionProps: {
      children: 'Annuler',
      onClick() {
        toast.close(id)
      },
    },
  })
}

Button({ variant: 'outline', onClick: showToast, children: 'Afficher le toast' })
```

`toast.add` renvoie l'id de la notification. `toast.close(id)` ferme cette notification.

## Exemples

### Types

```ts
toast.add({ description: 'L’événement a été créé.' })
toast.add({ type: 'success', description: 'L’événement a été créé.' })
toast.add({ type: 'info', description: 'Arrivez 10 minutes avant l’événement.' })
toast.add({ type: 'warning', description: 'L’événement ne peut pas commencer avant 8 h 00.' })
toast.add({ type: 'error', description: 'L’événement n’a pas pu être créé.', priority: 'high' })
```

Le type choisit l'icône : une coche pour `success`, un `i` pour `info`, un triangle pour `warning`, un octogone rouge pour `error`, et une roue qui tourne pour `loading`. Une notification sans type n'a pas d'icône. Toute autre chaîne est acceptée aussi : elle est écrite comme `data-type` sur la notification, et vos propres classes peuvent s'en servir.

`priority: 'high'` fait annoncer la notification tout de suite par un lecteur d'écran. Utilisez-la pour les erreurs que l'utilisateur ne doit pas manquer.

### Suivre une promesse

```ts
toast.promise(
  new Promise<{ name: string }>((resolve) => {
    setTimeout(() => resolve({ name: 'Événement' }), 2000)
  }),
  {
    loading: 'Création de l’événement…',
    success: (data) => `${data.name} créé.`,
    error: 'Impossible de créer l’événement.',
  },
)
```

Une seule notification suit la promesse. Elle affiche d'abord `loading`, avec une roue et sans minuterie. Quand la promesse est réglée, la même notification devient `success` ou `error` et sa minuterie démarre.

Chaque étape est une chaîne, un ensemble d'options, ou une fonction du résultat. Une chaîne devient la description de la notification. `toast.promise` renvoie une promesse qui se règle comme la vôtre, une fois la notification changée. Si votre promesse échoue, celle-ci échoue aussi : votre propre gestion d'erreur s'exécute toujours.

### Une action

```ts
const id = toast.add({
  title: 'Conversation archivée',
  timeout: 10_000,
  actionProps: {
    children: 'Annuler',
    onClick() {
      unarchive(conversationId)
      toast.close(id)
    },
  },
})
```

L'action est un bouton outline. Cliquer dessus ne ferme pas la notification : fermez-la dans `onClick` si c'est ce que vous voulez. Donnez plus de temps à une notification qui a une action, ou `timeout: 0` pour la garder jusqu'à ce que l'utilisateur la ferme.

### Modifier et fermer

```ts
const id = toast.add({ type: 'loading', title: 'Envoi de rapport.pdf…' })

upload(file).then(
  () => toast.update(id, { type: 'success', title: 'rapport.pdf envoyé' }),
  () => toast.update(id, { type: 'error', title: 'Échec de l’envoi' }),
)
```

`toast.update` modifie une notification encore à l'écran. Elle accepte aussi une fonction de la notification actuelle : `toast.update(id, (current) => ({ … }))`. Une notification `loading` n'a pas de minuterie ; dès qu'elle change de type, sa minuterie démarre.

Si vous ajoutez une notification avec un `id` déjà à l'écran, cette notification est modifiée et sa minuterie repart. Ainsi « vous êtes hors ligne », levé à chaque requête qui échoue, reste une seule notification :

```ts
toast.add({ id: 'offline', type: 'warning', title: 'Vous êtes hors ligne', timeout: 0 })

// De retour en ligne.
toast.close('offline')
```

`toast.close()` sans id ferme toutes les notifications. `onClose` s'exécute quand une notification commence à partir. `onRemove` s'exécute une fois qu'elle a quitté l'écran, après son animation de sortie.

### Durée et limite

```ts
Toaster({ timeout: 8000, limit: 5 })
```

Une notification reste 5 secondes par défaut ; `timeout` change cette durée pour toutes, et chaque notification peut fixer la sienne. Trois notifications sont affichées à la fois par défaut. Au-delà de `limit`, les plus anciennes sont cachées et ne peuvent pas être atteintes au clavier ; elles reviennent quand une notification devant elles se ferme.

### Position

```ts
Toaster({ class: 'sm:right-auto sm:left-4' })
```

`class` s'ajoute au viewport, la région où les notifications s'empilent. Par défaut il se trouve en bas à droite, et sur toute la largeur du bas sur un écran étroit. Les notifications s'empilent vers le haut depuis son bord inférieur.

### Votre propre manager

```ts
import { Toaster, createToastManager } from '@c9up/nebula'

const editorToasts = createToastManager()

Toaster({ toastManager: editorToasts, label: 'Notifications de l’éditeur' })

editorToasts.add({ description: 'Brouillon enregistré.' })
```

`toast` est le manager par défaut. Un `Toaster` n'écoute qu'un seul manager : un second manager donne donc une seconde région, séparée.

### Notification ancrée

```ts
import { Toaster, createToastManager } from '@c9up/nebula'

const copiedToasts = createToastManager()

Toaster({ toastManager: copiedToasts })

copyButton.addEventListener('click', () => {
  copiedToasts.add({
    description: 'Copié',
    timeout: 1500,
    positionerProps: { anchor: copyButton, sideOffset: 10 },
  })
})
```

<Demo name="toast-anchored" :min-height="120" />

Une notification avec `positionerProps` ne fait pas partie de la pile. Elle se place près de son `anchor`, au-dessus par défaut, avec le même positionnement que les popovers : elle passe de l'autre côté quand le sien ne tient pas, glisse le long du bord pour rester à `collisionPadding` (5 px) de l'écran, et suit l'ancre quand la page défile ou change de taille. Elle garde ce que toute notification a : le `timeout`, `onClose`, `update`, `close` et l'animation de sortie. Sans `anchor`, elle se place en bas au centre.

Comme dans Base UI, donnez aux notifications ancrées un manager à part, avec leur propre `Toaster` : dans le manager d'une pile, une notification ancrée compte dans sa `limit`, cachée au-delà comme les autres, et se met en pause avec elle au survol. `side` vaut `'top'`, `'bottom'`, `'left'`, `'right'`, `'inline-start'` ou `'inline-end'`.

### Votre propre mise en page

`Toaster` est le provider, le viewport et la mise en page de shadcn. Pour disposer les notifications vous-même, utilisez les parties. `useToastManager` donne les notifications du provider à un composant placé dedans :

```ts
import { component, each, html } from '@c9up/aurora'
import {
  Toast, ToastClose, ToastContent, ToastDescription, ToastProvider,
  ToastTitle, ToastViewport, toast, useToastManager,
} from '@c9up/nebula'

const List = component(() => {
  const { toasts } = useToastManager()
  return html`${each(toasts, (entry) => entry.id, (entry) =>
    Toast({
      toast: entry,
      swipeDirection: 'right',
      children: () => ToastContent({
        children: html`<div class="flex-1">${ToastTitle({})}${ToastDescription({})}</div>${ToastClose({ label: 'Fermer la notification' })}`,
      }),
    }),
  )}`
})

ToastProvider({
  toastManager: toast,
  children: () => ToastViewport({ children: List({}) }),
})
```

Les parties lisent la notification dans `Toast` : les `children` de `Toast` sont donc une fonction. `ToastTitle` et `ToastDescription` affichent le titre et la description de la notification, sauf si vous leur donnez des `children`.

### Rendu serveur

Sur le serveur, un `Toaster` rend un viewport vide. Les notifications ne s'affichent que dans le navigateur. Une notification levée pendant que la page se construit dans le navigateur est gardée, puis affichée une fois le `Toaster` monté. Sur le serveur, une notification n'est jamais gardée : un seul processus rend les pages de tous les utilisateurs.

## API

### Toaster

Le provider, le viewport et les notifications dans la mise en page de shadcn. Montez-le une seule fois.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `toastManager` | `ToastManager` | `toast` | Le manager qu'il écoute. |
| `timeout` | `number` | `5000` | Millisecondes pendant lesquelles une notification reste quand elle ne fixe pas son propre `timeout`. Lu une fois. |
| `limit` | `number` | `3` | Combien de notifications sont affichées à la fois. Lu une fois. |
| `label` | `string` | `'Notifications'` | Le nom accessible de la région. |
| `closeLabel` | `string` | `'Close toast'` | Le nom accessible de chaque bouton de fermeture. |
| `class` | `Reactive<string>` | — | Fusionné dans les classes du viewport. |
| `children` | `Parts` | — | Du contenu placé dans le provider, dans un `() =>`, pour qu'il puisse appeler `useToastManager`. |

### toast et createToastManager

`toast` est le manager par défaut. `createToastManager()` en renvoie un nouveau. Les deux ont ces méthodes :

| Méthode | Renvoie | Description |
|---|---|---|
| `add(options: ToastManagerAddOptions)` | `string` | Affiche une notification et renvoie son id. Un `id` déjà à l'écran modifie cette notification. |
| `update(id: string, updates: ToastUpdate)` | `void` | Modifie une notification à l'écran. `updates` est un ensemble d'options ou une fonction de la notification actuelle. |
| `close(id?: string)` | `void` | Ferme une notification, ou toutes sans id. |
| `promise<Value>(promise: Promise<Value>, options: ToastManagerPromiseOptions<Value>)` | `Promise<Value>` | Une notification de `loading` à `success` ou `error`. `options` vaut `{ loading, success, error }` ; chacune est une chaîne (la description), un ensemble d'options, ou, pour `success` et `error`, une fonction du résultat. |

### Options d'une notification

Ce que prend `add` (`ToastManagerAddOptions`). `update` prend les mêmes, toutes facultatives, sans `id`.

| Option | Type | Défaut | Description |
|---|---|---|---|
| `id` | `string` | généré | Un id stable. Ajouter sous un id déjà à l'écran modifie cette notification. |
| `title` | `Child` | — | La première ligne, dans un `<h2>`. |
| `description` | `Child` | — | La ligne atténuée en dessous. |
| `type` | `string` | — | `success`, `info`, `warning`, `error` ou `loading` choisissent une icône ; écrit comme `data-type`. Une notification `loading` n'a pas de minuterie. |
| `timeout` | `number` | celui du provider | Millisecondes avant la fermeture. `0` la garde jusqu'à ce qu'on la ferme. |
| `priority` | `'low' \| 'high'` | `'low'` | `high` est annoncée tout de suite, comme une alerte. |
| `actionProps` | `{ children?, onClick?, class?, disabled?, label? }` | — | Le bouton d'action. `children` est son texte et `label` son `aria-label`. Sans `children`, pas de bouton. |
| `onClose` | `() => void` | — | S'exécute quand la notification commence à partir. |
| `onRemove` | `() => void` | — | S'exécute une fois qu'elle est partie, après son animation de sortie. |
| `positionerProps` | `{ anchor?, side?, align?, sideOffset?, alignOffset?, collisionPadding? }` | — | Place la notification près d'un élément, hors de la pile. Voir [Notification ancrée](#notification-ancree) et `ToastPositioner`. |
| `data` | le `Data` du manager | — | Ce que vous voulez relire dans votre propre mise en page. `createToastManager<Data>()` le type dans `add`, `update` et `promise` ; `useToastManager<Data>()` le type dans `toasts`. Sans argument de type, c'est `any`, comme dans Base UI. |

### Toast

Une notification. Elle pose les variables CSS de la pile sur son élément et garde `data-starting-style` et `data-ending-style` pendant son entrée et sa sortie.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `toast` | `Reactive<ToastObject>` | — | La notification à rendre : une ligne de `useToastManager().toasts`. |
| `swipeDirection` | `ToastSwipeDirection \| ToastSwipeDirection[]` | `['down', 'right']` | Dans quel sens un glissement la ferme : `'up'`, `'down'`, `'left'`, `'right'`. `[]` désactive le glissement. |
| `class` | `Reactive<string>` | — | Fusionné dans les classes de la notification. |
| `children` | `Parts` | — | Les parties, dans un `() =>`. |

Elle porte `data-type`, `data-expanded` (la pile est déployée), `data-limited` (au-delà de la limite), `data-swiping`, `data-swipe-direction`, `data-starting-style` et `data-ending-style`. Un glissement ne commence pas sur un bouton, un lien, un champ ou un élément qui porte `data-swipe-ignore`.

### ToastPositioner

Place une notification ancrée, comme le `Toast.Positioner` de Base UI. `Toaster` l'emploie pour chaque notification qui a `positionerProps` ; employez-le vous-même dans votre mise en page, autour d'un `Toast`. Chaque prop retombe sur les `positionerProps` de la notification. L'élément est `fixed` et placé par script, avec `data-side` et `data-align` après un retournement.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `toast` | `Reactive<ToastObject>` | — | La notification à placer. |
| `anchor` | `Element \| null \| (() => Element \| null)` | — | L'élément près duquel se placer. Aucun : en bas au centre. |
| `side` | `'top' \| 'bottom' \| 'left' \| 'right' \| 'inline-start' \| 'inline-end'` | `'top'` | Le côté préféré ; elle passe de l'autre côté s'il ne tient pas. |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | L'alignement le long de ce côté. |
| `sideOffset` | `number` | `0` | L'écart entre l'ancre et la notification, en px. |
| `alignOffset` | `number` | `0` | Un décalage le long de l'axe d'alignement, en px. |
| `collisionPadding` | `number` | `5` | La marge gardée avec le bord de l'écran, en px. |
| `class` | `Reactive<string>` | — | Fusionné dans les classes du positionneur. |
| `children` | `Parts` | — | Un `Toast`, dans un `() =>`. |

Non repris de Base UI : `ToastArrow`, `sticky`, `collisionBoundary`, `collisionAvoidance`, `positionMethod` et `disableAnchorTracking`.

### ToastContent

Une rangée pour le contenu de la notification. Elle mesure la notification à nouveau dès que le contenu change. Elle porte `data-expanded`, et `data-behind` quand la notification n'est pas celle de devant ; les classes de shadcn cachent le contenu des notifications de derrière jusqu'à ce que la pile se déploie.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le contenu. |
| `class` | `Reactive<string>` | — | Fusionné dans les classes de la rangée. |

### ToastTitle, ToastDescription

Le titre (`<h2>`) et la description (`<p>`). Chacun ne rend rien quand il n'y a pas de texte, et nomme (`aria-labelledby`) ou décrit (`aria-describedby`) la notification tant qu'il est là.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | le `title` / la `description` de la notification | Remplace le texte de la notification. |
| `id` | `string` | généré | L'id de l'élément. |
| `class` | `Reactive<string>` | — | Fusionné dans les classes. |

### ToastAction

Le bouton d'action, un [Button](/fr/nebula/components/button) outline `sm`. Son texte vient de `actionProps.children` de la notification, ou de ses propres `children`. Il ne rend rien sans texte, et il ne ferme pas la notification.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le texte, quand `actionProps` de la notification n'en a pas. |
| `onClick` | `(event: MouseEvent) => void` | — | S'exécute après `actionProps.onClick` de la notification. |
| `disabled` | `Reactive<boolean>` | `false` | Désactive le bouton. |
| `class` | `Reactive<string>` | — | Fusionné dans les classes du bouton. |

### ToastClose

Le bouton de fermeture, un [Button](/fr/nebula/components/button) ghost `icon-sm` avec une croix.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | une croix | Remplace la croix. |
| `label` | `string` | `'Close toast'` | Le nom accessible. |
| `disabled` | `Reactive<boolean>` | `false` | Désactive le bouton. |
| `class` | `Reactive<string>` | — | Fusionné dans les classes du bouton. |

### ToastIcon

L'icône de shadcn pour un type. Ne rend rien pour un type qu'elle ne connaît pas.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `type` | `Reactive<string \| undefined>` | — | `success`, `info`, `warning`, `error` ou `loading`. |

### ToastProvider

Garde les notifications, les minuteries et la limite. Ne rend aucun élément.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `toastManager` | `ToastManager` | — | Le manager qu'il écoute. Sans manager, seul `useToastManager` ajoute des notifications. |
| `timeout` | `number` | `5000` | Millisecondes pendant lesquelles une notification reste quand elle ne fixe pas la sienne. Lu une fois. |
| `limit` | `number` | `3` | Combien de notifications sont affichées à la fois. Lu une fois. |
| `children` | `Parts` | — | Le viewport et ce qui appelle `useToastManager`, dans un `() =>`. |

### ToastViewport

La région où les notifications s'empilent : fixée en bas à droite, vide sur le serveur. Elle porte `data-expanded` quand la pile est déployée, et pose `--toast-frontmost-height` sur elle-même.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Les notifications. |
| `label` | `string` | `'Notifications'` | Le nom accessible de la région. |
| `class` | `Reactive<string>` | — | Fusionné dans les classes du viewport. |

### ToastPortal

Monte ses enfants à la fin de `<body>`, dans le navigateur seulement. Utilisez-le autour d'un `ToastViewport` quand un parent avec `transform` ou `overflow` couperait un élément fixe. `Toaster` ne l'utilise pas, pour que son viewport figure dans le HTML du serveur.

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le viewport. |
| `container` | `() => Element \| null` | `document.body` | Où monter. |

### useToastManager

`useToastManager()` renvoie les `toasts` du provider (un signal, la plus récente en premier) et ses méthodes `add`, `update`, `close` et `promise`. Appelez-la dans le setup d'un composant placé dans un `ToastProvider` ou un `Toaster`.

## Accessibilité

Le viewport est une `role="region"` nommée « Notifications », avec `aria-live="polite"`. Il est dans la page avant la première notification : les lecteurs d'écran annoncent donc chaque notification à son arrivée. Chaque notification est un `role="dialog"` (non modal), nommé par son titre et décrit par sa description. Une notification de priorité `high` est un `role="alertdialog"`. Elle est cachée aux lecteurs d'écran dans la pile et annoncée à la place par un `role="alert"` caché : elle est lue tout de suite, et une seule fois.

Le viewport porte `data-nebula-live`. Un [Dialog](/fr/nebula/components/dialog) modal cache ses voisins aux lecteurs d'écran, mais pas cette région : une notification levée pendant qu'un dialogue est ouvert est donc quand même annoncée.

Les minuteries s'arrêtent tant que le pointeur est sur les notifications, tant que le clavier est dans la région, et tant que la fenêtre est en arrière-plan. Chaque minuterie reprend ensuite avec le temps qu'il lui restait. Quand la pile est repliée, les boutons de fermeture sont cachés aux lecteurs d'écran, sauf celui qui a le focus.

| Touche | Action |
|---|---|
| <kbd>F6</kbd> | Place le focus dans la région, depuis n'importe où dans la page, champ de saisie compris, et déploie la pile. |
| <kbd>Tab</kbd> | Depuis la région, la première notification ; puis chaque notification et ses boutons. |
| <kbd>Maj</kbd> + <kbd>Tab</kbd> | Depuis la région, retour là où était le focus avant <kbd>F6</kbd>. |
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | Sur l'action ou le bouton de fermeture, l'active. |
| <kbd>Échap</kbd> | Ferme la notification qui a le focus. Le focus passe à la notification suivante, ou revient là où il était. |

Le bouton de fermeture s'appelle « Close toast » et la région « Notifications » : `closeLabel` et `label` sur `Toaster` les remplacent. Voir [langues](/fr/nebula/languages).
