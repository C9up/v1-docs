# QrCode

Un texte à scanner avec un téléphone : un lien qui ouvre une page sur le téléphone, un code qui associe un appareil. nebula calcule le code lui-même, le serveur le dessine donc aussi.

```sh
ream nebula:add qr-code
```

Molécule · `molecules/QrCode.ts` · aucune dépendance

## Utilisation

<Demo name="qr-code" />

```ts
import { QrCode } from '@c9up/nebula'

QrCode({ value: 'https://example.com', label: 'Ouvrir le site sur votre téléphone' })
```

## Exemples

### Taille

Le code fait 160 px de large par défaut. `class` le change :

```ts
QrCode({ value: url, label: 'Associer un téléphone', class: 'size-64' })
```

Un texte long donne plus de modules, chacun plus petit. Laissez-lui plus de place pour que l'appareil photo le lise.

### Une valeur qui change

```ts
QrCode({ value: () => pairingUrl(), label: 'Associer un téléphone' })
```

### Correction d'erreurs

`level` dit quelle part du code peut être cachée ou abîmée sans empêcher la lecture. Un niveau plus haut donne un code plus dense.

| Niveau | Récupère environ | Octets au plus |
|---|---|---|
| `L` | 7 % | 2953 |
| `M` | 15 % | 2331 |
| `Q` | 25 % | 1663 |
| `H` | 30 % | 1273 |

```ts
QrCode({ value: url, label: 'Associer un téléphone', level: 'Q' })
```

### Un texte trop long

La limite se compte en octets d'UTF-8 : une lettre accentuée en prend deux, un emoji quatre ou plus. Au-delà, `QrCode` lève une `QrTextTooLongError`. Vérifiez un texte venu d'un utilisateur avant de le donner au composant :

```ts
const tooLong = new TextEncoder().encode(text).length > 2331 // niveau M
```

L'erreur porte `code` (`E_NEBULA_QR_TEXT_TOO_LONG`), `length`, `limit` et `level`.

### Le dessiner soi-même

`encodeQr` donne les modules, pour un canvas, une image ou une impression :

```ts
import { encodeQr } from '@c9up/nebula'

const { size, isDark } = encodeQr('https://example.com', { level: 'M' })
isDark(0, 0) // colonne, ligne
```

`size` est le nombre de modules par côté, de 21 à 177. `isDark` vaut `false` hors du code. Laissez une marge claire de 4 modules autour de ce que vous dessinez.

### Langue

```ts
QrCode({ value: url, label: 'Associer un téléphone' })
```

Le composant n'écrit aucun mot de lui-même : `label` est le seul.

## API

### QrCode

| Prop | Type | Défaut | Description |
|---|---|---|---|
| `value` | `Reactive<string>` | — | Ce que dit le code. Obligatoire. |
| `label` | `Reactive<string>` | — | Le nom accessible : ce que fait le scan. Obligatoire. |
| `level` | `Reactive<'L' \| 'M' \| 'Q' \| 'H'>` | `'M'` | La correction d'erreurs. |
| `class` | `Reactive<string>` | — | Ajoutée aux classes, `size-40` par défaut. |

La racine porte `data-slot="qr-code"`.

### encodeQr

`encodeQr(text, { level? }): QrMatrix`, où `QrMatrix` vaut `{ size, isDark(x, y) }`. `level` vaut `'M'` par défaut.

## Couleurs

Le code est toujours noir sur blanc, avec sa marge, en thème clair, en thème sombre et en couleurs forcées. Les lecteurs de codes l'attendent ainsi : ne le recolorez pas.

## Accessibilité

Un `<svg>` avec `role="img"`, nommé par `label`. Un lecteur d'écran ne peut pas scanner le code : dites à quoi il sert dans `label` et, s'il contient un lien ou un code à saisir, proposez-le aussi en texte à côté.
