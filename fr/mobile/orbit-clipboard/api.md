# Référence de l'API orbit-clipboard

Les exports et les erreurs de `@c9up/orbit-clipboard`. Vue d'ensemble : [orbit-clipboard](/fr/mobile/orbit-clipboard/).

## Exports

| Export | Nature | Description |
|---|---|---|
| `writeText` | fonction | Place du texte dans le presse-papiers du système. |
| `readText` | fonction | Lit le texte du presse-papiers du système. |
| `errors` | namespace | Les erreurs du paquet, une classe par code, voir [Erreurs](#erreurs) |

### Fonctions

| Fonction | Signature | Description |
|---|---|---|
| `writeText` | `writeText(text: string): Promise<void>` | Place `text` dans le presse-papiers du système. |
| `readText` | `readText(): Promise<string>` | Le texte du presse-papiers du système ; `""` s'il n'en contient pas. |

## Erreurs

Chaque code est une classe de l'export `errors`, la même dans le navigateur et sur un téléphone ; l'échec de la plateforme est conservé dans `cause`.

| Code | Levée quand |
|---|---|
| [`E_ORBIT_CLIPBOARD_UNAVAILABLE`](/fr/reference/errors#e-orbit-clipboard-unavailable) | Aucun presse-papiers n'est joignable : le serveur, une page qui n'est pas un contexte sécurisé, ou une app construite sans le module natif. |
| [`E_ORBIT_CLIPBOARD_DENIED`](/fr/reference/errors#e-orbit-clipboard-denied) | La plateforme a refusé : pas de permission, ou la page ou l'app n'avait pas le focus. |
| [`E_ORBIT_CLIPBOARD_TOO_LARGE`](/fr/reference/errors#e-orbit-clipboard-too-large) | Sur un téléphone, le presse-papiers contient un fichier (un élément `content://`) de plus de 1 048 576 caractères de texte : `readText` arrête la lecture là plutôt que de le charger en entier. |

## Voir aussi

- [API de l'appareil](/fr/mobile/device-apis)
- [Construire l'app](/fr/mobile/building)
- [orbit-secure-store](/fr/mobile/orbit-secure-store/)
