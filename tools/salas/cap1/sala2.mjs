// Capítulo 1 — Sala 2: camino a la escuela (plataformas sencillas)
import { lienzo } from '../../lienzo.mjs';
const L = lienzo(96);
L.suelo(0, 95, 19);
L.bloque(14, 16, 17, 18);   // bote de basura
L.bloque(24, 31, 16, 18);   // jardinera
L.losa(34, 37, 13);         // toldo
L.bloque(44, 45, 16, 18);   // bote
L.vaciar(55, 57, 19, 22);   // zanja
L.bloque(61, 66, 17, 18);   // banca de piedra
L.bloque(70, 72, 17, 18);
L.bloque(73, 75, 15, 18);   // escalones a la escuela
L.suelo(76, 95, 13);
L.marca(3, 18, 'P');
L.marca(36, 12, 'f');

export default {
  id: 'sala2', nombre: 'Camino a la escuela',
  propiedades: { fondo: 'calle' },
  filas: L.filas(),
  objetos: [
    { tipo: 'persona', quien: 'mama', x: 1, y: 18, mira: 1, texto: 'Hablar', dialogo: 'mama_puerta' },
    { tipo: 'evento', x: 20, y: 0, w: 1, h: 23, id: 'pensar', bark: 'cinco_minutos' },
    { tipo: 'salida', x: 95, y: 0, w: 1, h: 23 },
  ],
};
