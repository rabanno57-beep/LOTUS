// Algoritmo — Sala 2: la persecución. El Algoritmo y sus notificaciones avanzan detrás de Leo.
// No se le golpea: solo hay que seguir adelante sin perder la atención.
import { lienzo } from '../../lienzo.mjs';
const t = (n) => n * 8;
const L = lienzo(130);
L.suelo(0, 14, 19);
L.suelo(19, 34, 19);
L.bloque(26, 28, 17, 18);
L.suelo(37, 50, 19);
L.real(53, 54, 18);
L.real(57, 58, 17);
L.suelo(61, 75, 19);
L.desvanece(76, 82, 19);
L.suelo(83, 100, 19);
L.bloque(90, 92, 16, 18);
L.suelo(104, 129, 19);
L.marca(3, 18, 'P');

export default {
  id: 'sala2', nombre: 'La persecución',
  filas: L.filas(),
  objetos: [
    { tipo: 'ola', x: -8, y: 18, velocidad: 50, retraso: 1.6, algoritmo: true },
    { tipo: 'evento', x: 5, y: 0, w: 1, h: 23, id: 'corre', bark: 'persecucion' },
    { tipo: 'anuncio', x: 76, y: 6, w: 7, h: 6, texto: '¡NO TE VAYAS!', zona_izq: t(76), zona_der: t(83), fuerza: 22 },
    { tipo: 'mia', x: 8, y: 18, orden: 0 },
    { tipo: 'mia', x: 32, y: 18, orden: 1, distancia: 90 },
    { tipo: 'mia', x: 66, y: 18, orden: 2, distancia: 90 },
    { tipo: 'mia', x: 96, y: 18, orden: 3, distancia: 90 },
    { tipo: 'mia', x: 126, y: 18, orden: 4 },
    { tipo: 'salida', x: 129, y: 0, w: 1, h: 23 },
  ],
};
