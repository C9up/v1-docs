# Référence de l'API orbit-journal

Les exports et les erreurs de `@c9up/orbit-journal`. Vue d'ensemble : [orbit-journal](/fr/mobile/orbit-journal/).

## Exports

| Export | Nature | Description |
|---|---|---|
| `append` | fonction | Ajoute un enregistrement à la fin d'un journal. |
| `read` | fonction | Lit tous les enregistrements d'un journal, dans l'ordre. |
| `clear` | fonction | Supprime un journal et ses enregistrements. |
| `JsonValue` | type | Ce dont un enregistrement est fait. |
| `errors` | namespace | Les erreurs du paquet, une classe par code, voir [Erreurs](#erreurs) |

### Fonctions

| Fonction | Signature | Description |
|---|---|---|
| `append` | `append(name: string, record: JsonValue): Promise<void>` | Ajoute `record` à la fin du journal `name`, et crée le journal s'il n'existe pas. Se résout une fois l'enregistrement écrit sur le stockage. |
| `read` | `read(name: string): Promise<JsonValue[]>` | Tous les enregistrements du journal `name`, du plus ancien au plus récent, tels que `JSON.parse` les rend ; `[]` pour un journal jamais écrit. |
| `clear` | `clear(name: string): Promise<void>` | Supprime le journal `name` et tous ses enregistrements. Vider un journal qui n'existe pas ne fait rien. |

Le nom d'un journal compte de 1 à 64 lettres, chiffres, `.`, `_` ou `-`, et commence par une lettre ou un chiffre. Chaque fonction le vérifie d'abord, et rejette sinon avec `E_ORBIT_JOURNAL_INVALID_NAME`.

### Types

| Type | Définition | Description |
|---|---|---|
| `JsonValue` | `null \| boolean \| number \| string \| JsonValue[] \| { [key: string]: JsonValue }` | Une valeur que JSON écrit et relit telle quelle. Un enregistrement est une `JsonValue`. |

## Erreurs

Chaque code est une classe de l'export `errors` (`error instanceof errors.E_ORBIT_JOURNAL_FULL`), la même dans le navigateur et sur un téléphone ; l'échec de la plateforme est conservé dans `cause`.

| Code | Levée quand |
|---|---|
| [`E_ORBIT_JOURNAL_UNAVAILABLE`](/fr/reference/errors#e-orbit-journal-unavailable) | Il n'y a pas de stockage à atteindre : le serveur, un navigateur sans IndexedDB, une app construite sans le module. |
| [`E_ORBIT_JOURNAL_INVALID_NAME`](/fr/reference/errors#e-orbit-journal-invalid-name) | Le nom du journal ne suit pas la règle ci-dessus. |
| [`E_ORBIT_JOURNAL_INVALID_RECORD`](/fr/reference/errors#e-orbit-journal-invalid-record) | L'enregistrement n'est pas une valeur que JSON sait écrire : `undefined`, une fonction, un `bigint`, une référence circulaire. |
| [`E_ORBIT_JOURNAL_FULL`](/fr/reference/errors#e-orbit-journal-full) | Le disque de l'appareil, ou le quota du site, est plein. |
| [`E_ORBIT_JOURNAL_FAILED`](/fr/reference/errors#e-orbit-journal-failed) | La lecture ou l'écriture a échoué pour une autre raison : une erreur d'entrée-sortie, une base fermée. |

## Voir aussi

- [API de l'appareil](/fr/mobile/device-apis)
- [orbit-audio](/fr/mobile/orbit-audio/), [orbit-secure-store](/fr/mobile/orbit-secure-store/)
