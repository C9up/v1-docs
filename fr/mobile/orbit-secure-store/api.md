# Référence de l'API orbit-secure-store

Les exports et les erreurs de `@c9up/orbit-secure-store`. Vue d'ensemble : [orbit-secure-store](/fr/mobile/orbit-secure-store/).

## Exports

| Export | Nature | Description |
|---|---|---|
| `setItem` | fonction | Conserve une valeur sous une clé, chiffrée. |
| `getItem` | fonction | Lit la valeur sous une clé. |
| `deleteItem` | fonction | Oublie la valeur sous une clé. |
| `biometricStatus` | fonction | Indique si une biométrie forte peut protéger une valeur ici. |
| `SetItemOptions` | interface | Options de `setItem`. |
| `GetItemOptions` | interface | Options de `getItem`. |
| `PromptText` | interface | Les textes de l'invite biométrique. |
| `BiometricStatus` | interface | Ce que répond `biometricStatus()`. |
| `errors` | namespace | Les erreurs du paquet, une classe par code, voir [Erreurs](#erreurs) |

### Fonctions

Une clé compte de 1 à 128 caractères parmi `A-Z a-z 0-9 . _ -` (ni `.` ni `..`) ; toute autre clé est refusée avec `E_ORBIT_SECURE_STORE_INVALID_KEY` avant que rien n'atteigne la plateforme. Chaque clé a sa propre valeur : `token`, `token.bak` et `token.new` ne se lisent, ne s'écrasent et ne se suppriment jamais l'une l'autre, et chaque valeur est scellée avec sa clé : elle ne s'ouvre sous aucun autre nom. Les valeurs rangées par la version 0.1.0 restent lisibles : chacune passe au nouveau format à sa première lecture, et la 0.1.0 ne la voit plus ensuite.

| Fonction | Signature | Description |
|---|---|---|
| `setItem` | `setItem(key: string, value: string, options?: SetItemOptions): Promise<void>` | Conserve `value` sous `key`, chiffrée ; avec `requireAuthentication`, derrière une vérification biométrique. |
| `getItem` | `getItem(key: string, options?: GetItemOptions): Promise<string \| null>` | La valeur sous `key`, ou `null` s'il n'y en a pas. |
| `deleteItem` | `deleteItem(key: string): Promise<void>` | Oublie la valeur sous `key` ; sans effet s'il n'y en a pas. |
| `biometricStatus` | `biometricStatus(): Promise<BiometricStatus>` | Indique si une biométrie forte peut protéger une valeur sur ce téléphone. |

### Types d'options

| Type | Champ | Type | Description |
|---|---|---|---|
| `SetItemOptions` | `requireAuthentication` | `boolean` | La valeur n'est lisible qu'après une vérification biométrique forte, à chaque fois. |
| `SetItemOptions` | `prompt` | `PromptText` | Les textes de l'invite biométrique, quand elle s'affiche. |
| `GetItemOptions` | `prompt` | `PromptText` | Les textes de l'invite biométrique, quand la valeur en exige une. |
| `PromptText` | `title`, `subtitle` | `string` | Le titre et le sous-titre de l'invite. |
| `PromptText` | `cancel` | `string` | Le libellé du bouton qui la ferme. |
| `BiometricStatus` | `hardware` | `boolean` | Le téléphone dispose d'un capteur biométrique fort utilisable. |
| `BiometricStatus` | `enrolled` | `boolean` | Une biométrie forte est enrôlée : `requireAuthentication` fonctionnera. |

## Erreurs

Chaque code est une classe de l'export `errors`. Une erreur ne porte jamais la valeur stockée.

Une vérification biométrique annulée a son propre code, distinct d'un échec.

| Code | Levée quand |
|---|---|
| [`E_ORBIT_SECURE_STORE_UNAVAILABLE`](/fr/reference/errors#e-orbit-secure-store-unavailable) | Aucun magasin sécurisé : le navigateur, le serveur, ou une app construite sans le module. |
| [`E_ORBIT_SECURE_STORE_INVALID_KEY`](/fr/reference/errors#e-orbit-secure-store-invalid-key) | Une clé ne compte pas de 1 à 128 caractères parmi `A-Z a-z 0-9 . _ -`. |
| [`E_ORBIT_SECURE_STORE_NO_BIOMETRICS`](/fr/reference/errors#e-orbit-secure-store-no-biometrics) | `requireAuthentication` est demandé sur un téléphone sans biométrie forte enrôlée. |
| [`E_ORBIT_SECURE_STORE_AUTH_CANCELLED`](/fr/reference/errors#e-orbit-secure-store-auth-cancelled) | L'utilisateur a fermé l'invite biométrique. |
| [`E_ORBIT_SECURE_STORE_AUTH_FAILED`](/fr/reference/errors#e-orbit-secure-store-auth-failed) | La vérification biométrique a échoué pour de bon : trop de tentatives, un verrouillage, une erreur matérielle. |
| [`E_ORBIT_SECURE_STORE_INVALIDATED`](/fr/reference/errors#e-orbit-secure-store-invalidated) | La clé derrière la valeur a disparu (une nouvelle biométrie enrôlée, les données de l'app restaurées), et la valeur avec elle. |
| [`E_ORBIT_SECURE_STORE_FAILED`](/fr/reference/errors#e-orbit-secure-store-failed) | La plateforme a signalé tout autre échec. |

## Voir aussi

- [API de l'appareil](/fr/mobile/device-apis)
- [orbit](/fr/mobile/orbit/) : `connectServer` prend un `tokenStore` construit sur ces appels.
- [orbit-clipboard](/fr/mobile/orbit-clipboard/)
