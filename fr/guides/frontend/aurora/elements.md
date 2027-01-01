# Éléments et événements

Ce guide couvre l'accès aux éléments qu'un composant affiche, et l'écoute des événements :

- Atteindre un élément — `ref`
- Donner le focus, mesurer, faire défiler, ancrer
- Les lignes d'une liste
- Arrêter ce qu'un composant a démarré — `onCleanup`
- Écouteurs et minuteurs — `on`, `interval`, `timeout`, `debounce`
- Modificateurs d'événement — `@submit.prevent`
- Raccourcis clavier — `hotkey`

## Atteindre un élément — `ref`

Liez `ref=${…}` dans un template pour obtenir l'élément qu'il crée :

```ts
import { component, html, onMount, ref } from '@c9up/aurora'

const Search = component(() => {
  const field = ref<HTMLInputElement>()
  onMount(() => field()?.focus())
  return html`<input ref=${field} type="search">`
})
```

`field` est un signal de `HTMLInputElement | null`. Il est rempli une fois l'élément dans le document, avant tout `onMount`, et redevient `null` quand l'élément s'en va. Un `effect` qui le lit se réexécute à l'arrivée de l'élément : c'est ainsi qu'on agit sur ce qu'un slot affiche plus tard.

Ne cherchez pas ce que votre propre template a créé avec `querySelector` ou un id. Un sélecteur peut trouver l'élément d'une autre instance, ou rien du tout après le renommage d'une classe, et rien ne vous le dit. `querySelector` reste le bon outil pour ce que votre composant n'a pas affiché : une balise `<meta>`, un widget tiers, du HTML inséré.

- Une ref contient un seul élément. Liée à plusieurs, elle contient le dernier.
- Un composant passe une ref à un enfant par une prop, et l'enfant la lie.
- Dans la fonction que renvoie `onMount`, la ref peut déjà être `null`. Gardez l'élément dans une `const` si le nettoyage en a besoin.
- Côté serveur, une ref vaut `null`, et rien n'est écrit pour `ref=${…}`.

## Donner le focus, mesurer, faire défiler, ancrer

Chaque exemple montre le code que `ref` remplace, puis le code à écrire.

**Donner le focus** à un champ quand un panneau s'ouvre. L'effet s'exécute à l'arrivée du champ, il n'y a donc pas de frame à attendre :

```ts
// avant
effect(() => {
  if (!open()) return
  requestAnimationFrame(() => document.querySelector<HTMLInputElement>('.rename-input')?.focus())
})
```

```ts
// après
const Rename = component(() => {
  const open = signal(false)
  const field = ref<HTMLInputElement>()
  effect(() => field()?.focus())
  return html`
    <button @click=${() => open(true)}>Renommer</button>
    ${() => (open() ? html`<input ref=${field}>` : null)}
  `
})
```

**Mesurer** un élément une fois sa mise en page faite :

```ts
// avant
onMount(() => width(document.getElementById(id)?.offsetWidth ?? 0))
```

```ts
// après
const Chart = component(() => {
  const box = ref<HTMLDivElement>()
  const width = signal(0)
  onMount(() => width(box()?.offsetWidth ?? 0))
  return html`<div ref=${box}>${() => `${width()} px`}</div>`
})
```

**Faire défiler** une zone :

```ts
// avant
document.querySelector(`[data-logs="${id}"]`)?.scrollTo({ top: 0 })
```

```ts
// après
const Logs = component((props: { lines: () => string[] }) => {
  const box = ref<HTMLDivElement>()
  return html`
    <button @click=${() => box()?.scrollTo({ top: 0, behavior: 'smooth' })}>Revenir en haut</button>
    <div ref=${box}>${() => props.lines().map((line) => html`<p>${line}</p>`)}</div>
  `
})
```

**Ancrer** un élément à un autre :

```ts
// avant
const trigger = document.getElementById(triggerId)
const panel = document.getElementById(panelId)
if (trigger && panel) panel.style.top = `${trigger.getBoundingClientRect().bottom}px`
```

```ts
// après
const Menu = component(() => {
  const open = signal(false)
  const trigger = ref<HTMLButtonElement>()
  const panel = ref<HTMLDivElement>()
  effect(() => {
    const from = trigger()
    const to = panel()
    if (from && to) to.style.top = `${from.getBoundingClientRect().bottom}px`
  })
  return html`
    <button ref=${trigger} @click=${() => open(!open())}>Menu</button>
    ${() => (open() ? html`<div ref=${panel} class="fixed">…</div>` : null)}
  `
})
```

