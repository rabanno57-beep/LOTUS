import { crearRetratos } from '../arte/Personajes';
import Phaser from 'phaser';

// Sprites TEMPORALES dibujados con "cuadrículas de letras" (cada letra es un color).
// Cuando exista el arte final (Aseprite / LibreSprite / Piskel) se cargará una hoja de sprites
// con las mismas claves de textura y el resto del código no necesitará cambios.

const PALETA: Record<string, string> = {
  h: '#6b3f22', H: '#8d5a34', s: '#f2c9a0', e: '#1b1420', g: '#9aa0aa', G: '#6c727d',
  p: '#46506b', r: '#ff2b3d', R: '#b0101e', w: '#9ff3ff',
  k: '#241a2c', B: '#2f6bff', b: '#1c46b8', W: '#f5f1e6', j: '#3a3346', z: '#1a1620',
  f: '#4a4458', F: '#33303e', n: '#a8a2b8', x: '#ffd6f4',
  m: '#5a3220', o: '#e0743a', O: '#a04a20', t: '#c98e62', y: '#e2b33c', c: '#6fc27a', q: '#2f5a36', v: '#2f8a4a',
  u: '#3a5aa8', l: '#c8a882', d: '#ffe2b0', i: '#1c1c24',
};

// Leo: cabello castaño, sudadera gris, pantalones sencillos, botas rojas.
// Cada cuadro = cabeza (6 filas) + torso (5) + piernas (3 a 6). Las piernas cambian de largo:
// así el cuerpo sube y baja al correr o respirar, lo que da sensación de suavidad.
const LEO_CABEZA: Record<string, string[]> = {
  telefono: ['..hhhh..', '.hhHhhh.', '.hhhhhh.', '..hhsss.', '..sssss.', '...ss...'], // mira el teléfono
  atento: ['..hhhh..', '.hhHhhh.', '.hhhsss.', '.hhsses.', '..ssss..', '...ss...'], // levanta la mirada
};
const LEO_TORSO: Record<string, string[]> = {
  telefono: ['..gggg..', '.gggggg.', '.ggggwg.', '.gggggg.', '..GGGG..'], // sostiene el teléfono (luz cian)
  neutro: ['..gggg..', '.gggggg.', '.gggggg.', 'sggggggs', '..GGGG..'],
  brazoA: ['..gggg..', '.gggggg.', 'sgggggg.', '.ggggggs', '..GGGG..'],
  brazoB: ['..gggg..', '.gggggg.', '.ggggggs', 'sgggggg.', '..GGGG..'],
};
const LEO_PIERNAS: Record<string, { filas: string[]; brazos: string }> = {
  quieto1: { brazos: 'neutro', filas: ['..pppp..', '..pp.pp.', '..pp.pp.', '.rrr.rrr', '.RRR.RRR'] },
  quieto2: { brazos: 'neutro', filas: ['..pppp..', '..pp.pp.', '.rrr.rrr', '.RRR.RRR'] },
  correr1: { brazos: 'brazoA', filas: ['..pppp..', '.pp..pp.', 'pp....pp', 'rr....rr', 'RR....RR'] },
  correr2: { brazos: 'brazoA', filas: ['..pppp..', '.pp..ppp', 'rrr...rr', 'RRR...RR'] },
  correr3: { brazos: 'brazoB', filas: ['..pppp..', '...ppp..', '...pp...', '...pp...', '..rrrr..', '..RRRR..'] },
  correr4: { brazos: 'brazoB', filas: ['..pppp..', '..pp.pp.', '.rrr.pp.', '.RRR.rrr', '.....RRR'] },
  sube: { brazos: 'brazoA', filas: ['..pppp..', '..pp.pp.', '.rrr.pp.', '.RRRrrr.', '....RRR.'] },
  apice: { brazos: 'neutro', filas: ['..pppp..', '.pp..pp.', '.rrr.rrr', '.RRR.RRR'] },
  cae: { brazos: 'brazoB', filas: ['..pppp..', '.pp..pp.', '.pp..pp.', '.p....p.', 'rr....rr', 'RR....RR'] },
  aterriza: { brazos: 'neutro', filas: ['.pppppp.', 'rrr..rrr', 'RRR..RRR'] },
  derrape: { brazos: 'brazoB', filas: ['..pppp..', '...pp.pp', '..pp...p', '.rrr..rr', '.RRR..RR'] },
};

