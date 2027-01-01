# Styles et écrans

Ce guide couvre les styles, les écrans, les listes et les images :

- Styles
- Polices
- Écrans
- Menus et dialogues
- Longues listes
- Images et dessins vectoriels

## Styles

Les classes de l'app sont ses classes Tailwind, stylées par son propre build
Tailwind. `ream android:*` lance Tailwind sur l'app (son `mobile.css`) et
compile la sortie en table de styles : chaque règle avec ses valeurs résolues
d'après le thème — longueurs en px, couleurs claires et sombres — et seul ce
que les classes composent à l'exécution reste ouvert (`--tw-shadow`,
`--tw-leading`…). La table voyage dans le bundle JS.

Orbit l'applique comme un navigateur applique la feuille : règles retenues
par classe, en cascade par spécificité puis par ordre, règles d'élément de la
couche de base comprises (le `* { border-color }` d'un jeu de composants,
`body { background; color }` sur la racine), propriétés personnalisées
résolues. Les variantes sont des conditions sur l'arbre d'orbit, suivies quand
elles changent :

- un attribut de l'élément : `data-[state=open]:`, `aria-invalid:`,
  `disabled:` (le `?disabled` d'aurora), `[class*=…]` ;
- `dark:` et les valeurs sombres du thème, avec `colorScheme('dark')` ;
- un ancêtre (`group-data-[…]:`), un frère précédent (`peer-checked:`), les
  enfants et descendants de l'élément (`*:`, `space-y-*`, `[&_svg]:size-4`) ;
- ce que l'élément contient (`has-[>svg]:`, `has-checked:`, `group-has-[…]:`,
  `peer-has-[…]:`) : un enfant (`>`) ou un descendant qui correspond à une
  balise, des classes, des attributs, `:checked` ou `:disabled` ;
- sa place parmi ses frères (`first:`, `last:`, `only:`, `odd:`, `even:`,
  `nth-3:`, `first-of-type:`…), suivie quand une liste grandit ou change d'ordre ;
- la largeur de l'écran (`sm:`, `md:`).

```ts
import { colorScheme, unknownClasses } from '@c9up/orbit'

colorScheme('dark')          // variantes dark: et valeurs sombres du thème
console.log(unknownClasses)  // classes absentes de la feuille de l'app
```

Le texte reçoit sa hauteur de ligne (`leading-*`, et celle de sa taille) comme
la boîte de ligne de CSS — chaque ligne exactement de cette hauteur, glyphes
centrés — et sa graisse exacte.

Sous Android, les tailles de texte et les hauteurs de ligne suivent la taille
de police choisie dans les réglages du système, comme le texte de React
Native : un `text-base` de 16px fait 16sp, plus grand si l'utilisateur
demande un texte plus grand. La mise en page grandit avec le texte : laissez-lui
de la place plutôt que de fixer une hauteur autour d'une ligne. Changer ce
réglage, la taille d'affichage ou la langue ne relance pas l'app : le texte
saisi, le curseur, le focus et la position de défilement restent en place.

### Grilles et dégradés

Une `grid` se met en page comme dans le navigateur : `grid-cols-*` et
`grid-rows-*` avec des longueurs, des pourcentages, `fr`, `minmax()` et
`repeat()` (`auto-fill` et `auto-fit` compris), `col-*` et `row-*`,
`grid-flow-*`, et les alignements `justify-items-*` et `place-*`.

Les dégradés linéaires sont dessinés : `bg-linear-to-*`, `bg-linear-<angle>`,
`from-*`, `via-*`, `to-*` et leurs positions (`from-10%`), jusqu'à 32 couleurs.
Une couleur placée par une longueur (`10px`) ne l'est pas.

### Le style propre d'un élément

`style="…"` accepte les propriétés CSS que lisent les classes, et l'emporte sur
elles ; les couleurs s'écrivent `#…`, `rgb()` ou `hsl()`. Un objet de style,
`style=${{ … }}`, accepte des valeurs, des getters et, pour la première ligne
ci-dessous, des valeurs animées. Chaque propriété coûte ce qu'elle touche :

| Propriété | Coût d'un changement |
|---|---|
| `opacity`, `translateX`, `translateY`, `scale`, `visible` | appliquée par l'hôte : ni mise en page, ni redessin |
| `backgroundColor`, `borderColor`, `borderRadius` | un redessin |
| `width`, `height`, `padding`, `margin`, `gap`, `top`… | une mise en page |

