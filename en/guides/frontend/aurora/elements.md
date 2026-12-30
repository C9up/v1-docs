# Elements and events

This guide covers reaching the elements a component renders, and listening:

- Reaching an element — `ref`
- Focus, measure, scroll, anchor
- The rows of a list
- Stopping what a component started — `onCleanup`
- Listeners and timers — `on`, `interval`, `timeout`, `debounce`
- Event modifiers — `@submit.prevent`
- Keyboard shortcuts — `hotkey`

## Reaching an element — `ref`

Bind `ref=${…}` in a template to get the element it makes:

```ts
import { component, html, onMount, ref } from '@c9up/aurora'

const Search = component(() => {
  const field = ref<HTMLInputElement>()
  onMount(() => field()?.focus())
  return html`<input ref=${field} type="search">`
})
```

`field` is a signal of `HTMLInputElement | null`. It is filled once the element is in the document, before any `onMount` runs, and goes back to `null` when the element leaves. An `effect` that reads it runs again when the element arrives, which is how to act on something a slot shows later.

Do not look up what your own template made with `querySelector` or an id. A selector can find another instance's element, or nothing once a class is renamed, and nothing tells you. `querySelector` stays the right tool for what your component did not render: a `<meta>` tag, a third-party widget, HTML you inserted.

- A ref holds one element. Bound to several, it holds the last one.
- A component passes a ref to a child as a prop, and the child binds it.
- In the function `onMount` returns, the ref may already be `null`. Keep the element in a `const` if the teardown needs it.
- On the server a ref is `null`, and nothing is written for `ref=${…}`.

## Focus, measure, scroll, anchor

Each example shows the code that `ref` replaces, then the code to write.

**Focus** a field when a panel opens. The effect runs when the field arrives, so there is no frame to wait for:

```ts
// before
effect(() => {
  if (!open()) return
  requestAnimationFrame(() => document.querySelector<HTMLInputElement>('.rename-input')?.focus())
})
```

```ts
// after
const Rename = component(() => {
  const open = signal(false)
  const field = ref<HTMLInputElement>()
  effect(() => field()?.focus())
  return html`
    <button @click=${() => open(true)}>Rename</button>
    ${() => (open() ? html`<input ref=${field}>` : null)}
  `
})
```

**Measure** an element once it is laid out:

```ts
// before
onMount(() => width(document.getElementById(id)?.offsetWidth ?? 0))
```

```ts
// after
const Chart = component(() => {
  const box = ref<HTMLDivElement>()
  const width = signal(0)
  onMount(() => width(box()?.offsetWidth ?? 0))
  return html`<div ref=${box}>${() => `${width()} px`}</div>`
})
```

**Scroll** a box:

```ts
// before
document.querySelector(`[data-logs="${id}"]`)?.scrollTo({ top: 0 })
```

