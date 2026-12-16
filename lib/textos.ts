/**
 * Textos propios de cada categoría (SEO local y para orientar a quien llega).
 * Solo describen lo que hay en el catálogo; nada de promesas que la tienda no hizo.
 */
export const INTRO_CATEGORIA: Record<string, string> = {
  sombras: "Paletas, sombras sueltas y glitter para armar cualquier mirada, de lo nude a lo que brilla.",
  ojos: "Pestañinas, delineadores, cejas y pestañas postizas: todo lo que va alrededor de la mirada.",
  labios: "Tintas, labiales, brillos y bálsamos, en tonos para diario y para salir.",
  rostro: "Bases, correctores, polvos, rubores e iluminadores para la piel que quieras mostrar.",
  "cuidado-facial": "Limpieza, sueros, cremas, mascarillas y protector solar para una rutina completa.",
  brochas: "Sets y brochas sueltas para aplicar, difuminar y mantenerlas limpias.",
  accesorios: "Cosmetiqueras, esponjas, espejos, rizadores y lo que le falta a tu tocador.",
  ninas: "Maquillaje suave, morrales y accesorios pensados para las más pequeñas.",
};

export function introSubcategoria(nombre: string, categoria: string, n: number): string {
  return `${n} ${n === 1 ? "referencia" : "referencias"} de ${nombre.toLowerCase()} en ${categoria.toLowerCase()}, por unidad o por mayor.`;
}
