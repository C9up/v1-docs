/**
 * The demos of nebula's FileDropzone: files sent as they are dropped (the
 * upload is a timer here), and files posted with their form.
 */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import {
  Button,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FileDropzone,
  type FileDropzoneLabels,
  type FileDropzoneUploadOptions,
  fieldIds,
  formatBytes,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

const FRENCH_UNITS = ['o', 'Ko', 'Mo', 'Go', 'To'] as const

const FRENCH: Partial<FileDropzoneLabels> = {
  prompt: 'Glissez des fichiers ici ou cliquez pour parcourir',
  dropping: 'Déposez les fichiers ici',
  remove: (name) => `Retirer ${name}`,
  cancel: (name) => `Annuler l’envoi de ${name}`,
  retry: (name) => `Réessayer ${name}`,
  uploading: (percent) => (percent === null ? 'Envoi…' : `Envoi… ${percent} %`),
  uploadFailed: 'Échec de l’envoi',
  added: (names) => (names.length === 1 ? `${names[0]} ajouté` : `${names.length} fichiers ajoutés`),
  removed: (name) => `${name} retiré`,
  uploaded: (name) => `${name} envoyé`,
  failed: (name, message) => `Impossible d’envoyer ${name} : ${message}`,
  rejectedType: (names) =>
    names.length === 1
      ? `${names[0]} n’est pas d’un type accepté.`
      : `${names.length} fichiers ne sont pas d’un type accepté.`,
  rejectedSize: (names, max) =>
    names.length === 1 ? `${names[0]} dépasse ${max}.` : `${names.length} fichiers dépassent ${max}.`,
  rejectedCount: (max) =>
    max === 1 ? 'Un seul fichier peut être ajouté.' : `${max} fichiers au plus peuvent être ajoutés.`,
}

const labels = (lang: Lang): Partial<FileDropzoneLabels> | undefined => (lang === 'fr' ? FRENCH : undefined)

const formatSize = (lang: Lang) => (bytes: number): string =>
  lang === 'fr' ? formatBytes(bytes, { locale: 'fr', units: FRENCH_UNITS }) : formatBytes(bytes)

/**
 * A pretend upload: ten steps of 200 ms. One attempt in three loses the
 * connection at 60 %, so the retry button can be tried.
 */
function fakeUpload(lang: Lang) {
  let attempts = 0
  return (file: File, { signal, onProgress }: FileDropzoneUploadOptions): Promise<string> =>
    new Promise((resolve, reject) => {
      attempts += 1
      const failing = attempts % 3 === 2
      let done = 0
      const timer = setInterval(() => {
        done += 0.1
        onProgress(done)
        if (failing && done >= 0.6) {
          clearInterval(timer)
          reject(new Error(say(lang, 'Connection lost', 'Connexion perdue')))
        } else if (done >= 0.999) {
          clearInterval(timer)
          resolve(`upload-${attempts}-${file.name}`)
        }
      }, 200)
      signal.addEventListener('abort', () => {
        clearInterval(timer)
        reject(signal.reason)
      })
    })
}

function fileDropzone(lang: Lang): TemplateResult {
  const ids = fieldIds()
  const error = signal<string | undefined>(undefined)
  return html`<div class="mx-auto w-full max-w-md py-6">${Field({
    ids,
    invalid: () => error() !== undefined,
    children: () => html`
      ${FieldLabel({ children: say(lang, 'Attachments', 'Pièces jointes') })}
      ${FileDropzone({
        id: ids.control,
        name: 'attachments',
        describedBy: ids.describedBy,
        invalid: () => error() !== undefined,
        accept: 'image/*,.pdf,.txt',
        multiple: true,
        maxFiles: 4,
        maxSize: 5 * 1024 * 1024,
        description: say(lang, 'Images, PDF or text, up to 5 MB each.', 'Images, PDF ou texte, 5 Mo au plus chacun.'),
        upload: fakeUpload(lang),
        onError: (rejected) => error(rejected?.message),
        labels: labels(lang),
        formatSize: formatSize(lang),
      })}
      ${FieldDescription({
        children: say(lang, 'Up to four files, sent as soon as they are added.', 'Quatre fichiers au plus, envoyés dès leur ajout.'),
      })}
      ${FieldError({ children: error })}
    `,
  })}</div>`
}

function fileDropzoneForm(lang: Lang): TemplateResult {
  const ids = fieldIds()
  const error = signal<string | undefined>(undefined)
  const sent = signal<string | undefined>(undefined)
  return html`<form
    method="post"
    enctype="multipart/form-data"
    class="mx-auto flex w-full max-w-md flex-col gap-4 py-6"
    @submit="${(event: SubmitEvent) => {
      event.preventDefault()
      if (!(event.currentTarget instanceof HTMLFormElement)) return
      const names = new FormData(event.currentTarget)
        .getAll('resume')
        .flatMap((value) => (value instanceof File && value.name !== '' ? [value.name] : []))
      sent(
        names.length === 0
          ? say(lang, 'The form would post no file.', 'Le formulaire n’enverrait aucun fichier.')
          : say(lang, `The form would post: ${names.join(', ')}`, `Le formulaire enverrait : ${names.join(', ')}`),
      )
    }}"
  >
    ${Field({
      ids,
      invalid: () => error() !== undefined,
      children: () => html`
        ${FieldLabel({ children: 'CV' })}
        ${FileDropzone({
          id: ids.control,
          name: 'resume',
          describedBy: ids.describedBy,
          invalid: () => error() !== undefined,
          accept: '.pdf',
          maxSize: 2 * 1024 * 1024,
          description: say(lang, 'One PDF, up to 2 MB.', 'Un PDF, 2 Mo au plus.'),
          onError: (rejected) => error(rejected?.message),
          labels: lang === 'fr' ? { ...FRENCH, prompt: 'Glissez un fichier ici ou cliquez pour parcourir', dropping: 'Déposez le fichier ici' } : undefined,
          formatSize: formatSize(lang),
        })}
        ${FieldError({ children: error })}
      `,
    })}
    ${Button({ type: 'submit', class: 'self-start', children: say(lang, 'Apply', 'Postuler') })}
    <p class="text-sm text-muted-foreground" role="status">${() => sent() ?? ''}</p>
  </form>`
}

export const FILE_DROPZONE: Record<string, Demo> = {
  'file-dropzone': fileDropzone,
  'file-dropzone-form': fileDropzoneForm,
}
