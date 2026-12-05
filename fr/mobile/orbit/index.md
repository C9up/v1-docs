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
| `@c9up/orbit/react-native` | L'entrée de l'app sur le téléphone : `run(App)` enregistre l'app auprès de React Native, donne à orbit son hôte et sa table de styles, et branche le bouton retour. Son import installe les `URL` et `TextDecoder` standard. |
| `@c9up/orbit/pages` | Des pages pilotées par le serveur ream, affichées comme écrans d'une pile (nécessite `@c9up/photon`). |

Le paquet n'a pas de condition d'export `react-native` : l'entrée du téléphone est le sous-chemin `./react-native`, importé par le fichier d'entrée de l'app.

## Voir aussi

- [Référence de l'API](/fr/mobile/orbit/api)
- [Introduction](/fr/mobile/)
- [Styles et écrans](/fr/mobile/styles-and-screens)
- [Gestes et mouvement](/fr/mobile/gestures-and-motion)
- [Pages pilotées par le serveur](/fr/mobile/server-driven)
- [Construire l'app](/fr/mobile/building)
- [orbit-clipboard](/fr/mobile/orbit-clipboard/), [orbit-secure-store](/fr/mobile/orbit-secure-store/), [robledo](/fr/reference/robledo)
