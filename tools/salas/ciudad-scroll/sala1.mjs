// Sala 1 — La Avenida (tutorial de movimiento y primera vez que se presta atención)
import { lienzo } from '../../lienzo.mjs';

const L = lienzo(80);
L.suelo(0, 14, 19);
L.suelo(17, 26, 19);          // hueco pequeño de 2 tiles
L.suelo(27, 34, 17);          // escalón de 2 tiles
L.suelo(39, 50, 19);          // hueco de 4 tiles (salto largo)
L.real(53, 55, 18);           // hueco imposible sin prestar atención
L.real(58, 60, 17);
L.suelo(63, 79, 19);
L.marca(3, 18, 'P');
L.marca(64, 18, 'C');

export default {
  id: 'sala1', capitulo: 'ciudad-scroll', nombre: 'La Avenida',
  filas: L.filas(),
  objetos: [
    { tipo: 'mia', x: 9, y: 18, orden: 0 },
    { tipo: 'mia', x: 31, y: 16, orden: 1 },
    { tipo: 'mia', x: 48, y: 18, orden: 2, dice: 'mira_otra_manera', espera: 'atencion' },
    { tipo: 'mia', x: 54, y: 17, orden: 3, espera: false }, // Mía pisa las plataformas reales: una pista
    { tipo: 'mia', x: 59, y: 16, orden: 4, espera: false },
    { tipo: 'mia', x: 68, y: 18, orden: 5 },
    { tipo: 'mia', x: 77, y: 18, orden: 6 },
    { tipo: 'texto', x: 1, y: 11, texto: 'FLECHAS o A D\nmoverse' },
    { tipo: 'texto', x: 13, y: 9, texto: 'ESPACIO: saltar\nmantenlo: más alto' },
    { tipo: 'texto', x: 41, y: 12, texto: 'mantén SHIFT\nprestar atención' },
    { tipo: 'robot', x: 23, y: 18 },
    { tipo: 'robot', x: 70, y: 18 },
    { tipo: 'anuncio', x: 40, y: 4, w: 8, h: 6, texto: '¡NO TE LO PIERDAS!', zona_izq: 0, zona_der: 0 },
    { tipo: 'anuncio', x: 66, y: 5, w: 9, h: 6, texto: 'SOLO UN SEGUNDO MÁS', zona_izq: 0, zona_der: 0 },
    { tipo: 'salida', x: 79, y: 0, w: 1, h: 23 },
  ],
};
