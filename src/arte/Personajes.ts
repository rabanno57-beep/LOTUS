import Phaser from 'phaser';
import { Pincel, tono, type Color } from './Pincel';

// Diseños de personajes basados en las ilustraciones del tráiler (cabello alborotado,
// ojos ovalados negros con brillo, contorno oscuro), llevados a pixel art.

export type Peinado = 'desordenado' | 'puntas' | 'coleta' | 'largo' | 'rizado' | 'corto';
export type Prenda = 'sudadera' | 'chaqueta' | 'vestido' | 'camiseta' | 'polo' | 'rayas';
export type Emocion = 'normal' | 'sorpresa' | 'serio' | 'triste' | 'feliz';
export const EMOCIONES: Emocion[] = ['normal', 'sorpresa', 'serio', 'triste', 'feliz'];

export interface Diseno {
  piel: Color;
  pelo: Color;
  peinado: Peinado;
  ropa: Color;
  prenda: Prenda;
  detalle: Color; // cordones, ribetes, libreta, rayas...
  pantalon: Color;
  calzado: Color;
  edad: 'nino' | 'joven' | 'adulto';
  libreta?: boolean;
}

const LINEA = 0x24161c;
const OJO = 0x17121c;
const MEJILLA = 0xe8907e;

export const PERSONAJES: Record<string, Diseno> = {
  // Leo, 17: castaño alborotado, sudadera gris, pantalón sencillo, botas rojas
  leo: { piel: 0xf0c49c, pelo: 0x7a4626, peinado: 'desordenado', ropa: 0x9aa0aa, prenda: 'sudadera', detalle: 0xe8e8ee, pantalon: 0x3e4a66, calzado: 0xff2b3d, edad: 'joven' },
  // Leo niño, en la excursión
  leoNino: { piel: 0xf0c49c, pelo: 0x7a4626, peinado: 'desordenado', ropa: 0x9aa0aa, prenda: 'sudadera', detalle: 0xe8e8ee, pantalon: 0x2c3a66, calzado: 0xf4f4f4, edad: 'nino' },
  // Mía, 16: coleta oscura, chaqueta azul, libreta
  mia: { piel: 0xf2c9a0, pelo: 0x241a2c, peinado: 'coleta', ropa: 0x2f6bff, prenda: 'chaqueta', detalle: 0xf5f1e6, pantalon: 0x3a3346, calzado: 0x1a1620, edad: 'joven', libreta: true },
  // Mamá: cabello castaño largo, vestido naranja (como en el tráiler)
  mama: { piel: 0xf0c49c, pelo: 0x5a3220, peinado: 'largo', ropa: 0xe0743a, prenda: 'vestido', detalle: 0xa04a20, pantalon: 0xe0743a, calzado: 0x5a3220, edad: 'adulto' },
  // Tomás, 17: sociable, rizos cortos, camiseta mostaza
  tomas: { piel: 0xc98e62, pelo: 0x1f1716, peinado: 'rizado', ropa: 0xe2b33c, prenda: 'camiseta', detalle: 0xffffff, pantalon: 0x4a4458, calzado: 0xf0f0f0, edad: 'joven' },
  // Mateo niño: cabello negro en puntas, polo blanco con ribete verde, pantalón verde (tráiler)
  mateo: { piel: 0xf0c49c, pelo: 0x1c1820, peinado: 'puntas', ropa: 0xf2f2ec, prenda: 'polo', detalle: 0x2f8a4a, pantalon: 0x2f5a36, calzado: 0xf4f4f4, edad: 'nino' },
  // Daniel, 10: hermano de Mía, creativo; camiseta de rayas
  daniel: { piel: 0xf2c9a0, pelo: 0x241a2c, peinado: 'corto', ropa: 0x6fc27a, prenda: 'rayas', detalle: 0xf4f4ea, pantalon: 0x4a5a7a, calzado: 0xf0f0f0, edad: 'nino' },
};

