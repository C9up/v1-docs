# orbit-clipboard

`@c9up/orbit-clipboard` : le presse-papiers du système, avec les deux mêmes appels dans le navigateur et sur un téléphone. Guide : [API de l'appareil](/fr/mobile/device-apis).

## Utilisation

```ts
import { readText, writeText } from '@c9up/orbit-clipboard'

await writeText(safetyCode)
const pasted = await readText() // "" quand il ne contient pas de texte
```

## Installation

```bash
pnpm add @c9up/orbit-clipboard
```

Sur un téléphone, l'autolinking de React Native ajoute le module natif à une app construite par `ream android:*` ; il n'y a rien à câbler.

## Points d'entrée

| Import | Contenu |
|---|---|
| `@c9up/orbit-clipboard` | `writeText`, `readText` et la classe d'erreur. L'import se résout selon la plateforme : le build par défaut dans le navigateur et sur le serveur, le build `react-native` (la condition et le champ `react-native`) sur un téléphone. Les deux builds exportent les mêmes noms. |

| Plateforme | Ce que les appels atteignent |
|---|---|
| Navigateur | `navigator.clipboard`, sur une page sécurisée (https, localhost). La lecture demande l'accord de l'utilisateur. |
| Téléphone (Android) | Le TurboModule `OrbitClipboard` de l'app, au-dessus de `ClipboardManager`. Android ne laisse une app lire le presse-papiers que lorsqu'elle a le focus (10+) et prévient l'utilisateur quand elle lit ce qu'une autre app a copié (12+). |
| Serveur | Pas de presse-papiers : les deux appels rejettent avec `E_ORBIT_CLIPBOARD_UNAVAILABLE`. |

Texte brut uniquement.

## Voir aussi

- [Référence de l'API](/fr/mobile/orbit-clipboard/api)
- [API de l'appareil](/fr/mobile/device-apis)
- [Construire l'app](/fr/mobile/building)
- [orbit-secure-store](/fr/mobile/orbit-secure-store/)
