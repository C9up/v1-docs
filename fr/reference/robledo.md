# robledo

`@c9up/robledo` : des mises à jour à distance pour le build mobile d'une app ream, signées par `ream android:publish`, servies par l'app, vérifiées sur le téléphone et annulées quand elles n'atteignent jamais leur premier écran. Guide : [Mises à jour à distance](/fr/mobile/building#mises-a-jour-a-distance).

## Installation

```bash
pnpm add @c9up/robledo
```

Ajoutez `() => import('@c9up/robledo/provider')` aux providers de `reamrc.ts`, et renseignez-y `mobile.updates` pour le build de l'app. L'app construite par `ream android:*` reçoit le côté natif de robledo d'après sa déclaration `reamNative` : le client Rust, les fonctions JSI installées sous `globalThis.__robledo` avant que le JS de l'app ne tourne, et le fournisseur de bundle qui choisit la mise à jour à lancer.

## Points d'entrée

| Import | Contenu |
|---|---|
| `@c9up/robledo` | Le côté serveur : la classe `Robledo`, son type de configuration, l'assistant de routes et la classe d'erreur. |
| `@c9up/robledo/provider` | `RobledoProvider` (export par défaut) : lie `Robledo` et lui remet le routeur de l'hôte. |
| `@c9up/robledo/services/main` | L'instance `Robledo` de l'application (export par défaut), utilisable une fois le provider démarré. |
| `@c9up/robledo/mobile` | Le côté app, exécuté sur le téléphone : vérifier, télécharger et préparer les mises à jour, et confirmer celle en cours. |

## Exports

### `@c9up/robledo`

