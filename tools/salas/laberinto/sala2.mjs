// Laberinto — Sala 2: caminos que cambian al salir de la vista.
// El puente es un fantasma: aléjate (que salga de la pantalla) y al volver estará ahí.
// El muro cambia cuando dejas de verlo... salvo que mantengas la atención.
import { lienzo } from '../../lienzo.mjs';
const L = lienzo(110);
L.suelo(0, 60, 19);
L.suelo(71, 109, 19);
L.marca(4, 18, 'P');
L.marca(72, 18, 'C');

export default {
  id: 'sala2', nombre: 'Caminos que cambian',
  filas: L.filas(),
  objetos: [
    { tipo: 'cambiante', x: 61, y: 19, w: 10, h: 1, solido: false },     // puente fantasma
    { tipo: 'cambiante', x: 90, y: 10, w: 1, h: 9, solido: true },       // muro
    { tipo: 'mia', x: 8, y: 18, orden: 0, dice: 'cambian' },
    { tipo: 'mia', x: 58, y: 18, orden: 1, dice: 'fantasma', distancia: 30 },
    { tipo: 'mia', x: 80, y: 18, orden: 2, dice: 'muro' },
    { tipo: 'mia', x: 105, y: 18, orden: 3 },
    { tipo: 'texto', x: 48, y: 9, texto: 'Aquí las cosas cambian\ncuando dejas de\nprestarles atención', color: '#8affd0' },
    { tipo: 'salida', x: 109, y: 0, w: 1, h: 23 },
  ],
};
