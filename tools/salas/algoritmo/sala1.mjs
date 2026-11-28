// Algoritmo — Sala 1: el puente hacia la torre negra.
import { lienzo } from '../../lienzo.mjs';
const t = (n) => n * 8;
const L = lienzo(92);
L.suelo(0, 20, 19);
L.suelo(24, 40, 19);
L.real(42, 43, 18);
L.suelo(46, 60, 19);
L.desvanece(61, 67, 19);
L.suelo(68, 91, 19);
L.marca(3, 18, 'P');
L.marca(47, 18, 'C');

export default {
  id: 'sala1', nombre: 'El puente',
  filas: L.filas(),
  objetos: [
    { tipo: 'dialogo', x: 6, y: 0, w: 2, h: 23, id: 'torre' },
    { tipo: 'anuncio', x: 61, y: 6, w: 7, h: 6, texto: 'PUEDES REGRESAR\nAHORA MISMO', zona_izq: t(61), zona_der: t(68), fuerza: 26 },
    { tipo: 'evento', x: 80, y: 0, w: 1, h: 23, id: 'esperando', bark: 'esperando' },
    { tipo: 'mia', x: 8, y: 18, orden: 0 },
    { tipo: 'mia', x: 38, y: 18, orden: 1, espera: 'atencion' },
    { tipo: 'mia', x: 42, y: 17, orden: 2, espera: false },
    { tipo: 'mia', x: 55, y: 18, orden: 3 },
    { tipo: 'mia', x: 86, y: 18, orden: 4 },
    { tipo: 'salida', x: 91, y: 0, w: 1, h: 23 },
  ],
};
