import Phaser from 'phaser';

// Fuente bitmap propia, dibujada píxel a píxel (5x7 para mayúsculas).
// Las fuentes normales del navegador se suavizan al dibujarse en 320x180 y se ven borrosas;
// esta fuente cae exactamente en la cuadrícula, así que siempre se ve nítida.
//
// Cada glifo tiene hasta 9 filas: 0-6 = altura de mayúscula, 7-8 = descendentes (g, j, p, q, y).
// La celda completa mide 12 px de alto: 2 filas para acentos de mayúsculas + 1 de separación + 9.

export const ALTO_CELDA = 12;
export const ESPACIO_FINO = ' ';
const ARRIBA = 3; // filas reservadas sobre el glifo (acentos de mayúsculas)

const G: Record<string, string> = {
  A: '.###.|#...#|#...#|#####|#...#|#...#|#...#',
  B: '####.|#...#|#...#|####.|#...#|#...#|####.',
  C: '.###.|#...#|#....|#....|#....|#...#|.###.',
  D: '####.|#...#|#...#|#...#|#...#|#...#|####.',
  E: '#####|#....|#....|####.|#....|#....|#####',
  F: '#####|#....|#....|####.|#....|#....|#....',
  G: '.###.|#...#|#....|#.###|#...#|#...#|.####',
  H: '#...#|#...#|#...#|#####|#...#|#...#|#...#',
  I: '###|.#.|.#.|.#.|.#.|.#.|###',
  J: '..###|...#.|...#.|...#.|#..#.|#..#.|.##..',
  K: '#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#',
  L: '#....|#....|#....|#....|#....|#....|#####',
  M: '#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#',
  N: '#...#|##..#|##..#|#.#.#|#..##|#..##|#...#',
  O: '.###.|#...#|#...#|#...#|#...#|#...#|.###.',
  P: '####.|#...#|#...#|####.|#....|#....|#....',
  Q: '.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#',
  R: '####.|#...#|#...#|####.|#.#..|#..#.|#...#',
  S: '.####|#....|#....|.###.|....#|....#|####.',
  T: '#####|..#..|..#..|..#..|..#..|..#..|..#..',
  U: '#...#|#...#|#...#|#...#|#...#|#...#|.###.',
  V: '#...#|#...#|#...#|#...#|#...#|.#.#.|..#..',
  W: '#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#',
  X: '#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#',
  Y: '#...#|#...#|.#.#.|..#..|..#..|..#..|..#..',
  Z: '#####|....#|...#.|..#..|.#...|#....|#####',
  a: '.....|.....|.###.|....#|.####|#...#|.####',
  b: '#....|#....|####.|#...#|#...#|#...#|####.',
  c: '....|....|.###|#...|#...|#...|.###',
  d: '....#|....#|.####|#...#|#...#|#...#|.####',
  e: '.....|.....|.###.|#...#|#####|#....|.###.',
  f: '..##|.#..|####|.#..|.#..|.#..|.#..',
  g: '.....|.....|.####|#...#|#...#|#...#|.####|....#|.###.',
  h: '#....|#....|####.|#...#|#...#|#...#|#...#',
  i: '#|.|#|#|#|#|#',
  j: '..#|...|..#|..#|..#|..#|..#|..#|##.',
  k: '#...|#...|#..#|#.#.|##..|#.#.|#..#',
  l: '#.|#.|#.|#.|#.|#.|.#',
  m: '.....|.....|####.|#.#.#|#.#.#|#.#.#|#.#.#',
  n: '.....|.....|####.|#...#|#...#|#...#|#...#',
  o: '.....|.....|.###.|#...#|#...#|#...#|.###.',
  p: '.....|.....|####.|#...#|#...#|#...#|####.|#....|#....',
  q: '.....|.....|.####|#...#|#...#|#...#|.####|....#|....#',
  r: '....|....|#.##|##..|#...|#...|#...',
  s: '.....|.....|.####|#....|.###.|....#|####.',
  t: '.#..|.#..|####|.#..|.#..|.#..|..##',
  u: '.....|.....|#...#|#...#|#...#|#...#|.####',
  v: '.....|.....|#...#|#...#|#...#|.#.#.|..#..',
  w: '.....|.....|#...#|#...#|#.#.#|#.#.#|.#.#.',
  x: '.....|.....|#...#|.#.#.|..#..|.#.#.|#...#',
  y: '.....|.....|#...#|#...#|#...#|#...#|.####|....#|.###.',
  z: '.....|.....|#####|...#.|..#..|.#...|#####',
  '0': '.###.|#...#|#..##|#.#.#|##..#|#...#|.###.',
  '1': '.#.|##.|.#.|.#.|.#.|.#.|###',
  '2': '.###.|#...#|....#|...#.|..#..|.#...|#####',
  '3': '####.|....#|....#|.###.|....#|....#|####.',
  '4': '...#.|..##.|.#.#.|#..#.|#####|...#.|...#.',
  '5': '#####|#....|####.|....#|....#|#...#|.###.',
  '6': '.###.|#....|#....|####.|#...#|#...#|.###.',
  '7': '#####|....#|...#.|..#..|.#...|.#...|.#...',
  '8': '.###.|#...#|#...#|.###.|#...#|#...#|.###.',
  '9': '.###.|#...#|#...#|.####|....#|....#|.###.',
  ' ': '...',
  ' ': '.', // espacio fino: solo avanza 1 px (para centrar sin medios píxeles)
  '.': '.|.|.|.|.|.|#',
  ',': '..|..|..|..|..|..|.#|#.',
  ':': '.|.|.|#|.|.|#',
  ';': '..|..|..|.#|..|..|.#|#.',
  '!': '#|#|#|#|#|.|#',
  '¡': '.|.|#|.|#|#|#|#|#',
  '?': '.###.|#...#|....#|..##.|..#..|.....|..#..',
  '¿': '.....|.....|..#..|.....|..#..|.##..|#....|#...#|.###.',
  "'": '#|#',
  '"': '#.#|#.#',
  '-': '....|....|....|####',
  '–': '.....|.....|.....|#####',
  '—': '......|......|......|######',
  '(': '.#|#.|#.|#.|#.|#.|.#',
  ')': '#.|.#|.#|.#|.#|.#|#.',
  '/': '...#|...#|..#.|.##.|.#..|#...|#...',
  '%': '##..#|##..#|...#.|..#..|.#...|#..##|#..##',
  '+': '.....|.....|..#..|..#..|#####|..#..|..#..',
  '=': '....|....|....|####|....|####',
  '<': '....|...#|..#.|.#..|#...|.#..|..#.|...#',
  '>': '....|#...|.#..|..#.|...#|..#.|.#..|#...',
  '‹': '..|..|..|.#|#.|.#',
  '›': '..|..|..|#.|.#|#.',
  '«': '....|....|....|.#.#|#.#.|.#.#',
  '»': '....|....|....|#.#.|.#.#|#.#.',
  '·': '.|.|.|.|#',
  '…': '.....|.....|.....|.....|.....|.....|#.#.#',
  '*': '...|#.#|.#.|#.#',
  '_': '.....|.....|.....|.....|.....|.....|.....|.....|#####',
  '#': '.#.#.|.#.#.|#####|.#.#.|#####|.#.#.|.#.#.',
  '&': '.##..|#..#.|#.#..|.#...|#.#.#|#..#.|.##.#',
};

