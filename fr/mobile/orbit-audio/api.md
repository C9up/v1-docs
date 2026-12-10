# Référence de l'API orbit-audio

Les exports et les erreurs de `@c9up/orbit-audio`. Vue d'ensemble : [orbit-audio](/fr/mobile/orbit-audio/).

## Exports

| Export | Nature | Description |
|---|---|---|
| `preload` | fonction | Charge et décode des sons avant leur première lecture. |
| `play` | fonction | Lance un son. |
| `stopAll` | fonction | Arrête tous les sons en cours. |
| `PlayOptions` | interface | Options de `play`. |
| `errors` | namespace | Les erreurs du paquet, une classe par code, voir [Erreurs](#erreurs) |

### Fonctions

| Fonction | Signature | Description |
|---|---|---|
| `preload` | `preload(...names: string[]): Promise<void>` | Charge et décode ces sons maintenant, pour que `play` les lance tout de suite. Un son n'est chargé qu'une fois ; le précharger à nouveau ne fait rien. |
| `play` | `play(name: string, options?: PlayOptions): Promise<void>` | Lance le son `name` ; se résout une fois le son lancé, pas quand il se termine. Plusieurs lectures se superposent. Un son qui n'a pas été préchargé est d'abord chargé. |
| `stopAll` | `stopAll(): Promise<void>` | Arrête tous les sons en cours. |

Le nom d'un son est un chemin sous les assets de l'app (`sounds/purr.ogg`), de 255 caractères au plus : des segments de lettres, chiffres, `.`, `_` et `-` séparés par `/`, dont aucun ne commence par un point. Un nom qui ne suit pas cette règle rejette avec `E_ORBIT_AUDIO_NOT_FOUND`, puisqu'il ne peut désigner aucun fichier.

### Types

| Type | Champ | Type | Description |
|---|---|---|---|
| `PlayOptions` | `rate` | `number` | La vitesse et la hauteur ensemble, de 0,5 (une octave plus bas, deux fois plus long) à 2 (une octave plus haut, deux fois plus court). `1` par défaut. |
| `PlayOptions` | `volume` | `number` | De 0 (muet) à 1 (le fichier tel quel, au volume média de l'appareil). `1` par défaut. |

Une option hors de ces bornes rejette avec `E_ORBIT_AUDIO_INVALID_OPTION` avant que rien ne joue.

## Erreurs

Chaque code est une classe de l'export `errors` (`error instanceof errors.E_ORBIT_AUDIO_NOT_FOUND`), la même dans le navigateur et sur un téléphone ; l'échec de la plateforme est conservé dans `cause`.

| Code | Levée quand |
|---|---|
| [`E_ORBIT_AUDIO_UNAVAILABLE`](/fr/reference/errors#e-orbit-audio-unavailable) | Il n'y a pas de son à jouer : le serveur, un navigateur sans Web Audio, une app construite sans le module. |
| [`E_ORBIT_AUDIO_NOT_FOUND`](/fr/reference/errors#e-orbit-audio-not-found) | Aucun fichier de ce nom dans les assets de l'app ni à la racine du site, ou un nom qui ne suit pas la règle ci-dessus. |
| [`E_ORBIT_AUDIO_UNDECODABLE`](/fr/reference/errors#e-orbit-audio-undecodable) | Le fichier est là, mais la plateforme ne sait pas le décoder. |
| [`E_ORBIT_AUDIO_INVALID_OPTION`](/fr/reference/errors#e-orbit-audio-invalid-option) | Un `rate` hors de 0,5–2 ou un `volume` hors de 0–1. |
| [`E_ORBIT_AUDIO_FAILED`](/fr/reference/errors#e-orbit-audio-failed) | La plateforme a échoué pour une autre raison : aucun flux lancé, une erreur de lecture. |

## Voir aussi

- [API de l'appareil](/fr/mobile/device-apis)
- [orbit-journal](/fr/mobile/orbit-journal/), [orbit-clipboard](/fr/mobile/orbit-clipboard/)
