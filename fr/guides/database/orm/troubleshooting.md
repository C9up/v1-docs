# Dépannage

Ce guide couvre le dépannage :

- `E_ATLAS_NAPI_NOT_FOUND`
- `E_INVALID_COLUMN`
- `whereRaw()` ou `joinRaw()` lève une erreur
- Curseur invalide en `cursorPaginate`
- `findOrFail` lève une erreur
- Warning migration non atomique
- `E_ATLAS_INSECURE_SSLMODE`
- Connexion TLS refusée
- `pool timed out while waiting for an open connection`

## `E_ATLAS_NAPI_NOT_FOUND`

Cause: le paquet de plateforme qui porte les binaires d'atlas n'est pas installé.
L'erreur est `errors.E_ATLAS_NAPI_NOT_FOUND` (`code: 'E_ATLAS_NAPI_NOT_FOUND'`), levée par
la première requête compilée sans le binaire. Le driver de base vient du même paquet ; sans lui,
la première connexion lève `E_ATLAS_DB_DRIVER_NOT_FOUND`.

Le message nomme le paquet de votre machine, par exemple `@c9up/atlas-linux-x64-gnu`. L'erreur
de chargement est la `cause` de l'exception.

Actions:

- réinstallez les dépendances avec les dépendances optionnelles activées (pas de
  `--no-optional`, pas de `--omit=optional`)
- si vous installez le paquet à la main, prenez la version exacte de `@c9up/atlas`
- sur Alpine (musl), les paquets Linux visent la glibc et ne se chargent pas
- si le message dit qu'il n'y a pas de binaire précompilé, votre plateforme n'est pas construite :
  atlas fournit Linux x64 et arm64, macOS x64 et arm64, et Windows x64

## `E_INVALID_COLUMN`

Cause: colonne inconnue dans les métadonnées d'entité.

Actions:

- vérifier les décorateurs `@Column`
- vérifier les hypothèses de naming (camelCase vs snake_case)
- valider la whitelist de colonnes dynamiques

## `whereRaw()` ou `joinRaw()` lève une erreur

Cause: mode strict Atlas activé.

Actions:

- migrer vers les APIs structurées (`whereExpr`, builders de join)
- garder le raw SQL seulement en dernier recours

## Curseur invalide en `cursorPaginate`

Cause: curseur invalide ou altéré.

Action:

- traiter comme erreur d'entrée client (`400`)

## `findOrFail` lève une erreur

Cause: ligne introuvable.

Action:

- utiliser `find` quand `null` est acceptable
- mapper en HTTP `404`

## Warning migration non atomique

Cause: l'adapter n'implémente pas `runInTransaction`.

Actions:

- implémenter `runInTransaction(batch)` dans l'adapter
- éviter les migrations prod sans support atomique

## `E_ATLAS_INSECURE_SSLMODE`

Cause: la connexion demande `sslmode=prefer` ou `allow`, dans son URL ou par
`PGSSLMODE`. Les deux repassent en clair quand le TLS échoue, sans le dire.

Actions:

- `sslmode=disable` pour une base sur un réseau que vous contrôlez
- sinon `sslmode=verify-full` avec `sslrootcert` (voir
  [Connexions chiffrées](/fr/guides/database/orm/connections#connexions-chiffrees-tls))

## Connexion TLS refusée

Le message dit quel côté refuse:

- `not valid for name "…"`: le certificat du serveur ne nomme pas l'hôte de
  l'URL. Connectez-vous avec un nom que le certificat contient.
- `UnknownIssuer`: le certificat du serveur n'est pas signé par `sslrootcert`.
- `requires a valid client certificate` ou `UnknownCA`: le serveur attend un
  certificat client (`sslcert`, `sslkey`) signé par l'autorité qu'il reconnaît.
- `Cannot read the TLS …`, `… is not a PEM file`: le fichier nommé est absent
  ou illisible par le processus.
- une clé qui `is encrypted`: la déchiffrer avec la commande `openssl pkey`
  que donne le message.

## `pool timed out while waiting for an open connection`

Cause: le pool n'a pas pu ouvrir ses `pool.min` connexions à temps. Le
serveur les a refusées, ou n'a pas répondu. Un PostgreSQL à
`max_connections`, ou un proxy à sa propre limite de sessions, refuse avec
`too many connections`, et le pool réessaie jusqu'à l'échéance.

Actions:

- baisser `pool.min` / `pool.max`, ou relever la limite du serveur
- compter les sessions qu'ouvre chaque instance de l'app: chaque connexion
  du pool en tient une

## Une requête échoue juste après que le serveur a fermé la connexion

Cause: le serveur a redémarré, ou fermé la session, moins d'une seconde après le
dernier usage de la connexion. Atlas ne teste pas une connexion utilisée aussi
récemment: la requête suivante rencontre donc la connexion fermée et échoue:

- `E_ATLAS_QUERY_FAILED` avec `terminating connection due to administrator
  command` quand PostgreSQL a annoncé qu'il fermait la session
- `E_ATLAS_CONNECTION_FAILED` quand la connexion s'est coupée sans prévenir

La requête d'après ouvre une nouvelle connexion.

Actions:

- relancer une lecture qui a échoué ainsi
- avant de relancer une écriture, vérifier si elle a été appliquée: le serveur a
  pu l'exécuter avant la coupure
