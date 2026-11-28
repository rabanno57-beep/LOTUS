// Espejos — Sala 1: el salón de espejos. Hay suelos FALSOS (x): parecen reales, pero no lo son.
// Al prestar atención se delatan, y aparecen las plataformas reales.
import { lienzo } from '../../lienzo.mjs';
const L = lienzo(96);
L.suelo(0, 12, 19);
L.marca(13, 19, 'x'); L.marca(14, 19, 'x'); L.marca(15, 19, 'x'); L.marca(16, 19, 'x'); L.marca(17, 19, 'x'); L.marca(18, 19, 'x');
L.marca(19, 19, 'x'); L.marca(20, 19, 'x'); L.marca(21, 19, 'x'); L.marca(22, 19, 'x'); L.marca(23, 19, 'x'); L.marca(24, 19, 'x');
L.real(14, 15, 17);
L.real(18, 19, 16);
L.real(22, 23, 17);
L.suelo(26, 50, 19);
L.bloque(53, 55, 17, 17);
L.bloque(58, 60, 15, 15);
L.marca(63, 15, 'x'); L.marca(64, 15, 'x'); L.marca(65, 15, 'x');
L.bloque(63, 65, 18, 18);
L.bloque(68, 70, 16, 16);
L.suelo(74, 95, 19);
L.marca(3, 18, 'P');
L.marca(27, 18, 'C');
L.marca(75, 18, 'C');

export default {
  id: 'sala1', nombre: 'El salón de espejos',
  filas: L.filas(),
  objetos: [
    { tipo: 'espejo', x: 30, y: 11, w: 6, h: 8 },
    { tipo: 'espejo', x: 40, y: 11, w: 6, h: 8 },
    { tipo: 'espejo', x: 80, y: 11, w: 6, h: 8 },
    { tipo: 'dialogo', x: 33, y: 0, w: 2, h: 23, id: 'version' },
    { tipo: 'evento', x: 46, y: 0, w: 1, h: 23, id: 'puedes', bark: 'puedes_ser' },
    { tipo: 'mia', x: 8, y: 18, orden: 0, dice: 'falso', espera: 'atencion' },
    { tipo: 'mia', x: 15, y: 16, orden: 1, espera: false },
    { tipo: 'mia', x: 19, y: 15, orden: 2, espera: false },
    { tipo: 'mia', x: 23, y: 16, orden: 3, espera: false },
    { tipo: 'mia', x: 29, y: 18, orden: 4 },
    { tipo: 'mia', x: 48, y: 18, orden: 5 },
    { tipo: 'mia', x: 77, y: 18, orden: 6 },
    { tipo: 'mia', x: 92, y: 18, orden: 7 },
    { tipo: 'salida', x: 95, y: 0, w: 1, h: 23 },
  ],
};
