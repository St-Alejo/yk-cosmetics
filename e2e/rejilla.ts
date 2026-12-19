import type { Locator, Page } from "@playwright/test";

/**
 * El cajón al agregar abre con la primera «Agregar» de la visita (lib/cajon.ts). Las pruebas que
 * no son del cajón empiezan con la visita ya marcada, como quien ya lo vio y lo cerró; las del
 * cajón están en e2e/cajon.spec.ts.
 */
export async function sinCajon(page: Page): Promise<void> {
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem("yk-cajon", "1");
    } catch {
      // sin sessionStorage el cajón tampoco recuerda: abriría en cada carga
    }
  });
}

/**
 * Un botón de una baldosa (R9.3): con ratón, «Agregar» y «Elegir tono» son una barra que sube
 * al pasar el puntero por la baldosa; en el celular es el «+» de siempre, a la vista. Antes de
 * tocarlo se pasa el puntero por la foto, como haría una persona con ratón.
 */
export async function tocarEnBaldosa(boton: Locator): Promise<void> {
  const baldosa = boton.locator("xpath=ancestor::*[@data-tarjeta][1]");
  await baldosa.locator("[data-foto]").first().hover();
  await boton.click();
}

/** «Agregar <nombre> a la bolsa» desde la rejilla, la lista o una fila. */
export function agregarDesdeRejilla(ambito: Page | Locator, nombre: string): Promise<void> {
  return tocarEnBaldosa(ambito.getByRole("button", { name: `Agregar ${nombre} a la bolsa` }));
}