// Mía: coleta oscura, chaqueta azul y su libreta.
const MIA_CABEZA = ['..kkkk..', '.kkkkkk.', 'kkkssss.', 'k.sssess', 'k..sss..', '...ss...'];
const MIA_TORSO = ['.BBBBBB.', 'BBBBBBBB', 'bBBBBWW.', '.BBBBWW.'];
const MIA_PIERNAS: Record<string, string[]> = {
  quieto1: ['..bbbb..', '..jj.jj.', '..jj.jj.', '..jj.jj.', '.zzz.zzz'],
  quieto2: ['..bbbb..', '..jj.jj.', '..jj.jj.', '.zzz.zzz'],
  andar1: ['..bbbb..', '.jj..jj.', 'jj....jj', 'jj....jj', 'zz....zz'],
  andar2: ['..bbbb..', '.jj..jj.', 'jj...zzz', 'zz......'],
  andar3: ['..bbbb..', '...jjj..', '...jj...', '...jj...', '...jj...', '..zzzz..'],
  andar4: ['..bbbb..', '..jj.jj.', '.jj..jj.', 'zzz..jj.', '.....zzz'],
  salto: ['..bbbb..', '..jj.jj.', '.jj..jj.', 'zzz.jj..', '....zzz.'],
  cae: ['..bbbb..', '.jj..jj.', '.jj..jj.', '.j....j.', 'zz....zz'],
  aterriza: ['..bbbb..', '.jjjjjj.', 'zzz..zzz'],
};

/** Todos los cuadros de personaje miden 17 filas (+ contorno = 19 px): los pies siempre en la misma fila. */
export const ALTO_PERSONAJE = 19;
export const ORIGEN_PIES = 18 / 19;
const rellenar = (filas: string[]) => [...Array(17 - filas.length).fill('........'), ...filas];

function lienzo(scene: Phaser.Scene, clave: string, w: number, h: number) {
  if (scene.textures.exists(clave)) scene.textures.remove(clave);
  return scene.textures.createCanvas(clave, w, h)!;
}

/** Pinta una cuadrícula; opcionalmente con contorno claro de 1 px para que resalte siempre. */
export function texturaDeCuadricula(scene: Phaser.Scene, clave: string, filas: string[], contorno = true) {
  const w = filas[0].length + 2, h = filas.length + 2;
  const tex = lienzo(scene, clave, w, h);
  const ctx = tex.getContext();
  const lleno = (x: number, y: number) => y >= 0 && y < filas.length && x >= 0 && x < filas[0].length && filas[y][x] !== '.';
  if (contorno) {
    ctx.fillStyle = 'rgba(242,234,255,0.55)';
    for (let y = -1; y <= filas.length; y++) for (let x = -1; x <= filas[0].length; x++) {
      if (lleno(x, y)) continue;
      if (lleno(x - 1, y) || lleno(x + 1, y) || lleno(x, y - 1) || lleno(x, y + 1)) ctx.fillRect(x + 1, y + 1, 1, 1);
    }
  }
  filas.forEach((fila, y) => [...fila].forEach((ch, x) => {
    if (ch === '.') return;
    ctx.fillStyle = PALETA[ch] ?? '#ff00ff';
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }));
  tex.refresh();
}

