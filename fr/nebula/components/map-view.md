# MapView

Des lieux sur une carte : des magasins, des chantiers, les adresses d'une liste. La personne déplace la carte, l'agrandit et choisit un lieu. Vous choisissez le fond de carte, c'est-à-dire les tuiles, et le serveur d'où elles viennent.

nebula affiche des tuiles en images, celles servies sous la forme `{z}/{x}/{y}`. Il ne dessine ni carte vectorielle, ni itinéraire, ni zone, et ne regroupe pas les lieux proches les uns des autres.

```sh
ream nebula:add map-view
```

Organisme · `organisms/MapView.ts`, `lib/mercator.ts` · [Button](/fr/nebula/components/button)

## Utilisation

<Demo name="map-view" :min-height="430" />

```ts
import { MapView } from '@c9up/nebula'

MapView({
  label: 'Nos bureaux',
  places: [
    { id: 'geneve', name: 'Genève', lat: 46.204, lng: 6.143, description: 'Siège' },
    { id: 'berne', name: 'Berne', lat: 46.948, lng: 7.447 },
  ],
  tiles: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '© les contributeurs d’OpenStreetMap',
  },
  onValueChange: (id) => showOffice(id),
})
```

`onValueChange` reçoit l'`id` du lieu choisi, ou `null` quand on appuie de nouveau dessus et qu'il ne l'est plus.

Le composant ne s'appelle pas `Map` : importer ce nom masquerait la classe `Map` de JavaScript dans votre fichier.

## Choisir les tuiles

nebula ne désigne aucun serveur. Lisez les conditions de celui que vous choisissez : beaucoup demandent une clé ou limitent le volume. Le serveur d'OpenStreetMap est réservé à un usage léger.

- `attribution` est obligatoire, parce que les fournisseurs l'exigent, et reste toujours affichée.
- Le serveur sait quelle zone est à l'écran, comme tout site qui sert des images. Les lieux ne lui sont pas envoyés.
- Si votre site a une politique de sécurité du contenu, ajoutez le serveur à `img-src`.
- OpenStreetMap refuse les requêtes sans `Referer` : n'utilisez pas la politique `no-referrer` sur la page.

### Une attribution avec des liens

```ts
import { html } from '@c9up/aurora'

const tiles = {
  url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: () =>
    html`© les contributeurs d’<a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>`,
}
```

### Une autre forme d'adresse

`url` peut être une fonction, pour une adresse signée ou des tuiles plus fines sur un écran dense.

```ts
const tiles = {
  url: ({ z, x, y }) => `https://tiles.example.com/${z}/${x}/${y}@2x.png`,
  attribution: '© Example',
  maxZoom: 17,
}
```

Donnez les niveaux de zoom de votre serveur avec `minZoom` et `maxZoom`. Pour des tuiles faites pour être affichées sur 512 pixels de large, mettez `tileSize: 512`.

### Laisser la personne choisir

`tiles` peut suivre un signal. La vue et le lieu choisi ne changent pas.

```ts
import { signal } from '@c9up/aurora'

const layer = signal(streets)

MapView({ label: 'Nos bureaux', places, tiles: layer })

layer(satellite)
```

## Exemples

### Choisir un lieu depuis ailleurs

Avec `value`, c'est vous qui tenez le lieu choisi. La carte se déplace pour le montrer s'il est hors de vue.

```ts
const chosen = signal<string | null>(null)

MapView({ label: 'Nos bureaux', places, tiles, value: chosen, onValueChange: (id) => chosen(id) })

chosen('berne')
```

### Où commence la carte

Tous les lieux sont montrés tant que la personne n'a pas bougé la carte, y compris ceux qui arrivent plus tard. `defaultView` fait commencer ailleurs.

```ts
MapView({
  label: 'Nos bureaux',
  places,
  tiles,
  defaultView: { lat: 46.8, lng: 8.2, zoom: 7 },
})
```

### Une icône dans le repère

```ts
import { FolderIcon } from '@c9up/nebula'