| Export | Nature | Description |
|---|---|---|
| `Robledo` | classe | Sert les mises à jour que `ream android:publish` a signées et écrites dans le répertoire `robledo/` de l'app. |
| `RobledoConfig` | interface | La configuration `robledo`. |
| `LatestUpdate` | interface | `{ manifest: string; signature: string }` : le texte du manifeste de la mise à jour la plus récente et sa signature. |
| `registerRobledoRoutes` | fonction | Monte les deux routes de robledo sur un routeur. |
| `RobledoRouter` | interface | La forme de routeur dont les routes ont besoin : `get(path, handler)`. |
| `RobledoHttpContext` | interface | La partie d'un contexte HTTP qu'utilisent les routes. |
| `errors` | namespace | Les erreurs du paquet, une classe par code, voir [Erreurs](#erreurs) |

### `Robledo`

Le serveur ne signe rien et ne détient aucune clé : chaque mise à jour est vérifiée sur le téléphone avec la clé intégrée à l'app.

| Membre | Signature | Description |
|---|---|---|
| constructeur | `new Robledo(config?: RobledoConfig, resolvePath?: (path: string) => string)` | `resolvePath` résout depuis la racine de l'app. Lève `E_ROBLEDO_INVALID_PREFIX` pour un `prefix` invalide. |
| `directory` | `readonly directory: string` | Le répertoire résolu des mises à jour publiées. |
| `prefix` | `readonly prefix: string` | Le préfixe des routes. |
| `latest` | `latest(platform: string, runtime: string): Promise<LatestUpdate \| null>` | La mise à jour la plus récente publiée pour cette plateforme (`android`, `ios`) et ce runtime, ou `null`. |
| `filePath` | `filePath(platform: string, runtime: string, id: string, segments: readonly string[]): string \| null` | L'emplacement sur disque d'un fichier d'une mise à jour, ou `null` pour un chemin qui n'en est pas un (plateforme inconnue, runtime ou id mal formé, segment qui sort du `files/` de la mise à jour). |
| `registerRoutes` | `registerRoutes(): void` | Pose les deux routes sur le routeur ; appelez-la depuis un preload pour qu'elles existent avant que le serveur écoute. Un second appel est sans effet. |
| `hasRegisteredRoutes` | `hasRegisteredRoutes(): boolean` | Indique si `registerRoutes` a été appelée. |

Les routes :

| Route | Réponse |
|---|---|
| `GET <prefix>/:platform/:runtime/latest` | La mise à jour la plus récente en JSON (`cache-control: no-store`), ou 204 s'il n'y en a pas. |
| `GET <prefix>/:platform/:runtime/:id/files/*` | Un de ses fichiers, mis en cache comme immuable ; 404 pour un chemin qui n'en est pas un. |

### `registerRobledoRoutes`

| Fonction | Signature | Description |
|---|---|---|
| `registerRobledoRoutes` | `registerRobledoRoutes(router: RobledoRouter, robledo: Robledo): void` | Monte directement les routes sur `router`, pour un hôte qui les câble lui-même. |

### `@c9up/robledo/provider`

| Export | Nature | Description |
|---|---|---|
| `RobledoProvider` | provider (par défaut) | `register()` lie le singleton `Robledo` à partir de la configuration `robledo` ; `boot()` lui remet la liaison `router` quand elle existe. Il ne monte aucune route lui-même. |
| `RobledoAppContext` | interface | Ce que le provider lit de l'application : `container`, `config`, `makePath`. |

### `@c9up/robledo/services/main`

| Export | Nature | Description |
|---|---|---|
| `default` | const | L'instance `Robledo` de l'application. Avant le démarrage du provider, tout accès à une propriété lève `E_ROBLEDO_NOT_BOOTED`. |

```ts
// start/routes.ts
import robledo from '@c9up/robledo/services/main'

robledo.registerRoutes()
```

### `@c9up/robledo/mobile`

| Export | Nature | Description |
|---|---|---|
| `checkForUpdate` | fonction | Demande au serveur une mise à jour plus récente et la prépare pour le prochain démarrage. |
| `markReady` | fonction | Signale à robledo que la mise à jour en cours a atteint son premier écran. |
| `updateStatus` | fonction | Ce que sait le côté natif : serveur, runtime, plateforme, mise à jour en cours et en attente. |
| `CheckResult` | type | Ce que résout `checkForUpdate`. |
| `UpdateStatus` | interface | Ce que renvoie `updateStatus`. |
| `CheckOptions` | interface | Les options de `checkForUpdate` : `request?: () => UpdateRequest`. |
| `UpdateRequest` | interface | La partie d'un `XMLHttpRequest` qu'utilise `checkForUpdate`. |
| `NativeRobledo` | interface | Les fonctions natives, structurellement : `status()`, `verify(manifest, signature)`, `receive(path, file)`, `finish()`, `ready()`. |
| `MAX_LATEST_BYTES` | const | `1048576` : la plus grande réponse `latest` que lit `checkForUpdate`. |
| `PARALLEL_DOWNLOADS` | const | `4` : le nombre de fichiers que `checkForUpdate` télécharge à la fois. |
| `NATIVE_GLOBAL` | const | `"__robledo"` : la globale sur laquelle la bibliothèque de l'app pose les fonctions JSI de robledo. |
| `errors` | namespace | Le même namespace que celui de `@c9up/robledo`, voir [Erreurs](#erreurs) |

| Fonction | Signature | Description |
|---|---|---|
| `checkForUpdate` | `checkForUpdate(options?: CheckOptions): Promise<CheckResult>` | Interroge `<url>/<platform>/<runtime>/latest` (au plus `MAX_LATEST_BYTES`) et fait d'abord vérifier le manifeste par le côté natif : sa signature, son runtime, sa plateforme, et qu'il est plus récent que toute mise à jour acceptée par ce téléphone. Ensuite seulement, il télécharge les fichiers que liste le manifeste, `PARALLEL_DOWNLOADS` à la fois. Chacun est refusé dès qu'il dépasse sa taille signée, et remis au côté natif dès son arrivée, qui vérifie son empreinte. La mise à jour prend effet au prochain démarrage. Chaque requête est créée par `request`, qui vaut par défaut `new XMLHttpRequest()`. |
| `markReady` | `markReady(): void` | Conserve la mise à jour en cours. Une mise à jour qui ne l'appelle jamais est abandonnée au démarrage suivant, et la précédente reprend. |
| `updateStatus` | `updateStatus(): UpdateStatus` | Lit l'état natif. |

#### Comment un téléchargement reste dans sa taille

Le `fetch` de l'hôte ne donne le corps qu'une fois arrivé en entier : un serveur qui n'envoie pas de `Content-Length` pourrait faire garder au téléphone n'importe quelle quantité. `checkForUpdate` utilise donc `XMLHttpRequest` :

- Il demande le corps tel qu'il est stocké (`Accept-Encoding: identity`).
- À l'arrivée des en-têtes, il abandonne un téléchargement qui annonce plus que sa limite, ou qui arrive compressé.
- Pendant l'arrivée du corps, il abandonne le téléchargement au premier événement de progression qui dépasse la limite.

La limite est la taille signée du fichier, ou `MAX_LATEST_BYTES` pour `latest`. Le `XMLHttpRequest` d'orbit garde le corps côté natif jusqu'à ce qu'il soit complet : un corps abandonné n'atteint donc jamais JavaScript. Il signale la progression après chaque lecture d'au plus 16 Kio : le côté natif ne garde guère plus que la limite quand l'abandon arrive. Quand un téléchargement échoue, les autres en cours sont abandonnés.

```ts
type CheckResult =
  | { kind: 'none' }
  | { kind: 'current'; id: string }
  | { kind: 'staged'; id: string }
```

| Champ de `UpdateStatus` | Type | Description |
|---|---|---|
| `url` | `string` | Le serveur de mises à jour avec lequel l'app a été construite. |
| `runtimeVersion` | `string` | Le runtime natif de l'app. |
| `platform` | `string` | La plateforme. |
| `current` | `string \| null` | La mise à jour en cours, ou `null` pour le bundle intégré à l'app. |
| `pending` | `string \| null` | Une mise à jour préparée pour le prochain démarrage. |

## Configuration

La clé `robledo`, depuis `config/robledo.ts` ou le magasin de configuration.

| Option | Type | Défaut | Description |
|---|---|---|---|
| `directory` | `string` | `'robledo'` | L'emplacement des mises à jour publiées, depuis la racine de l'app. |
| `prefix` | `string` | `'/__robledo'` | Le préfixe des routes : commence par `/` et ne se termine pas par `/`. |

Le côté app lit `mobile.updates` (`url`, `publicKey`) dans `reamrc.ts` au moment du build ; voir le guide.

## Liaisons du conteneur

| Jeton | Résout vers |
|---|---|
| `Robledo` | Le singleton `Robledo`. |
| `'robledo'` | La même instance. |

## Erreurs

| Code | Levée quand |
|---|---|
| [`E_ROBLEDO_INVALID_PREFIX`](/fr/reference/errors#e-robledo-invalid-prefix) | Le préfixe des routes ne commence pas par `/`, ou se termine par `/`. |
| [`E_ROBLEDO_NOT_BOOTED`](/fr/reference/errors#e-robledo-not-booted) | `@c9up/robledo/services/main` est utilisé avant le démarrage du provider. |
| [`E_ROBLEDO_NO_NATIVE_MODULE`](/fr/reference/errors#e-robledo-no-native-module) | L'app n'a pas les fonctions natives de robledo (`globalThis.__robledo`) : elle n'a pas été construite avec robledo installé. |
| [`E_ROBLEDO_NO_HTTP_CLIENT`](/fr/reference/errors#e-robledo-no-http-client) | `checkForUpdate` n'a trouvé aucun `XMLHttpRequest` : il tourne hors d'une app orbit et n'a pas reçu de `request`. |
| [`E_ROBLEDO_BAD_RESPONSE`](/fr/reference/errors#e-robledo-bad-response) | Le serveur a répondu à une vérification, ou à un téléchargement de fichier, par autre chose qu'une mise à jour. |
| [`E_ROBLEDO_REFUSED`](/fr/reference/errors#e-robledo-refused) | Le téléphone a refusé la mise à jour : signature invalide, fichier altéré, mauvais runtime, mise à jour d'une autre app. |
| [`E_ROBLEDO_NOT_NEWER`](/fr/reference/errors#e-robledo-not-newer) | La mise à jour n'est pas plus récente que la plus récente acceptée par ce téléphone, ni que le bundle inclus dans l'app : une ancienne mise à jour servie à nouveau. Publiez un retour en arrière comme une nouvelle mise à jour. |

## Migration

- `RobledoError` disparaît : testez `error.code`, ou `error instanceof errors.E_ROBLEDO_*` avec `import { errors } from '@c9up/robledo'` (ou depuis `@c9up/robledo/mobile` sur le téléphone).
- Le type `RobledoErrorCode` disparaît : `error.code` est une `string`.
- Un téléphone refuse désormais une mise à jour dont le `createdAt` n'est pas postérieur à la plus récente qu'il a acceptée (`E_ROBLEDO_NOT_NEWER`). Pour revenir en arrière, ne faites pas pointer `latest` vers une ancienne mise à jour : publiez à nouveau l'ancien code avec `ream android:publish`, qui le signe comme une nouvelle mise à jour.
- `checkForUpdate` fait vérifier la signature du manifeste avant tout téléchargement. Il refuse un fichier plus grand que sa taille signée, ou une réponse `latest` de plus de `MAX_LATEST_BYTES` (`E_ROBLEDO_BAD_RESPONSE`).
- `checkForUpdate` prend `request` (une fonction qui renvoie un `XMLHttpRequest`) à la place de `fetch`. Un test qui simulait `fetch` simule maintenant un `UpdateRequest`.
- `NativeRobledo` a `verify`, `receive` et `finish` à la place de `stage` : un test qui simule le module natif implémente ces méthodes.
- Le côté natif de robledo n'est plus un TurboModule React Native : ses fonctions sont des fonctions JSI sur `globalThis.__robledo`. `NATIVE_MODULE_NAME` disparaît ; `NATIVE_GLOBAL` nomme la globale. Reconstruisez l'app avec `ream android:*`.
- Le téléphone lit aussi `embeddedCreatedAt` et `appId` dans le `ream-updates.json` que `ream android:build` écrit dans l'app. Avec `embeddedCreatedAt`, une mise à jour plus ancienne que le bundle d'une version du store est refusée : une version du store n'est jamais remplacée par une mise à jour plus ancienne. Avec `appId`, une mise à jour signée pour une autre app est refusée (le manifeste signé nomme son app). Une app construite avant ces champs n'a ni l'un ni l'autre contrôle : reconstruisez-la, puis publiez ses mises à jour avec la même version de la CLI.

## Voir aussi

- [Construire l'app](/fr/mobile/building)
- [orbit](/fr/mobile/orbit/)
