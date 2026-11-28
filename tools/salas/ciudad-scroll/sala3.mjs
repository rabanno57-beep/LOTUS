// Sala 3 — La Plaza de la Fuente (elegir cuándo prestar atención) + aparición del Algoritmo
import { lienzo } from '../../lienzo.mjs';
const t = (n) => n * 8;
const L = lienzo(100);
L.suelo(0, 21, 19);
L.desvanece(22, 31, 19);      // anuncio de la izquierda
L.suelo(32, 34, 19);
L.suelo(35, 41, 16);          // la fuente de notificaciones (base sólida)
L.losa(44, 46, 17);           // foso: normal, real, normal, real
L.real(49, 50, 16);
L.losa(53, 55, 15);
L.real(51, 52, 12);           // ruta alta opcional
L.marca(52, 10, 'f');
L.real(58, 59, 16);
L.suelo(62, 99, 19);
L.marca(3, 18, 'P');
L.marca(64, 18, 'C');

export default {
  id: 'sala3', capitulo: 'ciudad-scroll', nombre: 'La Plaza de la Fuente',
  filas: L.filas(),
  objetos: [
    { tipo: 'mia', x: 7, y: 18, orden: 0 },
    { tipo: 'mia', x: 33, y: 18, orden: 1 },
    { tipo: 'mia', x: 40, y: 15, orden: 2, dice: 'elige_cuando' },
    { tipo: 'mia', x: 45, y: 16, orden: 3 },
    { tipo: 'mia', x: 54, y: 14, orden: 4 },
    { tipo: 'mia', x: 66, y: 18, orden: 5 },
    { tipo: 'mia', x: 80, y: 18, orden: 6 },
    { tipo: 'mia', x: 97, y: 18, orden: 7 },
    { tipo: 'anuncio', x: 23, y: 7, w: 8, h: 7, texto: 'TODOS ESTÁN\nHABLANDO DE ESTO', zona_izq: t(22), zona_der: t(32), fuerza: 24 },
    { tipo: 'anuncio', x: 50, y: 2, w: 8, h: 6, texto: '¡MIRA ESTO!', zona_izq: t(46), zona_der: t(60), fuerza: 30 },
    { tipo: 'anuncio', x: 84, y: 4, w: 8, h: 6, texto: 'VIDAS QUE\nPARECEN PERFECTAS', zona_izq: 0, zona_der: 0 },
    { tipo: 'fuente', x: 35, y: 12, w: 7, h: 4 },
    { tipo: 'figura', x: 6, y: 18, rango_izq: t(2), rango_der: t(20) },
    { tipo: 'figura', x: 15, y: 18, rango_izq: t(4), rango_der: t(21) },
    { tipo: 'figura', x: 70, y: 18, rango_izq: t(63), rango_der: t(78), risa: true },
    { tipo: 'figura', x: 88, y: 18, rango_izq: t(82), rango_der: t(96) },
    { tipo: 'anciano', x: 74, y: 18 },
    { tipo: 'evento', x: 79, y: 0, w: 1, h: 23, id: 'algoritmo', algoritmo_x: t(67), algoritmo_y: t(19) },
    { tipo: 'salida', x: 99, y: 0, w: 1, h: 23 },
  ],
};
