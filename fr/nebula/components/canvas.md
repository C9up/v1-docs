# Canvas

Un déroulé dessiné en cartes reliées par des flèches, dans une vue qu'on déplace et qu'on zoome : les étapes d'un agent, une chaîne de traitement, un enchaînement d'outils. Les nœuds sont du HTML placé par le script ; les liens sont des courbes ou des droites SVG tracées entre les côtés des cartes, en pointillés ou parcourues par un point.

Aucune bibliothèque tierce derrière : pas de React Flow. Les noms des pièces et leurs props suivent les AI Elements de Vercel (Apache-2.0) : `Canvas`, `Edge`, `Controls` et `Panel` ici, [Node](/fr/nebula/components/node) et ses pièces sur leur propre page. Le `Connection` et le `Toolbar` de Vercel sont laissés de côté : ils servent à l'édition (tracer un lien, agir sur le nœud sélectionné), et ce canevas montre un graphe sans l'éditer. Les positions sont données par l'appelant : pas de placement automatique, pas de minicarte.

```sh
ream nebula:add canvas
```

Organisme · `organisms/Canvas.ts` · [Node](/fr/nebula/components/node) · [Toolbar](/fr/nebula/components/toolbar)

## Utilisation

<Demo name="canvas" :min-height="520" />

```ts
import { html } from '@c9up/aurora'
import {
  Canvas,
  type CanvasEdge,
  type CanvasNode,
  Controls,
  Node,
  NodeContent,
  NodeDescription,
  NodeHeader,
  NodeTitle,
  Panel,
} from '@c9up/nebula'

interface Step {
  kind: string
  detail: string
}

const nodes: CanvasNode<Step>[] = [
  { id: 'plan', label: 'Planifier la réponse', position: { x: 0, y: 0 }, data: { kind: 'Raisonnement', detail: 'Découpe la question en deux.' } },
  { id: 'search', label: 'Chercher sur le web', position: { x: 440, y: -150 }, data: { kind: 'Appel d’outil', detail: 'Trois sources.' } },
  { id: 'read', label: 'Lire la documentation', position: { x: 440, y: 150 }, data: { kind: 'Appel d’outil', detail: 'La référence de l’API.' } },
  { id: 'write', label: 'Rédiger la réponse', position: { x: 880, y: 0 }, data: { kind: 'Génération', detail: 'Avec ses citations.' } },
  { id: 'review', label: 'Relire', position: { x: 1320, y: 0 }, data: { kind: 'Vérification', detail: 'Chaque affirmation a sa source.' } },
]

const edges: CanvasEdge[] = [
  { id: 'a', source: 'plan', target: 'search', type: 'animated' },
  { id: 'b', source: 'plan', target: 'read', type: 'animated' },
  { id: 'c', source: 'search', target: 'write' },
  { id: 'd', source: 'read', target: 'write' },
  { id: 'e', source: 'write', target: 'review', type: 'temporary' },
]

Canvas<Step>({
  label: 'Déroulé de l’agent',
  incomingLabel: 'Depuis',
  outgoingLabel: 'Vers',
  instructions: 'Glissez pour déplacer la vue, pincez ou utilisez Ctrl et la molette pour zoomer. Sur une étape, les flèches déplacent la vue, plus et moins zooment, 0 recadre.',
  nodes,
  edges,
  renderNode: (node) =>
    Node({
      class: 'w-72',
      children: html`
        ${NodeHeader({
          children: html`
            ${NodeTitle({ children: node.label })}
            ${NodeDescription({ children: node.data?.kind ?? '' })}
          `,
        })}
        ${NodeContent({ children: node.data?.detail ?? '' })}
      `,
    }),
  children: () => html`
    ${Controls({ label: 'Commandes du canevas', zoomInLabel: 'Zoomer', zoomOutLabel: 'Dézoomer', fitViewLabel: 'Tout afficher' })}
    ${Panel({ position: 'top-left', children: 'Exécution 12' })}
  `,
})
```

`Controls` et `Panel` se placent dans `() =>` : ils y lisent la vue du canevas — voir [composition](/fr/nebula/composition).

