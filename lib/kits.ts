/**
 * Kits armados para la propuesta (PLAN §3: /kits). Son sugerencias hechas con referencias
 * reales del catálogo; se piden por WhatsApp con sus referencias. No inventan descuentos:
 *
 * - Kits por presupuesto: suman sus precios al detal y no pasan del tope. El ahorro que
 *   muestran es el del precio por mayor, que aplica cuando el pedido surtido llega al mínimo.
 * - Surtidos para vender: pedidos por mayor que pasan el mínimo de la primera compra; muestran
 *   lo que se paga, lo que vale al detal y la ganancia. Se calculan con la misma función de la
 *   bolsa (lib/pedido.ts), promociones por cantidad incluidas.
 *
 * Código puro (sin el catálogo): las páginas y las pruebas le pasan los productos.
 */
import { resumirPedido, type ProductoParaPedido, type ResumenPedido } from "./pedido.ts";

export interface KitPresupuesto {
  slug: string;
  nombre: string;
  tope: number;
  idea: string;
  refs: string[];
}

export interface Surtido {
  slug: string;
  nombre: string;
  idea: string;
  lineas: { ref: string; cantidad: number }[];
}

export const KITS_PRESUPUESTO: KitPresupuesto[] = [
  {
    slug: "hasta-10000",
    nombre: "Brillo y mirada",
    tope: 10_000,
    idea: "Lo justo para el bolso: pestañina transparente, brillo y un lápiz con escarcha.",
    refs: ["P010", "L002", "P089"],
  },
  {
    slug: "hasta-20000",
    nombre: "Rostro fresco",
    tope: 20_000,
    idea: "Base ligera, rubor, iluminador y la esponja para fundirlo todo.",
    refs: ["R047", "R009", "R056", "A006"],
  },
  {
    slug: "hasta-40000",
    nombre: "Maquillaje completo",
    tope: 40_000,
    idea: "Sombras, pestañina, tinta, corrector y lápiz: de la mañana a la noche.",
    refs: ["S001", "P004", "L046", "R018", "P037"],
  },
];

/** El surtido que llena la bolsa en la escena de la franja mayorista (components/portada/EscenaPedido.tsx). */
export const SURTIDO_ESCENA = "surtido-cuidado-facial";

export const SURTIDOS: Surtido[] = [
  {
    slug: "surtido-labios",
    nombre: "Surtido de labios",
    idea: "Brillos, tintas y labiales económicos, en cantidades para exhibir y surtir.",
    lineas: [
      { ref: "L002", cantidad: 12 },
      { ref: "L045", cantidad: 12 },
      { ref: "L018", cantidad: 12 },
      { ref: "L021", cantidad: 12 },
      { ref: "L046", cantidad: 6 },
    ],
  },
  {
    slug: "surtido-cuidado-facial",
    nombre: "Surtido de cuidado facial",
    idea: "Mascarillas por veintena y sueros y jabones Bioaqua para completar la vitrina.",
    lineas: [
      { ref: "C001", cantidad: 20 },
      { ref: "C006", cantidad: 20 },
      { ref: "C029", cantidad: 6 },
      { ref: "C044", cantidad: 6 },
    ],
  },
];

export interface KitPresupuestoResuelto extends KitPresupuesto {
  productos: ProductoParaPedido[];
  totalDetal: number;
  totalMayor: number;
  sobra: number;
  /** Diferencia entre el detal y el mayor (cuando el pedido surtido llega al mínimo). */
  ahorroMayor: number;
}

export interface SurtidoResuelto extends Surtido {
  resumen: ResumenPedido;
  /** Lo que se ganaría vendiendo todo al precio al detal sugerido. */
  ganancia: number;
}

function buscar(productos: ReadonlyMap<string, ProductoParaPedido>, ref: string): ProductoParaPedido {
  const p = productos.get(ref);
  if (!p) throw new Error(`El kit usa una referencia que no está en el catálogo: ${ref}`);
  return p;
}

export function resolverKit(k: KitPresupuesto, productos: ReadonlyMap<string, ProductoParaPedido>): KitPresupuestoResuelto {
  const lista = k.refs.map((r) => buscar(productos, r));
  const totalDetal = lista.reduce((t, p) => t + p.precioDetal, 0);
  const totalMayor = lista.reduce((t, p) => t + p.precioMayor, 0);
  return { ...k, productos: lista, totalDetal, totalMayor, sobra: k.tope - totalDetal, ahorroMayor: totalDetal - totalMayor };
}

export function resolverSurtido(s: Surtido, productos: ReadonlyMap<string, ProductoParaPedido>): SurtidoResuelto {
  for (const l of s.lineas) buscar(productos, l.ref);
  const resumen = resumirPedido(s.lineas, productos);
  return { ...s, resumen, ganancia: resumen.subtotalDetal - resumen.subtotalMayor };
}
