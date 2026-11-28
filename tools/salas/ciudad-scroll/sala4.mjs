// Sala 4 — El Callejón (persecución suave) y la puerta metálica: silencio y primer fragmento
import { lienzo } from '../../lienzo.mjs';
const t = (n) => n * 8;
const L = lienzo(100);
L.bloque(0, 99, 0, 2);        // techo del callejón
L.suelo(0, 12, 19);
L.suelo(17, 28, 19);
L.bloque(22, 24, 17, 18);     // cajas
L.suelo(31, 36, 19);
L.real(39, 40, 18);
L.real(43, 44, 17);
L.suelo(47, 51, 19);
L.desvanece(52, 58, 19);
L.suelo(59, 99, 19);
L.bloque(66, 68, 17, 18);     // más cajas
L.bloque(86, 99, 3, 11);      // muro sobre la puerta y techo del cuarto silencioso
L.bloque(86, 86, 12, 14);
L.bloque(99, 99, 12, 18);     // pared del fondo
L.marca(3, 18, 'P');

export default {
  id: 'sala4', capitulo: 'ciudad-scroll', nombre: 'El Callejón',
  filas: L.filas(),
  ladrillo: (x, y) => y <= 2 || x >= 86,
  objetos: [
    { tipo: 'mia', x: 8, y: 18, orden: 0 },
    { tipo: 'mia', x: 27, y: 18, orden: 1, distancia: 80 },
    { tipo: 'mia', x: 49, y: 18, orden: 2, distancia: 80 },
    { tipo: 'mia', x: 72, y: 18, orden: 3, distancia: 80 },
    { tipo: 'mia', x: 90, y: 18, orden: 4 },
    { tipo: 'anuncio', x: 52, y: 6, w: 7, h: 6, texto: '¡SOLO UN\nSEGUNDO MÁS!', zona_izq: t(52), zona_der: t(59), fuerza: 22 },
    { tipo: 'ola', x: -8, y: 18, velocidad: 52, retraso: 1.2 },
    { tipo: 'puerta', x: 86, y: 15, w: 1, h: 4 },
    { tipo: 'evento', x: 88, y: 12, w: 1, h: 7, id: 'silencio' },
    { tipo: 'fragmento', x: 95, y: 17, principal: true, titulo: 'PRIMER FRAGMENTO DE MEMORIA', dialogo: 'mia_silencio', fin: true },
  ],
};
