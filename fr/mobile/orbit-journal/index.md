# orbit-journal

`@c9up/orbit-journal` : des journaux nommés qu'une app garde sur l'appareil, sans réseau. On ajoute un enregistrement JSON, on relit tout le journal dans l'ordre, avec les mêmes appels dans le navigateur et sur un téléphone. Guide : [API de l'appareil](/fr/mobile/device-apis).

## Utilisation

```ts
import { append, clear, read } from '@c9up/orbit-journal'

await append('care', { kind: 'fed', at: Date.now() })
const care = await read('care') // tous les enregistrements, du plus ancien au plus récent ; [] s'il n'y en a pas
await clear('care')
```

Un jeu garde ce qui est arrivé à son animal, un suivi d'habitudes ce qui a été fait chaque jour, une app de terrain ce qui a été noté hors ligne. Cet historique appartient à l'appareil et doit encore être là après un redémarrage.

## Installation

```bash
pnpm add @c9up/orbit-journal
```

Sur un téléphone, l'autolinking de React Native ajoute le module natif à une app construite par `ream android:*` ; il n'y a rien à câbler.

## Points d'entrée

| Import | Contenu |
|---|---|
| `@c9up/orbit-journal` | `append`, `read`, `clear`, le type `JsonValue` et les classes d'erreur. L'import se résout selon la plateforme : le build `react-native` (la condition et le champ `react-native`) sur un téléphone, le build par défaut ailleurs. Les deux builds exportent les mêmes noms. |

| Plateforme | Où vivent les journaux |
|---|---|
| Téléphone (Android) | Un fichier de lignes JSON par journal, dans les fichiers privés de l'app : `files/orbit-journal/<nom>.jsonl`. |
| Navigateur | IndexedDB, dans une base nommée `orbit-journal`. |
| Serveur | Pas d'appareil : chaque appel rejette avec `E_ORBIT_JOURNAL_UNAVAILABLE`. |

iOS n'est pas encore pris en charge.

## Les enregistrements

- **Un enregistrement** est ce que `JSON.stringify` écrit et que `JSON.parse` rend. Une `Date` revient sous forme de chaîne, `NaN` devient `null`. Une valeur que JSON ne sait pas écrire (une référence circulaire, une fonction, un `bigint`, `undefined`) rejette avec `E_ORBIT_JOURNAL_INVALID_RECORD`.
- **Le nom d'un journal** compte de 1 à 64 lettres, chiffres, `.`, `_` ou `-`, et commence par une lettre ou un chiffre. Tout autre nom rejette avec `E_ORBIT_JOURNAL_INVALID_NAME`.
- **L'ordre** : `read` rend les enregistrements dans l'ordre où ils ont été ajoutés. Un journal jamais écrit se lit `[]`.

## Durable dès l'ajout

`append` se résout une fois l'enregistrement écrit sur le stockage. Un enregistrement dont l'`append` s'est résolu survit à l'arrêt forcé de l'app et au redémarrage de l'appareil :

- sur un téléphone, chaque ajout est écrit puis forcé sur le disque avant que sa promesse se résolve. Si l'app plante au milieu d'un ajout, la ligne coupée est ignorée : le journal reste tel qu'il était avant cet ajout ;
- dans le navigateur, chaque transaction est validée avec `durability: "strict"`.

Un disque plein, ou un site qui dépasse son quota de stockage, rejette avec `E_ORBIT_JOURNAL_FULL`.

## Permissions

Le paquet n'ajoute aucune permission à l'app. Désinstaller l'app, ou effacer les données du site, supprime les journaux.

## Voir aussi

- [Référence de l'API](/fr/mobile/orbit-journal/api)
- [API de l'appareil](/fr/mobile/device-apis)
- [orbit-secure-store](/fr/mobile/orbit-secure-store/) : pour un secret, comme un jeton de session, plutôt qu'un historique.
