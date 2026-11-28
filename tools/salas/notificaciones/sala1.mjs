// Notificaciones — Sala 1: la avenida de luces. Burbujas blancas = plataformas; rojas = empujan.
// Al prestar atención, todas se mueven mucho más lento.
import { lienzo } from '../../lienzo.mjs';
const t = (n) => n * 8;
const L = lienzo(100);
L.suelo(0, 14, 19);
L.suelo(35, 44, 19);
L.suelo(71, 99, 19);
L.marca(3, 18, 'P');
L.marca(36, 18, 'C');
L.marca(72, 18, 'C');

export default {
  id: 'sala1', nombre: 'La avenida de luces',
  filas: L.filas(),
  objetos: [
    { tipo: 'dialogo', x: 7, y: 0, w: 2, h: 23, id: 'mia_torre' },
    { tipo: 'burbuja', clase: 'plataforma', eje: 'x', x: 18, y: 16, desde: t(17), hasta: t(32), velocidad: 34 },
    { tipo: 'burbuja', clase: 'plataforma', eje: 'x', x: 50, y: 16, desde: t(47), hasta: t(56), velocidad: 30 },
    { tipo: 'burbuja', clase: 'plataforma', eje: 'x', x: 66, y: 14, desde: t(59), hasta: t(68), velocidad: 30, fase: 1 },
    { tipo: 'burbuja', clase: 'empuja', eje: 'y', x: 80, y: 15, desde: t(13), hasta: t(18), velocidad: 40 },
    { tipo: 'burbuja', clase: 'empuja', eje: 'y', x: 87, y: 17, desde: t(13), hasta: t(18), velocidad: 46, fase: 1 },
    { tipo: 'texto', x: 15, y: 9, texto: 'Las burbujas blancas sostienen.\nAl prestar atención, todo va más lento.', color: '#ffc8f0' },
    { tipo: 'mia', x: 9, y: 18, orden: 0 },
    { tipo: 'mia', x: 40, y: 18, orden: 1 },
    { tipo: 'mia', x: 76, y: 18, orden: 2 },
    { tipo: 'mia', x: 96, y: 18, orden: 3 },
    { tipo: 'texto', x: 88, y: 8, texto: 'EL CENTRO DE\nLAS NOTIFICACIONES', color: '#ff9ae6' },
    { tipo: 'salida', x: 99, y: 0, w: 1, h: 23 },
  ],
};
