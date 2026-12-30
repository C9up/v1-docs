# Client d'API et services

Ce guide mène une page de zéro à un service qui appelle le serveur :

- Lequel utiliser
- Déclarer le client — `createApi`
- Écrire un service — `Service`
- L'utiliser dans une page — `command`
- Envoyer des fichiers — `upload`
- Enregistrer ou afficher des fichiers — `download`, `blob`, `saveFile`
- Quand la session est finie — `onUnauthorized`
- Tester un service

## Lequel utiliser

| Vous voulez | Utilisez |
|---|---|
| faire un appel à votre serveur, depuis une page sans service | `http` |
| régler une fois pour l'app l'URL de base, le jeton et la fin de session | `createApi()` |
| regrouper ce que l'app demande sur un sujet : clients, factures, documents | une classe qui étend `Service` |
| lancer un appel quand une personne le demande, et montrer qu'il est en cours | [`command()`](/fr/guides/frontend/aurora/forms#actions-async-—-command) autour de la méthode du service |
| charger ce que la page affiche, et le garder à jour | [`resource()`](/fr/guides/frontend/aurora/forms#charger-des-donnees-—-resource) autour de la méthode du service |

## Déclarer le client — `createApi`

`createApi` a son propre point d'entrée, car il a besoin de `@c9up/comet` pour les appels RPC :

```bash
pnpm add @c9up/comet
```

```ts
// resources/pages/services/api.ts
import { redirect } from '@c9up/aurora'
import { createApi } from '@c9up/aurora/api'

export const api = createApi({
  onUnauthorized: () => redirect('/login'),
})
```

Une page connectée par un cookie de session n'a besoin de rien de plus : le cookie part tout seul, et l'[en-tête CSRF](/fr/guides/apis/json-rpc-clients#csrf-—-x-xsrf-token-automatique) est ajouté. Avec un jeton bearer, dites où le lire. Il est relu à chaque requête :

```ts
import { storage } from '@c9up/aurora'
import { createApi } from '@c9up/aurora/api'

export const api = createApi({ token: () => storage.get('token') })
```

`api` est un [`HttpClient`](/fr/guides/frontend/aurora/browser#client-http), avec ses méthodes `get`, `post`, `put`, `patch`, `delete`, `attempt` et `raw`, qui fait aussi des appels [JSON-RPC](/fr/guides/apis/json-rpc) :

```ts
const clients = await api.call<Client[]>('client.list', { page: 1 })
await api.notify('audit.log', { event: 'opened' })
```

Les appels RPC vont à `/rpc`, ou au `rpcUrl` que vous donnez. `api.extend(options)` crée un client avec d'autres options par-dessus celles-ci, sur la même session.

## Écrire un service — `Service`

```ts
// resources/pages/services/client.ts
import { Service } from '@c9up/aurora/api'
import { api } from './api.js'

class ClientService extends Service {
  prefix = 'client'

  list() {
    return this.call<Client[]>('list') // la méthode RPC client.list
  }
  create(values: NewClient) {
    return this.call<Client>('create', values)
  }
  remind(id: string) {
    return this.call('remind', { id })
  }
  setPhoto(id: string, file: File) {
    return this.api.upload<Client>(`/clients/${id}/photo`, { file })
  }
}

export const clientService = new ClientService(api)
```

La ligne de commande écrit ce fichier, et `services/api.js` quand il n'y en a pas :

```bash
ream make:page-service client            # resources/pages/services/client.js
ream make:page-service work-category     # appelle work-category.list
```

Elle écrit du JavaScript, la forme sous laquelle les pages sont servies ; `--ts` écrit du TypeScript, pour une app qui compile ses pages. Le service écrit n'a que `list()` : les autres méthodes ci-dessus sont à ajouter. Un service existant n'est écrasé qu'avec `--force`, et `services/api.js` ne l'est jamais. Une app configurée avant l'existence de cette commande ajoute `() => import('@c9up/aurora/commands')` à `commands` dans son `reamrc.ts`.

- `prefix` est placé devant chaque nom de méthode. Omettez-le pour écrire les noms complets.
- Les verbes HTTP sont sur `this.api`, pour qu'un service puisse avoir son propre `upload`.
- `call<T>()` dit ce que vous attendez et ne vérifie rien. Passez `parse` pour vérifier le résultat et obtenir son type : `this.call('list', undefined, { parse: readClients })`.
- Avec l'option `noImplicitOverride` de TypeScript, écrivez `override prefix = 'client'`.

## L'utiliser dans une page — `command`

```ts
import { command, component, errorMessage, fieldErrors, form, html, signal } from '@c9up/aurora'
import { clientService } from './services/client.js'

const NewClientForm = component(() => {
  const notice = signal('')
  const fields = form({
    initial: { name: '', email: '' },
    submit: (values) => clientService.create(values),
  })
    .onSuccess(() => notice('Enregistré'))
    .onFail((error) => {
      fields.setErrors(fieldErrors(error))
      notice(errorMessage(error, "Le client n'a pas été enregistré"))
    })
  const name = fields.field('name')
  const remind = command((id: string) => clientService.remind(id))

  return html`
    <form @submit=${(event: SubmitEvent) => fields.handleSubmit(event)}>
      <input .value=${name.value} @input=${(event: InputEvent) => {
        if (event.target instanceof HTMLInputElement) name.set(event.target.value)
      }}>
      <span>${name.error}</span>
      <button ?disabled=${fields.submitting}>Enregistrer</button>
      <p role="status">${notice}</p>
    </form>
    <button type="button" ?disabled=${remind.loading} @click=${() => remind.run('42')}>Relancer</button>
  `
})
```

Donnez à `command` une fonction qui appelle la méthode, comme ci-dessus. `command(clientService.remind)` perdrait le `this` de la méthode.

`errorMessage` et `fieldErrors` lisent les erreurs REST et RPC, et ne lèvent jamais d'erreur. `errorMessage(error, fallback)` donne le message du premier champ refusé, sinon celui du serveur, sinon le texte de repli : hors ligne, ou quand le serveur a planté, aucun message n'est destiné à une personne. Sans texte de repli, elle donne le mot « Error » : écrivez-en donc un. `fieldErrors(error)` donne un message par champ refusé, `{ email: 'Adresse invalide' }`.

## Envoyer des fichiers — `upload`

```ts
const Documents = component(() => {
  const sending = signal<Upload<Doc> | null>(null)
  const notice = signal('')

  async function send(file: File) {
    const upload = api.upload<Doc>('/documents', { file, kind: 'invoice' })
    sending(upload)
    try {
      notice(`${(await upload).name} a été envoyé`)
    } catch (error) {
      if (!isAbortError(error)) notice(errorMessage(error, "Le fichier n'a pas été envoyé"))
    } finally {
      sending(null)
    }
  }

  return html`
    <input type="file" @change=${(event: Event) => {
      const file = event.target instanceof HTMLInputElement ? event.target.files?.[0] : undefined
      if (file) void send(file)
    }}>
    ${() => {
      const upload = sending()
      return upload && html`
        <progress max="1" .value=${upload.progress}></progress>
        <button @click=${() => upload.abort()}>Annuler</button>
      `
    }}
    <p role="status">${notice}</p>
  `
})
```

`upload` renvoie une promesse de la réponse du serveur, avec `progress`, un signal de 0 à 1, et `abort()`. Un envoi annulé rejette avec une erreur que `isAbortError` reconnaît.

- Un champ est un fichier, un texte, un nombre, un booléen, ou une liste de ceux-ci. `null` et `undefined` sont omis. Toute autre valeur lève [`E_AURORA_UPLOAD_FIELD`](/fr/reference/errors#e-aurora-upload-field).
- Pour plusieurs fichiers, nommez le champ comme le serveur l'attend : `{ 'photos[]': input.files }`.
- Un `FormData` est envoyé tel quel.
- `{ method: 'PUT' }` remplace le `POST` par défaut.
- La progression est mesurée avec `XMLHttpRequest`. Là où il n'existe pas (côté serveur), ou avec `credentials: 'omit'`, qu'il ne sait pas respecter, `progress` reste à 0 jusqu'à la fin de l'envoi.

### Suivre n'importe quel corps : `onUploadProgress`

Chaque requête accepte `onUploadProgress`, une fonction qui reçoit la part du corps déjà envoyée, de 0 à 1. Elle sert pour un corps qui n'est pas un formulaire (un `Blob`, des octets), ou pour alimenter un composant qui attend une fonction, comme `FileDropzone` de nebula :

```ts
await api.put(`/clients/${id}/photo`, file, {
  onUploadProgress: (fraction) => percent(Math.round(fraction * 100)),
})

FileDropzone({
  upload: (file, { signal, onProgress }) =>
    api.upload('/documents', { file }, { signal, onUploadProgress: onProgress }),
})
```

`1` arrive une seule fois, en dernier. Les en-têtes, le `signal`, le `timeout` et les erreurs sont ceux de toute autre requête. Elle est ignorée, et jamais appelée, là où rien ne peut être mesuré : hors d'un navigateur, avec `credentials: 'omit'`, pour un `ReadableStream`, et sans corps.

## Enregistrer ou afficher des fichiers — `download`, `blob`, `saveFile`

```ts
await api.download(`/documents/${id}/download`, { filename: 'facture.pdf' })
```

`download` récupère le fichier avec la session ou le jeton, et l'enregistre sur l'appareil de la personne. Il prend le nom que donne le serveur, sinon `filename`, sinon la fin de l'URL. Si le serveur refuse, il rejette et la page reste en place, là où un simple lien la remplacerait par l'erreur.

Pour afficher un fichier au lieu de l'enregistrer, prenez ses octets :

```ts
const Preview = component((props: { id: string }) => {
  const address = signal('')
  onMount(() => {
    let url = ''
    let gone = false
    void api.blob(`/documents/${props.id}/download`).then(({ blob }) => {
      if (gone) return
      url = URL.createObjectURL(blob)
      address(url)
    }).catch(() => {})
    return () => {
      gone = true
      if (url) URL.revokeObjectURL(url)
    }
  })
  return html`<img src=${() => address() || null} alt="">`
})
```

`saveFile` enregistre ce que la page a déjà :

```ts
saveFile('clients.csv', rows.join('\n'), 'text/csv')
```

`download` et `saveFile` ont besoin d'un navigateur : côté serveur, ils lèvent [`E_AURORA_NO_BROWSER`](/fr/reference/errors#e-aurora-no-browser). `upload`, `blob` et `download` sont sur tout `HttpClient`, `http` compris.

## Quand la session est finie — `onUnauthorized`

`onUnauthorized` s'exécute quand une requête est refusée parce que personne n'est connecté : un HTTP 401, ou le code RPC -32001, celui que Ream répond. Elle s'exécute une seule fois pour des requêtes refusées ensemble. L'appelant reçoit quand même l'erreur.

Elle ne s'exécute pas pour un droit refusé (403) ni pour une requête vers une autre origine. Un formulaire de connexion est lui aussi refusé par un 401, cette fois à cause du mot de passe : signalez cet appel à part.

```ts
await api.post('/auth/login', credentials, { onUnauthorized: false })
```

Si vos handlers RPC lèvent un code à vous, ou utilisent -32001 pour autre chose, dites quelles erreurs comptent. Sinon, une opération refusée déconnecterait la personne :

```ts
import { redirect } from '@c9up/aurora'
import { createApi } from '@c9up/aurora/api'
import { isRpcError } from '@c9up/aurora/rpc'

export const api = createApi({
  isUnauthorized: (error) => isRpcError(error) && error.code === -32000,
  onUnauthorized: () => redirect('/login'),
})
```

## Tester un service

Un service reçoit son client par son constructeur : un test lui en donne donc un autre, sans réseau. Exportez la classe pour cela :

```ts
const answers = Object.assign(createApi(), { call: async () => [{ id: '1', name: 'Ada' }] })
const service = new ClientService(answers)
```

## Étapes suivantes

- [Formulaires et actions](/fr/guides/frontend/aurora/forms) — `command`, `form` et `resource`
- [JSON-RPC](/fr/guides/apis/json-rpc) — le côté serveur des appels
- [Outils du navigateur](/fr/guides/frontend/aurora/browser#client-http) — `HttpClient` en détail