`null` rend la propriété aux classes. Un objet de style est sans effet sur un
`span` dans un texte.

```ts
const progress = signal(0)
html`<div class="h-2 bg-primary" style=${{ width: () => progress() * 2 }}></div>`
```

## Polices

L'app utilise les polices que déclare sa feuille de style :

```css
@font-face {
  font-family: 'Inter';
  src: url('/fonts/inter.woff2');
  font-weight: 400;
}
```

Avec ream-cli 0.3.26 ou plus récent, `ream android:*` cherche le fichier dans le
dossier [`mobile.assets`](/fr/mobile/building) d'après la fin de son chemin, ici
`fonts/inter.woff2`, et le place dans l'APK. Les fichiers WOFF et WOFF2 sont
décodés. Si aucun fichier n'est trouvé, le build le signale et le texte prend la
police du système. Une graisse sans fichier prend la plus proche.

Comme tout fichier livré avec l'app, une nouvelle police arrive sur les
téléphones avec un build publié en boutique, pas avec une mise à jour à distance.

## Écrans

Une pile d'écrans, chacun un composant aurora :

```ts
import { createStack, useScreen } from '@c9up/orbit'

export const App = component(() => html`${createStack(Home)}`)

const Home = component(() => {
  const screen = useScreen()
  return html`<div @click=${() => screen.push(Detail, { id: 3 })}>…</div>`
})
```

- `push(Écran, props)` affiche un écran par-dessus, `pop()` termine celui du
  dessus, `replace(Écran, props)` le remplace. Le bouton et le geste retour
  d'Android ferment la pile la plus intérieure affichée ; quand il n'y a plus
  rien à fermer, l'app revient en arrière comme toute app Android.
- Un écran couvert reste construit — ses vues mises en page (une vue de
  défilement garde sa position), ses signaux et effets actifs — et il est caché
  une fois couvert. `screen.focused()` vaut vrai tant que l'écran est celui
  affiché ; un effet qui doit se mettre en pause le lit.
- Un écran fermé ou remplacé se termine aussitôt : ses effets s'arrêtent et
  son `onUnmount` s'exécute ; ses vues partent à la fin de sa transition.
