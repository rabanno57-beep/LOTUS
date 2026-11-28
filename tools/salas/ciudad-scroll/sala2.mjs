// Sala 2 — El Anuncio («SI TE VAS AHORA, TE PERDERÁS LO MEJOR») + diálogo con Mía
import { lienzo } from '../../lienzo.mjs';
const t = (n) => n * 8;
const L = lienzo(60);
L.suelo(0, 17, 19);
L.desvanece(18, 37, 19);      // suelo que desaparece si Leo se queda mirando
L.suelo(38, 59, 19);
L.marca(3, 18, 'P');

export default {
  id: 'sala2', capitulo: 'ciudad-scroll', nombre: 'El Anuncio',
  filas: L.filas(),
  objetos: [
    { tipo: 'mia', x: 41, y: 18, orden: 0 },
    { tipo: 'mia', x: 55, y: 18, orden: 1 },
    {
      tipo: 'anuncio', x: 22, y: 5, w: 12, h: 9, grande: true,
      texto: 'SI TE VAS AHORA,\nTE PERDERÁS LO MEJOR', voz: 'Oye, tú. Sí, tú. Mira este nuevo nivel.',
      zona_izq: t(18), zona_der: t(38), fuerza: 28, bark: 'leo_no_responde',
    },
    { tipo: 'dialogo', x: 39, y: 0, w: 2, h: 23, id: 'mia_anuncio' },
    { tipo: 'robot', x: 8, y: 18 },
    { tipo: 'salida', x: 59, y: 0, w: 1, h: 23 },
  ],
};