// ---------------------------------------------------------------- cabello
function cabelloAtras(p: Pincel, d: Diseno, cx: number, cy: number, rx: number, ry: number) {
  const c = d.pelo;
  switch (d.peinado) {
    case 'largo':
      p.elipse(cx, cy - 2, rx + 4, ry + 3, c);
      p.rect(cx - rx - 5, cy, rx * 2 + 10, ry + 16, c);
      break;
    case 'coleta':
      p.elipse(cx, cy - 2, rx + 2, ry + 2, c);
      // coleta detrás, hacia un lado
      p.poligono([[cx + rx - 2, cy - ry + 2], [cx + rx + 9, cy - ry + 6], [cx + rx + 8, cy + 8], [cx + rx + 3, cy + 16], [cx + rx, cy]], c);
      break;
    default:
      p.elipse(cx, cy - 2, rx + 3, ry + 2, c);
  }
}

function cabelloFrente(p: Pincel, d: Diseno, cx: number, cy: number, rx: number, ry: number) {
  const c = d.pelo, luz = tono(c, 1.35), sombra = tono(c, 0.7);
  const top = cy - ry;
  switch (d.peinado) {
    case 'desordenado':
    case 'puntas':
    case 'corto': {
      // masa superior
      p.elipse(cx, top + 6, rx + 3, 9, c);
      // puntas alrededor (alborotado)
      const puntas = d.peinado === 'puntas' ? 9 : d.peinado === 'corto' ? 5 : 7;
      for (let i = 0; i < puntas; i++) {
        const a = Math.PI + (i / (puntas - 1)) * Math.PI;
        const bx = cx + Math.cos(a) * (rx + 1), by = top + 7 + Math.sin(a) * 8;
        const largo = d.peinado === 'puntas' ? 8 : d.peinado === 'corto' ? 4 : 6;
        const tx = cx + Math.cos(a) * (rx + largo), ty = top + 7 + Math.sin(a) * (8 + largo);
        p.poligono([[bx - 3, by], [tx, ty], [bx + 3, by + 1]], c);
      }
      // flequillo: mechones que caen sobre la frente
      const mechones = d.peinado === 'corto' ? 4 : 5;
      for (let i = 0; i < mechones; i++) {
        const x0 = cx - rx + 1 + (i * (rx * 2 - 2)) / (mechones - 1);
        const largo = 9 + ((i * 7) % 4) + (d.peinado === 'corto' ? -2 : 0);
        p.poligono([[x0 - 4, top + 4], [x0 + 4, top + 4], [x0 + (i % 2 ? 2 : -1), top + 4 + largo]], c);
      }
      // patillas
      p.poligono([[cx - rx - 2, cy - 6], [cx - rx + 3, cy - 6], [cx - rx, cy + 5]], c);
      p.poligono([[cx + rx + 2, cy - 6], [cx + rx - 3, cy - 6], [cx + rx, cy + 5]], c);
      // brillos y sombras
      p.linea(cx - 6, top + 2, cx - 1, top + 1, luz).linea(cx + 3, top + 3, cx + 7, top + 4, luz);
      p.linea(cx + rx - 1, top + 8, cx + rx + 1, cy - 4, sombra);
      break;
    }
    case 'coleta': {
      p.elipse(cx, top + 6, rx + 2, 8, c);
      // flequillo de lado
      p.poligono([[cx - rx - 1, top + 3], [cx + rx, top + 3], [cx + 4, top + 9], [cx - 2, top + 12], [cx - rx + 2, top + 13]], c);
      p.poligono([[cx - rx - 2, cy - 8], [cx - rx + 3, cy - 8], [cx - rx, cy + 6]], c);
      p.poligono([[cx + rx + 2, cy - 8], [cx + rx - 2, cy - 8], [cx + rx, cy + 3]], c);
      p.linea(cx - 7, top + 2, cx + 1, top + 1, luz);
      // liga de la coleta
      p.rect(cx + rx + 1, top + 4, 2, 3, 0x8a5cd0);
      break;
    }
    case 'largo': {
      p.elipse(cx, top + 5, rx + 3, 8, c);
      p.poligono([[cx - 1, top + 2], [cx - rx - 2, top + 6], [cx - rx - 3, cy + 4], [cx - rx + 2, top + 12]], c);
      p.poligono([[cx + 1, top + 2], [cx + rx + 2, top + 6], [cx + rx + 3, cy + 4], [cx + rx - 2, top + 12]], c);
      p.linea(cx - 1, top + 1, cx - 1, top + 6, sombra);
      p.linea(cx - 8, top + 3, cx - 4, top + 2, luz);
      break;
    }
    case 'rizado': {
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + (i / 8) * Math.PI;
        p.elipse(cx + Math.cos(a) * (rx - 1), top + 7 + Math.sin(a) * 7, 4, 4, c);
      }
      p.elipse(cx, top + 6, rx, 6, c);
      for (let i = 0; i < 6; i++) p.punto(cx - 10 + i * 4, top + 3 + (i % 2) * 3, luz);
      break;
    }
  }
}

