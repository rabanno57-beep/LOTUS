// Notificaciones — Sala 3: la mitad de la torre. El Algoritmo le habla a Mía sobre Daniel.
import { lienzo } from '../../lienzo.mjs';
const L = lienzo(76);
L.suelo(0, 44, 15);
L.suelo(45, 52, 16);
L.suelo(53, 60, 17);
L.suelo(61, 68, 18);
L.suelo(69, 75, 19);
L.losa(26, 29, 11);
L.marca(28, 10, 'f');
L.marca(3, 14, 'P');

export default {
  id: 'sala3', nombre: 'La mitad de la torre',
  filas: L.filas(),
  objetos: [
    { tipo: 'evento', x: 16, y: 0, w: 1, h: 23, id: 'daniel', cine: 'daniel', marca: 'daniel' },
    { tipo: 'dialogo', x: 46, y: 0, w: 2, h: 23, id: 'lista', requiere: 'daniel' },
    { tipo: 'mia', x: 8, y: 14, orden: 0 },
    { tipo: 'mia', x: 22, y: 14, orden: 1 },
    { tipo: 'mia', x: 50, y: 15, orden: 2 },
    { tipo: 'mia', x: 72, y: 18, orden: 3 },
    { tipo: 'texto', x: 58, y: 9, texto: 'Una pequeña escalera\nque descendía hacia\nla oscuridad', color: '#ffc8f0' },
    { tipo: 'salida', x: 75, y: 0, w: 1, h: 23, requiere: 'daniel' },
  ],
};
