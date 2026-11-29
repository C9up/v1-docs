# Bubble

Un contenu conversationnel dans une bulle — le corps d'un [Message](/fr/nebula/components/message), ou une bulle seule là où un message entier serait de trop.

L'alignement est **logique** : `align: 'end'` pousse la bulle avec `ms-auto`, si bien que le même message sortant se place à droite en français et à gauche en arabe sans que l'appelant ait à savoir lequel. Un contenu long peut être tronqué derrière un bouton « Show more » ; la troncature est un `line-clamp`, qui coupe à la fin d'une ligne et ajoute lui-même les points de suspension, là où une hauteur maximale trancherait une ligne en son milieu. Les réactions sont une liste de boutons bascule avec `aria-pressed`, pas des `span` décoratifs : une réaction que l'utilisateur peut ajouter est un contrôle.

```sh
ream nebula:add bubble
```

Molécule · `molecules/Bubble.ts` · aucune dépendance

## Utilisation

<Demo name="bubble" />

```ts
import { html } from '@c9up/aurora'
import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from '@c9up/nebula'

html`<div class="flex w-full max-w-sm flex-col gap-8 py-12">
  ${Bubble({ align: 'end', children: 'Salut ! Quoi de neuf ?' })}
  ${BubbleGroup({
    children: html`
      ${Bubble({ variant: 'muted', children: 'Salut ! Vous voulez voir des bulles de chat ?' })}
      ${Bubble({
        variant: 'muted',
        composed: true,
        children: html`
          ${BubbleContent({
            children: say(
              lang,
              'I can group messages, switch sides, and keep the whole thread easy to scan.',
              'Je regroupe les messages, je change de côté et le fil reste facile à parcourir.',
            ),
          })}
          ${BubbleReactions({ label: 'Réaction : pouce levé', children: html`<span>👍</span>` })}
        `,
      })}
    `,
  })}
  ${Bubble({ align: 'end', children: 'Allez. Montrez-moi votre meilleure démo.' })}
  ${Bubble({
    variant: 'muted',
    composed: true,
    children: html`
      ${BubbleContent({
        children: say(
          lang,
          'Yes. You are reading a demo that is demoing itself. Very meta. Very on-brand.',
          'Oui. Vous lisez une démo qui se démontre elle-même. Très méta. Très dans le ton.',
        ),
      })}
      ${BubbleReactions({
        label: 'Réactions : pouce levé, feu, yeux et 2 autres',
        children: html`<span>👍</span><span>🔥</span><span>👀</span><span>+2</span>`,
      })}
    `,
  })}
</div>`
```

## Exemples

### Variantes et côtés

```ts
Bubble({ children: 'Son message' })                                     // default, start
Bubble({ variant: 'accent', align: 'end', children: 'Votre message' })
Bubble({ variant: 'outline', children: 'Un message cité' })
Bubble({ variant: 'ghost', children: 'Texte brut, sans bulle' })
```

`ghost` retire le fond et le remplissage horizontal : le texte s'aligne sur ce qui est au-dessus, comme se lit la longue réponse d'un assistant dans une discussion.

### Contenu long

```ts
Bubble({
  collapsible: true,
  collapsedLines: 4,
  children: longReply,
})
```

La bulle affiche `collapsedLines` lignes (6 par défaut) et un bouton « Show more » dessous ; une fois dépliée, le bouton dit « Show less ». Les libellés sont des props :

```ts
Bubble({
  collapsible: true,
  expandLabel: 'Lire la suite',
  collapseLabel: 'Réduire',
  children: longReply,
})
```

La classe de troncature est construite à l'exécution — `line-clamp-[${collapsedLines}]` — et l'analyseur de Tailwind ne la voit donc jamais dans le source. Écrivez une fois la classe que vous utilisez dans un fichier que votre build analyse (`line-clamp-[6]` pour la valeur par défaut), sinon le contenu n'est pas tronqué du tout.

### Réactions

```ts
Bubble({
  children: 'Déployé en production.',
  reactions: [
    { emoji: '🎉', count: 3, active: true, onToggle: () => toggle('🎉') },
    { emoji: '👀', count: 1, onToggle: () => toggle('👀') },
  ],
})
```

`reactions` est lu à la construction : l'`active` et le `count` d'une réaction sont dessinés une fois. Pour les suivre, construisez la bulle dans un accesseur, qui la redessine quand ils changent :

