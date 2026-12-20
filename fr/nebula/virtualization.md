# Virtualisation

Une liste de 50 000 commits, les lignes d'un journal, les options d'un sélecteur de pays : le coût d'une liste grandit avec sa longueur. Au-delà de quelques milliers d'éléments, la page cale sur la mise en page et les styles, bien avant que JavaScript ne devienne le goulot. Une liste virtuelle garde la plage de défilement de toute la liste, mais ne construit que les éléments visibles, plus quelques-uns de chaque côté. Le reste est un espace vide, réservé en donnant au conteneur la longueur de toute la liste.

`primitives/virtualList.ts` fait cela sans dépendance. C'est la partie de `@tanstack/react-virtual` dont nebula a besoin, écrite sur les signaux d'Aurora : la primitive calcule quels éléments existent et où ils se placent, et votre template les rend.

```sh
ream nebula:add virtual-list
```

Primitive · `primitives/virtualList.ts` · aucune dépendance

## Quand s'en servir

- **Servez-vous-en** quand une liste peut compter des milliers d'éléments, ou quand leur nombre n'a pas de borne que vous maîtrisez : un journal, un historique, une recherche sans limite.
- **Passez-vous-en** en dessous de quelques centaines d'éléments. Une liste virtuelle coûte un positionnement absolu, un conteneur de hauteur fixe et du code. Une liste courte n'en a pas besoin, et `Ctrl+F` dans le navigateur ne trouve que les éléments présents dans la page.

