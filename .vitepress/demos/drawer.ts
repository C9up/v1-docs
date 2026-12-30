/** The demos of nebula's Drawer snap points and nested drawers. */

import { html, signal, type TemplateResult } from '@c9up/aurora'
import {
  buttonVariants,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerNestedRoot,
  DrawerTitle,
  DrawerTrigger,
} from '@c9up/nebula'
import { type Demo, type Lang, say } from './shared'

function drawerSnapPoints(lang: Lang): TemplateResult {
  const snapPoints = [0.3, 0.6, 1]
  const active = signal<number | string | null>(snapPoints[0] ?? null)
  return html`<div class="flex flex-col items-start gap-3">
    ${Drawer({
      snapPoints,
      activeSnapPoint: active,
      setActiveSnapPoint: (point) => active(point),
      children: () => html`
        ${DrawerTrigger({
          class: buttonVariants({ variant: 'outline' }),
          children: say(lang, 'Open with snap points', 'Ouvrir avec des points d’arrêt'),
        })}
        ${DrawerContent({
          handleLabel: say(lang, 'Drawer height', 'Hauteur du tiroir'),
          children: () => html`
            <div class="mx-auto w-full max-w-sm">
              ${DrawerHeader({
                children: html`
                  ${DrawerTitle({ children: say(lang, 'Three heights', 'Trois hauteurs') })}
                  ${DrawerDescription({
                    children: say(
                      lang,
                      'Drag it, or focus the handle and use the arrow keys, Home and End.',
                      'Glissez-le, ou mettez la poignée au focus et utilisez les flèches, Début et Fin.',
                    ),
                  })}
                `,
              })}
              <p class="px-4 text-sm text-muted-foreground">
                ${() => say(lang, `Stopped at ${Math.round(Number(active()) * 100)}% of the screen.`, `Arrêté à ${Math.round(Number(active()) * 100)} % de l’écran.`)}
              </p>
              ${DrawerFooter({
                children: DrawerClose({
                  class: buttonVariants({ variant: 'outline' }),
                  children: say(lang, 'Close', 'Fermer'),
                }),
              })}
            </div>
          `,
        })}
      `,
    })}
  </div>`
}

function drawerNested(lang: Lang): TemplateResult {
  return Drawer({
    children: () => html`
      ${DrawerTrigger({
        class: buttonVariants({ variant: 'outline' }),
        children: say(lang, 'Open the first drawer', 'Ouvrir le premier tiroir'),
      })}
      ${DrawerContent({
        children: () => html`
          <div class="mx-auto w-full max-w-sm">
            ${DrawerHeader({
              children: html`
                ${DrawerTitle({ children: say(lang, 'First drawer', 'Premier tiroir') })}
                ${DrawerDescription({
                  children: say(lang, 'A second one opens over this one.', 'Un second s’ouvre par-dessus.'),
                })}
              `,
            })}
            ${DrawerFooter({
              children: html`
                ${DrawerNestedRoot({
                  children: () => html`
                    ${DrawerTrigger({
                      class: buttonVariants(),
                      children: say(lang, 'Open the second drawer', 'Ouvrir le second tiroir'),
                    })}
                    ${DrawerContent({
                      children: () => html`
                        <div class="mx-auto w-full max-w-sm">
                          ${DrawerHeader({
                            children: html`
                              ${DrawerTitle({ children: say(lang, 'Second drawer', 'Second tiroir') })}
                              ${DrawerDescription({
                                children: say(
                                  lang,
                                  'Escape closes this one first, then the first.',
                                  'Échap ferme celui-ci d’abord, puis le premier.',
                                ),
                              })}
                            `,
                          })}
                          ${DrawerFooter({
                            children: DrawerClose({
                              class: buttonVariants({ variant: 'outline' }),
                              children: say(lang, 'Done', 'Terminé'),
                            }),
                          })}
                        </div>
                      `,
                    })}
                  `,
                })}
                ${DrawerClose({
                  class: buttonVariants({ variant: 'outline' }),
                  children: say(lang, 'Close', 'Fermer'),
                })}
              `,
            })}
          </div>
        `,
      })}
    `,
  })
}

export const DRAWER: Record<string, Demo> = {
  'drawer-snap-points': drawerSnapPoints,
  'drawer-nested': drawerNested,
}
