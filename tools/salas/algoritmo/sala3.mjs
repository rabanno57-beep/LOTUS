// Algoritmo — Sala 3: la prueba final de atención. Todo intenta que Leo se quede mirando.
import { lienzo } from '../../lienzo.mjs';
const t = (n) => n * 8;
const L = lienzo(120);
L.suelo(0, 10, 19);
L.desvanece(11, 40, 19);
L.real(43, 44, 18);
L.desvanece(47, 80, 19);
L.suelo(81, 119, 19);
L.marca(3, 18, 'P');
L.marca(48, 18, 'C');

export default {
  id: 'sala3', nombre: 'La prueba final',
  filas: L.filas(),
  objetos: [
    { tipo: 'anuncio', x: 13, y: 4, w: 10, h: 8, grande: true, texto: 'TU MAMÁ ESTÁ\nPREPARANDO LA CENA', zona_izq: t(11), zona_der: t(26), fuerza: 30 },
    { tipo: 'anuncio', x: 28, y: 4, w: 10, h: 8, grande: true, texto: 'TOMÁS TE ENVIÓ\nUN MENSAJE', zona_izq: t(26), zona_der: t(41), fuerza: 30 },
    { tipo: 'anuncio', x: 50, y: 4, w: 10, h: 8, grande: true, texto: 'PUEDES REGRESAR\nAHORA MISMO', zona_izq: t(47), zona_der: t(64), fuerza: 32 },
    { tipo: 'anuncio', x: 67, y: 4, w: 10, h: 8, grande: true, texto: 'SOLO QUÉDATE\nUN POCO MÁS', zona_izq: t(64), zona_der: t(81), fuerza: 34 },
    { tipo: 'evento', x: 14, y: 0, w: 1, h: 23, id: 'p1', bark: 'prueba1' },
    { tipo: 'evento', x: 50, y: 0, w: 1, h: 23, id: 'p2', bark: 'prueba2' },
    { tipo: 'evento', x: 68, y: 0, w: 1, h: 23, id: 'p3', bark: 'prueba3' },
    { tipo: 'mia', x: 6, y: 18, orden: 0 },
    { tipo: 'mia', x: 24, y: 18, orden: 1, espera: false },
    { tipo: 'mia', x: 43, y: 17, orden: 2, espera: false },
    { tipo: 'mia', x: 62, y: 18, orden: 3, espera: false },
    { tipo: 'mia', x: 86, y: 18, orden: 4 },
    { tipo: 'mia', x: 104, y: 18, orden: 5 },
    { tipo: 'evento', x: 100, y: 0, w: 1, h: 23, id: 'final', cine: 'algoritmo-final', fin: true },
  ],
};
