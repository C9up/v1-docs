# Direction

Fixe le sens de lecture d'une partie de la page, et indique à un script dans quel sens cette partie se lit. Les composants de nebula suivent déjà le sens que leur donne la page : `<html dir="rtl">`, un attribut `dir` sur un panneau, une feuille de style qui règle `direction`. Tabs, Toolbar et Accordion inversent leurs flèches gauche et droite, et les surfaces flottantes s'ouvrent du côté symétrique. `DirectionProvider` permet de le dire depuis un arbre de composants.

```sh
ream nebula:add direction
```

Atome · `atoms/Direction.ts` · aucune dépendance

## Utilisation

```ts
import { DirectionProvider } from '@c9up/nebula'

DirectionProvider({ direction: 'rtl', children: page })
```

Il écrit `dir="rtl"` sur une enveloppe qui n'ajoute aucune boîte (`display: contents`). À partir de là, la page se lit de droite à gauche, pour les composants de nebula comme pour les contrôles natifs du navigateur.

## Exemples

### Suivre la langue

`direction` accepte un signal : un sélecteur de langue retourne la page sans rechargement.

```ts
import { signal } from '@c9up/aurora'
import { DirectionProvider } from '@c9up/nebula'

const direction = signal<'ltr' | 'rtl'>('ltr')

DirectionProvider({ direction, children: page })

direction('rtl')
```

Pour tout le document, posez plutôt `dir` sur `<html>` : rien n'a besoin d'être enveloppé.

### Lire le sens

```ts
import { useDirection } from '@c9up/nebula'

useDirection()        // celui du document : 'ltr' ou 'rtl'
useDirection(element) // le sens dans lequel cet élément est disposé
```

Il lit la propriété `direction` calculée : la réponse est la même, que le sens vienne d'un provider, d'un attribut ou d'une feuille de style. Côté serveur, où rien n'est mis en page, il répond `'ltr'`.

## Différence avec shadcn

shadcn réexporte le provider de Radix ou de Base UI, qui transporte le sens dans un contexte React. Ce contexte ferait une seconde réponse à côté du `dir` de la page, et les deux peuvent diverger. Le provider de nebula écrit l'attribut : le provider, l'inversion faite par le navigateur et les flèches de nebula lisent une seule réponse. Pour la même raison, `useDirection` prend l'élément à interroger au lieu de lire un contexte.

## API

### DirectionProvider

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `direction` | `Reactive<'ltr' \| 'rtl'>` | `'ltr'` | Le sens de tout ce qui est à l'intérieur. Un signal suit un sélecteur de langue. |
| `dir` | `Reactive<'ltr' \| 'rtl'>` | — | Le nom Radix de `direction`. `direction` l'emporte si les deux sont donnés. |
| `children` | `Slot` | — | La partie de la page qui se lit dans ce sens. |

### useDirection

`useDirection(element?: Element | null): 'ltr' | 'rtl'`. Le sens dans lequel `element` est disposé, ou celui du document sans argument.

## Accessibilité

`dir` est ce qu'un lecteur d'écran et le navigateur utilisent pour ordonner et inverser le texte : c'est donc l'attribut, et non une classe, qui porte le sens. Ajoutez `lang` pour la langue elle-même : le sens ne dit pas quelle langue est parlée.
