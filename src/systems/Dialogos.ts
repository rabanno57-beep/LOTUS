import type { LineaBurbuja } from './Burbujas';
import type { Emocion } from '../arte/Personajes';

export interface LineaDialogo {
  quien: string; // leo, mia, mama, tomas, mateo, daniel, algoritmo, narrador
  texto: string;
  emocion?: Emocion;
  /** La línea solo aparece si esta condición está activa. */
  si?: string;
  /** La línea solo aparece si esta condición NO está activa. */
  no?: string;
}

export interface ArchivoDialogos {
  dialogos: Record<string, LineaDialogo[]>;
  burbujas: Record<string, LineaBurbuja[]>;
  robots: string[];
  tarjeta: { titulo: string; lineas: string[] };
}

export const claveDialogos = (capitulo: string) => `dialogos-${capitulo}`;

/** Filtra las líneas según las condiciones (por ejemplo "cayo" = Leo se cayó en esta sala). */
export function filtrarLineas(lineas: LineaDialogo[], condiciones: Set<string>) {
  return lineas.filter((l) => (!l.si || condiciones.has(l.si)) && (!l.no || !condiciones.has(l.no)));
}
