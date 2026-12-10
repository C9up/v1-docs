# orbit-audio

`@c9up/orbit-audio` : les courts bruitages qu'une app embarque, comme un ronronnement, un clic ou un carillon. On en joue un par son nom, tout de suite, avec une vitesse et un volume, plusieurs à la fois, avec les mêmes appels dans le navigateur et sur un téléphone. Guide : [API de l'appareil](/fr/mobile/device-apis).

## Utilisation

```ts
import { play, preload, stopAll } from '@c9up/orbit-audio'

await preload('sounds/purr.ogg', 'sounds/chirp.ogg') // charger et décoder maintenant
await play('sounds/purr.ogg') // se résout une fois le son lancé
await play('sounds/chirp.ogg', { rate: 1.5, volume: 0.4 })
await stopAll()
```

- **`rate`** va de 0,5 à 2 (1 par défaut). Il change la vitesse et la hauteur ensemble : à 2, le son joue deux fois plus vite et une octave plus haut.
- **`volume`** va de 0 à 1 (1 par défaut). Il s'applique en plus du volume média de l'appareil.
- **Superposition** : chaque `play` lance un nouveau son. Sur un téléphone, 8 sons au plus jouent ensemble (au-delà, le plus ancien est coupé) ; dans le navigateur, autant qu'il le permet.
- **Préchargez** les sons que l'app joue en premier. Un son pas encore chargé l'est par son premier `play`, qui démarre alors en retard.
- **Arrière-plan** : tous les sons s'arrêtent quand l'app passe en arrière-plan ou que la page est masquée.

La musique, le streaming, les boucles et le son spatialisé ne sont pas le rôle de ce paquet.

## Installation

```bash
pnpm add @c9up/orbit-audio
```

Sur un téléphone, l'autolinking de React Native ajoute le module natif à une app construite par `ream android:*` ; il n'y a rien à câbler.

## Où mettre les fichiers

Le nom d'un son est son chemin sous les fichiers embarqués de l'app (ses « assets ») : `sounds/purr.ogg`. Ce sont des segments de lettres, chiffres, `.`, `_` et `-`, séparés par `/`. Aucun segment ne commence par un point : donc pas de `..`, et pas de `/` au début.

- **Téléphone** : nommez un dossier de l'app avec la clé `mobile.assets` de `reamrc.ts`. `ream android:*` le copie dans les assets de l'APK à chaque lancement. `sounds/purr.ogg` désigne alors `assets/sounds/purr.ogg` dans l'app.

  ```ts
  // reamrc.ts
  export default { mobile: { assets: 'assets' } }
  ```

- **Navigateur** : à la racine du site, `/sounds/purr.ogg` pour `sounds/purr.ogg`, chargé depuis l'origine de la page.

## Quels formats livrer

WAV (PCM 16 bits), MP3 et OGG Vorbis jouent sur Android et dans Chromium. Livrez de l'**OGG Vorbis** pour les bruitages courts : il est léger, et les deux le décodent. Le WAV est le plus lourd ; gardez-le pour des sons de moins d'une seconde. Du mono à 44,1 kHz ou moins suffit pour un bruitage. Vérifiez un autre navigateur avant de compter dessus : un fichier qu'il ne sait pas décoder rejette avec `E_ORBIT_AUDIO_UNDECODABLE`.

## Points d'entrée

| Import | Contenu |
|---|---|
| `@c9up/orbit-audio` | `preload`, `play`, `stopAll`, le type `PlayOptions` et les classes d'erreur. L'import se résout selon la plateforme : le build `react-native` (la condition et le champ `react-native`) sur un téléphone, le build par défaut ailleurs. Les deux builds exportent les mêmes noms. |

| Plateforme | Ce que les appels atteignent |
|---|---|
| Téléphone (Android) | `SoundPool`, avec l'usage média : les sons suivent le volume média, et se taisent quand il est coupé. |
| Navigateur | Web Audio. Chaque son est téléchargé et décodé une seule fois, puis joué à travers un nœud de gain. Un navigateur coupe le son tant que l'utilisateur n'a pas touché la page (sa règle de lecture automatique) : un `play` avant cela se résout, mais le son démarre muet, ou pas du tout. Jouez un premier son depuis un appui. |
| Serveur | Pas de son : chaque appel rejette avec `E_ORBIT_AUDIO_UNAVAILABLE`. |

iOS n'est pas encore pris en charge.

## Permissions

Le paquet n'ajoute aucune permission à l'app.

## Voir aussi

- [Référence de l'API](/fr/mobile/orbit-audio/api)
- [API de l'appareil](/fr/mobile/device-apis)
- [Construire l'app](/fr/mobile/building) : `reamrc.ts` et `ream android:*`.
