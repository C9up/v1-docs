# Avatar

A user's picture, with a fallback when there is none. The `<img>` appears only once the picture has loaded; until then the fallback shows: while the picture loads, when it fails, and when there is no `AvatarImage` at all. The server's markup therefore carries the initials, never an empty circle. For a picture that usually loads fast, `delayMs` holds the fallback back so the initials do not flash first.

That is what the parts share through `Avatar`: the image reports its own load state, the fallback reads it, and neither knows the other exists. Around them, a status dot for the corner and a group that stacks several faces.

```sh
ream nebula:add avatar
```

Atom · `atoms/Avatar.ts` · no dependencies

## Usage

<Demo name="avatar" />

```ts
import { html } from '@c9up/aurora'
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from '@c9up/nebula'

html`<div class="flex flex-row flex-wrap items-center gap-6 md:gap-12">
  ${Avatar({
    children: () => html`
      ${AvatarImage({ src: '/shadcn.png', alt: '@shadcn', class: 'grayscale' })}
      ${AvatarFallback({ children: 'CN' })}
    `,
  })}
  ${Avatar({
    children: () => html`
      ${AvatarImage({ src: '/evilrabbit.png', alt: '@evilrabbit' })}
      ${AvatarFallback({ children: 'ER' })}
      ${AvatarBadge({ class: 'bg-green-600 dark:bg-green-800' })}
    `,
  })}
  ${AvatarGroup({
    class: 'grayscale',
    children: html`
      ${Avatar({ children: () => html`${AvatarImage({ src: '/shadcn.png', alt: '@shadcn' })}${AvatarFallback({ children: 'CN' })}` })}
      ${Avatar({ children: () => html`${AvatarImage({ src: '/maxleiter.png', alt: '@maxleiter' })}${AvatarFallback({ children: 'LR' })}` })}
      ${Avatar({ children: () => html`${AvatarImage({ src: '/evilrabbit.png', alt: '@evilrabbit' })}${AvatarFallback({ children: 'ER' })}` })}
      ${AvatarGroupCount({ children: '+3' })}
    `,
  })}
</div>`
```

`children` is typed `Parts`: the `() =>` is what lets the image and the fallback find their `Avatar` — see [composition](/en/nebula/composition). An `AvatarImage` or an `AvatarFallback` used outside an `Avatar` throws.

## Examples

### Initials only

An avatar with no `AvatarImage` shows its fallback straight away, without waiting for a load that will never happen. An `AvatarImage` whose `src` is `undefined` or `''` counts as no image:

```ts
Avatar({ children: () => AvatarFallback({ children: 'AB' }) })
```

### Sizes

```ts
Avatar({ size: 'sm', children: () => AvatarFallback({ children: 'AB' }) })  // 24 px
Avatar({ children: () => AvatarFallback({ children: 'AB' }) })               // 32 px
Avatar({ size: 'lg', children: () => AvatarFallback({ children: 'AB' }) })  // 40 px
```

The fallback's text and the badge follow the avatar's size.

### A status dot

`AvatarBadge` sits in the bottom-right corner, ringed in the background colour so it reads against the photo. An icon inside it is sized to the dot, and hidden at `sm`, where there is no room for one.

```ts
import { html } from '@c9up/aurora'
import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from '@c9up/nebula'

Avatar({
  children: () => html`
    ${AvatarImage({ src: user.photo, alt: user.name })}
    ${AvatarFallback({ children: user.initials })}
    ${() => (online() ? AvatarBadge({ class: 'bg-green-600' }) : null)}
  `,
})
```

### A group

`AvatarGroup` overlaps its avatars and rings each one, so the stack reads as separate faces. `AvatarGroupCount` closes it with the number left out, and takes the size of the avatars around it.

```ts
import { html } from '@c9up/aurora'
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from '@c9up/nebula'

AvatarGroup({
  children: html`
    ${team.slice(0, 3).map((member) =>
      Avatar({
        children: () => html`
          ${AvatarImage({ src: member.photo, alt: member.name })}
          ${AvatarFallback({ children: member.initials })}
        `,
      }),
    )}
    ${AvatarGroupCount({ children: `+${team.length - 3}` })}
  `,
})
```

`AvatarGroup` provides nothing, so its `children` is a plain value; each `Avatar` inside keeps its own thunk.

### Another person

To show someone else, hand the same avatar a reactive `src`. Each change starts a new load: the state goes back to pending, a load still in flight for the previous picture no longer counts, and a new picture replaces a broken one — the fallback and any badge stay where they are:

```ts
Avatar({
  children: () => html`
    ${AvatarImage({ src: () => current().photo, alt: () => current().name })}
    ${AvatarFallback({ children: () => current().initials })}
  `,
})
```

## API

### Avatar

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Parts` | — | An `AvatarImage`, an `AvatarFallback`, an `AvatarBadge`. |
| `size` | `'sm' \| 'default' \| 'lg'` | `'default'` | 24, 32 or 40 px. Set once. |
| `class` | `Reactive<string>` | — | Merged into the root's classes. |

### AvatarImage

| Prop | Type | Default | Description |
|---|---|---|---|
| `src` | `Reactive<string \| undefined>` | — | `undefined` or `''` is no image: the fallback shows at once. |
| `alt` | `Reactive<string>` | `''` | The person's name. Left empty, the image is decorative. |
| `referrerPolicy` | `ReferrerPolicy` | — | Sent with the request for the picture. `'no-referrer'` keeps the page's URL from another host, such as an avatar URL a user supplied. |
| `crossOrigin` | `'anonymous' \| 'use-credentials'` | — | The CORS mode of that request. |
| `class` | `Reactive<string>` | — | Merged into the `<img>`'s classes. |

The picture is loaded in the background first, and the `<img>` appears only once it has loaded, so a broken picture is never shown. When `src` changes the load starts over: a new picture replaces a broken one.

### AvatarFallback

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | Initials, an icon. |
| `delayMs` | `number` | — | Waits this many milliseconds before showing the fallback, so a picture that loads fast does not flash the initials first. Without it the fallback shows at once, in the server's markup too. With it, the server's markup has no fallback: the delay starts once the avatar is mounted. |
| `class` | `Reactive<string>` | — | Merged into the fallback's classes. |

### AvatarBadge

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | An optional icon; hidden at `size: 'sm'`. |
| `class` | `Reactive<string>` | — | Its colour, typically. |

### AvatarGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | The `Avatar`s, then an `AvatarGroupCount`. |
| `class` | `Reactive<string>` | — | Merged into the group's classes. |

### AvatarGroupCount

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `Slot` | — | `"+3"`, or an icon. |
| `class` | `Reactive<string>` | — | Merged into the count's classes. |

## Accessibility

The image is a native `<img>` and its `alt` is what a screen reader says. It defaults to `''`, which makes the photo decorative — right when the person's name is written beside it, wrong when the avatar stands alone, so give `alt` the name there. The fallback is plain text and is read as written: initials alone say little, so a standalone avatar is better served by an image `alt` or by a name next to it. `AvatarBadge` has no text of its own; if the status it shows matters, say it in words nearby. Nothing here is focusable.