Le canevas fait `h-96` de haut et la largeur de son conteneur ; donnez-lui une autre hauteur dans `class`. Une fois les cartes mesurées, il les cadre toutes (`fitView`), sans jamais zoomer au-delà de 100 %.

## Exemples

### Les liens

`type` choisit le tracé d'un lien :

| Type | Tracé |
|---|---|
| `bezier` | Une courbe, du côté de la source tourné vers la cible au côté de la cible tourné vers la source. Par défaut. |
| `straight` | Une droite entre les deux mêmes points. |
| `animated` | La courbe, parcourue par un point : une étape en cours. Masqué pour qui a demandé moins d'animations. |
| `temporary` | La courbe, en pointillés : un lien pas encore emprunté. |

Un lien quitte sa source par la droite et entre dans sa cible par la gauche quand le graphe court de gauche à droite, et va du bas vers le haut quand il descend : le côté suit la place des nœuds. Un `label` s'écrit en son milieu.

### Un graphe vivant

`nodes` et `edges` acceptent un signal ou une fonction. Un nœud garde sa carte tant que son objet reste le même ; donnez-lui un nouvel objet (une autre position, un autre libellé) et sa carte est reconstruite.

```ts
const edges = (): CanvasEdge[] => [
  { id: 'a', source: 'plan', target: 'search', type: running() === 'search' ? 'animated' : 'bezier' },
]
```

### La vue

`fitView: false` part de `defaultViewport` (`{ x, y, zoom }`). `minZoom` et `maxZoom` bornent le zoom. `panOnScroll` fait déplacer le canevas par la molette seule, comme celui de Vercel ; par défaut la molette fait défiler la page, pour qu'un canevas au milieu d'un texte ne la capture pas.

### Tracer un lien soi-même

`Edge` est le SVG d'un lien, utilisable dans votre propre `<svg>`. `edgeGeometry(source, target, type)` en donne le tracé à partir de deux boîtes (`{ x, y, width, height }`) :

```ts
import { edgeGeometry } from '@c9up/nebula'

html`<svg class="overflow-visible">${Edge({ geometry: edgeGeometry(a, b), type: 'animated' })}</svg>`
```

## API

### Canvas

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `nodes` | `Reactive<readonly CanvasNode[]>` | — | Les nœuds, chacun avec sa position. |
| `edges` | `Reactive<readonly CanvasEdge[]>` | `[]` | Les flèches qui les relient. |
| `renderNode` | `(node: CanvasNode) => Child` | un `Node` titré du libellé | La carte d'un nœud, en général un [Node](/fr/nebula/components/node). |
| `fitView` | `boolean` | `true` | Cadre tous les nœuds une fois mesurés. |
| `defaultViewport` | `{ x, y, zoom }` | `{ x: 0, y: 0, zoom: 1 }` | La vue quand `fitView` vaut false. |
| `minZoom` | `number` | `0.25` | |
| `maxZoom` | `number` | `2` | Le cadrage ne zoome jamais au-delà de `1`. |
| `panOnScroll` | `boolean` | `false` | La molette seule déplace le canevas au lieu de faire défiler la page. |
| `label` | `string` | `"Workflow"` | Le nom accessible du canevas. |
| `instructions` | `string` | (voir Accessibilité) | Lu à l'entrée dans le canevas. |
| `incomingLabel` | `string` | `"From"` | Avant les nœuds dont un nœud vient. |
| `outgoingLabel` | `string` | `"To"` | Avant les nœuds vers lesquels il mène. |
| `class` | `Reactive<string>` | — | Sur la racine. Sa hauteur est celle du canevas. |
| `children` | `Parts` | — | `Controls` et `Panel`, construits dans `() =>`. |

### CanvasNode

| Champ | Type | Description |
|---|---|---|
| `id` | `string` | Unique dans le canevas. |
| `position` | `{ x, y }` | Le coin haut gauche de la carte, en pixels. |
| `label` | `string` | Le nom accessible du nœud, et la façon dont les autres nœuds le nomment dans leurs liens. |
| `data` | `Data` | Tout ce dont `renderNode` a besoin. |

### CanvasEdge