- Les transitions se jouent sur le fil d'affichage : le nouvel écran glisse
  depuis la droite pendant que l'écran couvert se décale à gauche
  (`transition: 'none'` bascule d'un coup ; `duration`, 300 ms par défaut).
- Un écran voit ce qui est fourni autour de sa pile (`provide` / `inject`),
  même s'il est empilé bien plus tard ; une pile peut se trouver dans un écran
  (un onglet avec son propre historique).

## Menus et dialogues

`overlay(content, { at })` affiche un template au-dessus de l'app, hors de tout
défilement et de toute découpe, et renvoie la fonction qui le ferme.
`watchBox(id, listener)` dit où se trouve un élément, chaque fois qu'il bouge :

```ts
import { overlay, type Place, watchBox } from '@c9up/orbit'
import { component, html, onUnmount, signal } from '@c9up/aurora'

const More = component(() => {
  const at = signal<Place | null>(null)
  let close = () => {}

  const open = () => {
    close()
    const stop = watchBox('more', (box) => at(box && { x: box.x, y: box.y + box.height }))
    const offBackdrop = overlay(() => html`<div class="h-full w-full" @click=${() => close()}></div>`)
    const offMenu = overlay(() => html`<div class="rounded-md bg-card p-4">…</div>`, { at })
    close = () => {
      stop()
      offMenu()
      offBackdrop()
      close = () => {}
    }
  }
  onUnmount(() => close())

  return html`<button id="more" @click=${open}>Plus</button>`
})
```

- Sans `at`, la couche couvre la fenêtre et prend tous les appuis : un dialogue,
  ou le fond qui ferme le menu ci-dessus.
- Tant que `at()` vaut `null`, la couche est mise en page sans être affichée :
  `boxOf` peut donc la mesurer avant que vous la placiez.
- Une couche ne se ferme pas avec le composant qui l'a ouverte : fermez-la dans
  `onUnmount`.

`onPressOutside` ne signale que les appuis de souris : sur un téléphone,
utilisez le fond.

## Longues listes

`each(items, key, render, { lazy: { estimate, overscan, from } })` ne construit
que les lignes qui croisent la zone visible de sa vue de défilement, plus
`overscan` dp de chaque côté, entre deux espaceurs qui tiennent la place des
autres à leur hauteur mesurée (`estimate` pour une ligne pas encore affichée).
Elle choisit ses lignes avec le calcul de fenêtre d'aurora, et se comporte donc
comme sur le web ; `from: 'end'` commence en bas et suit les nouvelles lignes
tant que le lecteur y est — une conversation.

`reveal(id, key)` défile jusqu'à la ligne de cette clé dans la liste `lazy` que
contient l'élément `id`, et la construit si besoin. `revealEnd(id)` va à la fin,
`scrollTo(id, y)` à une position, et `watchScroll(id, listener)` suit le
défilement. Voir la [référence](/fr/mobile/orbit/api#couches-et-defilement).

## Images et dessins vectoriels

`<img src>` accepte des URL `https://`, des chemins `file:` et `content://`, des
fichiers `asset:` embarqués dans l'app et des octets transmis par le JS ;
l'image est décodée hors du fil d'affichage à la taille affichée, et `object-*`
règle son ajustement. Une adresse écrite dans le template qu'orbit ne charge
pas (`http:`, `data:`, `//hote/…`) lève une erreur. Une adresse venue des
données, comme l'avatar d'un utilisateur, n'affiche rien pour cette image et va
à `onError` de `mount` ; le reste de l'écran s'affiche.
Un chemin nu, comme `sprites/koala.png`, est un fichier `asset:` : l'app le
livre depuis le dossier que nomme `mobile.assets` ([Construire
l'app](/fr/mobile/building)).

Le pixel art agrandi reste net avec `[image-rendering:pixelated]` (Tailwind n'a
pas d'utilitaire pour cela) : chaque pixel source est dessiné comme un bloc
d'une seule couleur, immobile, déplacé par `motion` ou rogné par
`overflow-hidden`, sur le téléphone comme dans le navigateur. `crisp-edges` est
dessiné de la même façon. Sans la classe, une image agrandie est lissée.

```ts
html`<img src="sprites/koala.png" class="size-96 [image-rendering:pixelated]" />`
```

Un sprite découpé dans un atlas est une seule `<img>` avec `object-view-box` :
`xywh(x y l h)` ou `inset(haut droite bas gauche)`, dans les pixels de l'image,
montre ce rectangle comme s'il était l'image entière, et `object-*` l'ajuste à
la boîte. Tous les sprites découpés dans le même fichier partagent une seule
copie décodée, et montrer un autre rectangle ne fait que redessiner : changer la
classe suffit pour animer un sprite. Chromium dessine `object-view-box` lui
aussi.

```ts
html`<img
  src="sprites/atlas.png"
  class="size-16 [image-rendering:pixelated] [object-view-box:xywh(16px_0_16px_16px)]"
/>`
```

L'autre façon, l'atlas entier placé dans une boîte `overflow-hidden` (`absolute
max-w-none` et `left` / `top` négatifs), coûte autant : sur un émulateur Pixel 7,
20 sprites d'un même atlas, chacun déplacé par ses propres valeurs `motion`,
prennent environ 0,3 ms du thread UI et 0,5 ms du thread de rendu par frame
dans les deux cas, et tiennent 60 Hz. `object-view-box` demande une vue au lieu
de deux, et aucun décalage.

`<svg>` devient une vue vectorielle. orbit-host lit le dessin — données de
chemin avec toutes leurs commandes, `rect` (arrondi), `circle`, `ellipse`,
`line`, `polyline`, `polygon`, `g`, `transform`, `fill` / `stroke` et leurs
opacités — et la plateforme rejoue de simples chemins à l'échelle de la boîte.
`currentColor` peint avec la couleur du texte autour : une icône prend la
couleur du texte où elle se trouve ; `shape-rendering="crispEdges"` garde les
modules d'un QR code purement noirs et blancs. Une valeur que l'hôte ne sait
pas lire n'arrête pas l'écran. Un nombre non fini (`NaN` venu de `0 / 0`) compte
comme absent. Un chemin et `points` sont dessinés jusqu'à leur première erreur.
Une forme dont le `transform` ou la peinture est illisible est laissée de côté.
Chaque cas va à `onError` sous le code `E_ORBIT_SVG_VALUE`.