const places = [
  { id: 'archives', name: 'Archives', lat: 46.52, lng: 6.63, icon: () => FolderIcon() },
]
```

### Langue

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

Les mots écrits sur les tuiles viennent de leur serveur. Voir [langues](/fr/nebula/languages).

## API

### MapView

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `label` | `Reactive<string>` | — | Le nom accessible de la carte. Obligatoire. |
| `places` | `Reactive<readonly MapViewPlace[]>` | — | Les lieux, dans l'ordre où le clavier les parcourt. Obligatoire. |
| `tiles` | `Reactive<MapViewTiles>` | — | Le fond de carte. Obligatoire. |
| `value` | `Reactive<string \| null \| undefined>` | — | L'`id` du lieu choisi, contrôlé. `null` pour aucun. |
| `defaultValue` | `string \| null` | `null` | Le lieu choisi au départ, non contrôlé. |
| `onValueChange` | `(id: string \| null) => void` | — | On a appuyé sur un lieu. |
| `defaultView` | `MapViewPosition` | tous les lieux | Où commence la carte : `{ lat, lng, zoom }`. |
| `onViewChange` | `(view: MapViewPosition) => void` | — | Appelé à chaque nouvelle vue, de nombreuses fois par seconde pendant un geste. |
| `controls` | `boolean` | `true` | Les boutons agrandir, réduire et tous les lieux. |
| `labels` | `Partial<MapViewLabels>` | anglais | Les mots que le composant écrit lui-même. |
| `class` | `Reactive<string>` | — | Ajoutée aux classes de la racine, qui donnent sa taille à la carte (`h-96 w-full`). |

### MapViewPlace

| Champ | Type | Description |
|---|---|---|
| `id` | `string` | Unique sur la carte. |
| `name` | `string` | Affiché au survol, à la prise de focus et quand le lieu est choisi ; lu par un lecteur d'écran. |
| `lat`, `lng` | `number` | En degrés, positifs au nord et à l'est. Un lieu sans vrai nombre est laissé de côté. |
| `description` | `string` | Sous le nom, sur une ligne. |
| `icon` | `() => Child` | Dessinée dans le repère, à la place du point. |

### MapViewTiles

| Champ | Type | Défaut | Description |
|---|---|---|---|
| `url` | `string \| ((tile: { z, x, y }) => string)` | — | Un modèle avec `{z}`, `{x}` et `{y}`, ou une fonction. |
| `attribution` | `string \| (() => Child)` | — | D'où viennent les tuiles. |
| `minZoom`, `maxZoom` | `number` | `0`, `19` | Les niveaux de zoom du serveur. |
| `tileSize` | `number` | `256` | Le côté d'une tuile, en pixels CSS. |

`MapViewLabels` et ses valeurs anglaises par défaut :

| Clé | Défaut | Repères |
|---|---|---|
| `zoomIn` | `Zoom in` | — |
| `zoomOut` | `Zoom out` | — |
| `reset` | `All places` | — |
| `zoom` | `Zoom {zoom}` | `{zoom}` |
| `hint` | `The arrow keys move the map, plus and minus zoom, 0 shows every place. Tab goes to the places, then the arrow keys go from one to the next.` | — |

## Au doigt et à la souris

| Geste | Action |
|---|---|
| Un doigt, glissé à la souris | Déplace la carte. |
| Deux doigts | Agrandit autour du point situé entre eux, et déplace en même temps. |
| Double tape, double-clic | Agrandit d'un niveau autour de ce point. |
| <kbd>Ctrl</kbd> ou <kbd>Cmd</kbd> + molette, pincement du pavé tactile | Agrandit autour du pointeur. |
| Molette seule | Fait défiler la page. |

Un doigt posé sur la carte déplace la carte, pas la page. Sur un téléphone, laissez de la place à côté ou en dessous d'une carte haute, pour qu'on puisse encore faire défiler la page.

## Accessibilité

La carte est un groupe nommé par `label` et décrit par `hint`. Chaque lieu est un bouton, nommé par son `name` et sa `description`, qui dit s'il est choisi. Un lieu hors de vue reste dans la liste, et la carte le ramène à l'écran quand il prend le focus. Le zoom est annoncé une fois stabilisé.

| Touche | Sur la carte | Sur un lieu |
|---|---|---|
| <kbd>Tab</kbd> | Va aux lieux. | Va aux boutons. |
| <kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd> | Montre ce qui se trouve de ce côté ; quatre fois plus loin avec <kbd>Maj</kbd>. | Va au lieu suivant ou précédent. |
| <kbd>Origine</kbd> / <kbd>Fin</kbd> | — | Va au premier / dernier lieu. |
| <kbd>Entrée</kbd> / <kbd>Espace</kbd> | — | Choisit le lieu, ou ne le choisit plus. |
| <kbd>+</kbd> / <kbd>-</kbd> | Agrandit / réduit. | Pareil. |
| <kbd>0</kbd> | Montre tous les lieux. | Pareil. |

Un lecteur d'écran ne peut pas lire ce qui est écrit sur les tuiles. Si une adresse compte, donnez-la aussi en texte.

## Avant le script

Les lieux forment une liste, avec leurs descriptions. La carte et ses tuiles viennent une fois le script lancé.