// ---------------------------------------------------------------- cara
function cara(p: Pincel, d: Diseno, e: Emocion, cx: number, ojoY: number, sep: number, tamOjo: number) {
  const ceja = tono(d.pelo, 0.8);
  for (const lado of [-1, 1]) {
    const x = cx + lado * sep;
    if (e === 'feliz') {
      // ojos cerrados sonriendo (^ ^)
      p.linea(x - 2, ojoY + 2, x, ojoY, OJO).linea(x, ojoY, x + 2, ojoY + 2, OJO);
    } else if (e === 'triste') {
      p.elipse(x, ojoY + 1, 1, tamOjo - 1, OJO);
      p.punto(x, ojoY, 0xffffff);
      p.linea(x - 2 * lado, ojoY - 3, x + 2 * lado, ojoY - 5, ceja);
    } else {
      const alto = e === 'sorpresa' ? tamOjo + 1 : tamOjo;
      p.elipse(x, ojoY, 1, alto, OJO);
      p.rect(x, ojoY - alto + 1, 1, 1, 0xffffff);
      if (e === 'serio') p.linea(x - 2, ojoY - alto - 2 + (lado > 0 ? 0 : 0), x + 2, ojoY - alto - 1, ceja);
    }
  }
  // mejillas
  p.rect(cx - sep - 3, ojoY + tamOjo + 2, 2, 1, MEJILLA).rect(cx + sep + 2, ojoY + tamOjo + 2, 2, 1, MEJILLA);
  // boca
  const by = ojoY + tamOjo + 5;
  const boca = 0x7a2b35;
  if (e === 'sorpresa') p.elipse(cx, by + 1, 1, 2, boca);
  else if (e === 'feliz') { p.rect(cx - 2, by, 5, 1, boca); p.rect(cx - 1, by + 1, 3, 1, boca); p.rect(cx - 1, by, 3, 1, 0xffffff); }
  else if (e === 'triste') { p.rect(cx - 1, by, 3, 1, boca); p.punto(cx - 2, by + 1, boca); p.punto(cx + 2, by + 1, boca); }
  else if (e === 'serio') p.rect(cx - 1, by, 3, 1, boca);
  else { p.punto(cx - 2, by, boca); p.rect(cx - 1, by + 1, 3, 1, boca); p.punto(cx + 2, by, boca); }
}

