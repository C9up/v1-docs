# Installation

```sh
ream add @c9up/nebula --adapter tailwind
```

Le hook `configure()` écrit `config/nebula.ts` et la feuille de style du moteur choisi, puis affiche les paquets à installer et la commande de build à enregistrer. Il n'installe rien lui-même et ne modifie aucun de vos `package.json`.

Changer de moteur plus tard : `ream configure @c9up/nebula --adapter unocss`.

## Choisir son moteur CSS

nebula ne dépend d'aucun moteur CSS. Vous installez le moteur voulu, `config/nebula.ts` le nomme, et nebula produit les fichiers et la commande de build correspondants. Son seul paquet CSS est `tw-animate-css`, une dépendance pair facultative que l'adaptateur `tailwind` importe (voir [Animations](#animations) plus bas).

```ts
// config/nebula.ts
import { defineConfig } from '@c9up/nebula'

export default defineConfig({
  adapter: 'tailwind',              // 'tailwind' | 'unocss' | 'css'
  paths: {
    components: 'resources/pages',
    css: 'resources/css/app.css',
    output: 'public/app.css',
  },
})
```

`language` est une autre option : `'js'` ou `'ts'`, ce que `ream nebula:add` copie quand le dossier des composants ne contient ni l'un ni l'autre. Voir [Posséder la source](/fr/nebula/owning-the-source). `tokens` et `darkTokens` changent les couleurs et le rayon : voir [Changer les jetons](#changer-les-jetons).

Un outil qui lit ce fichier peut utiliser les mêmes fonctions que la commande de nebula, toutes exportées par `@c9up/nebula` : `resolveConfig(config)` complète les chemins manquants avec `defaultPaths`, `layers` liste les quatre couches de composants, et `isLayer(value)` indique si une chaîne en nomme une.

| Adaptateur | Ce qu'il fait | Ce que vous installez |
|---|---|---|
| `tailwind` | Tailwind v4, configuré en CSS. Ce que shadcn vise lui-même. | `tailwindcss @tailwindcss/cli tw-animate-css` |
| `unocss` | `presetWind4` — même syntaxe de classes, sans PostCSS, plus rapide. | `unocss @unocss/cli unocss-preset-animations` |
| `css` | Rien. nebula livre une feuille précompilée. | — |

Les trois consomment les mêmes noms de classes, ce qui permet à un seul jeu de composants de les servir tous. Voir aussi la page [Tailwind CSS](/fr/guides/frontend/tailwind).

Ces classes sont celles du style **radix-nova** de shadcn, celui que montre son site. Elles demandent quelques éléments en plus des utilitaires de Tailwind : les variantes `data-open:` et suivantes, l'échelle de rayons jusqu'à `rounded-4xl`, une police de titre `font-heading` (définissez `--heading-font` pour la changer) et les utilitaires de shadcn `no-scrollbar`, `scroll-fade-*` et `shimmer`. Les adaptateurs `tailwind` et `css` fournissent tout cela. Avec `unocss`, les utilitaires et les keyframes propres à shadcn sont sans effet : une barre de défilement reste visible là où elle serait masquée, un bord ne s'estompe pas, un emplacement de chargement ne scintille pas, et `Accordion` s'ouvre et se ferme sans animer sa hauteur.

**La limite de l'adaptateur `css`, dite franchement.** `nebula.css` est compilé au moment de la release et couvre les composants tels que publiés. Modifiez un composant copié pour y ajouter une utilitaire que nebula n'a jamais employée et rien ne l'émet : la classe ne fait silencieusement rien. Prenez-le quand vous prenez les composants tels quels ; prenez `tailwind` ou `unocss` quand vous comptez les retoucher.

Un moteur CSS au modèle d'écriture différent — les recettes de Panda, StyleX — ne peut pas passer derrière cette interface : il demanderait une seconde version de chaque composant.

## Changer les jetons

Les couleurs, le rayon et la police des titres sont des propriétés personnalisées CSS, définies dans `@c9up/nebula/theme.css`. Pour en changer certaines, renseignez `tokens` (pour le thème clair) et `darkTokens` (pour `.dark`) dans `config/nebula.ts`. Un jeton que vous omettez garde la valeur de nebula.

```ts
// config/nebula.ts
export default defineConfig({
  adapter: 'tailwind',
  tokens: {
    primary: 'oklch(0.55 0.2 260)',
    'primary-foreground': 'oklch(0.98 0 0)',
    radius: '0.5rem',
    'heading-font': '"Inter Display", sans-serif',
  },
  darkTokens: {
    primary: 'oklch(0.7 0.15 260)',
  },
})
```

Une clé est un nom de jeton, avec ou sans le `--` initial : `primary` et `--primary` désignent le même jeton.

nebula écrit ces valeurs dans `nebula.tokens.css`, dans le même dossier que votre feuille de style (`resources/css/nebula.tokens.css` par défaut). Il contient un bloc `:root { … }` et un bloc `.dark { … }`. Votre feuille de style vous appartient et nebula ne la réécrit jamais : les valeurs vont donc dans ce fichier à part. Ce fichier-là appartient à nebula : il est réécrit en entier à chaque fois, ne le modifiez pas.

Après avoir changé `tokens` ou `darkTokens`, réécrivez le fichier :

```sh
ream nebula:tokens
```

`ream configure @c9up/nebula` le réécrit aussi.

Chaque adaptateur charge le fichier après les jetons de nebula, donc vos valeurs l'emportent :

| Adaptateur | Où le fichier est chargé |
|---|---|
| `tailwind` | `@import "./nebula.tokens.css";` dans la feuille de style, après `@import "@c9up/nebula/theme.css";` |
| `unocss` | un preflight dans `uno.config.ts`, après celui qui lit `theme.css` |
| `css` | `@import "./nebula.tokens.css";` dans la feuille de style, après `@import "@c9up/nebula/nebula.css";` |

Une feuille de style ou un `uno.config.ts` produits avant nebula 0.2.8 ne chargent pas ce fichier. `ream nebula:tokens` et `ream configure` nomment alors le fichier et affichent la ligne à ajouter.

**Ce qu'un jeton peut contenir.** Un nom est fait de lettres minuscules, de chiffres et de tirets. Une valeur ne peut contenir ni `;`, ni `{`, ni `}`, ni `<`, ni `>`, ni barre oblique inversée, ni commentaire, ni saut de ligne, ni guillemet non refermé. Ces caractères pourraient terminer la déclaration et ajouter d'autres règles CSS au fichier produit. Une telle entrée arrête la commande avec `E_NEBULA_INVALID_TOKEN`, qui nomme l'entrée, et rien n'est écrit.

## Aucune dépendance à l'exécution

Les composants radix-nova de shadcn s'appuient sur Radix, `class-variance-authority`, `lucide-react`, `cmdk`, `sonner`, `vaul`, `embla-carousel-react`, `input-otp`, `react-resizable-panels`, `recharts`, `react-day-picker`, Base UI et `@shadcn/react`. Ce sont des bibliothèques React. Les composants de nebula n'en importent aucune : un composant copié avec `ream nebula:add` n'a besoin que d'Aurora.

Le paquet lui-même dépend de `@c9up/flare`, pour les erreurs que lèvent la CLI et `configure()`. Les composants copiés ne l'importent jamais.

| Ce que shadcn installe | Ce que nebula fait |
|---|---|
| `clsx` + `tailwind-merge` | `cn`, déjà écrit à la main dans [Aurora](/fr/guides/frontend/aurora/) |
| `class-variance-authority` | `lib/cva.ts`, réimplémenté, et il passe son résultat dans `cn` |
| Radix UI | `primitives/` — piège à focus, couches renvoyables, focus itinérant, saisie au clavier, présence, portails |
| Le placement de Radix (Floating UI) | `primitives/floating.ts` — décalage, retournement, glissement, flèche, hauteur disponible |
| `@tanstack/react-virtual` | `primitives/virtualList.ts` — tailles fixes ou mesurées, ancrage, `scrollToIndex`, l'élément actif par index ([Virtualisation](/fr/nebula/virtualization)) |
| `lucide-react` | `lib/icons.ts` — les icônes Lucide qu'utilisent les composants et leurs exemples, en ligne et exportées (`CheckIcon`, `XIcon`…) |
| `cmdk` | `organisms/Command.ts` |
| `sonner` | `organisms/Sonner.ts` |
| Base UI | `organisms/Combobox.ts`, `organisms/Toast.ts` |
| `@shadcn/react` | `organisms/MessageScroller.ts`, `organisms/Questionnaire.ts` |
| `vaul` | `organisms/Drawer.ts` |
| `embla-carousel-react` | `organisms/Carousel.ts` — le scroll-snap de CSS |
| `input-otp` | `molecules/InputOTP.ts` |
| `react-resizable-panels` | `molecules/Resizable.ts` — deux volets, une poignée |
| `react-day-picker` + `date-fns` | `organisms/Calendar.ts` — `Date` et `Intl` |
| `@tanstack/react-table` (l'exemple de tableau de données de shadcn) | `organisms/DataTable.ts` — tri, filtre, pagination, sélection, colonnes masquables |
| `recharts` | `organisms/Chart.ts` — courbe, aire et barres, en SVG en ligne |
| `react-hook-form` (les exemples de formulaires de shadcn) | `form()` d'Aurora, branché par `organisms/Form.ts` |

Plusieurs de ces reprises sont **plus étroites** que ce qu'elles remplacent. [La liste exacte](/fr/nebula/scope) est donnée, plutôt qu'un résumé rassurant.

## Animations

Les overlays utilisent les chaînes de classes de shadcn elles-mêmes : `animate-in`, `fade-out-0`, `zoom-in-95`, `slide-in-from-right`. Elles viennent de `tw-animate-css` sous Tailwind et de `unocss-preset-animations` sous UnoCSS. La feuille générée importe le paquet, et `configure()` le liste parmi les paquets à installer. L'adaptateur `css` n'a besoin de rien : `nebula.css` les contient déjà.

Sans le paquet, ces classes ne sont pas émises. Les overlays s'ouvrent et se ferment alors sans animation. La fermeture marche toujours : une surface qui ne s'anime pas est retirée tout de suite, et une surface dont l'animation ne se termine jamais est retirée après un délai.

Pour donner le même mouvement à une surface à vous, utilisez les chaînes de classes qu'exporte `@c9up/nebula`. La surface doit porter `data-state="open"` ou `"closed"`.

| Export | Mouvement |
|---|---|
| `zoomInOut` | Un fondu et une mise à l'échelle depuis 95 %, comme les popovers, les menus et les dialogues. |
| `fadeInOut` | Un fondu seul, comme les fonds de dialogue. |
| `slideFrom(side)` | Un fondu et un court glissement depuis `'top'`, `'right'`, `'bottom'` ou `'left'`, comme `Sheet`. |

Les trois coupent l'animation quand l'utilisateur demande moins de mouvement.

nebula a d'abord écrit ses propres keyframes, appelées par des valeurs arbitraires comme `animate-[nebula-zoom-out_120ms]`. Tailwind compile une valeur arbitraire que les keyframes existent ou non. Une application sans la feuille avait alors des overlays qui ne finissaient jamais de se fermer : ils restaient dans la page, invisibles, et prenaient les clics. Un utilitaire enregistré n'est tout simplement pas émis, donc la même erreur ne retire que l'animation.

## Voir ce qui se re-rend

Aurora peut compter ce qu'une interaction fait ré-exécuter sur une page qui utilise nebula. Il faut `@c9up/aurora` 0.1.59 ou une version plus récente. Activez le compteur en développement, avant le premier rendu de l'application :

```ts
import { countRerenders } from '@c9up/aurora'

const counter = import.meta.env.DEV ? countRerenders({ highlight: true }) : undefined
```

`highlight: true` entoure chaque élément au moment où il se re-rend. Après avoir utilisé la page, lisez les compteurs depuis la console ou le code :

| Appel | Ce qu'il renvoie |
|---|---|
| `counter.counts()` | Le nombre de ré-exécutions par type : `effect`, `memo`, `slot`, `list`, `attribute`, `property`, `setup` |
| `counter.top()` | Les éléments les plus re-rendus, du plus fréquent au moins fréquent |
| `counter.setups()` | Les fonctions de mise en place de composant les plus exécutées, par nom |

`counter.reset()` repart de zéro, ce qui permet de mesurer une seule interaction : remettez à zéro, tapez une lettre, lisez `counts()`. `counter.stop()` arrête le décompte.

`effect` compte chaque liaison ré-exécutée, qu'elle ait modifié la page ou non ; `attribute` et `property` ne comptent que les écritures réelles. Une frappe qui filtre une liste amène chaque option construite à vérifier si elle correspond encore : c'est attendu. Un `setup`, un `slot` ou une `list` pour un changement qui ne concerne qu'une ligne mérite en revanche un coup d'œil.
