# Accordion

Une pile de sections, chacune un en-tête qui montre ou cache le panneau placé dessous. Une seule section ouverte à la fois par défaut, plusieurs avec `type: 'multiple'`.

Choisir une section, c'est fermer les autres : l'accordéon doit donc connaître toutes ses sections à la fois. Le groupe détient l'ensemble des valeurs ouvertes et chaque élément demande s'il en fait partie — c'est ce que porte le contexte, et la raison pour laquelle les éléments sont construits dans le `() =>` de l'accordéon. Chaque élément fournit à son tour un contexte à lui, si bien que son déclencheur et son panneau partagent leurs ids sans qu'on répète la valeur sur chacun.

Un panneau fermé porte `hidden`, que le serveur écrit aussi : il n'est ni peint, ni tabulable, ni lu. Il s'ouvre et se ferme avec les animations `accordion-down` et `accordion-up` de shadcn : avant chaque mouvement, le panneau mesure sa hauteur et pose `--radix-accordion-content-height` par le CSSOM, qu'une CSP stricte autorise, et il reste affiché jusqu'à la fin de l'animation de fermeture.

```sh
ream nebula:add accordion
```

Molécule · `molecules/Accordion.ts` · aucune dépendance

## Utilisation

<Demo name="accordion" />

```ts
import { html } from '@c9up/aurora'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@c9up/nebula'

const questions = [
  {
    value: 'shipping',
    question: 'Quelles sont vos options de livraison ?',
    answer: say(
      lang,
      'We offer standard (5-7 days), express (2-3 days), and overnight shipping. Free shipping on international orders.',
      'Nous proposons la livraison standard (5 à 7 jours), express (2 à 3 jours) et en 24 h. Livraison offerte à l’international.',
    ),
  },
  {
    value: 'returns',
    question: 'Quelle est votre politique de retour ?',
    answer: say(
      lang,
      'Returns accepted within 30 days. Items must be unused and in original packaging. Refunds processed within 5-7 business days.',
      'Retours acceptés sous 30 jours. Les articles doivent être neufs et dans leur emballage d’origine. Remboursement sous 5 à 7 jours ouvrables.',
    ),
  },
  {
    value: 'support',
    question: 'Comment joindre le service client ?',
    answer: say(
      lang,
      'Reach us via email, live chat, or phone. We respond within 24 hours during business days.',
      'Écrivez-nous par e-mail, par chat ou par téléphone. Nous répondons sous 24 h les jours ouvrables.',
    ),
  },
]

Accordion({
  type: 'single',
  collapsible: true,
  defaultValue: 'shipping',
  class: 'max-w-lg',
  children: () =>
    questions.map((entry) =>
      AccordionItem({
        value: entry.value,
        children: () => html`
          ${AccordionTrigger({ children: entry.question })}
          ${AccordionContent({ children: entry.answer })}
        `,
      }),
    ),
})
```

`Accordion` comme `AccordionItem` prennent leurs enfants en `() =>` : chacun fournit un contexte que ses pièces lisent — voir [composition](/fr/nebula/composition).

## Exemples

### Depuis des données

`faqs` est un signal. Le thunk ne s'exécute qu'une fois : la liste va donc dans un accesseur à l'intérieur, si bien qu'une question ajoutée plus tard reçoit sa section, et les éléments construits là atteignent quand même l'accordéon — voir [composition](/fr/nebula/composition).

```ts
Accordion({
  children: () => html`${() =>
    faqs().map((faq) =>
      AccordionItem({
        value: faq.id,
        children: () => html`
          ${AccordionTrigger({ children: faq.question })}
          ${AccordionContent({ children: faq.answer })}
        `,
      }),
    )}`,
})
```

`value` est la clé de la section dans l'ensemble ouvert : gardez-la stable, un id plutôt qu'une position.

### Plusieurs ouvertes à la fois

```ts
Accordion({
  type: 'multiple',
  defaultValue: ['shipping', 'returns'],
  onValueChange: (open) => rememberOpen(open),
  children: () => html`
    ${AccordionItem({ value: 'shipping', children: () => html`
      ${AccordionTrigger({ children: 'Livraison' })}
      ${AccordionContent({ children: 'De deux à quatre jours ouvrés.' })}
    ` })}
    ${AccordionItem({ value: 'returns', children: () => html`
      ${AccordionTrigger({ children: 'Retours' })}
      ${AccordionContent({ children: "Trente jours, dans l'emballage d'origine." })}
    ` })}
  `,
})
```

En mode `multiple`, chaque section s'ouvre et se ferme seule. `onValueChange` reçoit l'ensemble ouvert complet après chaque changement, dans les deux modes — `[]` quand tout est fermé.

### Tout refermer

Un accordéon simple garde ouverte sa section ouverte : un clic sur cet en-tête ne change rien, et l'en-tête l'indique avec `aria-disabled="true"`. `collapsible: true` permet de la refermer, sans laisser aucune section ouverte :

