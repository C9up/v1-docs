# API client and services

This guide takes a page from nothing to a service that calls the server:

- Which one to use
- Declare the client — `createApi`
- Write a service — `Service`
- Use it in a page — `command`
- Send files — `upload`
- Save or show files — `download`, `blob`, `saveFile`
- When the session is over — `onUnauthorized`
- Testing a service

## Which one to use

| You want to | Use |
|---|---|
| make one call to your own server, from a page that has no service | `http` |
| set the base URL, the token and the end of the session once for the app | `createApi()` |
| group what the app asks about one subject: clients, invoices, documents | a class that extends `Service` |
| run a call when a person asks for it, and show that it is running | [`command()`](/en/guides/frontend/aurora/forms#async-actions-—-command) around the service's method |
| load what the page shows, and keep it up to date | [`resource()`](/en/guides/frontend/aurora/forms#loading-data-—-resource) around the service's method |

## Declare the client — `createApi`

`createApi` is on its own entry, because it needs `@c9up/comet` for the RPC calls:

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

A page signed in by a session cookie needs nothing more: the cookie goes along by itself, and the [CSRF header](/en/guides/apis/json-rpc-clients#csrf-—-automatic-x-xsrf-token) is added. With a bearer token, say where to read it. It is read again for each request:

```ts
import { storage } from '@c9up/aurora'
import { createApi } from '@c9up/aurora/api'

export const api = createApi({ token: () => storage.get('token') })
```

`api` is an [`HttpClient`](/en/guides/frontend/aurora/browser#http-client), with its `get`, `post`, `put`, `patch`, `delete`, `attempt` and `raw`, that also makes [JSON-RPC](/en/guides/apis/json-rpc) calls:

```ts
const clients = await api.call<Client[]>('client.list', { page: 1 })
await api.notify('audit.log', { event: 'opened' })
```

RPC calls go to `/rpc`, or to the `rpcUrl` you give. `api.extend(options)` makes a client with other options over these, on the same session.

## Write a service — `Service`

```ts
// resources/pages/services/client.ts
import { Service } from '@c9up/aurora/api'
import { api } from './api.js'

class ClientService extends Service {
  prefix = 'client'

  list() {
    return this.call<Client[]>('list') // the RPC method client.list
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

The command line writes this file, and `services/api.js` when there is none:

```bash
ream make:page-service client            # resources/pages/services/client.js
ream make:page-service work-category     # calls work-category.list
```

It writes JavaScript, which is what pages are served as; `--ts` writes TypeScript, for an app that compiles its pages. The service it writes has `list()` alone: the other methods above are yours to add. An existing service is overwritten only with `--force`, and `services/api.js` never is. An app configured before this command existed adds `() => import('@c9up/aurora/commands')` to `commands` in its `reamrc.ts`.

- `prefix` is put before each method name. Leave it out to write full names.
- The HTTP verbs are on `this.api`, so that a service can have an `upload` of its own.
- `call<T>()` says what you expect and checks nothing. Pass `parse` to check the result and get its type: `this.call('list', undefined, { parse: readClients })`.
- With TypeScript's `noImplicitOverride`, write `override prefix = 'client'`.

## Use it in a page — `command`

```ts
import { command, component, errorMessage, fieldErrors, form, html, signal } from '@c9up/aurora'
import { clientService } from './services/client.js'

const NewClientForm = component(() => {
  const notice = signal('')
  const fields = form({
    initial: { name: '', email: '' },
    submit: (values) => clientService.create(values),
  })
    .onSuccess(() => notice('Saved'))
    .onFail((error) => {
      fields.setErrors(fieldErrors(error))
      notice(errorMessage(error, 'The client was not saved'))
    })
  const name = fields.field('name')
  const remind = command((id: string) => clientService.remind(id))

  return html`
    <form @submit=${(event: SubmitEvent) => fields.handleSubmit(event)}>
      <input .value=${name.value} @input=${(event: InputEvent) => {
        if (event.target instanceof HTMLInputElement) name.set(event.target.value)
      }}>
      <span>${name.error}</span>
      <button ?disabled=${fields.submitting}>Save</button>
      <p role="status">${notice}</p>
    </form>
    <button type="button" ?disabled=${remind.loading} @click=${() => remind.run('42')}>Remind</button>
  `
})
```

Give `command` a function that calls the method, as above. `command(clientService.remind)` would lose the method's `this`.

`errorMessage` and `fieldErrors` read REST and RPC errors, and never throw. `errorMessage(error, fallback)` gives the first refused field's message, else the server's, else the fallback: offline, or when the server crashed, there is no message meant for a person. Without a fallback it gives the word "Error", so write one. `fieldErrors(error)` gives one message per refused field, `{ email: 'Not an address' }`.

## Send files — `upload`

```ts
const Documents = component(() => {
  const sending = signal<Upload<Doc> | null>(null)
  const notice = signal('')

  async function send(file: File) {
    const upload = api.upload<Doc>('/documents', { file, kind: 'invoice' })
    sending(upload)
    try {
      notice(`${(await upload).name} was sent`)
    } catch (error) {
      if (!isAbortError(error)) notice(errorMessage(error, 'The file was not sent'))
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
        <button @click=${() => upload.abort()}>Cancel</button>
      `
    }}
    <p role="status">${notice}</p>
  `
})
```

`upload` returns a promise of the server's answer, with `progress`, a signal from 0 to 1, and `abort()`. An aborted upload rejects with an error `isAbortError` recognises.

- A field is a file, a text, a number, a boolean, or a list of those. `null` and `undefined` are left out. Anything else throws [`E_AURORA_UPLOAD_FIELD`](/en/reference/errors#e-aurora-upload-field).
- For several files, name the field as the server expects it: `{ 'photos[]': input.files }`.
- A `FormData` is sent as it is.
- `{ method: 'PUT' }` replaces the default `POST`.
- Progress is measured with `XMLHttpRequest`. Where there is none (on the server), or with `credentials: 'omit'`, which it cannot honour, `progress` stays at 0 until the file is sent.

### Follow any body: `onUploadProgress`

Every request takes `onUploadProgress`, a function told how much of the body was sent, from 0 to 1. Use it for a body that is no form (a `Blob`, bytes), or to feed a component that takes a callback, such as nebula's `FileDropzone`:

```ts
await api.put(`/clients/${id}/photo`, file, {
  onUploadProgress: (fraction) => percent(Math.round(fraction * 100)),
})

FileDropzone({
  upload: (file, { signal, onProgress }) =>
    api.upload('/documents', { file }, { signal, onUploadProgress: onProgress }),
})
```

`1` comes once, last. The headers, the `signal`, the `timeout` and the errors are those of any other request. It is ignored, and never called, where nothing can be measured: outside a browser, with `credentials: 'omit'`, for a `ReadableStream`, and without a body.

## Save or show files — `download`, `blob`, `saveFile`

```ts
await api.download(`/documents/${id}/download`, { filename: 'invoice.pdf' })
```

`download` fetches the file with the session or the token, and saves it on the person's device. It uses the name the server gives, else `filename`, else the end of the URL. When the server refuses, it rejects and the page stays where it is, where a plain link would replace the page with the error.

To show a file instead of saving it, take its bytes:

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

`saveFile` saves what the page already has:

```ts
saveFile('clients.csv', rows.join('\n'), 'text/csv')
```

`download` and `saveFile` need a browser: on the server they throw [`E_AURORA_NO_BROWSER`](/en/reference/errors#e-aurora-no-browser). `upload`, `blob` and `download` are on every `HttpClient`, `http` included.

## When the session is over — `onUnauthorized`

`onUnauthorized` runs when a request is refused because nobody is signed in: an HTTP 401, or the RPC code -32001, which is what Ream answers. It runs once for requests refused together. The caller still gets the error.

It does not run for a refused right (403) or for a request to another origin. A sign-in form is also refused with a 401, about the password this time: tell that call apart.

```ts
await api.post('/auth/login', credentials, { onUnauthorized: false })
```

If your RPC handlers throw a code of their own, or use -32001 for something else, say which errors count. Otherwise a refused operation would sign the person out:

```ts
import { redirect } from '@c9up/aurora'
import { createApi } from '@c9up/aurora/api'
import { isRpcError } from '@c9up/aurora/rpc'

export const api = createApi({
  isUnauthorized: (error) => isRpcError(error) && error.code === -32000,
  onUnauthorized: () => redirect('/login'),
})
```

## Testing a service

A service gets its client through its constructor, so a test gives it another one, with no network. Export the class for that:

```ts
const answers = Object.assign(createApi(), { call: async () => [{ id: '1', name: 'Ada' }] })
const service = new ClientService(answers)
```

## Next steps

- [Forms and actions](/en/guides/frontend/aurora/forms) — `command`, `form` and `resource`
- [JSON-RPC](/en/guides/apis/json-rpc) — the server's side of the calls
- [Browser helpers](/en/guides/frontend/aurora/browser#http-client) — `HttpClient` in detail
