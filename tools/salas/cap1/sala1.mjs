// Capítulo 1 — Sala 1: el cuarto de Leo (tutorial tranquilo; todavía no sabe "prestar atención")
import { lienzo } from '../../lienzo.mjs';
const L = lienzo(50);
L.suelo(0, 49, 19);
L.losa(2, 9, 17);        // cama
L.losa(11, 13, 16);      // mesita de noche
L.bloque(18, 21, 17, 18); // escritorio
L.losa(24, 26, 14);      // repisa
L.losa(29, 33, 11);      // repisa alta
L.marca(31, 10, 'f');
L.marca(5, 16, 'P');

export default {
  id: 'sala1', nombre: 'El cuarto de Leo',
  propiedades: { fondo: 'casa' },
  filas: L.filas(),
  objetos: [
    { tipo: 'texto', x: 1, y: 11, texto: 'FLECHAS o A D\nmoverse' },
    { tipo: 'texto', x: 14, y: 9, texto: 'ESPACIO: saltar\nmantenlo: más alto' },
    { tipo: 'texto', x: 36, y: 12, texto: 'E: mirar / hablar' },
    { tipo: 'interactuar', x: 11, y: 13, w: 3, h: 3, texto: 'Revisar el teléfono', icono: 'telefono', bark: 'ultima_cosa', una_vez: false },
    { tipo: 'salida', x: 49, y: 0, w: 1, h: 23 },
  ],
};
