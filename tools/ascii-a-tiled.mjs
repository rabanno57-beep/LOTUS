// Genera los mapas de Tiled (.tmj) y los tilesets temporales a partir de los bocetos de tools/salas/<capitulo>/.
// Uso:  npm run salas            (todos los capítulos)
//       npm run salas laberinto  (solo uno)
//
// Los .tmj resultantes se pueden abrir y editar en Tiled. OJO: si vuelves a ejecutar este
// script, sobrescribe los .tmj de ese capítulo. Cuando empieces a editar una sala en Tiled,
// deja de usar su boceto.
//
// Leyenda de caracteres del boceto:
//   #  bloque sólido (el script elige "borde superior" o "relleno")
//   -  losa sólida
//   x  plataforma FALSA: se ve como suelo, pero no lo es (se delata al prestar atención)
//   =  plataforma real (solo existe al PRESTAR ATENCIÓN)
//   ~  suelo que se desvanece si Leo se distrae
//   P  inicio de Leo        C  punto de control
//   F  fragmento de memoria principal   f  fragmento secundario (opcional)
import { writeFileSync, readdirSync, mkdirSync, statSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { FILAS } from './lienzo.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const T = 8; // tamaño de tile en píxeles

// ---------- Paletas de tiles por capítulo ----------
// borde (luz, color), relleno (color, detalle), losa (luz, color, sombra), pared (color, junta)
const PALETAS = {
  cap1: { borde: ['#f0c890', '#b8804a'], relleno: ['#8a5a3a', '#7a4a2e'], losa: ['#f0d8b0', '#b8905a', '#7a5a3a'], pared: ['#a86a4a', '#7a4a32'] },
  cap2: { borde: ['#9ff8ff', '#1d2238'], relleno: ['#0c0c14', '#161626'], losa: ['#5ff2ff', '#2a2a3a', '#16161e'], pared: ['#101018', '#08080c'] },
  'ciudad-scroll': { borde: ['#d6b8ff', '#8a5ce0'], relleno: ['#2b1c4d', '#3a2766'], losa: ['#e6dcff', '#6e5ca3', '#3d2f66'], pared: ['#2a1d3b', '#17101f'] },
  laberinto: { borde: ['#8affd0', '#1d6a5a'], relleno: ['#0b221d', '#0e2a24'], losa: ['#c8ffe8', '#2a6a5a', '#123a30'], pared: ['#0e2c25', '#071a16'] },
  recuerdos: { borde: ['#b8f08a', '#5aa846'], relleno: ['#8a6a42', '#7a5a36'], losa: ['#fff0c8', '#c8925a', '#8a5a3a'], pared: ['#f2c84a', '#c8942e'] },
  notificaciones: { borde: ['#ffc8f0', '#a03a7a'], relleno: ['#3a1238', '#4a1a46'], losa: ['#ffe8f8', '#c85aa8', '#7a2a6a'], pared: ['#2a0f2a', '#1a081a'] },
  espejos: { borde: ['#fff0b0', '#c8a84a'], relleno: ['#3a3020', '#4a3e28'], losa: ['#fff8d8', '#d8c07a', '#8a7434'], pared: ['#2a2418', '#1a160e'] },
  algoritmo: { borde: ['#e0a8ff', '#5a2a8a'], relleno: ['#0a0612', '#160c22'], losa: ['#c46bff', '#3a1d5a', '#1a0c2a'], pared: ['#07040d', '#120a1e'] },
  'habitacion-vacia': { borde: ['#ffffff', '#d8d2e4'], relleno: ['#f0eef6', '#e8e4f0'], losa: ['#ffffff', '#e4e0ec', '#c8c2d4'], pared: ['#f4f2f8', '#e2deec'] },
  'final-continuar': { borde: ['#a8a6b8', '#5a5868'], relleno: ['#24222c', '#2e2c38'], losa: ['#a8a6b8', '#4a4858', '#2a2832'], pared: ['#1a1820', '#121016'] },
  'final-apagar': { borde: ['#b8f08a', '#5aa846'], relleno: ['#8a5a3a', '#7a4a2e'], losa: ['#f0d8b0', '#b8905a', '#7a5a3a'], pared: ['#e8d8c0', '#c8b8a0'] },
  epilogo: { borde: ['#b8f08a', '#5aa846'], relleno: ['#7a6a42', '#6a5a36'], losa: ['#f0d8b0', '#b8905a', '#7a5a3a'], pared: ['#d8c8a0', '#b8a880'] },
};

function dibujarTileset(pal) {
  const c = (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16), 255];
  return (px) => {
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      // 0: borde superior
      let col = y === 0 ? c(pal.borde[0]) : y === 1 ? c(pal.borde[1]) : c(pal.relleno[0]);
      if (y > 2 && (x + y * 3) % 7 === 0) col = c(pal.relleno[1]);
      px(x, y, col);
      // 1: relleno
      col = c(pal.relleno[0]);
      if ((x === 2 || x === 5) && (y === 2 || y === 5)) col = c(pal.relleno[1]);
      px(T + x, y, col);
      // 2: losa
      col = y === 0 ? c(pal.losa[0]) : y < 6 ? c(pal.losa[1]) : y === 6 ? c(pal.losa[2]) : [0, 0, 0, 0];
      if (y > 0 && y < 6 && x % 4 === 0) col = c(pal.losa[2]);
      px(2 * T + x, y, col);
      // 3: pared (ladrillo)
      col = (y % 4 === 3) || (y < 4 ? x === 3 : x === 7) ? c(pal.pared[1]) : c(pal.pared[0]);
      px(3 * T + x, y, col);
    }
  };
}