// ---------------------------------------------------------------- ropa (retrato)
function ropaRetrato(p: Pincel, d: Diseno, cx: number, cuelloY: number, ancho: number, alto: number) {
  const c = d.ropa, sombra = tono(c, 0.78), luz = tono(c, 1.18);
  const y0 = cuelloY;
  // hombros/torso
  p.poligono([[cx - ancho / 2 + 6, y0], [cx + ancho / 2 - 6, y0], [cx + ancho / 2, y0 + 8], [cx + ancho / 2 + 1, y0 + alto], [cx - ancho / 2 - 1, y0 + alto], [cx - ancho / 2, y0 + 8]], c);
  p.rect(cx + ancho / 2 - 8, y0 + 6, 8, alto, sombra); // sombra lateral
  p.linea(cx - ancho / 2 + 3, y0 + 5, cx - ancho / 2 + 8, y0 + 2, luz);
  switch (d.prenda) {
    case 'sudadera':
      // capucha detrás del cuello
      p.poligono([[cx - 11, y0 - 1], [cx + 11, y0 - 1], [cx + 9, y0 + 5], [cx - 9, y0 + 5]], sombra);
      p.poligono([[cx - 7, y0 - 1], [cx + 7, y0 - 1], [cx + 4, y0 + 4], [cx - 4, y0 + 4]], tono(c, 0.6));
      // cordones
      p.linea(cx - 3, y0 + 4, cx - 3, y0 + 13, d.detalle).linea(cx + 3, y0 + 4, cx + 3, y0 + 12, d.detalle);
      p.rect(cx - 4, y0 + 13, 2, 2, d.detalle).rect(cx + 2, y0 + 12, 2, 2, d.detalle);
      break;
    case 'chaqueta':
      p.poligono([[cx - 6, y0], [cx + 6, y0], [cx, y0 + 12]], 0xf4f0e8); // camiseta debajo
      p.poligono([[cx - 9, y0 - 1], [cx - 3, y0 - 1], [cx - 1, y0 + 12], [cx - 6, y0 + 6]], luz); // solapas
      p.poligono([[cx + 9, y0 - 1], [cx + 3, y0 - 1], [cx + 1, y0 + 12], [cx + 6, y0 + 6]], luz);
      p.linea(cx, y0 + 12, cx, y0 + alto, sombra);
      break;
    case 'vestido':
      p.elipse(cx, y0 + 1, 7, 4, d.piel);
      p.linea(cx - 8, y0 + 1, cx - 3, y0 + 5, d.detalle).linea(cx + 8, y0 + 1, cx + 3, y0 + 5, d.detalle);
      p.rect(cx - ancho / 2, y0 + alto - 4, ancho, 2, d.detalle); // cinturón
      break;
    case 'camiseta':
      p.elipse(cx, y0 + 1, 5, 3, d.piel);
      p.linea(cx - 6, y0 + 1, cx, y0 + 4, sombra).linea(cx, y0 + 4, cx + 6, y0 + 1, sombra);
      p.rect(cx - 6, y0 + 10, 9, 5, tono(c, 0.9)); // estampado
      p.rect(cx - 5, y0 + 11, 7, 3, d.detalle);
      break;
    case 'polo':
      p.poligono([[cx - 9, y0 - 1], [cx - 1, y0 + 3], [cx - 5, y0 + 6]], 0xffffff);
      p.poligono([[cx + 9, y0 - 1], [cx + 1, y0 + 3], [cx + 5, y0 + 6]], 0xffffff);
      p.rect(cx - 1, y0 + 3, 2, 7, tono(c, 0.85));
      p.rect(cx - ancho / 2 - 1, y0 + alto - 3, 6, 3, d.detalle).rect(cx + ancho / 2 - 4, y0 + alto - 3, 6, 3, d.detalle);
      break;
    case 'rayas':
      p.elipse(cx, y0 + 1, 5, 3, d.piel);
      for (let y = y0 + 5; y < y0 + alto; y += 4) p.soloSobre((q) => q.rect(cx - ancho, y, ancho * 2, 2, d.detalle), [c, sombra]);
      break;
  }
  if (d.libreta) {
    // la libreta de Mía asomando abajo
    p.rect(cx + 8, y0 + alto - 10, 12, 10, 0xf5f1e6).rect(cx + 8, y0 + alto - 10, 12, 2, 0x2f6bff);
    p.linea(cx + 10, y0 + alto - 6, cx + 17, y0 + alto - 6, 0xa8a2b8).linea(cx + 10, y0 + alto - 4, cx + 15, y0 + alto - 4, 0xa8a2b8);
  }
}

