# InlineCitation

Une source posée dans la phrase qu'elle appuie. C'est un petit bouton qui porte le nom de l'hôte de la source. Quand le pointeur s'y pose, ou quand il prend le focus, une carte s'ouvre : le titre de la source, ce qu'elle dit, et un lien vers elle.

La carte est une [HoverCard](/fr/nebula/components/hover-card), le bouton un [Button](/fr/nebula/components/button) en variante `secondary` et en taille `xs`. Pour lister les sources après la réponse, utilisez plutôt [Sources](/fr/nebula/components/sources).

Comme dans Sources, seule une URL `http:` ou `https:` devient un lien.

```sh
ream nebula:add inline-citation
```

Organisme · `organisms/InlineCitation.ts` · [HoverCard](/fr/nebula/components/hover-card), [Button](/fr/nebula/components/button), [Sources](/fr/nebula/components/sources)

## Utilisation

<Demo name="inline-citation" :min-height="420" />

```ts
import { html, type TemplateResult } from '@c9up/aurora'
import {
  InlineCitationCard,
  InlineCitationCardBody,
  InlineCitationCardTrigger,
  InlineCitationSource,
} from '@c9up/nebula'

const sources = {
  streaming: {
    url: 'https://nextjs.org/docs/app/getting-started/linking-and-navigating#streaming',
    title: 'Linking and Navigating',
    description: 'Comment l’App Router envoie une route au navigateur par morceaux.',
  },
  suspense: {
    url: 'https://react.dev/reference/react/Suspense',
    title: '<Suspense>',
    description: 'Affiche un contenu de repli jusqu’à ce que ses enfants soient chargés.',
  },
  serverComponents: {
    url: 'https://react.dev/reference/rsc/server-components',
    title: 'Server Components',
    description: 'Des composants rendus à l’avance, sur le serveur.',
  },
  loading: {
    url: 'https://nextjs.org/docs/app/api-reference/file-conventions/loading',
    title: 'loading.js',
    description: 'Affiche tout de suite un état de chargement pour un segment de route.',
  },
  chunked: {
    url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Transfer-Encoding',
    title: 'Transfer-Encoding',
    description: 'Envoie une réponse en une suite de morceaux.',
  },
}

const cite = (source: { url: string; title: string; description: string }): TemplateResult =>
  InlineCitationCard({
    children: () => html`
      ${InlineCitationCardTrigger({ sources: [source.url] })}
      ${InlineCitationCardBody({
        children: InlineCitationSource({
          title: source.title,
          description: source.description,
          url: source.url,
          newTabLabel: ' (s’ouvre dans un nouvel onglet)',
        }),
      })}
    `,
  })

html`<div class="mx-auto flex max-w-sm flex-col gap-3 py-6 text-sm leading-relaxed">
  <p>
    Next.js envoie une route par morceaux : la page s’affiche avant la fin de chaque requête.
    ${cite(sources.streaming)}
  </p>
  <p>
    Entourez une partie lente de la page d’une frontière Suspense : React envoie d’abord le contenu de repli. Quand les
    données arrivent, le HTML final suit dans la même réponse et remplace le repli, sans nouvelle requête du navigateur.
    ${cite(sources.suspense)}
    Les Server Components aident ici, car leur code n’est jamais envoyé au navigateur.
    ${cite(sources.serverComponents)}
  </p>
  <p>
    Un fichier loading.tsx fait de même pour tout un segment de route.
    ${cite(sources.loading)}
    Tout passe par l’encodage de transfert par morceaux : il n’y a rien de plus à configurer.
    ${cite(sources.chunked)}
  </p>
</div>`
```

`InlineCitationCard` s'écrit dans `() =>` : le déclencheur et le corps lisent la carte dans son contexte — voir [composition](/fr/nebula/composition).

## Exemples

### Plusieurs sources derrière une citation

Avec trois URL, le déclencheur affiche « react.dev +2 ». Les parties du carrousel montrent une source à la fois, avec des boutons précédent et suivant et un index « n/m » :

```ts
InlineCitationCard({
  children: () => html`
    ${InlineCitationCardTrigger({ sources: cited.map((source) => source.url) })}
    ${InlineCitationCardBody({
      class: 'w-80 gap-0 p-0',
      children: InlineCitationCarousel({
        label: 'Sources',
        children: () => html`
          ${InlineCitationCarouselHeader({
            children: html`
              ${InlineCitationCarouselPrev({ label: 'Précédente' })}
              ${InlineCitationCarouselNext({ label: 'Suivante' })}
              ${InlineCitationCarouselIndex({})}
            `,
          })}
          ${InlineCitationCarouselContent({
            children: cited.map((source) =>
              InlineCitationCarouselItem({
                label: (position, count) => `${position} sur ${count}`,
                children: InlineCitationSource(source),
              }),
            ),
          })}
        `,
      }),
    })}
  `,
})
```