// Letras acentuadas = letra base + marca. Las minúsculas usan su versión sin punto si hace falta.
const ACENTOS: Record<string, [string, 'agudo' | 'tilde' | 'dieresis']> = {
  'Á': ['A', 'agudo'], 'É': ['E', 'agudo'], 'Í': ['I', 'agudo'], 'Ó': ['O', 'agudo'], 'Ú': ['U', 'agudo'],
  'Ñ': ['N', 'tilde'], 'Ü': ['U', 'dieresis'],
  'á': ['a', 'agudo'], 'é': ['e', 'agudo'], 'í': ['ı', 'agudo'], 'ó': ['o', 'agudo'], 'ú': ['u', 'agudo'],
  'ñ': ['n', 'tilde'], 'ü': ['u', 'dieresis'],
};
G['ı'] = '...|...|.#.|.#.|.#.|.#.|.#.';

const MARCAS = {
  agudo: ['...#.', '..#..'],
  tilde: ['.##.#', '#..#.'],
  dieresis: ['.#.#.', '.....'],
};

/** Devuelve la celda completa (12 filas) de un carácter como matriz de booleanos. */
function celda(ch: string): boolean[][] | null {
  let base = G[ch];
  let marca: string[] | null = null;
  let mayuscula = true;
  if (!base && ACENTOS[ch]) {
    const [b, tipo] = ACENTOS[ch];
    base = G[b];
    marca = MARCAS[tipo];
    mayuscula = b === b.toUpperCase() && b !== 'ı';
  }
  if (!base) return null;
  const filas = base.split('|');
  const ancho = Math.max(...filas.map((f) => f.length));
  const m: boolean[][] = Array.from({ length: ALTO_CELDA }, () => Array(ancho).fill(false));
  filas.forEach((f, y) => [...f].forEach((c, x) => { if (c === '#') m[y + ARRIBA][x] = true; }));
  if (marca) {
    // centra la marca de 5 columnas sobre la letra
    const desp = Math.floor((ancho - 5) / 2);
    const y0 = mayuscula ? 0 : ARRIBA - 1;
    marca.forEach((f, y) => [...f].forEach((c, x) => {
      const xx = x + desp;
      if (c === '#' && xx >= 0 && xx < ancho) m[y0 + y][xx] = true;
    }));
  }
  return m;
}