```ts
// after
const Logs = component((props: { lines: () => string[] }) => {
  const box = ref<HTMLDivElement>()
  return html`
    <button @click=${() => box()?.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top</button>
    <div ref=${box}>${() => props.lines().map((line) => html`<p>${line}</p>`)}</div>
  `
})
```

**Anchor** one element to another:

```ts
// before
const trigger = document.getElementById(triggerId)
const panel = document.getElementById(panelId)
if (trigger && panel) panel.style.top = `${trigger.getBoundingClientRect().bottom}px`
```

```ts
// after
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

An id is still what ARIA wiring needs, for `aria-controls` or `aria-labelledby`: see [Ids that survive hydration](/en/guides/frontend/aurora/signals#ids-that-survive-hydration-—-uid-resetids-byid).

## The rows of a list

One ref cannot hold many elements. Pass a function instead: it is called with each element, and what it returns is called when that element goes.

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

The function is never called on the server.

## Stopping what a component started — `onCleanup`

Register the end of a thing next to its start:

```ts
const Clock = component(() => {
  const now = signal(new Date())
  const timer = setInterval(() => now(new Date()), 1000)
  onCleanup(() => clearInterval(timer))
  return html`<time>${() => now().toLocaleTimeString()}</time>`
})
```

It runs when the component unmounts. Inside an `effect` or a `memo`, it runs before each re-run and at the end. It returns a function that runs the cleanup at once, and only once.

| | Where to call it | When it runs | On the server |
|---|---|---|---|
| `onCleanup(fn)` | setup, `onMount`, an effect, a memo, a list row | when that ends, or runs again | once the page is rendered |
| `onUnmount(fn)` | setup only, throws elsewhere | at unmount | never |
| the function `onMount` returns | in `onMount` | at unmount, if the hook ran | never |

Use `onCleanup` for what setup starts on both sides, and `onMount` for what only a browser has. An error thrown by a cleanup is swallowed, so that the others still run.

On the server, build a component inside another, or where it is shown. A page function that is no component, and that builds one after an `await` or for `renderToString(page())`, has to show it: if it does not, nothing ends it, and what its setup started stays for as long as the server runs.

Called where nothing ends (an event handler, after an `await`, outside any component), the function does not run by itself. A page aurora serves in development says so in the console, once per place. With your own bundler, set `globalThis.__AURORA_DEV__ = true` in development to get the warning.

## Listeners and timers — `on`, `interval`, `timeout`, `debounce`

These have the cleanup already in them. They end with the component, the effect or the list row they are started in.

```ts
// before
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
  return html`<p>Playing</p>`
})
```

```ts
// after
const Player = component((props: { read: () => Promise<void> }) => {
  on('window', 'keydown', (event) => { if (event.key === 'p') void props.read() })
  interval(props.read, 2000)
  return html`<p>Playing</p>`
})
```

- `on(target, type, listener, options?)` takes `'window'`, `'document'`, any `EventTarget`, or a `ref`. It follows a ref: it listens when the element arrives and lets go when it leaves. The event is typed from the target and the name.
- `interval(fn, ms)` does not call an async `fn` again while it is pending.
- `timeout(fn, ms)` calls once.
- `debounce(fn, ms)` returns `fn` held back until `ms` after the last call, with `cancel()` and `flush()`. Once the component is gone it never calls.

The first three return a function that stops them early. None of them starts anything on the server, so they need no `typeof window` around them. Outside a component, only that function ends them.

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
    <div ref=${box}>${() => (atTop() ? 'Up to date' : 'Reading')}</div>
  `
})
```

To load data again and again, use [`resource`](/en/guides/frontend/aurora/forms#loading-data-—-resource) instead of `interval`.

## Event modifiers — `@submit.prevent`

Write in the event's name what a listener would start with:

```ts
// before
html`<form @submit=${(event: SubmitEvent) => { event.preventDefault(); save() }}>
  <input @keydown=${(event: KeyboardEvent) => { if (event.key === 'Escape') clear() }}>
</form>`
```

```ts
// after
html`<form @submit.prevent=${save}>
  <input @keydown.escape=${clear}>
</form>`
```

| Modifier | Effect |
|---|---|
| `.prevent` | calls `preventDefault()` |
| `.stop` | calls `stopPropagation()` |
| `.once` | only the first time |
| `.self` | only if the event started on this element, not inside it |
| `.enter` `.escape` (or `.esc`) `.space` `.tab` `.backspace` `.delete` `.up` `.down` `.left` `.right` `.home` `.end` `.pageup` `.pagedown` | on `keydown` and `keyup`: only for this key. Several mean any of them |
| `.mod` `.ctrl` `.meta` `.alt` `.shift` | on `keydown` and `keyup`: only while it is held. `mod` is Cmd on a Mac and Ctrl elsewhere |

They combine in any order. Filters come first, so `@keydown.prevent.enter` leaves the other keys alone. A key pressed to accept a character being composed (Japanese, Chinese…) does not count.

A name that ends in anything else is an event of your own, listened to whole: `@app.saved`.

On a gesture (`@longpress`, `@pan`, `@swipe`), only `.once` applies.

## Keyboard shortcuts — `hotkey`

`hotkey` listens to the whole page, and ends with the component:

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

It takes the names of the table above, plus letters, digits, signs, `f1` to `f12`, and `plus` for the `+` key. Pass a list for several combinations: `hotkey(['/', 'mod+f'], search)`. It wants exactly the keys written: `mod+k` is not `mod+shift+k`. Write a sign as itself, `mod+?` rather than `mod+shift+/`: each keyboard types it its own way. It returns a function that stops it.

| Option | Default | Effect |
|---|---|---|
| `typing` | `false` | fires while the person types in a field too. Without it, only a shortcut with Ctrl, Cmd or Alt does |
| `composing` | `false` | fires while an input method composes a character too |
| `repeat` | `false` | fires again while the keys are held |
| `prevent` | `true` | keeps the browser from acting on the keys as well |

A key name aurora does not know is reported in the console in development.

## Next steps

- [Signals](/en/guides/frontend/aurora/signals) — effects, lifecycle and ids
- [Forms and actions](/en/guides/frontend/aurora/forms) — `command`, `form` and `resource`
- [aurora reference](/en/reference/aurora) — every export with its signature
