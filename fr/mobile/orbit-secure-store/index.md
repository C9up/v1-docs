# orbit-secure-store

`@c9up/orbit-secure-store` : des chaînes conservées chiffrées sur le téléphone (Keystore d'Android), éventuellement derrière une vérification biométrique. Guide : [API de l'appareil](/fr/mobile/device-apis).

## Utilisation

```ts
import { biometricStatus, deleteItem, getItem, setItem } from '@c9up/orbit-secure-store'

await setItem('session', token)
const token = await getItem('session') // null quand il n'y en a pas
await deleteItem('session')

if ((await biometricStatus()).enrolled) {
  await setItem('db-key', key, { requireAuthentication: true })
  const key = await getItem('db-key', { prompt: { title: 'Déverrouiller' } })
}
```

Avec la connexion au serveur d'orbit, un jeton d'API survit au redémarrage de l'app : voir [API de l'appareil](/fr/mobile/device-apis).

## Installation

```bash
pnpm add @c9up/orbit-secure-store
```

Sur un téléphone, `ream android:*` inclut la bibliothèque Android du paquet dans l'app et enregistre son module `OrbitSecureStore` dans le registre de modules natifs d'orbit (`reamNative.android.modules` dans le `package.json` du paquet) ; il n'y a rien à câbler. `@c9up/orbit` 0.1.4 ou plus récent est une dépendance pair.

## Points d'entrée

| Import | Contenu |
|---|---|
| `@c9up/orbit-secure-store` | Les quatre appels du magasin, leurs types d'options et la classe d'erreur. L'import se résout selon la plateforme : le build `react-native` (la condition et le champ `react-native`) sur un téléphone, le build par défaut ailleurs. Les deux builds exportent les mêmes noms. |

| Plateforme | Comportement |
|---|---|
| Téléphone (Android) | Chaque valeur est un chiffré AES-256-GCM sous une clé qui ne quitte jamais le Keystore d'Android, rangé dans le répertoire sans sauvegarde de l'app. Une valeur posée avec `requireAuthentication` a sa propre clé, déverrouillée uniquement par une vérification biométrique forte, à chaque fois ; l'enrôlement d'une nouvelle biométrie l'invalide. Aucune valeur n'est journalisée. |
| Navigateur, serveur | Pas de magasin sécurisé : `setItem`, `getItem` et `deleteItem` rejettent avec `E_ORBIT_SECURE_STORE_UNAVAILABLE` (après la vérification de la clé), et `biometricStatus()` répond `{ hardware: false, enrolled: false }`. |

iOS n'est pas encore pris en charge.

## Voir aussi

- [Référence de l'API](/fr/mobile/orbit-secure-store/api)
- [API de l'appareil](/fr/mobile/device-apis)
- [orbit](/fr/mobile/orbit/) : `connectServer` prend un `tokenStore` construit sur ces appels.
- [orbit-clipboard](/fr/mobile/orbit-clipboard/)