/** Crea todas las texturas provisionales del juego. */
export function crearTexturas(scene: Phaser.Scene) {
  for (const [cab, filasCab] of Object.entries(LEO_CABEZA)) {
    for (const [pose, { filas, brazos }] of Object.entries(LEO_PIERNAS)) {
      const torso = cab === 'telefono' ? LEO_TORSO.telefono : LEO_TORSO[brazos];
      texturaDeCuadricula(scene, `leo-${cab}-${pose}`, rellenar([...filasCab, ...torso, ...filas]));
    }
    texturaDeCuadricula(scene, `leo-${cab}-quieto`, rellenar([...filasCab, ...LEO_TORSO[cab === 'telefono' ? 'telefono' : 'neutro'], ...LEO_PIERNAS.quieto1.filas]));
  }
  for (const [pose, filas] of Object.entries(MIA_PIERNAS)) {
    texturaDeCuadricula(scene, `mia-${pose}`, rellenar([...MIA_CABEZA, ...MIA_TORSO, ...filas]));
  }
  texturaDeCuadricula(scene, 'mia-quieto', rellenar([...MIA_CABEZA, ...MIA_TORSO, ...MIA_PIERNAS.quieto1]));
  // Figuras sin rostro que caminan mirando el teléfono.
  const figura = ['..ffff..', '.ffffff.', '.ffffff.', '..ffff..', '...ff...', '..FFFF..', '.FFFFFF.', '.FFFFwF.',
    '.FFFFFF.', '..FFFF..', '..ff.ff.', '..ff.ff.', '..ff.ff.', '.FFF.FFF'];
  texturaDeCuadricula(scene, 'figura', figura, false);
  texturaDeCuadricula(scene, 'figura-risa', figura.map((f, i) => (i === 5 ? 'f.FFFF.f' : f)), false);
  // El anciano del banco, mirando una fotografía.
  texturaDeCuadricula(scene, 'anciano', [
    '...nnnn.....', '..nffffn....', '..ffffff....', '...ffff.....', '..FFFFFFx...', '.FFFFFFFx...',
    '.FFFFFFF....', '..FFFFFFFF..', 'zzzzzzzzzzzz', 'z.z......z.z', 'z.z......z.z',
  ], false);
  // Robot que repite frases sin descanso.
  texturaDeCuadricula(scene, 'robot', [
    '...n...', '...n...', '.nnnnn.', '.nwwwn.', '.nwxwn.', '.nnnnn.', '..nnn..', '.n.n.n.', '.n...n.',
  ], false);
  // Burbuja de notificación (ola del callejón, fuente).
  texturaDeCuadricula(scene, 'notificacion', [
    '.WWWWWW..', 'WWWWWWWx.', 'WnnnnWWxx', 'WWWWWWWW.', 'WnnnWWWW.', '.WWWWWW..', '..W......',
  ], false);
  // Personajes con los que se puede hablar (sprites pequeños).
  const npc: Record<string, string[]> = {
    mama: ['.mmmmmm.', 'mmmmmmmm', 'mmsssmmm', 'mmsesemm', 'mmssssmm', '.m.ss.m.', '..oooo..', '.oooooo.', 'soooooos', '.oooooo.', '.oOOOOo.', '.oooooo.', 'oooooooo', '..ss.ss.', '..ss.ss.', '.zzz.zzz'],
    tomas: ['.k.k.k..', 'kkkkkkk.', 'kkkkkkk.', '.kttttt.', '.ktetet.', '..tttt..', '...tt...', '..yyyy..', '.yyyyyy.', 'tyyyyyyt', '.yyyyyy.', '..pppp..', '..pp.pp.', '..pp.pp.', '..pp.pp.', '.WWW.WWW'],
    nino: ['........', '........', '........', '........', '..hhhh..', '.hhhhhh.', '.hssss..', '.hsese..', '..ssss..', '..cccc..', '.cccccc.', '.cccccc.', '..pppp..', '..p..p..', '.rr..rr.', '.RR..RR.'],
    alumno: ['..kkkk..', '.kkkkkk.', '.kssss..', '.ksese..', '..ssss..', '...ss...', '..WWWW..', '.WWWWWW.', 'vWWWWWWv', '.WWWWWW.', '..WWWW..', '..qqqq..', '..qq.qq.', '..qq.qq.', '..qq.qq.', '.zzz.zzz'],
    daniel: ['........', '........', '..kkkk..', '.kkkkkk.', '.kssss..', '.ksese..', '..ssss..', '..cWcc..', '.cWcWcc.', 'scWcWccs', '.cWcWcc.', '..pppp..', '..pp.pp.', '..pp.pp.', '.WW..WW.', '........'],
  };
  for (const [id, filas] of Object.entries(npc)) texturaDeCuadricula(scene, `npc-${id}`, rellenar(filas));
  // Objetos de recuerdo (íconos pequeños)
  const iconos: Record<string, string[]> = {
    mochila: ['..uuuu..', '.u....u.', 'uuuuuuuu', 'uWuuuuuu', 'uuuuuuuu', 'uuuWWuuu', 'uuuuuuuu', '.uuuuuu.'],
    dibujo: ['WWWWWWWW', 'WrrWWccW', 'WrrWWccW', 'WhhWWccW', 'WWWWWWWW', 'WyyyyyyW', 'WWWWWWWW', '........'],
    foto: ['mmmmmmmm', 'mddddddm', 'mdhdkddm', 'mdsdsddm', 'mdrdcddm', 'mddddddm', 'mmmmmmmm', '........'],
    telefono: ['.iiiiii.', '.iwwwwi.', '.iwwwwi.', '.iwwwwi.', '.iwwwwi.', '.iwwwwi.', '.iiiiii.', '........'],
    planta: ['..xx.x..', '.xccx...', '..cccc..', '.cc.cc..', '..cc....', 'OOOOOO..', '.OOOO...', '.OOOO...'],
    regadera: ['......c.', '.....c..', 'nnnnnn..', 'nnnnnnn.', 'nnnnnn..', 'nnnnnn..', '.nnnn...', '........'],
  };
  for (const [id, filas] of Object.entries(iconos)) texturaDeCuadricula(scene, `icono-${id}`, filas);
  // Burbujas de notificación (plataforma blanca / roja que empuja)
  texturaDeCuadricula(scene, 'burbuja-plataforma', ['.WWWWWWWWWWWWWWWWWWWWW..', 'WWnnnnnnnnWWWWWWWWWWWrr.', 'WWWWWWWWWWWWWWWWWWWWrrrr', 'WWnnnnnnWWWWWWWWWWWWWrr.', '.WWWWWWWWWWWWWWWWWWWWW..', '..WW....................'], false);
  texturaDeCuadricula(scene, 'burbuja-empuja', ['....rrrr....', '..rrrrrrrr..', '.rrrrWWrrrr.', '.rrrrWWrrrr.', 'rrrrrWWrrrrr', 'rrrrrWWrrrrr', 'rrrrrWWrrrrr', 'rrrrrrrrrrrr', '.rrrrWWrrrr.', '.rrrrWWrrrr.', '..rrrrrrrr..', '....rrrr....'], true);

  // Muchacho del anuncio jugando con una consola.
  texturaDeCuadricula(scene, 'chico-anuncio', [
    '..kkkk..', '.kkkkkk.', '.kssssk.', '..sese..', '..ssss..', '.nnnnnn.', 'nnnnnnnn', 'nwwnnwwn', '.nnnnnn.',
  ], false);

  const p = lienzo(scene, 'pixel', 2, 2);
  p.getContext().fillStyle = '#ffffff';
  p.getContext().fillRect(0, 0, 2, 2);
  p.refresh();

  // Brillo suave para las botas, los fragmentos y la luz de atención.
  const tam = 64;
  const brillo = lienzo(scene, 'brillo', tam, tam);
  const c = brillo.getContext();
  const grad = c.createRadialGradient(tam / 2, tam / 2, 0, tam / 2, tam / 2, tam / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.35)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = grad;
  c.fillRect(0, 0, tam, tam);
  brillo.refresh();

  // Gota de lluvia y viñeta (bordes oscuros) para las cinemáticas.
  const gota = lienzo(scene, 'gota', 1, 5);
  gota.getContext().fillStyle = 'rgba(190,220,255,0.9)';
  gota.getContext().fillRect(0, 0, 1, 5);
  gota.refresh();
  const vin = lienzo(scene, 'vineta', 160, 90);
  const v = vin.getContext();
  const gv = v.createRadialGradient(80, 45, 20, 80, 45, 95);
  gv.addColorStop(0, 'rgba(20,10,5,0)');
  gv.addColorStop(1, 'rgba(20,10,5,0.75)');
  v.fillStyle = gv;
  v.fillRect(0, 0, 160, 90);
  vin.refresh();

  crearRetratos(scene);
}