```ts
import { html } from '@c9up/aurora'

html`${() => Bubble({ children: 'Déployé en production.', reactions: reactionsFor(messageId) })}`
```

Cela redessine toute la bulle, état de dépliage compris.

### Suivre un état

`variant`, `align` et `class` prennent des accesseurs :

```ts
Bubble({
  variant: () => (selected() ? 'outline' : 'default'),
  children: 'Choisissez-moi',
})
```

## API

### Bubble

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le contenu, dans une boîte que la bulle ajoute. Avec `composed`, les parties. |
| `composed` | `boolean` | `false` | Les enfants sont les parties de la bulle — un `BubbleContent` et, s'il y a lieu, un `BubbleReactions` — comme shadcn les écrit, et aucune boîte n'est ajoutée. `reactions` et `collapsible` ne font alors rien. |
| `variant` | `Reactive<'default' \| 'secondary' \| 'muted' \| 'tinted' \| 'outline' \| 'ghost' \| 'destructive' \| 'accent'>` | `'default'` | L'allure. `default` prend la couleur primaire ; `accent` est son ancien nom. Écrite dans `data-variant`. |
| `align` | `Reactive<'start' \| 'end'>` | `'start'` | Le côté, dans le sens d'écriture. Écrit dans `data-align` ; il agit dans une colonne flex, comme un `BubbleGroup` ou un `Message`. |
| `reactions` | `readonly BubbleReaction[]` | — | Des boutons bascule dans une pastille, sur un coin de la bulle. Lu à la construction. |
| `reactionsSide` | `'top' \| 'bottom'` | `'bottom'` | Le bord que chevauche la pastille des réactions. |
| `reactionsAlign` | `'start' \| 'end'` | `'end'` | Le coin où se place la pastille des réactions. |
| `collapsible` | `boolean` | `false` | Tronque un contenu long derrière un bouton. |
| `collapsedLines` | `number` | `6` | Lignes affichées une fois replié, de 1 à 12. Une valeur hors de cet intervalle y est ramenée. |
| `expandLabel` | `string` | `'Show more'` | Le texte du bouton une fois replié. |
| `collapseLabel` | `string` | `'Show less'` | Le texte du bouton une fois déplié. |
| `class` | `Reactive<string>` | — | Fusionnée en dernier : une utilitaire en conflit l'emporte. |

### BubbleReaction

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `emoji` | `string` | — | La réaction. |
| `count` | `number` | — | Combien de personnes ont réagi. Masqué s'il est absent. |
| `active` | `boolean` | `false` | L'utilisateur courant a réagi avec celle-ci. Pose `aria-pressed`. |
| `onToggle` | `() => void` | — | Appelé au clic. |

### BubbleGroup, BubbleContent, BubbleReactions

Les parties, pour une bulle composée à la main. `BubbleGroup` empile des bulles en colonne. `BubbleContent` est la boîte qui porte la couleur. `BubbleReactions` est la pastille fixée à un coin ; elle prend `side` et `align`, comme `reactionsSide` et `reactionsAlign` plus haut, et `label` : une pastille qui ne fait que montrer des réactions devient alors une seule image (`role="img"`) nommée par lui, comme « Réactions : pouce levé ». Elles vont dans une `Bubble` avec `composed: true`, comme dans la démo. Chacune prend `children?: Slot` et `class?: Reactive<string>`. `bubbleContentClasses` et `bubbleReactionsVariants({ side?, align?, class? })` sont leurs listes de classes.

### bubbleVariants

`bubbleVariants({ variant?, align?, class? }): string` — la liste de classes que porte une `Bubble`, pour un élément à vous en forme de bulle.

## Accessibilité

Le bouton de dépliage est un `<button>` natif avec `aria-expanded`. Chaque réaction est un `<button>` dans un `<ul>`, avec `aria-pressed` qui dit si l'utilisateur courant a réagi, et un `aria-label` fait de l'emoji et du nombre — `"🎉, 3"` — à la place de son contenu visible. Tous s'activent avec <kbd>Entrée</kbd> et <kbd>Espace</kbd> ; la bulle ne gère aucune touche elle-même.

Les textes du bouton sont intégrés : `expandLabel` remplace `"Show more"` et `collapseLabel` remplace `"Show less"` — voir [langues](/fr/nebula/languages).