| Champ | Type | Description |
|---|---|---|
| `id` | `string` | Unique dans le canevas. |
| `source`, `target` | `string` | Les id de ses deux nœuds. |
| `type` | `'bezier' \| 'straight' \| 'animated' \| 'temporary'` | `'bezier'` par défaut. |
| `label` | `string` | Écrit au milieu du lien, et lu dans les liens des nœuds. |

### Controls

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `showZoom` | `boolean` | `true` | Les boutons zoomer et dézoomer. |
| `showFitView` | `boolean` | `true` | Le bouton qui cadre la vue. |
| `position` | `PanelPosition` | `"bottom-left"` | La place de la barre. |
| `label` | `string` | `"Canvas controls"` | Le nom accessible de la barre d'outils. |
| `zoomInLabel`, `zoomOutLabel`, `fitViewLabel` | `string` | `"Zoom in"`, `"Zoom out"`, `"Fit view"` | Les noms des boutons. |
| `children` | `Slot` | — | D'autres boutons, après ceux du canevas. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du panneau. |

### Panel

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `position` | `PanelPosition` | `"top-left"` | `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center` ou `bottom-right`. |
| `children` | `Slot` | — | Un titre, une légende, un bouton. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la boîte. |

### Edge

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `geometry` | `Reactive<EdgeGeometry>` | — | Issu de `edgeGeometry(source, target, type)`. |
| `type` | `Reactive<EdgeType>` | `"bezier"` | Comme plus haut. |
| `label` | `Reactive<string>` | — | Écrit au milieu. |
| `markerEnd` | `string` | — | L'id d'un `<marker>` de flèche pour le bout côté cible. |
| `class` | `Reactive<string>` | — | Sur le `<g>`. Le lien est tracé en `currentColor`. |

## Accessibilité

**L'alternative en liste.** Un graphe dessiné ne se lit pas tel quel : le canevas repose donc sur une liste. Ses nœuds sont les éléments d'un `<ol>`, dans l'ordre où le graphe s'exécute (un nœud vient après tous ceux qui mènent à lui ; un cycle garde l'ordre donné), et chacun porte une ligne qui nomme ses liens : « From Plan the answer. To Write the answer. » (« Depuis… Vers… » avec `incomingLabel` et `outgoingLabel`). Cette ligne est la description du nœud (`aria-describedby`), et le `label` d'un lien y est lu. Les tracés eux-mêmes sont masqués aux lecteurs d'écran : les liens sont dits par les nœuds, pas deux fois.

**Avant le script**, cette liste est ce que montre la page : le serveur ne peut pas placer un nœud (une position est un `style`, qu'une Content-Security-Policy bloque dans le balisage), donc les cartes s'empilent dans l'ordre du graphe, chacune suivie de ses liens, dans un canevas qui défile. Les `Controls` arrivent avec le script ; avant lui, il n'y a pas de vue à zoomer.

**Avec le script**, chaque nœud reste un arrêt de tabulation, dans l'ordre du graphe, nommé par son `label` ; un nœud hors de la vue qui prend le focus y est ramené. Le canevas est un `group` nommé par `label`, qui décrit ses touches (`instructions`) :

| Touche (sur un nœud) | Action |
|---|---|
| <kbd>Tab</kbd> / <kbd>Maj</kbd>+<kbd>Tab</kbd> | Le nœud suivant ou précédent, dans l'ordre du graphe. |
| Flèches | Déplacent la vue ; quatre fois plus loin avec <kbd>Maj</kbd>. |
| <kbd>+</kbd> / <kbd>-</kbd> | Zoomer, dézoomer. |
| <kbd>0</kbd> | Cadrer la vue. |

Les touches tapées dans un champ ou un bouton à l'intérieur d'une carte lui sont laissées. Les `Controls` forment une [Toolbar](/fr/nebula/components/toolbar) verticale de boutons nommés (« Zoom in », « Zoom out », « Fit view » par défaut), atteinte avec Tab et parcourue avec les flèches.

Au pointeur : glisser le fond ou une carte déplace la vue (à la souris ou d'un doigt) ; pincer, ou maintenir <kbd>Ctrl</kbd> avec la molette, zoome.

Les nœuds ne se déplacent pas et les liens ne se tracent pas : le canevas n'a pas de mode d'édition.
