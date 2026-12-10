# Node

La carte d'une étape d'un déroulé : un titre et une description dans un en-tête teinté, une action en face, le contenu, un pied. C'est ce qu'un [Canvas](/fr/nebula/components/canvas) dessine pour chaque nœud, et elle tient aussi seule.

Les noms des pièces suivent les AI Elements de Vercel (Apache-2.0), construites comme une [Card](/fr/nebula/components/card). La prop `handles` de Vercel est laissée de côté : le canevas dessine lui-même les bouts de chaque lien, du côté par lequel il part, ce qu'une paire fixe de points à gauche et à droite ne pourrait pas suivre dès qu'un graphe descend.

```sh
ream nebula:add node
```

Organisme · `organisms/Node.ts` · [Canvas](/fr/nebula/components/canvas) · [Card](/fr/nebula/components/card)

## Utilisation

<Demo name="node" :min-height="260" />

```ts
import { html } from '@c9up/aurora'
import {
  CircleCheckIcon,
  Node,
  NodeAction,
  NodeContent,
  NodeDescription,
  NodeFooter,
  NodeHeader,
  NodeTitle,
  SearchIcon,
} from '@c9up/nebula'

Node({
  class: 'w-80',
  children: html`
    ${NodeHeader({
      children: html`
        ${NodeTitle({ children: 'Chercher sur le web' })}
        ${NodeDescription({ children: 'Appel d’outil' })}
        ${NodeAction({ class: 'text-muted-foreground [&>svg]:size-4', children: SearchIcon() })}
      `,
    })}
    ${NodeContent({ children: 'A trouvé trois sources sur les réponses en flux et gardé les deux plus récentes.' })}
    ${NodeFooter({ children: html`${CircleCheckIcon({ class: 'size-4' })} <span>Terminé en 1,2 s</span>` })}
  `,
})
```

Dans un canevas, renvoyez-la depuis `renderNode` :

```ts
Canvas({
  nodes,
  edges,
  renderNode: (node) => Node({ children: NodeHeader({ children: NodeTitle({ children: node.label }) }) }),
})
```

La carte fait `w-96` de large, comme celle de Vercel ; donnez-lui une autre largeur dans `class`. Dans un canevas, elle garde cette largeur quel que soit le zoom : c'est la vue qui la met à l'échelle.

## API

Chaque pièce prend `children` (`Slot`) et `class` (`Reactive<string>`, fusionnée avec ses propres classes), et porte son `data-slot`.

| Pièce | `data-slot` | Ce que c'est |
|---|---|---|
| `Node` | `node` | La carte : arrondie, cerclée, `w-96`. |
| `NodeHeader` | `node-header` | La bande teintée du haut, filetée dessous. Avec un `NodeAction`, elle prend une seconde colonne. |
| `NodeTitle` | `node-title` | Le nom de l'étape. |
| `NodeDescription` | `node-description` | Une ligne atténuée sous le titre. |
| `NodeAction` | `node-action` | En face du titre : une icône, un badge, un bouton. |
| `NodeContent` | `node-content` | Le corps. |
| `NodeFooter` | `node-footer` | La bande teintée du bas, filetée dessus : un statut, une durée. |

## Accessibilité

Les pièces sont des `<div>` : un nœud est nommé par sa place, pas par son balisage. Dans un [Canvas](/fr/nebula/components/canvas), l'élément qui porte la carte est nommé par le `label` du nœud et décrit par ses liens : gardez les mêmes mots pour le libellé et le titre. Des éléments posés côte à côte dans le pied ont besoin d'un espace entre eux dans le balisage, sinon un lecteur d'écran lit leurs mots d'un bloc (`<span>` autour du texte, un espace avant).
