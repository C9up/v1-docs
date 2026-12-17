# orbit-camera

`@c9up/orbit-camera` : prendre une photo ou choisir des images dans la galerie, puis les envoyer, avec les mêmes appels dans le navigateur et sur un téléphone. Guide : [API de l'appareil](/fr/mobile/device-apis).

## Utilisation

```ts
import { appendPicture, discardPicture, pickImages, takePhoto } from '@c9up/orbit-camera'

const photo = await takePhoto({ maxWidth: 1600, maxHeight: 1600, quality: 0.85 })
if (photo !== null) {
  const form = new FormData()
  appendPicture(form, 'photo', photo)
  await server.fetch('/photos', { method: 'POST', body: form })
  await discardPicture(photo) // le fichier ne sert plus
}

const pictures = await pickImages({ limit: 5, maxWidth: 2048 }) // [] quand l'utilisateur renonce
```

`takePhoto` répond `null` et `pickImages` répond `[]` quand l'utilisateur renonce : ce n'est pas une erreur. `server` est la connexion qu'a faite [`connectServer`](/fr/mobile/orbit/api#connexion-au-serveur) ; une route ream lit l'envoi avec `request.file('photo')`.

## Installation

```bash
pnpm add @c9up/orbit-camera
```

Sur un téléphone, `ream android:*` inclut la bibliothèque Android du paquet dans l'app et enregistre son module `OrbitCamera` dans le registre de modules natifs d'orbit (`reamNative.android.modules` dans le `package.json` du paquet) ; il n'y a rien à câbler. `@c9up/orbit` 0.1.4 ou plus récent est une dépendance pair.

## Points d'entrée

| Import | Contenu |
|---|---|
| `@c9up/orbit-camera` | `takePhoto`, `pickImages`, `appendPicture`, `discardPicture`, leurs types et les classes d'erreur. L'import se résout selon la plateforme : le build `react-native` (la condition et le champ `react-native`) sur un téléphone, le build par défaut ailleurs. Les deux builds exportent les mêmes noms. |

| Plateforme | Ce que les appels atteignent |
|---|---|
| Téléphone (Android) | L'app d'appareil photo du système prend la photo, le sélecteur de photos d'Android choisit les images. Les images vivent dans le cache de l'app, sous `orbit-camera/pictures/`. |
| Navigateur | `<input type="file" accept="image/*">`, avec `capture` pour une photo (le navigateur d'un téléphone ouvre son appareil photo). Appelez-le depuis un clic, sinon le navigateur refuse d'ouvrir le sélecteur et l'appel rejette avec `E_ORBIT_CAMERA_FAILED`. L'image est redessinée sur un canvas ; un format que le navigateur ne sait pas décoder (HEIC dans la plupart d'entre eux) rejette avec `E_ORBIT_CAMERA_UNREADABLE`. |
| Serveur | Pas d'appareil photo : chaque appel rejette avec `E_ORBIT_CAMERA_UNAVAILABLE`. |

iOS n'est pas encore pris en charge.

## Ce que vous recevez

Chaque image est réécrite avant que l'app la voie :

- redressée (l'orientation EXIF est appliquée aux pixels) ;
- réduite pour tenir dans `maxWidth` × `maxHeight` et dans 16 777 216 pixels, proportions gardées, jamais agrandie ;
- encodée en PNG si elle était en PNG, en JPEG à la qualité `quality` sinon (un fond transparent devient blanc) ;
- sans ses métadonnées : pas d'EXIF, donc ni position GPS, ni numéro de série de l'appareil, ni date.

L'`uri` d'une image s'affiche telle quelle dans un `<img src>`. Un serveur qui reçoit l'envoi peut en tirer d'autres tailles avec [prism](/fr/guides/digging-deeper/images/).

## Permissions

Le paquet n'ajoute aucune permission à l'app. Le sélecteur de photos n'en demande pas, et l'appareil photo du système non plus, sauf si l'app déclare `CAMERA` pour une autre raison : Android refuse alors d'ouvrir l'appareil photo pour une app à qui elle n'a pas été accordée. Dans ce cas, `takePhoto` la demande d'abord, et rejette avec `E_ORBIT_CAMERA_PERMISSION_DENIED` si l'utilisateur refuse.

```ts
// reamrc.ts, seulement si l'app se sert elle-même de l'appareil photo
export default { mobile: { android: { permissions: ['CAMERA'] } } }
```

## N'envoyer que ce que ce paquet a écrit

`appendPicture` et `discardPicture` n'acceptent qu'une image que cette exécution de l'app (ou cette page) a écrite et pas encore jetée. Tout le reste, par exemple une `Picture` construite à la main avec le chemin d'un autre fichier de l'app, rejette avec `E_ORBIT_CAMERA_FOREIGN_PICTURE` : une `uri` forgée ne peut pas envoyer la base de données de l'app à un serveur.

## Voir aussi

- [Référence de l'API](/fr/mobile/orbit-camera/api)
- [API de l'appareil](/fr/mobile/device-apis)
- [orbit](/fr/mobile/orbit/) : `connectServer` fait la connexion par laquelle passe l'envoi.
