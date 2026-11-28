// Espejos — Sala 2: vidas perfectas. El espejo de Tomás y el espejo de la playa de Mía.
import { lienzo } from '../../lienzo.mjs';
const L = lienzo(92);
L.suelo(0, 30, 19);
for (let x = 31; x <= 40; x++) L.marca(x, 19, 'x');
L.real(32, 33, 17);
L.real(36, 37, 16);
L.real(39, 40, 17);
L.suelo(42, 70, 19);
L.bloque(73, 75, 17, 17);
L.marca(77, 16, 'x'); L.marca(78, 16, 'x'); L.marca(79, 16, 'x');
L.real(77, 79, 18);
L.bloque(81, 83, 17, 17);
L.suelo(86, 91, 19);
L.losa(52, 54, 14);
L.marca(53, 13, 'f');
L.marca(3, 18, 'P');
L.marca(43, 18, 'C');

export default {
  id: 'sala2', nombre: 'Vidas perfectas',
  filas: L.filas(),
  objetos: [
    { tipo: 'espejo', x: 14, y: 10, w: 7, h: 9 },
    { tipo: 'dialogo', x: 17, y: 0, w: 2, h: 23, id: 'tomas_espejo' },
    { tipo: 'espejo', x: 56, y: 10, w: 7, h: 9 },
    { tipo: 'dialogo', x: 59, y: 0, w: 2, h: 23, id: 'mia_playa' },
    { tipo: 'mia', x: 6, y: 18, orden: 0 },
    { tipo: 'mia', x: 28, y: 18, orden: 1, espera: 'atencion' },
    { tipo: 'mia', x: 33, y: 16, orden: 2, espera: false },
    { tipo: 'mia', x: 37, y: 15, orden: 3, espera: false },
    { tipo: 'mia', x: 45, y: 18, orden: 4 },
    { tipo: 'mia', x: 66, y: 18, orden: 5 },
    { tipo: 'mia', x: 88, y: 18, orden: 6 },
    { tipo: 'salida', x: 91, y: 0, w: 1, h: 23 },
  ],
};