```ts
Accordion({
  collapsible: true,
  defaultValue: 'plan',
  children: () => html`
    ${AccordionItem({ value: 'plan', children: () => html`
      ${AccordionTrigger({ children: 'Formule' })}
      ${AccordionContent({ children: 'Pro, facturée à l’année.' })}
    ` })}
    ${AccordionItem({ value: 'billing', children: () => html`
      ${AccordionTrigger({ children: 'Facturation' })}
      ${AccordionContent({ children: 'Prochaine facture le 1er mars.' })}
    ` })}
  `,
})
```

`collapsible` ne compte qu'en mode `'single'` : en mode `'multiple'`, chaque section se referme seule.

### Contrôlé

Passez `value` et l'application détient l'ensemble ouvert ; un clic demande un changement par `onValueChange`. Un signal qui tient une chaîne suffit pour un accordéon simple :

```ts
import { signal } from '@c9up/aurora'

const open = signal('plan')

Accordion({
  value: open,
  onValueChange: (next) => open(next[0] ?? ''),
  children: () => html`…`,
})
```

`value` l'emporte à chaque lecture tant qu'elle se lit comme autre chose que `undefined`.

### Une section désactivée

```ts
Accordion({
  children: () => html`
    ${AccordionItem({ value: 'profile', children: () => html`
      ${AccordionTrigger({ children: 'Profil' })}
      ${AccordionContent({ children: 'Nom, photo et biographie.' })}
    ` })}
    ${AccordionItem({ value: 'export', disabled: true, children: () => html`
      ${AccordionTrigger({ children: 'Export (formule Pro)' })}
      ${AccordionContent({ children: 'Exports CSV et JSON.' })}
    ` })}
  `,
})
```

L'en-tête reste visible, atténué ; il ne se clique pas et les flèches passent par-dessus.

## API

### Accordion

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Parts` | — | Les `AccordionItem`, construits en `() =>`. |
| `type` | `'single' \| 'multiple'` | `'single'` | `'single'` ferme la section ouverte quand une autre s'ouvre. Lu une fois, à la construction. |
| `defaultValue` | `string \| readonly string[]` | — | Ouvert au premier rendu : une valeur, ou plusieurs avec `'multiple'`. Sans lui, rien n'est ouvert. |
| `value` | `Reactive<string \| readonly string[] \| undefined>` | — | La ou les sections ouvertes, en contrôlé. L'emporte sur l'état de l'accordéon tant qu'elle se lit comme définie. |
| `collapsible` | `boolean` | `false` | En mode `'single'`, si la section ouverte peut se refermer et n'en laisser aucune ouverte. |
| `disabled` | `Reactive<boolean>` | `false` | Désactive toutes les sections. |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | Les flèches qui passent d'un en-tête à l'autre. |
| `onValueChange` | `(open: readonly string[]) => void` | — | L'ensemble ouvert après chaque changement, contrôlé ou non. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de la racine. |

### AccordionItem

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `value` | `string` | — | La clé stable de la section, dans l'ensemble ouvert et dans ses ids ARIA. |
| `disabled` | `boolean` | `false` | Désactive l'en-tête. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes de l'élément. |
| `children` | `Parts` | — | `AccordionTrigger` et `AccordionContent`, construits en `() =>`. |

### AccordionTrigger

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le texte de l'en-tête. Un chevron est ajouté après lui et pivote quand la section s'ouvre. |
| `class` | `Reactive<string>` | — | Fusionnée dans les classes du bouton. |

### AccordionContent

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `children` | `Slot` | — | Le contenu du panneau. |
| `class` | `Reactive<string>` | — | Fusionnée dans la boîte intérieure qui tient le contenu (`pt-0 pb-2.5`), pas dans le panneau animé. |

## Accessibilité

Chaque en-tête est un `<button>` dans un `<h3>`, avec `aria-expanded` et `aria-controls` qui pointe vers son panneau ; le panneau est `role="region"`, avec `aria-labelledby` qui pointe en retour vers l'en-tête. Un panneau fermé est `hidden` : hors de l'ordre de tabulation et de l'arbre d'accessibilité. L'animation est supprimée sous `prefers-reduced-motion`. L'en-tête ouvert d'un accordéon simple qui ne peut pas se refermer porte `aria-disabled="true"`. `data-state="open"` ou `"closed"` et `data-orientation` sont posés sur l'élément, l'en-tête et le panneau, pour le style.

Chaque en-tête est un arrêt de tabulation, comme dans Radix, et les flèches circulent aussi entre eux :

| Touche | Action |
|---|---|
| <kbd>Tab</kbd> | En-tête suivant, puis sortie de l'accordéon. |
| <kbd>Enter</kbd> / <kbd>Space</kbd> | Ouvre ou ferme la section. |
| <kbd>ArrowDown</kbd> | En-tête suivant, en revenant du dernier au premier. Avec `orientation: 'horizontal'`, <kbd>ArrowRight</kbd>, inversée en écriture de droite à gauche. |
| <kbd>ArrowUp</kbd> | En-tête précédent, en revenant du premier au dernier. Avec `orientation: 'horizontal'`, <kbd>ArrowLeft</kbd>. |
| <kbd>Home</kbd> | Premier en-tête. |
| <kbd>End</kbd> | Dernier en-tête. |

Les en-têtes désactivés sont sautés.
