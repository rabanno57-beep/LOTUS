// Capítulo 1 — Sala 4: esa tarde en casa. Su madre le habla de la excursión.
import { lienzo } from '../../lienzo.mjs';
const L = lienzo(44);
L.suelo(0, 43, 19);
L.bloque(26, 33, 17, 18); // mesa del comedor
L.losa(36, 40, 13);       // alacena
L.marca(3, 18, 'P');

export default {
  id: 'sala4', nombre: 'Esa tarde',
  propiedades: { fondo: 'casa' },
  filas: L.filas(),
  objetos: [
    { tipo: 'persona', quien: 'mama', x: 22, y: 18, mira: -1, dialogo: 'mama_excursion', fin: true },
  ],
};
