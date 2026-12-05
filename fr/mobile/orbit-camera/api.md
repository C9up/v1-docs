# Référence de l'API orbit-camera

Les exports et les erreurs de `@c9up/orbit-camera`. Vue d'ensemble : [orbit-camera](/fr/mobile/orbit-camera/).

## Exports

| Export | Nature | Description |
|---|---|---|
| `takePhoto` | fonction | Prend une photo avec l'appareil photo. |
| `pickImages` | fonction | Choisit des images dans la galerie. |
| `appendPicture` | fonction | Ajoute une image à un `FormData`, pour un envoi. |
| `discardPicture` | fonction | Libère une image qui ne sert plus. |
| `PictureOptions` | interface | Options de `takePhoto`. |
| `PickOptions` | interface | Options de `pickImages`. |
| `Picture` | interface | Une image écrite par le paquet. |
| `errors` | namespace | Les erreurs du paquet, une classe par code, voir [Erreurs](#erreurs) |

### Fonctions

| Fonction | Signature | Description |
|---|---|---|
| `takePhoto` | `takePhoto(options?: PictureOptions): Promise<Picture \| null>` | Ouvre l'appareil photo (un sélecteur de fichiers sur un ordinateur) ; `null` quand l'utilisateur renonce. |
| `pickImages` | `pickImages(options?: PickOptions): Promise<Picture[]>` | Laisse l'utilisateur choisir jusqu'à `limit` images ; `[]` quand il renonce. |
| `appendPicture` | `appendPicture(form: FormData, field: string, picture: Picture): void` | Ajoute `picture` à `form` comme fichier sous `field`, nommé `picture.name`. Lève `E_ORBIT_CAMERA_FOREIGN_PICTURE` pour une image que cette exécution (ou cette page) n'a pas écrite, ou déjà jetée. |
| `discardPicture` | `discardPicture(picture: Picture): Promise<void>` | Supprime le fichier de l'image du cache de l'app (dans le navigateur, libère son URL `blob:`). Même vérification qu'`appendPicture`. |

### Types

| Type | Champ | Type | Description |
|---|---|---|---|
| `PictureOptions` | `maxWidth`, `maxHeight` | `number` | Réduire, jamais agrandir, pour que le côté fasse au plus cette valeur, en pixels : un entier de 1 à 16384. Pas de limite par défaut. |
| `PictureOptions` | `quality` | `number` | Qualité JPEG, de 0 à 1 (`0.9` par défaut). Un PNG est sans perte et l'ignore. |
| `PickOptions` | `limit` | `number` | Combien d'images l'utilisateur peut choisir : un entier de 1 (par défaut) à 100. Prend aussi les champs de `PictureOptions`. |
| `Picture` | `uri` | `string` | `file:///…` dans le cache de l'app sur un téléphone, `blob:…` dans le navigateur. Le `<img src>` d'orbit l'affiche. |
| `Picture` | `name` | `string` | Un nom de fichier pour l'envoi, `<uuid>.jpg` ou `<uuid>.png`. |
| `Picture` | `mimeType` | `'image/jpeg' \| 'image/png'` | Le format de l'image. |
| `Picture` | `width`, `height` | `number` | Sa taille en pixels, après réduction. |
| `Picture` | `size` | `number` | La taille du fichier en octets. |

Une option hors de ces bornes rejette avec `E_ORBIT_CAMERA_INVALID_OPTIONS` avant que rien ne s'ouvre.

## Erreurs

Chaque code est une classe de l'export `errors`, la même dans le navigateur et sur un téléphone ; l'échec de la plateforme est conservé dans `cause`. Un utilisateur qui renonce n'est pas une erreur.

| Code | Levée quand |
|---|---|
| [`E_ORBIT_CAMERA_UNAVAILABLE`](/fr/reference/errors#e-orbit-camera-unavailable) | Il n'y a pas d'appareil photo ici : le serveur, une app construite sans le module, un téléphone sans app d'appareil photo. |
| [`E_ORBIT_CAMERA_PERMISSION_DENIED`](/fr/reference/errors#e-orbit-camera-permission-denied) | L'app déclare `CAMERA` et l'utilisateur l'a refusée. |
| [`E_ORBIT_CAMERA_BUSY`](/fr/reference/errors#e-orbit-camera-busy) | Sur un téléphone : un appareil photo ou un sélecteur est déjà ouvert pour un appel précédent. |
| [`E_ORBIT_CAMERA_INVALID_OPTIONS`](/fr/reference/errors#e-orbit-camera-invalid-options) | Une option hors des bornes de [Types](#types). |
| [`E_ORBIT_CAMERA_UNREADABLE`](/fr/reference/errors#e-orbit-camera-unreadable) | L'image ne peut pas être décodée (un format que la plateforme ne lit pas, un fichier abîmé). |
| [`E_ORBIT_CAMERA_FOREIGN_PICTURE`](/fr/reference/errors#e-orbit-camera-foreign-picture) | `appendPicture` ou `discardPicture` a reçu une image que ce paquet n'a pas écrite pendant cette exécution, ou une image déjà jetée. |
| [`E_ORBIT_CAMERA_FAILED`](/fr/reference/errors#e-orbit-camera-failed) | Tout autre échec signalé par la plateforme, y compris une image trop grande pour la mémoire ou un navigateur qui a refusé d'ouvrir le sélecteur. |

## Voir aussi

- [API de l'appareil](/fr/mobile/device-apis)
- [orbit-clipboard](/fr/mobile/orbit-clipboard/), [orbit-secure-store](/fr/mobile/orbit-secure-store/)