/** Retrato grande (64x64) para los diálogos. */
export function dibujarRetrato(d: Diseno, e: Emocion) {
  const p = new Pincel(64, 64);
  const nino = d.edad === 'nino', adulto = d.edad === 'adulto';
  const cx = 32, cy = nino ? 28 : 27;
  const rx = nino ? 15 : adulto ? 13 : 14, ry = nino ? 15 : adulto ? 16 : 15;
  const piel = d.piel, pielSombra = tono(piel, 0.84);

  cabelloAtras(p, d, cx, cy, rx, ry);
  ropaRetrato(p, d, cx, cy + ry + 3, nino ? 40 : 46, 64 - (cy + ry + 3));
  // cuello
  p.rect(cx - 4, cy + ry - 3, 8, 7, pielSombra);
  // orejas
  p.elipse(cx - rx, cy + 2, 2, 3, piel).elipse(cx + rx, cy + 2, 2, 3, piel);
  // cara con barbilla
  p.elipse(cx, cy, rx, ry - 2, piel);
  p.poligono([[cx - rx + 2, cy + 4], [cx + rx - 2, cy + 4], [cx + 5, cy + ry], [cx - 5, cy + ry]], piel);
  p.soloSobre((q) => q.rect(cx + rx - 4, cy - 4, 6, 20, pielSombra), [piel]);
  cabelloFrente(p, d, cx, cy, rx, ry);
  // sombra del cabello sobre la frente
  for (let y = 1; y < 63; y++) for (let x = 0; x < 64; x++) {
    if (p.get(x, y) === piel && p.get(x, y - 1) === d.pelo) p.punto(x, y, pielSombra);
  }
  cara(p, d, e, cx, cy + 3, nino ? 6 : 6, nino ? 3 : 3);
  p.bordesEntre([d.pelo, tono(d.pelo, 1.35), tono(d.pelo, 0.7)], LINEA);
  p.contorno(LINEA);
  return p;
}

/** El Algoritmo: cabeza oscura con una pantalla por rostro llena de ojos. */
export function dibujarRetratoAlgoritmo(e: Emocion) {
  const p = new Pincel(64, 64);
  p.poligono([[10, 64], [14, 46], [24, 40], [40, 40], [50, 46], [54, 64]], 0x0b0812);
  p.elipse(32, 26, 15, 17, 0x0b0812);
  p.elipse(32, 26, 11, 13, 0x16102a);
  const ojos = e === 'sorpresa' ? 14 : e === 'serio' ? 6 : 10;
  for (let i = 0; i < ojos; i++) {
    const x = 24 + ((i * 7) % 16), y = 17 + ((i * 5) % 18);
    p.rect(x, y, 2, 1, i % 3 ? 0xffffff : 0xc46bff);
  }
  for (let i = 0; i < 30; i++) p.punto(14 + ((i * 13) % 36), 42 + ((i * 7) % 20), [0xc46bff, 0x5ff2ff, 0xff5ad9][i % 3]);
  p.contorno(0x3a1d5a);
  return p;
}

// ---------------------------------------------------------------- figuras para cinemáticas
export type Pose = 'pie' | 'caminar' | 'agachado' | 'sentado' | 'telefono' | 'brazo';

/**
 * Figura de cuerpo entero (≈ 44 px de alto los jóvenes, 34 los niños) para las cinemáticas.
 * Devuelve un pincel con los pies en la fila inferior y mirando a la derecha.
 */
