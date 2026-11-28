// Capítulo 1 — Sala 3: la escuela. Tomás intenta hablar con Leo.
import { lienzo } from '../../lienzo.mjs';
const L = lienzo(60);
L.suelo(0, 59, 19);
L.losa(8, 12, 17);   // pupitres
L.losa(18, 22, 17);
L.losa(28, 32, 17);
L.losa(38, 42, 17);
L.losa(15, 17, 13);  // estante
L.marca(3, 18, 'P');

export default {
  id: 'sala3', nombre: 'La escuela',
  propiedades: { fondo: 'escuela' },
  filas: L.filas(),
  objetos: [
    { tipo: 'persona', quien: 'alumno', x: 14, y: 18, mira: 1 },
    { tipo: 'persona', quien: 'alumno', x: 34, y: 18, mira: -1 },
    { tipo: 'persona', quien: 'tomas', x: 48, y: 18, mira: -1, dialogo: 'tomas_salon', marca: 'tomas', requiere: '!tomas' },
    { tipo: 'texto', x: 44, y: 11, texto: 'Tomás te llama\ndesde la última fila', alinear: 'center' },
    { tipo: 'salida', x: 59, y: 0, w: 1, h: 23, requiere: 'tomas' },
  ],
};