function crearPNG(ancho, alto, dibujar) {
  const datos = Buffer.alloc(ancho * alto * 4);
  dibujar((x, y, [r, g, b, a]) => {
    const i = (y * ancho + x) * 4;
    datos[i] = r; datos[i + 1] = g; datos[i + 2] = b; datos[i + 3] = a;
  });
  const filas = Buffer.alloc((ancho * 4 + 1) * alto);
  for (let y = 0; y < alto; y++) datos.copy(filas, y * (ancho * 4 + 1) + 1, y * ancho * 4, (y + 1) * ancho * 4);
  const crcTabla = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf) => {
    let c = 0xffffffff;
    for (const b of buf) c = crcTabla[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const trozo = (tipo, contenido) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(contenido.length);
    const tc = Buffer.concat([Buffer.from(tipo), contenido]);
    const c = Buffer.alloc(4); c.writeUInt32BE(crc(tc));
    return Buffer.concat([len, tc, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(ancho, 0); ihdr.writeUInt32BE(alto, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    trozo('IHDR', ihdr), trozo('IDAT', deflateSync(filas)), trozo('IEND', Buffer.alloc(0)),
  ]);
}

// ---------- Conversión ----------
function tipoProp(value) {
  return typeof value === 'number' ? (Number.isInteger(value) ? 'int' : 'float') : typeof value === 'boolean' ? 'bool' : 'string';
}

function propiedades(obj) {
  const fuera = ['tipo', 'x', 'y', 'w', 'h', 'nombre'];
  return Object.entries(obj).filter(([k]) => !fuera.includes(k)).map(([name, value]) => ({ name, type: tipoProp(value), value }));
}

function convertir(spec) {
  const filas = spec.filas;
  const ancho = filas[0].length;
  const datos = [], falsas = [];
  const objetos = [];
  let id = 1;
  const de = (x, y, chs) => y >= 0 && y < FILAS && x >= 0 && x < ancho && chs.includes(filas[y][x]);
  const pref = `${spec.capitulo}-${spec.id}`;

  const tramos = (ch, tipo) => {
    for (let y = 0; y < FILAS; y++) {
      let x = 0;
      while (x < ancho) {
        if (filas[y][x] !== ch) { x++; continue; }
        const x0 = x;
        while (x < ancho && filas[y][x] === ch) x++;
        objetos.push({ id: id++, name: '', type: tipo, x: x0 * T, y: y * T, width: (x - x0) * T, height: T, rotation: 0, visible: true, properties: [] });
      }
    }
  };

  for (let y = 0; y < FILAS; y++) {
    for (let x = 0; x < ancho; x++) {
      const ch = filas[y][x];
      const tile = (set) => (spec.ladrillo && spec.ladrillo(x, y) ? 4 : de(x, y - 1, set) ? 2 : 1);
      datos.push(ch === '#' ? tile('#') : ch === '-' ? 3 : 0);
      falsas.push(ch === 'x' ? tile('x#') : 0);
      const punto = { P: 'inicio', C: 'control', F: 'fragmento', f: 'fragmento' }[ch];
      if (punto) {
        const props = ch === 'F' ? [{ name: 'principal', type: 'bool', value: true }, { name: 'id', type: 'string', value: `${pref}-principal` }]
          : ch === 'f' ? [{ name: 'principal', type: 'bool', value: false }, { name: 'id', type: 'string', value: `${pref}-secundario` }] : [];
        objetos.push({ id: id++, name: '', type: punto, x: x * T + T / 2, y: (y + 1) * T, width: 0, height: 0, point: true, rotation: 0, visible: true, properties: props });
      }
    }
  }
  tramos('=', 'plataforma_real');
  tramos('~', 'suelo_desvanece');

  for (const o of spec.objetos ?? []) {
    const esRect = o.w !== undefined;
    const props = propiedades(o);
    // Los fragmentos declarados como objeto reciben un id único automáticamente.
    if (o.tipo === 'fragmento' && !o.id) props.push({ name: 'id', type: 'string', value: `${pref}-${o.principal ? 'principal' : 'secundario'}` });
    objetos.push({
      id: id++, name: o.nombre ?? '', type: o.tipo,
      x: esRect ? o.x * T : o.x * T + T / 2,
      y: esRect ? o.y * T : (o.y + 1) * T,
      width: esRect ? o.w * T : 0, height: esRect ? o.h * T : 0,
      ...(esRect ? {} : { point: true }),
      rotation: 0, visible: true, properties: props,
    });
  }

  const capas = [
    { id: 1, name: 'suelo', type: 'tilelayer', x: 0, y: 0, width: ancho, height: FILAS, opacity: 1, visible: true, data: datos },
  ];
  if (falsas.some((v) => v)) capas.push({ id: 3, name: 'falsas', type: 'tilelayer', x: 0, y: 0, width: ancho, height: FILAS, opacity: 1, visible: true, data: falsas });
  capas.push({ id: 2, name: 'objetos', type: 'objectgroup', x: 0, y: 0, opacity: 1, visible: true, draworder: 'topdown', objects: objetos });

  return {
    type: 'map', version: '1.10', tiledversion: '1.11.0', orientation: 'orthogonal', renderorder: 'right-down',
    width: ancho, height: FILAS, tilewidth: T, tileheight: T, infinite: false,
    nextlayerid: 4, nextobjectid: id,
    properties: [{ name: 'nombre', type: 'string', value: spec.nombre }, ...(spec.propiedades ? propiedades(spec.propiedades) : [])],
    tilesets: [{
      firstgid: 1, name: 'tileset', image: 'tileset.png', imagewidth: 4 * T, imageheight: T,
      tilewidth: T, tileheight: T, tilecount: 4, columns: 4, margin: 0, spacing: 0,
    }],
    layers: capas,
  };
}

// ---------- Programa ----------
const soloUno = process.argv[2];
const carpetaSalas = join(RAIZ, 'tools', 'salas');
for (const cap of readdirSync(carpetaSalas).filter((d) => statSync(join(carpetaSalas, d)).isDirectory()).sort()) {
  if (soloUno && cap !== soloUno) continue;
  const destino = join(RAIZ, 'public', 'assets', 'levels', cap);
  mkdirSync(destino, { recursive: true });
  for (const archivo of readdirSync(join(carpetaSalas, cap)).filter((f) => f.endsWith('.mjs')).sort()) {
    const spec = (await import(pathToFileURL(join(carpetaSalas, cap, archivo)).href)).default;
    spec.capitulo = cap;
    writeFileSync(join(destino, `${spec.id}.tmj`), JSON.stringify(convertir(spec), null, 1));
    console.log(`\n${cap}/${spec.id}.tmj — ${spec.nombre}`);
    if (process.argv.includes('--ver')) console.log(spec.filas.map((f, i) => String(i).padStart(2) + ' ' + f).join('\n'));
  }
  writeFileSync(join(destino, 'tileset.png'), crearPNG(4 * T, T, dibujarTileset(PALETAS[cap] ?? PALETAS['ciudad-scroll'])));
}
console.log('\nListo.');