Dix composants sont construits dessus : [CommitGraph](/fr/nebula/components/commit-graph), [Tree](/fr/nebula/components/tree), [VirtualGrid](/fr/nebula/components/virtual-grid), [DiffView](/fr/nebula/components/diff-view), [LogView](/fr/nebula/components/log-view), [DataTable](/fr/nebula/components/data-table) sans `pageSize`, le `CommandItems` de [Command](/fr/nebula/components/command#longues-listes), le `ComboboxItems` de [Combobox](/fr/nebula/components/combobox#longues-listes), le `SelectItems` de [Select](/fr/nebula/components/select#une-longue-liste), et le `MessageScrollerItems` de [MessageScroller](/fr/nebula/components/message-scroller#une-longue-conversation). Un tableau ne peut pas placer ses lignes en position absolue sans perdre ses colonnes : DataTable les garde dans le flux, entre deux lignes vides qui prennent la hauteur des lignes non construites — le `start` du premier élément, et `totalSize` moins la fin du dernier. `MessageScrollerItems` fait de même, entre deux blocs vides : ses tours restent dans le flux du fil et gardent son espacement.

## Exemple

<Demo name="virtual-list" />

```ts
import { component, each, html, onMount, onUnmount } from '@c9up/aurora'
import { virtualActive, virtualList } from '@c9up/nebula'

const Rows = component(() => {
  const count = 100_000
  let listbox: HTMLElement | null = null

  const list = virtualList({
    container: () => listbox,
    count,
    size: 36,
    initialViewport: 288,
  })
  const keys = virtualActive({
    list,
    container: () => listbox,
    count,
    id: (index) => `row-${index}`,
  })

  onMount(() => {
    listbox = document.getElementById('rows')
    list.attach()
  })
  onUnmount(() => {
    keys.destroy()
    list.destroy()
  })

  return html`
    <div id="rows" role="listbox" tabindex="0" class="relative h-72 overflow-auto"
      aria-activedescendant="${() => keys.activeDescendant()}">
      <div class="relative" .style="${() => `height:${list.totalSize()}px`}">
        ${each(list.items, (item) => item.key, (item) => html`
          <div role="option" class="absolute inset-x-0 top-0 h-9"
            id="${() => `row-${item().index}`}"
            data-index="${() => item().index}"
            aria-setsize="${count}"
            aria-posinset="${() => item().index + 1}"
            aria-selected="${() => String(keys.active() === item().index)}"
            .style="${() => `transform:translateY(${item().start}px)`}">
            Ligne ${() => item().index + 1}
          </div>`)}
      </div>
    </div>`
})
```

Les trois parties du modèle :

- **Le conteneur qui défile** a une hauteur fixe et `overflow: auto`. Ici, c'est aussi le conteneur des éléments (`container`).
- **L'élément intérieur** reçoit la longueur de toute la liste, `totalSize`. C'est ce qui donne à la barre de défilement sa vraie plage.
- **Chaque élément** est placé par son `start`. Utilisez un `transform`, par un binding `.style` : un attribut `style` est bloqué par une Content-Security-Policy sans `'unsafe-inline'`, et un `transform` ne déplace pas la mise en page.

## Options

| Option | Défaut | Description |
|---|---|---|
| `container` | — | L'élément dans lequel les éléments sont placés. Lu à la demande, car il est monté après la création de la liste. |
| `count` | — | Le nombre d'éléments. Passez un accesseur (`() => rows().length`) pour suivre un signal. |
| `size` | — | La taille d'un élément le long de l'axe, en pixels : un nombre, ou une fonction de l'index. Avec `measure`, c'est l'estimation d'un élément pas encore mesuré. |
| `measure` | `false` | Mesurer les éléments montés avec un `ResizeObserver` et utiliser leur taille réelle. |
| `getKey` | l'index | Une clé stable par index. Les mesures et l'ancre suivent la clé. |
| `scrollElement` | le conteneur | Ce qui défile : le conteneur, un de ses ancêtres, ou `window`. |
| `orientation` | `"vertical"` | `"horizontal"` pour une rangée de colonnes. |
| `direction` | celle du conteneur qui défile | `"rtl"` pour une liste horizontale dans une page de droite à gauche. Lue dans le `direction` calculé du conteneur qui défile par `attach()` quand elle n'est pas donnée ; le serveur suppose `"ltr"` sauf indication. |
| `overscan` | `3` | Éléments construits au-delà de chaque bord de la zone visible. |
| `gap` | `0` | Espace entre deux éléments. |
| `paddingStart`, `paddingEnd` | `0` | Espace avant le premier élément et après le dernier. |
| `initialViewport` | `0` | La zone visible supposée avant que la vraie ne soit lue. Elle fixe la première fenêtre rendue par le serveur. |
| `initialOffset` | `0` | La position de défilement supposée avant que la vraie ne soit lue. |
| `sticky` | — | `(index) => boolean` : les éléments qui restent collés au début de la zone visible tant que leur groupe est à l'écran, comme des en-têtes de groupe. Voir [Éléments collants](#elements-collants). |

La poignée renvoie `items` et `totalSize` en signaux, ainsi que `attach()`, `scrollToIndex()`, `measureElement()`, `layout()`, `viewportSize()`, `direction()` et `destroy()`. Appelez `attach()` une fois le conteneur dans la page : avant, la liste ne lit rien du DOM.

## Tailles fixes ou mesurées

**Taille fixe.** Quand tous les éléments ont la même taille, donnez un nombre. Une multiplication suffit à placer un élément, et rien n'est mesuré.

**Tailles mesurées.** Quand le contenu décide de la taille (un message, une ligne qui passe à la ligne), activez `measure` et donnez une estimation dans `size`. La liste observe chaque élément du conteneur qui porte `data-index`. Pour d'autres éléments, passez-les à `measureElement(el)`. Un élément jamais affiché garde l'estimation : la barre de défilement s'ajuste à mesure que les éléments sont découverts.

**Clés.** Les mesures sont rangées par clé. Donnez `getKey` dès que la liste peut être filtrée ou grandir par le haut : un élément garde sa taille mesurée quand son index change.

**Ancrage.** Quand un élément au-dessus de la zone visible change de taille, ou que des éléments sont insérés en tête, la liste corrige la position de défilement pour que l'élément lu ne bouge pas à l'écran. Tout en haut de la liste, un élément inséré en tête est dans la zone visible, et il est montré.

## Défiler jusqu'à un élément

```ts
list.scrollToIndex(500, { align: 'center' })
```

| `align` | Où l'élément arrive |
|---|---|
| `"start"` | en haut de la zone visible (au bord gauche à l'horizontale, au bord droit de droite à gauche) |
| `"center"` | au milieu |
| `"end"` | en bas |
| `"auto"` (défaut) | le plus petit défilement qui montre l'élément entier ; aucun défilement s'il est déjà visible |

La position est bornée aux extrémités de la liste. Avec `measure`, les éléments montés par le saut sont mesurés et peuvent différer de leur estimation. La liste corrige alors la position pendant quelques images, jusqu'à ce que l'élément soit où on l'a demandé.

## L'élément actif, par index

`rovingFocus`, la primitive des menus et des listbox, déplace le focus du DOM d'un élément au suivant. Elle les trouve en interrogeant le conteneur. Dans une liste virtuelle, l'élément suivant n'est en général pas monté : il n'y a rien à trouver, et les flèches s'arrêtent au bord de la zone visible.

`virtualActive` suit l'élément actif par son index :

- Le focus du DOM reste sur un seul élément : la listbox, ou le champ d'un combobox. Cet élément porte `aria-activedescendant`, qui désigne l'élément actif, par `activeDescendant()`.
- Les flèches, Début, Fin, Page précédente et Page suivante déplacent l'index. Les touches de page avancent d'une zone visible. Les éléments désactivés (`isDisabled`) sont sautés, et `loop` fait boucler les flèches.
- Chaque déplacement appelle `scrollToIndex(index, { align: 'auto' })` : l'élément actif est monté, et l'id que désigne `aria-activedescendant` existe dans la page.
- Chaque élément monté porte `aria-setsize` (le total) et `aria-posinset` (sa position, à partir de 1). Un lecteur d'écran annonce alors « 12 sur 100 000 », alors qu'une quinzaine d'éléments seulement existent.

Sans `container`, `virtualActive` n'écoute rien. Appelez `handleKey(event)` depuis votre propre gestionnaire de touches, par exemple celui d'un champ.

## De droite à gauche

Dans une page de droite à gauche (arabe, hébreu), une liste horizontale commence à droite, et les navigateurs comptent `scrollLeft` de 0 au bord droit jusqu'à des valeurs négatives vers la gauche. La liste lit le `direction` du conteneur qui défile quand `attach()` s'exécute, ou prend `direction: "rtl"`, puis convertit cet offset négatif en distance depuis le début : le `start` d'un élément, `scrollToIndex`, l'ancrage et les mesures fonctionnent comme de gauche à droite. `list.direction()`, un signal, dit lequel s'applique. Placez chaque élément depuis le bord droit :

```ts
const place = (item: VirtualItem) =>
  list.direction() === 'rtl'
    ? `right:0;transform:translateX(${-item.start}px)`
    : `left:0;transform:translateX(${item.start}px)`
```

Le serveur n'a pas de style calculé : donnez `direction: "rtl"` pour que la première fenêtre qu'il rend soit aussi placée depuis la droite.

## Éléments collants

Un en-tête de groupe peut rester en haut pendant que ses éléments défilent dessous, puis être poussé par l'en-tête suivant, comme dans une liste native. Donnez `sticky` : la liste garde alors l'en-tête du premier élément visible dans `items`, même quand la fenêtre est passée des centaines d'éléments plus loin, et donne à chaque élément collant un `groupSize`, la longueur de son début à l'élément collant suivant (ou à la fin de la liste). `scrollToIndex` laisse la place de l'en-tête : un élément qu'il atteint n'est pas caché dessous.

C'est le navigateur qui colle. Mettez l'en-tête dans une enveloppe aussi longue que son groupe, et l'en-tête en `position: sticky` dedans : la fin de l'enveloppe est l'endroit où l'en-tête suivant le pousse. L'enveloppe laisse passer les clics vers les éléments qu'elle recouvre. Placez-la avec `top`, pas avec un `transform` : Chromium calcule le décalage d'un élément collant sans la transformation d'un ancêtre, et l'en-tête collerait au mauvais endroit.

```ts
item().groupSize === undefined
  ? html`<div data-index="${() => item().index}" class="absolute inset-x-0 top-0"
      .style="${() => `transform:translateY(${item().start}px)`}">…</div>`
  : html`<div class="pointer-events-none absolute inset-x-0 z-10"
      .style="${() => `top:${item().start}px;height:${item().groupSize}px`}">
      <div data-index="${() => item().index}" class="pointer-events-auto sticky top-0 bg-background">…</div>
    </div>`
```

Des éléments posés dans le flux entre deux intercalaires, comme le font `CommandItems`, `ComboboxItems` et `SelectItems`, demandent une enveloppe qui ne prend pas plus de place que l'en-tête : `stickyFlowMargin(items, position)` est la marge basse négative qui ramène l'élément construit suivant à son propre début. Ces trois composants collent ainsi leurs en-têtes de groupe.

## Rendu serveur

Le serveur n'a pas de zone visible. `initialViewport` en tient lieu : le serveur rend la première fenêtre, et le client, construit avec les mêmes options, part de la même fenêtre. L'hydratation reprend les éléments du serveur sans les reconstruire et sans déplacer le défilement. La vraie zone visible est lue à l'appel d'`attach()`, et la fenêtre s'agrandit si l'écran est plus haut. Un conteneur sans mise en page — un onglet masqué, `display: none` — lit une zone visible de 0 ; la liste garde la dernière qu'elle avait, et la fenêtre qu'elle montre, plutôt que de se vider.

## La couche pure

Le calcul de plage est exporté à part, sans DOM : `fixedLayout(count, size, spacing)`, `variableLayout(sizes, spacing)` et `visibleRange(layout, offset, viewport, overscan)`. Une mise en page fixe trouve un élément par une division. Une mise en page variable garde des sommes cumulées et trouve une position par recherche dichotomique : environ dix-sept comparaisons dans une liste de 100 000 éléments.

## Limites

- **Un seul axe.** Une instance virtualise des lignes ou des colonnes, pas les deux. Une galerie dont les rangées contiennent autant de cases que la largeur le permet, c'est [VirtualGrid](/fr/nebula/components/virtual-grid), dont les rangées sont une instance. Une feuille qui défile dans les deux sens, avec des milliers de colonnes, demande deux instances, une par axe, et cet assemblage vous revient.
- **Rester en bas** d'une conversation est le rôle de [MessageScroller](/fr/nebula/components/message-scroller), pas de la primitive.
- **La recherche dans la page** ne trouve que les éléments montés.
