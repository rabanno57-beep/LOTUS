// Final "Apagar" — Sala 1: el cuarto de Leo por la mañana. Deja el teléfono y sale.
import { lienzo } from '../../lienzo.mjs';
const L = lienzo(44);
L.suelo(0, 43, 19);
L.losa(2, 9, 17);   // cama
L.losa(11, 13, 16); // mesita
L.marca(6, 16, 'P');

export default {
  id: 'sala1', nombre: 'Una mañana distinta',
  propiedades: { fondo: 'casa' },
  filas: L.filas(),
  objetos: [
    { tipo: 'interactuar', x: 11, y: 13, w: 3, h: 3, texto: 'Dejar el teléfono', icono: 'telefono', bark: 'telefono', marca: 'telefono' },
    { tipo: 'texto', x: 26, y: 10, texto: 'Su madre estaba regando\nlas plantas del patio', color: '#8a6a4a' },
    { tipo: 'salida', x: 43, y: 0, w: 1, h: 23, requiere: 'telefono' },
  ],
};
