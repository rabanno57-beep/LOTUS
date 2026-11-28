// Recuerdos — Sala 1: el camino. Exploración tranquila: cielo azul, árboles, sin anuncios.
import { lienzo } from '../../lienzo.mjs';
const L = lienzo(96);
L.suelo(0, 20, 19);
L.suelo(21, 35, 18);
L.suelo(36, 50, 17);
L.suelo(51, 62, 18);
L.suelo(63, 95, 19);
L.losa(40, 43, 13);
L.losa(46, 48, 10);
L.marca(47, 9, 'f');
L.marca(3, 18, 'P');

export default {
  id: 'sala1', nombre: 'El camino',
  filas: L.filas(),
  objetos: [
    { tipo: 'dialogo', x: 8, y: 0, w: 2, h: 23, id: 'mia_recuerdos' },
    { tipo: 'mia', x: 6, y: 18, orden: 0 },
    { tipo: 'mia', x: 30, y: 17, orden: 1 },
    { tipo: 'mia', x: 58, y: 17, orden: 2 },
    { tipo: 'mia', x: 90, y: 18, orden: 3 },
    { tipo: 'texto', x: 80, y: 12, texto: 'Una escuela pequeña,\nde fachada amarilla', color: '#6a5a3a' },
    { tipo: 'salida', x: 95, y: 0, w: 1, h: 23 },
  ],
};
