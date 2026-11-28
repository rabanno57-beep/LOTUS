// Recuerdos — Sala 2: la escuela primaria. La mochila azul guarda un dibujo; colocarlo en la pizarra
// reconstruye el recuerdo (aparecen los pupitres que permiten subir).
import { lienzo } from '../../lienzo.mjs';
const L = lienzo(72);
L.suelo(0, 59, 19);
L.suelo(60, 71, 10);
L.losa(8, 12, 17);   // pupitres
L.losa(18, 22, 17);
L.marca(3, 18, 'P');

export default {
  id: 'sala2', nombre: 'La escuela amarilla',
  propiedades: { fondo: 'escuela' },
  filas: L.filas(),
  objetos: [
    { tipo: 'dialogo', x: 5, y: 0, w: 2, h: 23, id: 'escuela' },
    { tipo: 'objeto', id: 'mochila', icono: 'mochila', x: 20, y: 16, bark: 'mochila' },
    { tipo: 'destino', id: 'mochila', x: 30, y: 12, w: 5, h: 7, dialogo: 'dibujo', marca: 'dibujo' },
    { tipo: 'texto', x: 29, y: 10, texto: 'pizarra', color: '#8a6a4a' },
    { tipo: 'reconstruye', grupo: 'mochila', x: 40, y: 16, w: 5, h: 1 },
    { tipo: 'reconstruye', grupo: 'mochila', x: 47, y: 13, w: 5, h: 1 },
    { tipo: 'reconstruye', grupo: 'mochila', x: 54, y: 10, w: 5, h: 1 },
    { tipo: 'dialogo', x: 62, y: 0, w: 2, h: 10, id: 'mia_daniel', requiere: 'dibujo' },
    { tipo: 'mia', x: 6, y: 18, orden: 0 },
    { tipo: 'mia', x: 36, y: 18, orden: 1, dice: 'pizarra' },
    { tipo: 'mia', x: 66, y: 9, orden: 2 },
    { tipo: 'salida', x: 71, y: 0, w: 1, h: 10, requiere: 'dibujo' },
  ],
};
