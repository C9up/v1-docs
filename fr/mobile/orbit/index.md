# orbit

`@c9up/orbit` : des composants aurora rendus en vues natives sur un téléphone, mis en page et comparés par un hôte Rust. Guide : [Introduction](/fr/mobile/).

## Installation

```bash
pnpm add @c9up/orbit
```

Dépendances pairs : `@c9up/aurora` (requise) et `@c9up/photon` (uniquement pour `@c9up/orbit/pages`). L'app est construite et lancée par `ream android:*`, qui ajoute l'hôte natif et la table de styles de l'app ; voir [Construire l'app](/fr/mobile/building).

## Points d'entrée

| Import | Contenu |
|---|---|
| `@c9up/orbit` | Le cœur, sans React Native : le montage d'un template sur l'hôte natif, les piles d'écrans, la table de styles, les valeurs de mouvement, la connexion au serveur, et les `URL` et `TextDecoder` standard. |
| `@c9up/orbit/app` | L'entrée de l'app sur le téléphone, sur l'hôte propre d'orbit, que construit `ream android:*` : `run(App)` donne à orbit son hôte et sa table de styles, suit le réglage clair / sombre du téléphone et branche le bouton retour ; `onLaunch` reçoit la façon dont l'app a été ouverte. Son import installe les API web de `@c9up/orbit/hermes`. |
| `@c9up/orbit/react-native` | L'entrée d'une app sur React Native, branchée à la main (`ream android:*` n'en construit pas) : `run(App)` enregistre l'app auprès de React Native, donne à orbit l'hôte qu'installe son TurboModule `NativeOrbit`, et branche le bouton retour. Son import installe les `URL` et `TextDecoder` standard. |
| `@c9up/orbit/modules` | Le module natif d'un paquet, depuis le JS : `nativeModule(name)` et `hasNativeModule(name)` atteignent les modules Kotlin enregistrés dans le registre d'orbit. |
| `@c9up/orbit/modules/testing` | `installFakeModules` : des objets simples remplacent les modules natifs dans les tests d'un paquet, sous Node. |
| `@c9up/orbit/hermes` | Les globales qu'a un navigateur, sur l'hôte Hermes d'orbit : `console`, `performance`, `window`, `self`, et les API web qui manquent au moteur (`fetch`, `XMLHttpRequest`, `WebSocket`, `URL`, `TextDecoder`, `crypto`…). Le bundle de ream l'importe avant l'app. |
| `@c9up/orbit/web` | `installWebApis()` et `webApis` : ces API web, chacune installée seulement là où elle manque. |
| `@c9up/orbit/pages` | Des pages pilotées par le serveur ream, affichées comme écrans d'une pile (nécessite `@c9up/photon`). |

Le paquet n'a pas de condition d'export `react-native` : l'entrée du téléphone est un sous-chemin, `./app` (ou `./react-native` sur React Native), importé par le fichier d'entrée de l'app.

## Voir aussi

- [Référence de l'API](/fr/mobile/orbit/api)
- [Introduction](/fr/mobile/)
- [Styles et écrans](/fr/mobile/styles-and-screens)
- [Gestes et mouvement](/fr/mobile/gestures-and-motion)
- [Pages pilotées par le serveur](/fr/mobile/server-driven)
- [Construire l'app](/fr/mobile/building)
- [orbit-clipboard](/fr/mobile/orbit-clipboard/), [orbit-secure-store](/fr/mobile/orbit-secure-store/), [robledo](/fr/reference/robledo)
