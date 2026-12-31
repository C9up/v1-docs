# MapView

Places on a map: shops, sites, the addresses of a list. The person moves the map, zooms and chooses a place. You choose the map itself, called the tiles, and the server they come from.

nebula draws image tiles, the ones served as `{z}/{x}/{y}`. It does not draw vector maps, routes or areas, and does not group places that are close together.

```sh
ream nebula:add map-view
```

Organism · `organisms/MapView.ts`, `lib/mercator.ts` · [Button](/en/nebula/components/button)

## Usage

<Demo name="map-view" :min-height="430" />

```ts
import { MapView } from '@c9up/nebula'

MapView({
  label: 'Our offices',
  places: [
    { id: 'geneva', name: 'Geneva', lat: 46.204, lng: 6.143, description: 'Head office' },
    { id: 'bern', name: 'Bern', lat: 46.948, lng: 7.447 },
  ],
  tiles: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '© OpenStreetMap contributors',
  },
  onValueChange: (id) => showOffice(id),
})
```

`onValueChange` gets the `id` of the chosen place, or `null` when it is pressed again and no longer chosen.

It is not named `Map`: importing that name would hide JavaScript's own `Map` in your file.

## Choosing the tiles

nebula names no server. Read the terms of the one you choose: many ask for a key, or limit how much you load. OpenStreetMap's own server is for light use.

- `attribution` is required, because providers require it, and it always shows.
- The server learns which area is on screen, like any site that serves images. The places are not sent to it.
- If your site has a content security policy, add the server to `img-src`.
- OpenStreetMap refuses requests without a `Referer`: do not use the `no-referrer` policy on the page.

### An attribution with links

```ts
import { html } from '@c9up/aurora'

const tiles = {
  url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: () =>
    html`© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors`,
}
```

### Another address scheme

`url` can be a function, for a signed address or sharper tiles on a dense screen.

```ts
const tiles = {
  url: ({ z, x, y }) => `https://tiles.example.com/${z}/${x}/${y}@2x.png`,
  attribution: '© Example',
  maxZoom: 17,
}
```

Give the zooms your server has with `minZoom` and `maxZoom`. For tiles made to be shown 512 pixels wide, set `tileSize: 512`.

### Letting the person choose

`tiles` can follow a signal. The view and the chosen place stay.

```ts
import { signal } from '@c9up/aurora'

const layer = signal(streets)

MapView({ label: 'Our offices', places, tiles: layer })

layer(satellite)
```

## Examples

### Choosing a place from elsewhere

With `value`, the chosen place is yours. The map moves to show it if it is out of view.

```ts
const chosen = signal<string | null>(null)

MapView({ label: 'Our offices', places, tiles, value: chosen, onValueChange: (id) => chosen(id) })

chosen('bern')
```

### Where the map starts

Every place is shown until the person moves the map, including places that load later. `defaultView` starts elsewhere.

```ts
MapView({
  label: 'Our offices',
  places,
  tiles,
  defaultView: { lat: 46.8, lng: 8.2, zoom: 7 },
})
```

### An icon in the pin

```ts
import { FolderIcon } from '@c9up/nebula'

