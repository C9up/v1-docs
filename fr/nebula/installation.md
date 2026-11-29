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

`language` est l'autre option : `'js'` ou `'ts'`, ce que `ream nebula:add` copie quand le dossier des composants ne contient ni l'un ni l'autre. Voir [Posséder la source](/fr/nebula/owning-the-source).

| Adaptateur | Ce qu'il fait | Ce que vous installez |
|---|---|---|
| `tailwind` | Tailwind v4, configuré en CSS. Ce que shadcn vise lui-même. | `tailwindcss @tailwindcss/cli tw-animate-css` |
| `unocss` | `presetWind4` — même syntaxe de classes, sans PostCSS, plus rapide. | `unocss @unocss/cli unocss-preset-animations` |
| `css` | Rien. nebula livre une feuille précompilée. | — |

Les trois consomment les mêmes noms de classes, ce qui permet à un seul jeu de composants de les servir tous. Voir aussi la page [Tailwind CSS](/fr/guides/frontend/tailwind).

Ces classes sont celles du style **radix-nova** de shadcn, celui que montre son site. Elles demandent quelques éléments en plus des utilitaires de Tailwind : les variantes `data-open:` et suivantes, l'échelle de rayons jusqu'à `rounded-4xl`, une police de titre `font-heading` (définissez `--heading-font` pour la changer) et les utilitaires de shadcn `no-scrollbar`, `scroll-fade-*` et `shimmer`. Les adaptateurs `tailwind` et `css` fournissent tout cela. Avec `unocss`, les utilitaires et les keyframes propres à shadcn sont sans effet : une barre de défilement reste visible là où elle serait masquée, un bord ne s'estompe pas, un emplacement de chargement ne scintille pas, et `Accordion` s'ouvre et se ferme sans animer sa hauteur.

**La limite de l'adaptateur `css`, dite franchement.** `nebula.css` est compilé au moment de la release et couvre les composants tels que publiés. Modifiez un composant copié pour y ajouter une utilitaire que nebula n'a jamais employée et rien ne l'émet : la classe ne fait silencieusement rien. Prenez-le quand vous prenez les composants tels quels ; prenez `tailwind` ou `unocss` quand vous comptez les retoucher.

Un moteur CSS au modèle d'écriture différent — les recettes de Panda, StyleX — ne peut pas passer derrière cette interface : il demanderait une seconde version de chaque composant.

## Aucune dépendance à l'exécution

Les composants radix-nova de shadcn s'appuient sur Radix, `class-variance-authority`, `lucide-react`, `cmdk`, `sonner`, `vaul`, `embla-carousel-react`, `input-otp`, `react-resizable-panels`, `recharts`, `react-day-picker`, Base UI et `@shadcn/react`. Ce sont des bibliothèques React. Les composants de nebula n'en importent aucune : un composant copié avec `ream nebula:add` n'a besoin que d'Aurora.

Le paquet lui-même dépend de `@c9up/flare`, pour les erreurs que lèvent la CLI et `configure()`. Les composants copiés ne l'importent jamais.

| Ce que shadcn installe | Ce que nebula fait |
|---|---|
| `clsx` + `tailwind-merge` | `cn`, déjà écrit à la main dans [Aurora](/fr/guides/frontend/aurora/) |
| `class-variance-authority` | `lib/cva.ts`, réimplémenté, et il passe son résultat dans `cn` |
| Radix UI | `primitives/` — piège à focus, couches renvoyables, focus itinérant, saisie au clavier, présence, portails |
| Le placement de Radix (Floating UI) | `primitives/floating.ts` — décalage, retournement, glissement, flèche, hauteur disponible |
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

nebula a d'abord écrit ses propres keyframes, appelées par des valeurs arbitraires comme `animate-[nebula-zoom-out_120ms]`. Tailwind compile une valeur arbitraire que les keyframes existent ou non. Une application sans la feuille avait alors des overlays qui ne finissaient jamais de se fermer : ils restaient dans la page, invisibles, et prenaient les clics. Un utilitaire enregistré n'est tout simplement pas émis, donc la même erreur ne retire que l'animation.