export const CARACTERES = [...Object.keys(G).filter((c) => c !== 'ı'), ...Object.keys(ACENTOS)];

/**
 * Crea la textura y los datos de la fuente y los registra en Phaser.
 * 'fuente' = sin contorno (para cajas de texto); 'fuente-borde' = con contorno oscuro (sobre el escenario).
 */
export function registrarFuentes(scene: Phaser.Scene) {
  for (const [clave, borde] of [['fuente', 0], ['fuente-borde', 1]] as const) {
    const celdas = CARACTERES.map((ch) => ({ ch, m: celda(ch)! }));
    const anchoTex = celdas.reduce((s, c) => s + c.m[0].length + 2 + borde * 2, 0);
    const altoTex = ALTO_CELDA + borde * 2;
    if (scene.textures.exists(clave)) scene.textures.remove(clave);
    const tex = scene.textures.createCanvas(clave, anchoTex, altoTex)!;
    const ctx = tex.getContext();
    const datos: Phaser.Types.GameObjects.BitmapText.BitmapFontData = {
      font: clave, size: ALTO_CELDA, lineHeight: ALTO_CELDA + 1, retroFont: false, chars: {},
    };
    let x = 0;
    for (const { ch, m } of celdas) {
      const w = m[0].length + borde * 2;
      const encendido = (cx: number, cy: number) => cy >= 0 && cy < ALTO_CELDA && cx >= 0 && cx < m[0].length && m[cy][cx];
      if (borde) {
        ctx.fillStyle = '#0b0716';
        for (let cy = -1; cy <= ALTO_CELDA; cy++) for (let cx = -1; cx <= m[0].length; cx++) {
          if (encendido(cx, cy)) continue;
          let cerca = false;
          for (let dy = -1; dy <= 1 && !cerca; dy++) for (let dx = -1; dx <= 1; dx++) if (encendido(cx + dx, cy + dy)) { cerca = true; break; }
          if (cerca) ctx.fillRect(x + cx + borde, cy + borde, 1, 1);
        }
      }
      ctx.fillStyle = '#ffffff';
      m.forEach((fila, cy) => fila.forEach((on, cx) => { if (on) ctx.fillRect(x + cx + borde, cy + borde, 1, 1); }));
      const codigo = ch.charCodeAt(0);
      tex.add(ch, 0, x, 0, w, altoTex);
      datos.chars[codigo] = {
        x, y: 0, width: w, height: altoTex, centerX: Math.floor(w / 2), centerY: Math.floor(altoTex / 2),
        xOffset: -borde, yOffset: -borde, xAdvance: ch === ESPACIO_FINO ? 1 : m[0].length + 1, data: {}, kerning: {},
        u0: x / anchoTex, v0: 1, u1: (x + w) / anchoTex, v1: 0,
      } as Phaser.Types.GameObjects.BitmapText.BitmapFontCharacterData; // xAdvance existe aunque falte en los tipos
      x += w + 2;
    }
    tex.refresh();
    scene.cache.bitmapFont.add(clave, { data: datos, texture: clave, frame: null });
  }
}

/** Ancho en píxeles de un texto de una línea. */
export function medir(texto: string) {
  let w = 0;
  for (const ch of texto) {
    const m = celda(ch);
    w += ch === ESPACIO_FINO ? 1 : m ? m[0].length + 1 : 0;
  }
  return Math.max(0, w - 1);
}

/** Parte un texto en líneas que caben en `ancho` píxeles (respetando los \n existentes). */
export function envolver(texto: string, ancho: number) {
  return texto.split('\n').map((parrafo) => {
    const lineas: string[] = [];
    let actual = '';
    for (const palabra of parrafo.split(' ')) {
      const prueba = actual ? `${actual} ${palabra}` : palabra;
      if (actual && medir(prueba) > ancho) { lineas.push(actual); actual = palabra; }
      else actual = prueba;
    }
    lineas.push(actual);
    return lineas.join('\n');
  }).join('\n');
}

/**
 * Divide un texto en páginas de como máximo `lineas` líneas que caben en `ancho` píxeles.
 * Así ningún diálogo se sale de su caja: lo que no cabe pasa a la página siguiente.
 */
export function paginar(texto: string, ancho: number, lineas: number) {
  const todas = envolver(texto, ancho).split('\n');
  const n = Math.ceil(todas.length / lineas);
  const porPagina = Math.ceil(todas.length / Math.max(1, n)); // reparte las líneas por igual entre páginas
  const paginas: string[] = [];
  for (let i = 0; i < todas.length; i += porPagina) paginas.push(todas.slice(i, i + porPagina).join('\n'));
  return paginas.length ? paginas : [''];
}
