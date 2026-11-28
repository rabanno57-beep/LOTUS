// Espejos — Sala 3: el espejo de Mateo. Leo por fin recuerda su nombre.
import { lienzo } from '../../lienzo.mjs';
const L = lienzo(64);
L.suelo(0, 63, 19);
L.marca(3, 18, 'P');

export default {
  id: 'sala3', nombre: 'El espejo de Mateo',
  filas: L.filas(),
  objetos: [
    { tipo: 'espejo', x: 34, y: 7, w: 10, h: 12 },
    { tipo: 'interactuar', x: 35, y: 13, w: 8, h: 6, texto: 'Mirar el espejo', cine: 'mateo', marca: 'mateo' },
    { tipo: 'fragmento', x: 39, y: 18, principal: true, requiere: 'mateo', titulo: 'MATEO', dialogo: 'mateo_despues', marca: 'fragmento' },
    { tipo: 'mia', x: 10, y: 18, orden: 0 },
    { tipo: 'mia', x: 28, y: 18, orden: 1 },
    { tipo: 'mia', x: 54, y: 18, orden: 2 },
    { tipo: 'texto', x: 52, y: 9, texto: 'EL ÚLTIMO MUNDO\nTE ESPERA', color: '#c46bff' },
    { tipo: 'salida', x: 63, y: 0, w: 1, h: 23, requiere: 'fragmento' },
  ],
};
