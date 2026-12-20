# Venir d’AdonisJS

Ce guide couvre ce qui change pour une application qui vient d’AdonisJS :

- Ça déconnecte vos utilisateurs une fois
- Ça change ce que votre code doit écrire
- Ça répond autrement sur un point précis
- Ça refuse ce que l'amont accepte
- Frontières NAPI
- Paquets sans équivalent amont

Ream suit le SDK AdonisJS v7, mais n'en est pas un remplacement direct. Cette
page est la liste complète de ce qu'une migration doit savoir : partout où Ream
répond délibérément autrement, pourquoi, et ce que vous devez changer.

Pour un exemple suivi de bout en bout, lisez le [guide de migration pas à pas](/fr/start/migrating-from-adonisjs).

Tout ce qui n'est pas listé ici est censé se comporter comme en amont. Si ce
n'est pas le cas, c'est un bug — signalez-le.

## Ça déconnecte vos utilisateurs une fois

**Chiffrement.** Les cookies sont chiffrés en AES-256-GCM, ce qu'AdonisJS
configure par défaut aujourd'hui ; la construction CBC + HMAC y survit sous le
nom de driver `legacy`. Un cookie écrit par une application utilisant cet ancien
format ne peut pas être déchiffré ici : chaque utilisateur connecté est
déconnecté une fois, au déploiement. Prévoyez la bascule à une heure creuse.

## Ça change ce que votre code doit écrire

**`query.pojo()` doit terminer la chaîne.** En amont, `pojo()` est un drapeau
sur le builder, qui reste donc disponible ensuite. Ici il rend une vue
terminale : attendable pour les lignes, et chaînable vers `first()`. Déplacez
`.pojo()` à la fin — `query.where(...).orderBy(...).pojo()`. Une chaîne dans
l'ancien ordre ne compile pas, donc rien ne change en silence.

**Une stratégie de nommage personnalisée rend l'ATTRIBUT.**
`relationForeignKey` répond avec la propriété du modèle (`userId`), et Atlas en
dérive la colonne via le `columnName()` de la même stratégie — la forme utilisée
en amont. Une stratégie reprise d'amont ne demande aucun changement ; une écrite
contre une version antérieure de Ream, qui rendait `user_id`, si.

**`number()` refuse une chaîne vide.** En amont, elle passe par `Number("")`,
soit `0` : un champ texte jamais touché devient silencieusement une quantité
nulle, et aucune règle suivante ne peut la distinguer d'un « 0 » tapé.
Utilisez `.optional()` pour accepter l'absence du champ.

**Inker compile une balise personnalisée au rendu.** Edge émet du JavaScript et
exécute `compile` une fois ; Inker analyse en Rust et rend en parcourant l'AST,
donc `compile` s'exécute à chaque rendu. Le modèle d'écriture est le même. Seules
les balises inline (`block: false`) sont supportées pour l'instant.

**Les chemins de route commencent par un slash, préfixes compris.**
`router.post('login', …)` dans `.prefix('auth')` ne correspond à rien ; écrivez
`'/login'` et `'/auth'`.

**Une requête en échec est traitée comme celle d'un navigateur, sauf si elle
demande du JSON.** Le middleware `force_json_response` du kit de démarrage n'a
pas d'équivalent : une erreur de validation sur une requête sans
`accept: application/json` reçoit la réponse d'un envoi de formulaire (une
redirection), pas un 422. Envoyez l'en-tête depuis les clients d'API et les tests.

**`ctx.auth` a des membres optionnels dans ses types, et l'id de l'utilisateur
est une chaîne.** `auth.use('web')`, `getUserOrFail()` et le reste existent
quand warden est enregistré, mais Ream ne possède pas de paquet d'auth : les
types ne peuvent pas le promettre, il faut donc les restreindre une fois dans
un helper. L'`id` du payload utilisateur est un `string` ; une clé numérique
passe par `String()` puis revient. `middleware.auth()` n'existe pas : protégez
une route ou un groupe avec `.guard('web')`.

**Les modèles déclarent leurs colonnes et hachent eux-mêmes leurs mots de
passe.** Il n'y a pas de `database/schema.ts` généré ;
`compose(Schema, withAuthFinder(hash))` devient un hook `@beforeSave()` plus
`authFinder` de warden. Deux modèles qui se référencent ont besoin d'un alias
générique (`type Relation<T> = T`) sur la propriété de relation, sinon les
métadonnées de décorateur échouent avec `Cannot access 'User' before
initialization`.

**Une migration écrit une clé étrangère `references('users.id')`.** Une colonne
n'a pas de `.inTable()`, et l'action est en minuscules (`onDelete('cascade')`).

**`unique` et `exists` prennent un callback.** La forme `{ table, column }` de
`vine` n'existe pas ; le callback répond `true` quand la valeur est libre, et le
schéma est validé de façon asynchrone.

**Le store de session par cookie demande une `blacklist` pour le guard de
session de warden.** Sans elle, le premier login lève `E_WARDEN_INVALID_CONFIG`.

**Les tests passent de Japa à helix.** Les fichiers sont `*.test.ts`, les
assertions sont `expect`, il n'y a pas de `testUtils.db()` (migrez avant le run,
videz les tables vous-même), le `loginAs()` d'un guard de session demande un
`sessionSeeder` que le plugin n'accepte pas encore, et des fichiers qui
partagent une base SQLite demandent `--threads=1`.

Le [guide de migration](/fr/start/migrating-from-adonisjs) montre chacun de ces
points en contexte.

**Certaines capacités sont des peers optionnels.** Ne les installez que si vous
utilisez la fonctionnalité : `vite` pour le rendu serveur en développement
(Photon), `ical-generator` pour `icalEvent(callback)` (Rover). Sans eux, la
fonctionnalité est éteinte, pas cassée.

## Ça répond autrement sur un point précis

**`request.cookie(name, fallback)` conserve la chaîne vide.** En amont, le repli
se fait avec `||` : un cookie délibérément écrit `""` se relit comme le
fallback. Une préférence effacée est une valeur que quelqu'un a écrite. Le
doc-comment d'amont sur cette ligne décrit d'ailleurs `??`, ce que fait ceci.

## Ça refuse ce que l'amont accepte

Chacun de ces refus est délibéré.

- **Rune** refuse une clé `__proto__`. Le compilateur amont émet une copie
  `for…in` qui assigne directement dans la sortie, remplaçant son prototype.
- **Relay** refuse un abonnement par défaut ; vous l'autorisez par canal.
- **Inker** masque les globales de template qui laissent un template atteindre
  le processus.
- **Un upload qui écraserait un fichier existant échoue atomiquement.** L'amont
  teste puis renomme : deux uploads sur le même nom peuvent tous deux réussir,
  l'un écrasant l'autre en silence.

## Frontières NAPI

La couche HTTP tourne en Rust, et deux choses en découlent :

- **Les uploads multipart sont gardés en mémoire.** Il n'y a pas de fichier
  temporaire, donc `multipart.tmpDir` est refusé à la construction et il n'y a
  pas de `E_MISSING_FILE_TMP_PATH` — rien ne peut manquer.
- **`onFinish` ne reçoit pas de `ServerResponse`.** L'objet réponse ne traverse
  jamais la frontière.

## Paquets sans équivalent amont

`atom`, `chronos`, `comet`, `eon`, `nebula`, `nova`, `photon`, `ream-mcp`,
`station`, `transit` et `vellum` n'ont pas d'équivalent AdonisJS un-pour-un. Ils
sortent entièrement de la comparaison de parité : rien ici n'est mesuré contre
un paquet amont qui n'existe pas.