export function dibujarFigura(d: Diseno, pose: Pose, e: Emocion = 'normal', parpadeo = false) {
  const nino = d.edad === 'nino';
  const p = new Pincel(40, 52);
  const cx = 20;
  const pies = 51;
  const altoPierna = pose === 'sentado' ? 0 : pose === 'agachado' ? 6 : nino ? 10 : 14;
  const altoTorso = nino ? 11 : 14;
  const caderaY = pies - altoPierna - (pose === 'sentado' ? 6 : 0);
  const hombroY = caderaY - altoTorso;
  const ry = nino ? 9 : 8, rx = nino ? 8 : 7;
  const cabezaY = hombroY - ry + 1;
  const c = d.ropa, sombra = tono(c, 0.78);

  // piernas y calzado
  if (pose === 'sentado') {
    p.rect(cx - 5, caderaY - 2, 14, 5, d.pantalon).rect(cx + 6, caderaY + 2, 4, 7, d.pantalon).rect(cx + 6, pies - 2, 6, 3, d.calzado);
  } else if (pose === 'agachado') {
    p.rect(cx - 5, caderaY, 12, 4, d.pantalon).rect(cx - 6, pies - 3, 5, 3, d.calzado).rect(cx + 4, pies - 3, 5, 3, d.calzado);
  } else if (pose === 'caminar') {
    p.poligono([[cx - 4, caderaY], [cx, caderaY], [cx - 3, pies - 2], [cx - 7, pies - 2]], d.pantalon);
    p.poligono([[cx, caderaY], [cx + 4, caderaY], [cx + 7, pies - 2], [cx + 3, pies - 2]], tono(d.pantalon, 0.85));
    p.rect(cx - 8, pies - 3, 5, 3, d.calzado).rect(cx + 3, pies - 3, 6, 3, d.calzado);
  } else {
    p.rect(cx - 4, caderaY, 3, altoPierna - 2, d.pantalon).rect(cx + 1, caderaY, 3, altoPierna - 2, tono(d.pantalon, 0.85));
    if (d.prenda === 'vestido') p.poligono([[cx - 6, caderaY - 2], [cx + 6, caderaY - 2], [cx + 7, caderaY + 7], [cx - 7, caderaY + 7]], c);
    p.rect(cx - 5, pies - 3, 5, 3, d.calzado).rect(cx + 1, pies - 3, 5, 3, d.calzado);
  }
  // torso
  p.poligono([[cx - 5, hombroY], [cx + 5, hombroY], [cx + 6, caderaY], [cx - 6, caderaY]], c);
  p.rect(cx + 3, hombroY + 1, 3, altoTorso - 1, sombra);
  if (d.prenda === 'sudadera') { p.linea(cx - 1, hombroY + 1, cx - 1, hombroY + 5, d.detalle).linea(cx + 1, hombroY + 1, cx + 1, hombroY + 4, d.detalle); }
  if (d.prenda === 'chaqueta') { p.poligono([[cx - 2, hombroY], [cx + 2, hombroY], [cx, hombroY + 5]], 0xf4f0e8); }
  if (d.prenda === 'polo') { p.rect(cx - 6, hombroY + 3, 2, 2, d.detalle).rect(cx + 5, hombroY + 3, 2, 2, d.detalle); }
  if (d.prenda === 'rayas') for (let y = hombroY + 2; y < caderaY; y += 3) p.soloSobre((q) => q.rect(cx - 7, y, 14, 1, d.detalle), [c, sombra]);
  // brazos
  const brazo = tono(c, 0.9);
  if (pose === 'telefono') {
    p.rect(cx - 5, hombroY + 2, 2, 6, brazo).rect(cx - 3, hombroY + 7, 7, 2, brazo).rect(cx + 3, hombroY + 4, 3, 5, 0x1c1c24).rect(cx + 4, hombroY + 5, 1, 3, 0x9ff3ff);
  } else if (pose === 'brazo') {
    p.rect(cx - 6, hombroY + 1, 2, altoTorso - 3, brazo).poligono([[cx + 4, hombroY + 1], [cx + 6, hombroY], [cx + 13, hombroY - 4], [cx + 12, hombroY - 2]], brazo);
    p.rect(cx + 12, hombroY - 5, 2, 2, d.piel);
  } else {
    p.rect(cx - 6, hombroY + 1, 2, altoTorso - 3, brazo).rect(cx + 5, hombroY + 1, 2, altoTorso - 3, sombra);
    p.rect(cx - 6, hombroY + altoTorso - 2, 2, 2, d.piel).rect(cx + 5, hombroY + altoTorso - 2, 2, 2, d.piel);
  }
  if (d.libreta) p.rect(cx + 6, hombroY + 5, 4, 5, 0xf5f1e6);
  // cabeza
  cabelloAtras(p, d, cx, cabezaY, rx - 1, ry - 1);
  p.elipse(cx, cabezaY + 1, rx, ry - 1, d.piel);
  p.soloSobre((q) => q.rect(cx + rx - 3, cabezaY - 4, 4, 12, tono(d.piel, 0.86)), [d.piel]);
  cabelloFigura(p, d, cx, cabezaY, rx, ry);
  // ojos simples (mirando a la derecha)
  if (parpadeo) { p.rect(cx - 1, cabezaY + 3, 3, 1, OJO).rect(cx + 4, cabezaY + 3, 3, 1, OJO); }
  else if (e === 'feliz') { p.linea(cx - 1, cabezaY + 3, cx, cabezaY + 2, OJO).linea(cx + 4, cabezaY + 3, cx + 5, cabezaY + 2, OJO); }
  else {
    const alto = e === 'sorpresa' ? 3 : 2;
    p.rect(cx, cabezaY + 2, 1, alto, OJO).rect(cx + 5, cabezaY + 2, 1, alto, OJO);
  }
  p.punto(cx - 2, cabezaY + 5, MEJILLA).punto(cx + 7, cabezaY + 5, MEJILLA);
  p.contorno(LINEA);
  return p;
}

