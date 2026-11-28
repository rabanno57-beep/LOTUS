// Epílogo — el parque. Una notificación; Leo elige guardar el teléfono y platicar con Tomás.
import { lienzo } from '../../lienzo.mjs';
const L = lienzo(84);
L.suelo(0, 83, 19);
L.losa(28, 34, 17); // banca
L.marca(3, 18, 'P');

export default {
  id: 'sala1', nombre: 'El parque',
  filas: L.filas(),
  objetos: [
    { tipo: 'persona', quien: 'nino', x: 46, y: 18, mira: -1 },
    { tipo: 'persona', quien: 'nino', x: 52, y: 18, mira: 1 },
    { tipo: 'interactuar', x: 28, y: 14, w: 7, h: 3, texto: 'Sentarse', evento: 'sentarse', bark: 'banca', marca: 'sentado' },
    { tipo: 'evento', x: 0, y: 0, w: 1, h: 1, id: 'vibra', automatico: true, requiere: 'sentado', bark: 'vibra', marca: 'vibra' },
    { tipo: 'interactuar', x: 26, y: 13, w: 11, h: 5, texto: 'Guardar el teléfono', requiere: 'vibra', evento: 'levantarse', bark: 'guardado', marca: 'guardado' },
    { tipo: 'persona', quien: 'tomas', x: 74, y: 18, mira: -1, requiere: 'guardado', dialogo: 'por_fin', fin: true },
    { tipo: 'texto', x: 70, y: 10, texto: 'Entrada del parque', color: '#5a7a4a' },
  ],
};
