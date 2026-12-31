# Resizable

Autant de volets qu'on veut, avec une poignée à tirer entre chaque paire, qu'on déplace au pointeur, au doigt ou au clavier. Il suit `react-resizable-panels` tel que shadcn l'enveloppe (`Group`, `Panel`, `Separator`, sous les noms `ResizablePanelGroup`, `ResizablePanel` et `ResizableHandle`) : `defaultSize`, `minSize` et `maxSize` sur chaque volet, un volet qui se replie, des groupes qui s'imbriquent, une disposition gardée entre deux visites et rendue par le serveur.

La disposition est une liste de pourcentages dont la somme fait 100, et chaque volet est `flex: <taille> 1 0px` : les tailles se partagent ce que les poignées laissent. Tirer une poignée agrandit le volet qui la précède aux dépens de ceux qui la suivent, l'un après l'autre à mesure que chacun atteint son `minSize` (et inversement). La poignée capture le pointeur pendant qu'elle glisse, si bien qu'un geste rapide, ou un doigt, qui sort du séparateur large de quelques pixels continue ; `touch-action` y est coupé pour que la page ne défile pas à la place, et sur un écran tactile sa zone de prise est plus large que le trait visible.

La taille passe par le CSSOM plutôt que par un attribut `style`, qu'une Content-Security-Policy sans `'unsafe-inline'` bloque. Le serveur écrit à la place la part de chaque volet sous forme de classe `grow-N`, si bien que la disposition qu'il rend est déjà la bonne avant qu'aucun script ne s'exécute (voir [Une disposition venue du serveur](#une-disposition-venue-du-serveur)).

Le groupe remplit son conteneur (`h-full w-full`) : donnez une taille au conteneur — ou à la `class` du groupe.

```sh
ream nebula:add resizable
```

Molécule · `molecules/Resizable.ts` · aucune dépendance

## Utilisation

<Demo name="resizable" />

```ts
import { html } from '@c9up/aurora'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@c9up/nebula'

ResizablePanelGroup({
  orientation: 'horizontal',
  class: 'max-w-sm rounded-lg border',
  children: () => html`
    ${ResizablePanel({
      defaultSize: '50%',
      children: html`<div class="flex h-[200px] items-center justify-center p-6"><span class="font-semibold">Un</span></div>`,
    })}
    ${ResizableHandle({ withHandle: true, label: 'Redimensionner les volets' })}
    ${ResizablePanel({
      defaultSize: '50%',
      children: ResizablePanelGroup({
        orientation: 'vertical',
        children: () => html`
          ${ResizablePanel({
            defaultSize: '25%',
            children: html`<div class="flex h-full items-center justify-center p-6"><span class="font-semibold">Deux</span></div>`,
          })}
          ${ResizableHandle({ withHandle: true, label: 'Redimensionner les volets' })}
          ${ResizablePanel({
            defaultSize: '75%',
            children: html`<div class="flex h-full items-center justify-center p-6"><span class="font-semibold">Trois</span></div>`,
          })}
        `,
      }),
    })}
  `,
})
```

`children` est de type `Parts` : les volets et les poignées s'inscrivent auprès du groupe, ils sont donc construits dans `() =>` — voir [composition](/fr/nebula/composition). Mettez toujours une poignée entre deux volets : N volets prennent N−1 poignées.

## Exemples

### Trois volets

<Demo name="resizable-three" />

Chaque volet a ses propres bornes. Un volet sans `defaultSize` prend une part égale de ce que les autres laissent. Un volet poussé à son `minSize` cesse de céder de la place et le suivant en cède à sa place : un seul geste peut donc déplacer plusieurs volets.

```ts
ResizablePanelGroup({
  class: 'h-96 rounded-lg border',
  children: () => html`
    ${ResizablePanel({ defaultSize: 25, minSize: 15, children: arbre })}
    ${ResizableHandle({ withHandle: true })}
    ${ResizablePanel({ defaultSize: 50, minSize: 20, children: editeur })}
    ${ResizableHandle({ withHandle: true })}
    ${ResizablePanel({ defaultSize: 25, minSize: 15, children: apercu })}
  `,
})
```

### Groupes imbriqués

<Demo name="resizable-nested" />

Un groupe imbriqué dans un volet a sa propre disposition et ses propres poignées : une poignée déplace les volets de son groupe et jamais ceux du parent, elle ne peut donc pas déborder sur lui. Donnez au groupe imbriqué une direction à lui.

```ts
ResizablePanelGroup({
  orientation: 'vertical',
  class: 'h-96 rounded-lg border',
  children: () => html`
    ${ResizablePanel({
      defaultSize: 65,
      children: ResizablePanelGroup({
        orientation: 'horizontal',
        children: () => html`
          ${ResizablePanel({ defaultSize: 30, minSize: 15, children: arbre })}
          ${ResizableHandle({ withHandle: true })}
          ${ResizablePanel({ defaultSize: 70, children: editeur })}
        `,
      }),
    })}
    ${ResizableHandle({ withHandle: true })}
    ${ResizablePanel({ defaultSize: 35, minSize: 15, children: terminal })}
  `,
})
```

### Replier un volet

<Demo name="resizable-collapse" />

Un volet `collapsible` se replie à sa `collapsedSize` (0 par défaut) quand on le tire assez loin sous son `minSize` : par défaut, la moitié de la distance entre `minSize` et `collapsedSize` ; `collapsedThreshold` la change. Il se rouvre, à son `minSize`, quand on le ramène au-delà de la même distance. <kbd>Entrée</kbd> sur une poignée, ou un double-clic dessus, replie le volet repliable à côté d'elle, ou le rouvre s'il est replié. Il reprend la taille qu'il avait ; quand elle n'est pas connue, comme après un rechargement qui l'a restauré replié, il prend son `defaultSize`, ou son `minSize` s'il démarre replié. <kbd>Début</kbd> replie le volet qui précède la poignée. Sur une poignée sans volet repliable à côté, un double-clic remet les deux volets à leur taille par défaut (`disableDoubleClick` le coupe).

`onCollapse` et `onExpand` sont appelées quand l'état change, quelle qu'en soit la cause. `panelRef` rend la poignée impérative du volet :

```ts
let barre: ResizablePanelHandle | undefined

ResizablePanelGroup({
  children: () => html`
    ${ResizablePanel({
      defaultSize: 30,
      minSize: 20,
      collapsible: true,
      panelRef: (handle) => { barre = handle },
      onCollapse: () => setOuvert(false),
      onExpand: () => setOuvert(true),
      children: nav,
    })}
    ${ResizableHandle({ withHandle: true })}
    ${ResizablePanel({ defaultSize: 70, children: page })}
  `,
})

barre?.collapse()
barre?.expand()   // retour à la taille qu'il avait
barre?.resize('40%')
```

### Taille de départ et bornes

`defaultSize` est la part du volet au premier rendu ; `minSize` et `maxSize` la bornent pour le pointeur, le clavier et l'API impérative. Un nombre est un pourcentage ici (`30` et `'30%'` sont équivalents). Dans un groupe d'exactement deux volets qui ne posent aucune borne, la part du premier reste entre 10 et 90 %, comme dans les versions précédentes.

### Mémoriser la disposition

`autoSaveId` garde la disposition dans `localStorage`, sous `nebula:resizable:<id>`, une fois un changement terminé (un geste relâché, une touche pressée, un appel fait), et le groupe la relit à la visite suivante. `storage` remplace `localStorage` par tout objet qui a `getItem` et `setItem`. Une disposition sauvée d'une autre longueur, ou qui ne se lit pas, est ignorée.

```ts
ResizablePanelGroup({
  autoSaveId: 'editeur',
  class: 'h-96 rounded-lg border',
  children: () => html`
    ${ResizablePanel({ defaultSize: 30, children: arbre })}
    ${ResizableHandle({})}
    ${ResizablePanel({ defaultSize: 70, children: editeur })}
  `,
})
```

### Une disposition venue du serveur

`localStorage` n'existe pas côté serveur : une disposition sauvée n'apparaîtrait qu'après l'hydratation, d'un saut. Un cookie, lui, y existe : sauvez la disposition dans un cookie, relisez-le côté serveur et passez-le en `defaultLayout` (un tableau dans l'ordre des volets, ou un objet par `id` de volet). Le serveur rend alors les bonnes parts — en classes `grow-N`, arrondies au pour cent, jamais en attribut `style` — et le client les affine à la valeur exacte.

`onLayout` donne les tailles en tableau, dans l'ordre des volets, à chaque changement : c'est la forme qu'attend le cookie.

```ts
import { cookieState, jsonCookie } from '@c9up/aurora'

const layout = cookieState<number[]>('editor-layout', [30, 70], jsonCookie([30, 70]))

ResizablePanelGroup({
  defaultLayout: layout(),
  onLayout: (sizes) => layout(sizes),
  class: 'h-96 rounded-lg border',
  children: () => html`
    ${ResizablePanel({ children: arbre })}
    ${ResizableHandle({})}
    ${ResizablePanel({ children: editeur })}
  `,
})
```

Dès que son nom figure dans la liste `cookies` que `renderPage` d'Aurora peut lire, le serveur rend le même partage que le navigateur. `defaultLayout` est lu une fois, à la construction du groupe.

### Lire et poser la disposition

`groupRef` rend `getLayout()` (un objet par `id` de volet, ou par index) et `setLayout()` (un tableau ou un objet).

```ts
let groupe: ResizableGroupHandle | undefined

ResizablePanelGroup({ groupRef: (handle) => { groupe = handle }, children: () => volets })

groupe?.setLayout([20, 30, 50])
```

## API

### ResizablePanelGroup

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Parts` | — | Les volets et les poignées entre eux, construits dans `() =>`. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Côte à côte, ou l'un au-dessus de l'autre. Le nom shadcn. Lue une fois. |
| `direction` | `'horizontal' \| 'vertical'` | `'horizontal'` | L'ancien nom d'`orientation`, qui l'emporte quand les deux sont donnés. |
| `defaultLayout` | `number[] \| Record<string, number>` | — | La disposition de départ, par position ou par `id` de volet. À lire d'un cookie pour rendre la même disposition côté serveur. |
| `autoSaveId` | `string` | — | Garde la disposition dans `storage` sous cette clé. |
| `storage` | `{ getItem, setItem }` | `localStorage` | Où `autoSaveId` sauve. |
| `onLayout` | `(sizes: number[]) => void` | — | Appelée à chaque changement, avec les tailles dans l'ordre des volets. |
| `onLayoutChange` | `(layout: Record<string, number>) => void` | — | Appelée à chaque changement, par `id` de volet (son index à défaut), à chaque mouvement du pointeur d'un geste. |
| `onLayoutChanged` | `(layout, meta: { isUserInteraction }) => void` | — | Appelée une fois le changement terminé : geste relâché, touche, appel impératif. C'est celle d'où sauver. |
| `groupRef` | `(handle: ResizableGroupHandle) => void` | — | Reçoit `getLayout()` et `setLayout()`. |
| `disabled` | `boolean` | `false` | Fige toutes les poignées. |
| `id` | `string` | généré | L'`id` du groupe. |
| `defaultSize` | `number` | — | API à deux volets : la part du premier. |
| `minSize` | `number` | `10` à deux volets, sinon `0` | API à deux volets : la plus petite part du premier. |
| `maxSize` | `number` | `90` à deux volets, sinon `100` | API à deux volets : la plus grande part du premier. |
| `onResize` | `(percent: number) => void` | — | API à deux volets : la part du premier, à chaque changement. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier : une utilitaire en conflit l'emporte. |

### ResizablePanel

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le contenu du volet. Il est coupé (`overflow-hidden`) : placez une [ScrollArea](/fr/nebula/components/scroll-area) dedans pour un contenu qui défile. |
| `defaultSize` | ``number \| `${number}%` `` | part égale | La part du volet au premier rendu, en pourcentage. |
| `minSize` | ``number \| `${number}%` `` | `0` | La plus petite part. |
| `maxSize` | ``number \| `${number}%` `` | `100` | La plus grande part. |
| `collapsible` | `boolean` | `false` | Se replie à `collapsedSize` quand on le tire assez loin sous `minSize`. |
| `collapsedSize` | ``number \| `${number}%` `` | `0` | La part qu'il garde replié. |
| `collapsedThreshold` | ``number \| `${number}%` `` | moitié de `minSize − collapsedSize` | De combien un geste doit dépasser `minSize` pour le replier, ou `collapsedSize` pour le rouvrir. |
| `onCollapse` | `() => void` | — | Appelée quand il se replie. |
| `onExpand` | `() => void` | — | Appelée quand il se rouvre. |
| `onResize` | `(size, id, previous) => void` | — | Appelée quand sa taille change, avec `{ asPercentage, inPixels }` comme le donne react-resizable-panels v4. |
| `panelRef` | `(handle: ResizablePanelHandle) => void` | — | Reçoit `collapse()`, `expand()`, `resize(size)`, `getSize()`, `isCollapsed()`. |
| `id` | `string` | généré | Nomme le volet dans `defaultLayout` et dans les objets de disposition ; c'est l'`id` de l'élément que vise `aria-controls`. |
| `disabled` | `boolean` | `false` | Aucun redimensionnement ne l'atteint, directement ou par un voisin. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |

Le volet porte `data-state="collapsed"` ou `"expanded"`.

### ResizableHandle

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `withHandle` | `boolean` | `false` | Dessine une prise sur le séparateur. |
| `label` | `string` | `'Resize panes'` | Le nom accessible du séparateur. |
| `disabled` | `boolean` | `false` | Empêche cette poignée de déplacer quoi que ce soit. |
| `disableDoubleClick` | `boolean` | `false` | Un double-clic ne replie aucun volet et ne remet pas les deux à zéro. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier. |

## Accessibilité

Chaque poignée est un séparateur de fenêtre : `role="separator"`, focalisable (`tabindex="0"`), avec `aria-valuenow` — la part du volet qui la précède, arrondie — entre `aria-valuemin` et `aria-valuemax` (les tailles où <kbd>Début</kbd> et <kbd>Fin</kbd> l'amènent, compte tenu des bornes des autres volets) et `aria-controls` qui pointe vers ce volet. Son `aria-orientation` est celle du trait lui-même : `vertical` dans un groupe horizontal, où la ligne se tient debout. L'anneau de focus est dessiné sur `:focus-visible`. Une poignée désactivée est `aria-disabled` et sort de l'ordre de tabulation.

| Touche | Action |
|---|---|
| <kbd>←</kbd> / <kbd>→</kbd> | Dans un groupe horizontal, déplace la poignée de 5 points (l'inverse dans une page de droite à gauche). |
| <kbd>↑</kbd> / <kbd>↓</kbd> | Dans un groupe vertical, déplace la poignée de 5 points vers le haut ou le bas. |
| <kbd>Début</kbd> | Réduit le volet qui précède la poignée à la plus petite part que les autres volets permettent, soit sa taille repliée s'il se replie. |
| <kbd>Fin</kbd> | Agrandit le volet qui précède la poignée à la plus grande part que les autres volets permettent, en repliant ceux qui le suivent s'ils se replient. |
| <kbd>Entrée</kbd> | Replie, ou rouvre, le volet repliable à côté de la poignée. |

Le nom du séparateur est en anglais par défaut ; `label` le remplace — voir [langues](/fr/nebula/languages).

## Différences avec react-resizable-panels

- Un nombre est un pourcentage, dans toutes les props. react-resizable-panels v4 lit un nombre comme des pixels et une chaîne sans unité comme un pourcentage ; ici, les tailles en pixels et en `rem` ne sont pas prises en charge.
- `onCollapse` et `onExpand` sont les props de la v2 ; la v4 les a retirées et n'a que `onResize`. Les deux existent ici.
- `autoSaveId` et `storage` sont ceux de la v2 ; la v4 a `useDefaultLayout` avec `defaultLayout` et `onLayoutChanged`. Les deux voies existent ici. La disposition sauvée est un simple tableau de pourcentages sous `nebula:resizable:<id>`, pas le format propre de react-resizable-panels.
- Le rendu serveur est une classe par pour cent entier (0 à 100), pas une valeur exacte, jusqu'à ce que le client écrive la valeur exacte.
- Les volets d'un groupe sont figés une fois le groupe construit : un volet ajouté ou retiré plus tard n'est pas suivi.
- Pas de `groupResizeBehavior`, de points d'accroche ni d'aperçus par superposition du séparateur.
