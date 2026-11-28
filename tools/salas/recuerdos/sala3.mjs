// Recuerdos — Sala 3: la casa de la infancia. La fotografía de la excursión está en la repisa alta.
import { lienzo } from '../../lienzo.mjs';
const L = lienzo(60);
L.suelo(0, 59, 19);
L.losa(18, 26, 16);        // mesa con fotografías
L.bloque(30, 36, 14, 18);  // vitrina
L.losa(39, 46, 11);        // repisa
L.marca(3, 18, 'P');


export default {
  id: 'sala3', nombre: 'La casa de la infancia',
  propiedades: { fondo: 'casa' },
  filas: L.filas(),
  objetos: [
    { tipo: 'dialogo', x: 6, y: 0, w: 2, h: 23, id: 'casa' },
    { tipo: 'fragmento', x: 44, y: 10, principal: true, cine: 'recuerdo-foto', marca: 'foto', titulo: 'LA FOTOGRAFÍA DE LA EXCURSIÓN' },
    { tipo: 'mia', x: 10, y: 18, orden: 0 },
    { tipo: 'mia', x: 28, y: 18, orden: 1, dice: 'repisa' },
    { tipo: 'mia', x: 52, y: 18, orden: 2 },
    { tipo: 'salida', x: 59, y: 0, w: 1, h: 23, requiere: 'foto' },
  ],
};
