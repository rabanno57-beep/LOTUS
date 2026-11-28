// Registro de capítulos. Para añadir uno nuevo:
//   1. Dibuja sus salas en tools/salas/<id>/ (o directamente en Tiled) -> public/assets/levels/<id>/
//   2. Escribe sus diálogos en public/assets/dialogues/es/<id>.json
//   3. Añade su entrada aquí y su lugar en src/systems/Flujo.ts.
// El motor (GameScene y entidades) no necesita cambios.

export type TemaFondo =
  | 'ciudad' | 'casa' | 'calle' | 'escuela' | 'pantallas' | 'laberinto' | 'recuerdos'
  | 'notificaciones' | 'espejos' | 'torre' | 'blanco' | 'gris' | 'bosque' | 'parque';

export interface Capitulo {
  id: string;
  titulo: string;
  /** Número que se muestra en la tarjeta del capítulo (0 = sin número). */
  numero: number;
  salas: string[];
  /** Color dominante del capítulo (velo, partículas, luz). */
  color: number;
  /** Fondo por defecto (cada sala puede cambiarlo con la propiedad de mapa "fondo"). */
  fondo: TemaFondo;
  /** ¿Leo ya sabe prestar atención? (en el capítulo 1 todavía no). */
  atencion: boolean;
  /** Pista de BeepBox (pendiente). */
  musica: string | null;
}

const c = (id: string, titulo: string, numero: number, salas: number, color: number, fondo: TemaFondo, atencion = true): Capitulo =>
  ({ id, titulo, numero, salas: Array.from({ length: salas }, (_, i) => `sala${i + 1}`), color, fondo, atencion, musica: null });

export const CAPITULOS: Capitulo[] = [
  c('cap1', 'Cinco minutos más', 1, 4, 0xff9a4d, 'casa', false),
  c('cap2', 'La habitación sin tiempo', 2, 1, 0x5ff2ff, 'pantallas'),
  c('ciudad-scroll', 'La Ciudad del Scroll', 3, 4, 0x9b5cff, 'ciudad'),
  c('laberinto', 'El Laberinto del Scroll', 4, 3, 0x3dffb0, 'laberinto'),
  c('recuerdos', 'El Mundo de los Recuerdos', 5, 3, 0xffd36b, 'recuerdos'),
  c('notificaciones', 'El Mundo de las Notificaciones', 6, 3, 0xff5ad9, 'notificaciones'),
  c('espejos', 'El Reino de las Vidas Perfectas', 7, 3, 0xe8d27a, 'espejos'),
  c('algoritmo', 'El Algoritmo', 8, 3, 0xc46bff, 'torre'),
  c('habitacion-vacia', 'La Habitación Vacía', 9, 1, 0xf4f0ff, 'blanco'),
  c('final-continuar', 'Final: Continuar', 0, 1, 0x8a8898, 'gris'),
  c('final-apagar', 'Final: Apagar', 0, 2, 0xffd08a, 'casa'),
  c('epilogo', 'Epílogo: Más allá de la pantalla', 0, 1, 0x8ad86a, 'parque'),
];

export function capitulo(id: string): Capitulo {
  return CAPITULOS.find((x) => x.id === id) ?? CAPITULOS[0];
}

export const rutaSala = (cap: string, sala: string) => `assets/levels/${cap}/${sala}.tmj`;
export const rutaDialogos = (cap: string) => `assets/dialogues/es/${cap}.json`;