const places = [
  { id: 'archive', name: 'Archive', lat: 46.52, lng: 6.63, icon: () => FolderIcon() },
]
```

### Language

```ts
MapView({
  label: 'Nos bureaux',
  places,
  tiles,
  labels: {
    zoomIn: 'Agrandir',
    zoomOut: 'Réduire',
    reset: 'Tous les lieux',
    zoom: 'Zoom {zoom}',
    hint: 'Les flèches déplacent la carte, plus et moins agrandissent et réduisent, 0 montre tous les lieux. Tab mène aux lieux, puis les flèches vont de l’un à l’autre.',
  },
})
```

The words on the tiles come from their server. See [languages](/en/nebula/languages).

## API

### MapView

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `Reactive<string>` | — | The map's accessible name. Required. |
| `places` | `Reactive<readonly MapViewPlace[]>` | — | The places, in the order the keyboard goes through them. Required. |
| `tiles` | `Reactive<MapViewTiles>` | — | The map under them. Required. |
| `value` | `Reactive<string \| null \| undefined>` | — | The chosen place's `id`, controlled. `null` for none. |
| `defaultValue` | `string \| null` | `null` | The place chosen at first, uncontrolled. |
| `onValueChange` | `(id: string \| null) => void` | — | A place was pressed. |
| `defaultView` | `MapViewPosition` | every place | Where the map starts: `{ lat, lng, zoom }`. |
| `onViewChange` | `(view: MapViewPosition) => void` | — | Called with each new view, many times a second during a gesture. |
| `controls` | `boolean` | `true` | The zoom in, zoom out and every place buttons. |
| `labels` | `Partial<MapViewLabels>` | English | The words the component writes itself. |
| `class` | `Reactive<string>` | — | Merged into the root's classes, which give the map its size (`h-96 w-full`). |

### MapViewPlace

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Unique on the map. |
| `name` | `string` | Shown on hover, on focus and when chosen; read by a screen reader. |
| `lat`, `lng` | `number` | Degrees, north and east positive. A place without a real number is left out. |
| `description` | `string` | Under the name, on one line. |
| `icon` | `() => Child` | Drawn in the pin, instead of a dot. |

### MapViewTiles

| Field | Type | Default | Description |
|---|---|---|---|
| `url` | `string \| ((tile: { z, x, y }) => string)` | — | A template with `{z}`, `{x}` and `{y}`, or a function. |
| `attribution` | `string \| (() => Child)` | — | Who the tiles come from. |
| `minZoom`, `maxZoom` | `number` | `0`, `19` | The zooms the server has. |
| `tileSize` | `number` | `256` | The side of a tile, in CSS pixels. |

`MapViewLabels` and its English defaults:

| Key | Default | Placeholders |
|---|---|---|
| `zoomIn` | `Zoom in` | — |
| `zoomOut` | `Zoom out` | — |
| `reset` | `All places` | — |
| `zoom` | `Zoom {zoom}` | `{zoom}` |
| `hint` | `The arrow keys move the map, plus and minus zoom, 0 shows every place. Tab goes to the places, then the arrow keys go from one to the next.` | — |

## Touch and mouse

| Gesture | Action |
|---|---|
| One finger, a mouse drag | Moves the map. |
| Two fingers | Zooms around the point between them, and moves at once. |
| Double tap, double click | Zooms in by one around that point. |
| <kbd>Ctrl</kbd> or <kbd>Cmd</kbd> + wheel, a trackpad pinch | Zooms around the pointer. |
| Wheel alone | Scrolls the page. |

A finger on the map moves the map, not the page. On a phone, leave room beside or under a tall map so that the page can still be scrolled.

## Accessibility

The map is a group named by `label` and described by `hint`. Each place is a button, named by its `name` and `description`, that says whether it is chosen. A place out of view stays in the list, and the map brings it into view when it takes the focus. The zoom is announced once it rests.

| Key | On the map | On a place |
|---|---|---|
| <kbd>Tab</kbd> | Goes to the places. | Goes to the buttons. |
| <kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd> | Shows what is that way; four times further with <kbd>Shift</kbd>. | Goes to the next or previous place. |
| <kbd>Home</kbd> / <kbd>End</kbd> | — | Goes to the first / last place. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | — | Chooses the place, or no longer chooses it. |
| <kbd>+</kbd> / <kbd>-</kbd> | Zooms in / out. | The same. |
| <kbd>0</kbd> | Shows every place. | The same. |

What is written on the tiles cannot be read by a screen reader. If an address matters, give it in text too.

## Before the script

The places are a list, with their descriptions. The map and its tiles come once the script runs.