/** Cabello para las figuras pequeñas: gorro de pelo arriba y flequillo corto (deja ver la cara). */
function cabelloFigura(p: Pincel, d: Diseno, cx: number, cy: number, rx: number, ry: number) {
  const c = d.pelo, luz = tono(c, 1.35);
  const top = cy - ry + 1;
  p.elipse(cx, top + 3, rx + 1, 4, c);
  p.rect(cx - rx - 1, top + 3, rx * 2 + 2, 3, c);
  switch (d.peinado) {
    case 'desordenado': case 'puntas': case 'corto': {
      const n = d.peinado === 'puntas' ? 7 : 4;
      for (let i = 0; i < n; i++) {
        const x = cx - rx + (i * (rx * 2)) / (n - 1);
        const lado = (x - cx) / rx; // las puntas de los lados se inclinan hacia afuera
        p.poligono([[x - 2, top + 3], [x + 2, top + 3], [x + lado * 4 + (i % 2 ? 1 : -1), top - (d.peinado === 'puntas' ? 3 : 2) + Math.abs(lado) * 2]], c);
      }
      // flequillo corto y patilla del lado de atrás
      p.poligono([[cx - rx, top + 5], [cx + 2, top + 5], [cx - 3, top + 8]], c);
      p.rect(cx - rx - 1, top + 5, 2, 5, c);
      break;
    }
    case 'coleta':
      p.poligono([[cx - rx - 1, top + 2], [cx - rx - 7, top + 4], [cx - rx - 6, top + 12], [cx - rx - 1, top + 8]], c);
      p.rect(cx - rx - 1, top + 5, 2, 6, c);
      break;
    case 'largo':
      p.rect(cx - rx - 2, top + 3, 4, ry * 2 + 4, c);
      p.rect(cx + rx - 1, top + 3, 3, ry + 2, c);
      break;
    case 'rizado':
      for (let i = 0; i < 5; i++) p.elipse(cx - rx + i * (rx / 2), top + 2, 2, 2, c);
      break;
  }
  p.linea(cx - 3, top + 1, cx + 1, top, luz);
}

/** Registra los retratos de todos los personajes y emociones como texturas. */
export function crearRetratos(scene: Phaser.Scene) {
  for (const [id, d] of Object.entries(PERSONAJES)) {
    for (const e of EMOCIONES) dibujarRetrato(d, e).aTextura(scene, `retrato-${id}-${e}`);
  }
  for (const e of EMOCIONES) dibujarRetratoAlgoritmo(e).aTextura(scene, `retrato-algoritmo-${e}`);
}