Le câblage ARIA a toujours besoin d'un id, pour `aria-controls` ou `aria-labelledby` : voir [Des ids qui survivent à l'hydratation](/fr/guides/frontend/aurora/signals#des-ids-qui-survivent-a-l-hydratation-—-uid-resetids-byid).

## Les lignes d'une liste

Une ref ne peut pas contenir plusieurs éléments. Passez plutôt une fonction : elle est appelée avec chaque élément, et ce qu'elle renvoie est appelé quand cet élément s'en va.

```ts
const Gallery = component((props: { photos: () => Photo[]; observer: IntersectionObserver }) => html`
  <ul>
    ${each(props.photos, (photo) => photo.id, (photo) => html`
      <li ref=${(row: HTMLLIElement) => {
        props.observer.observe(row)
        return () => props.observer.unobserve(row)
      }}>${() => photo().title}</li>
    `)}
  </ul>
`)
```

La fonction n'est jamais appelée côté serveur.

## Arrêter ce qu'un composant a démarré — `onCleanup`

Déclarez la fin d'une chose à côté de son début :

```ts
const Clock = component(() => {
  const now = signal(new Date())
  const timer = setInterval(() => now(new Date()), 1000)
  onCleanup(() => clearInterval(timer))
  return html`<time>${() => now().toLocaleTimeString()}</time>`
})
```

Le nettoyage s'exécute au démontage du composant. Dans un `effect` ou un `memo`, il s'exécute avant chaque réexécution et à la fin. `onCleanup` renvoie une fonction qui lance le nettoyage tout de suite, une seule fois.

| | Où l'appeler | Quand elle s'exécute | Côté serveur |
|---|---|---|---|
| `onCleanup(fn)` | setup, `onMount`, un effet, un mémo, une ligne de liste | quand cela prend fin ou se réexécute | une fois la page rendue |
| `onUnmount(fn)` | setup seulement, lève une erreur ailleurs | au démontage | jamais |
| la fonction que renvoie `onMount` | dans `onMount` | au démontage, si le hook s'est exécuté | jamais |

Utilisez `onCleanup` pour ce que le setup démarre des deux côtés, et `onMount` pour ce que seul un navigateur possède. Une erreur levée par un nettoyage est ignorée, pour que les autres s'exécutent quand même.

Sur le serveur, construisez un composant dans un autre, ou là où il est affiché. Une fonction de page qui n'est pas un composant, et qui en construit un après un `await` ou pour `renderToString(page())`, doit l'afficher : sinon rien n'y met fin, et ce que son setup a démarré reste tant que le serveur tourne.

Appelée là où rien ne prend fin (un gestionnaire d'événement, après un `await`, hors de tout composant), la fonction ne s'exécute pas d'elle-même. Une page servie par aurora en développement le signale dans la console, une fois par endroit. Avec votre propre bundler, posez `globalThis.__AURORA_DEV__ = true` en développement pour avoir cet avertissement.

## Écouteurs et minuteurs — `on`, `interval`, `timeout`, `debounce`

Ces fonctions contiennent déjà leur nettoyage. Elles prennent fin avec le composant, l'effet ou la ligne de liste où elles ont été lancées.

```ts
// avant
const Player = component((props: { read: () => Promise<void> }) => {
  onMount(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'p') void props.read() }
    window.addEventListener('keydown', onKey)
    const timer = setInterval(props.read, 2000)
    return () => {
      window.removeEventListener('keydown', onKey)
      clearInterval(timer)
    }
  })
  return html`<p>Lecture en cours</p>`
})
```

```ts
// après
const Player = component((props: { read: () => Promise<void> }) => {
  on('window', 'keydown', (event) => { if (event.key === 'p') void props.read() })
  interval(props.read, 2000)
  return html`<p>Lecture en cours</p>`
})
```

- `on(target, type, listener, options?)` accepte `'window'`, `'document'`, tout `EventTarget`, ou une `ref`. Elle suit la ref : elle écoute à l'arrivée de l'élément et le lâche à son départ. L'événement est typé d'après la cible et le nom.
- `interval(fn, ms)` ne rappelle pas une `fn` asynchrone encore en cours.
- `timeout(fn, ms)` appelle une seule fois.
- `debounce(fn, ms)` renvoie `fn` retenue jusqu'à `ms` après le dernier appel, avec `cancel()` et `flush()`. Une fois le composant parti, elle n'appelle plus jamais.

Les trois premières renvoient une fonction qui les arrête plus tôt. Aucune ne démarre quoi que ce soit côté serveur : pas besoin de `typeof window` autour. Hors d'un composant, seule cette fonction les arrête.

```ts
const Feed = component((props: { search: (text: string) => void }) => {
  const box = ref<HTMLDivElement>()
  const atTop = signal(true)
  const search = debounce(props.search, 300)
  on(box, 'scroll', () => atTop((box()?.scrollTop ?? 0) === 0), { passive: true })
  return html`
    <input type="search" @input=${(event: InputEvent) => {
      if (event.target instanceof HTMLInputElement) search(event.target.value)
    }}>
    <div ref=${box}>${() => (atTop() ? 'À jour' : 'En lecture')}</div>
  `
})
```

Pour recharger des données à intervalle régulier, utilisez [`resource`](/fr/guides/frontend/aurora/forms#charger-des-donnees-—-resource) plutôt qu'`interval`.

## Modificateurs d'événement — `@submit.prevent`

Écrivez dans le nom de l'événement ce par quoi un écouteur commencerait :

```ts
// avant
html`<form @submit=${(event: SubmitEvent) => { event.preventDefault(); save() }}>
  <input @keydown=${(event: KeyboardEvent) => { if (event.key === 'Escape') clear() }}>
</form>`
```

```ts
// après
html`<form @submit.prevent=${save}>
  <input @keydown.escape=${clear}>
</form>`
```

| Modificateur | Effet |
|---|---|
| `.prevent` | appelle `preventDefault()` |
| `.stop` | appelle `stopPropagation()` |
| `.once` | seulement la première fois |
| `.self` | seulement si l'événement est parti de cet élément, pas de l'intérieur |
| `.enter` `.escape` (ou `.esc`) `.space` `.tab` `.backspace` `.delete` `.up` `.down` `.left` `.right` `.home` `.end` `.pageup` `.pagedown` | sur `keydown` et `keyup` : seulement pour cette touche. Plusieurs veulent dire l'une d'elles |
| `.mod` `.ctrl` `.meta` `.alt` `.shift` | sur `keydown` et `keyup` : seulement tant qu'elle est maintenue. `mod` est Cmd sur un Mac et Ctrl ailleurs |

Ils se combinent dans n'importe quel ordre. Les filtres passent d'abord : `@keydown.prevent.enter` laisse donc les autres touches tranquilles. Une touche pressée pour valider un caractère en cours de composition (japonais, chinois…) ne compte pas.

Un nom qui finit par autre chose est un événement à vous, écouté tel quel : `@app.saved`.

Sur un geste (`@longpress`, `@pan`, `@swipe`), seul `.once` s'applique.

## Raccourcis clavier — `hotkey`

`hotkey` écoute toute la page, et prend fin avec le composant :

```ts
const Palette = component(() => {
  const open = signal(false)
  const field = ref<HTMLInputElement>()
  effect(() => field()?.focus())
  hotkey('mod+k', () => open(true))
  hotkey('escape', () => open(false), { typing: true })
  return html`${() => (open() ? html`<input ref=${field} type="search">` : null)}`
})
```

Elle accepte les noms du tableau ci-dessus, plus les lettres, les chiffres, les signes, `f1` à `f12`, et `plus` pour la touche `+`. Passez une liste pour plusieurs combinaisons : `hotkey(['/', 'mod+f'], search)`. Il faut exactement les touches écrites : `mod+k` n'est pas `mod+shift+k`. Écrivez un signe tel quel, `mod+?` plutôt que `mod+shift+/` : chaque clavier le tape à sa façon. Elle renvoie une fonction qui l'arrête.

| Option | Défaut | Effet |
|---|---|---|
| `typing` | `false` | se déclenche aussi pendant la saisie dans un champ. Sans elle, seul un raccourci avec Ctrl, Cmd ou Alt le fait |
| `composing` | `false` | se déclenche aussi pendant qu'une méthode de saisie compose un caractère |
| `repeat` | `false` | se déclenche encore tant que les touches sont maintenues |
| `prevent` | `true` | empêche le navigateur de réagir aussi à ces touches |

Un nom de touche qu'aurora ne connaît pas est signalé dans la console en développement.

## Étapes suivantes

- [Signaux](/fr/guides/frontend/aurora/signals) — effets, cycle de vie et ids
- [Formulaires et actions](/fr/guides/frontend/aurora/forms) — `command`, `form` et `resource`
- [Référence d'aurora](/fr/reference/aurora) — chaque export avec sa signature
