import type { Locator, Page } from "@playwright/test";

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
