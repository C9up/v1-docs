# Shimmer

Une ligne de texte sur laquelle passe une bande de lumière : le modèle travaille, et voici ce qu'il fait. « Réflexion », « Recherche sur le web », « Rédaction de la réponse ». À utiliser quand l'attente a des mots ; quand elle n'en a pas, un [Spinner](/fr/nebula/components/spinner) dit que quelque chose charge.

Le texte est écrit une fois, en texte simple. Seule la lumière bouge : la bande est un dégradé découpé dans les lettres, animé par l'utilitaire `shimmer` de `nebula.css`. Les lignes de [Task](/fr/nebula/components/task), de [Plan](/fr/nebula/components/plan) et de [Chain of Thought](/fr/nebula/components/chain-of-thought) scintillent avec le même utilitaire pendant qu'elles tournent.

Les props suivent les AI Elements de Vercel (licence Apache 2.0). Vercel avait aussi un `Loader`, un pictogramme qui tourne ; il l'a retiré au profit du spinner de shadcn, et nebula n'en a donc pas : utilisez le [Spinner](/fr/nebula/components/spinner).

```sh
ream nebula:add shimmer
```

Atome · `atoms/Shimmer.ts` · aucune dépendance

## Utilisation

<Demo name="shimmer" :min-height="240" />

```ts
import { html } from '@c9up/aurora'
import { Shimmer } from '@c9up/nebula'

html`<div class="flex min-h-48 w-full max-w-sm flex-col justify-center gap-6 py-6">
  ${Shimmer({ children: 'Réflexion sur votre question...' })}
  ${Shimmer({
    as: 'span',
    duration: 3,
    class: 'text-2xl font-semibold',
    children: 'Création de votre itinéraire',
  })}
</div>`
```

## Exemples

### Vitesse et largeur de la lumière

`duration` est la durée d'un passage, en secondes. `spread` est la largeur de la bande, en pixels par caractère du texte : un long texte reçoit une large bande, comme chez Vercel.

```ts
Shimmer({ duration: 1, spread: 4, children: 'Recherche sur le web' })
```

### Pendant qu'une étape tourne

Montrez le scintillement pendant que le modèle travaille, puis le texte simple une fois l'étape finie :

```ts
html`${() =>
  searching()
    ? Shimmer({ children: 'Recherche sur le web' })
    : html`<p class="text-muted-foreground">Recherche terminée</p>`}`
```

## API

### Shimmer

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Reactive<string>` | — | Le texte. |
| `as` | `"p" \| "span" \| "div"` | `"p"` | L'élément. |
| `duration` | `Reactive<number>` | `2` | Un passage de la lumière, en secondes. |
| `spread` | `Reactive<number>` | `2` | La largeur de la bande, en pixels par caractère. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du texte. |

La durée et la largeur sont des propriétés personnalisées posées une fois le script lancé. Avant, le HTML du serveur scintille avec les valeurs par défaut de la feuille de style (2 s, une bande de trois caractères plus 40px).

## Accessibilité

Le texte est un texte simple, lu une fois comme les autres : pas de région live, donc la lumière qui passe dessus n'est pas annoncée à chaque passage. Pour faire annoncer un changement d'étape, placez le scintillement dans votre propre région polie, ou dites-le dans un statut.

La lumière s'arrête pour les personnes qui ont demandé à leur système de réduire les animations (`motion-reduce:shimmer-none`) : le texte reste, dans une couleur atténuée unie.