### Le texte cité

`InlineCitation` contient la phrase et sa citation ; `InlineCitationText` s'éclaire quand le pointeur est sur l'une ou l'autre. `InlineCitationQuote` cite la source dans la carte :

```ts
InlineCitation({
  children: html`
    ${InlineCitationText({ children: 'L’App Router envoie une route par morceaux.' })}
    ${InlineCitationCard({ children: () => html`…` })}
  `,
})
```

## API

### InlineCitationCard

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `open` | `Reactive<boolean>` | — | État contrôlé. |
| `onOpenChange` | `(open: boolean) => void` | — | Appelé à chaque changement. |
| `defaultOpen` | `boolean` | `false` | État de départ, hors contrôle. |
| `openDelay` | `number` | `10` | Millisecondes avant l'ouverture. |
| `closeDelay` | `number` | `100` | Millisecondes avant la fermeture, une fois le pointeur sorti. |
| `children` | `Parts` | — | Le déclencheur et le corps, construits dans `() =>`. |

### InlineCitationCardTrigger

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `sources` | `Reactive<readonly string[]>` | `[]` | Les URL citées. Le libellé est l'hôte de la première, puis « +N » pour les autres ; « unknown » sans URL web. |
| `children` | `Slot` | — | Remplace le libellé. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du bouton. |

### InlineCitationCardBody

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le contenu de la carte. Lu une fois, quand la carte est construite. |
| `class` | `Reactive<string>` | — | Fusionnée avec `flex w-64 flex-col gap-1`. |

### InlineCitationSource

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `title` | `Reactive<string \| undefined>` | — | Le nom de la source. |
| `description` | `Reactive<string \| undefined>` | — | Ce qu'elle dit. |
| `url` | `Reactive<string \| undefined>` | — | La page. Son hôte est le texte du lien. Seule une URL `http:` ou `https:` devient un lien. |
| `newTabLabel` | `string` | `" (opens in a new tab)"` | Lu après le lien par un lecteur d'écran. |
| `children` | `Slot` | — | Après la description, avant le lien. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la boîte. |

### InlineCitationCarousel

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | `"Sources"` | Le nom du carrousel pour un lecteur d'écran. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la région. |
| `children` | `Parts` | — | L'en-tête et le contenu, construits dans `() =>`. |

### InlineCitationCarouselItem

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `label` | `(position: number, count: number) => string` | `"2 of 6"` | Le nom de la diapositive. |
| `children` | `Slot` | — | Une source. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la diapositive. |

### InlineCitationCarouselPrev, InlineCitationCarouselNext

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `label` | `string` | `"Previous"` / `"Next"` | Le nom du bouton. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes du bouton. |

### InlineCitationCarouselIndex

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | `"2/6"` | Remplace l'index. |
| `class` | `Reactive<string>` | — | Fusionnée avec les classes de la boîte. |

`InlineCitation`, `InlineCitationText`, `InlineCitationQuote`, `InlineCitationCarouselContent` et `InlineCitationCarouselHeader` prennent `children` et `class`.

## Accessibilité

Le déclencheur est un vrai bouton : le clavier l'atteint, et le focus ouvre la carte comme le pointeur. La carte est `role="dialog"`, nommée par le déclencheur. Comme pour toute [HoverCard](/fr/nebula/components/hover-card), une fois la carte ouverte, <kbd>Tab</kbd> depuis le bouton entre dans la carte et atteint le lien de la source. <kbd>Tab</kbd> après le dernier contrôle de la carte continue vers la suite de la phrase, et <kbd>Échap</kbd> ferme la carte et revient au bouton.

Dans le carrousel, le conteneur est une `region` avec `aria-roledescription="carousel"`. Chaque source est un `group` nommé « 2 of 6 », et les sources cachées sont `hidden` : <kbd>Tab</kbd> dans la carte ne rencontre que la source affichée. L'index est une région live polie : chaque pas est annoncé. Quand un pas atteint une extrémité et désactive le bouton qui l'a fait, le focus passe au premier bouton utilisable du carrousel : la carte le garde.

| Touche | Action |
|---|---|
| <kbd>Tab</kbd> | Depuis le bouton, carte ouverte : entre dans la carte. Depuis le dernier contrôle de la carte : continue après le bouton. |
| <kbd>Maj</kbd>+<kbd>Tab</kbd> | Depuis le premier contrôle de la carte : revient au bouton. |
| <kbd>Échap</kbd> | Ferme la carte et revient au bouton. |
| <kbd>←</kbd> / <kbd>→</kbd> | Dans le carrousel, montre la source précédente ou suivante. |
