// Notificaciones — Sala 2: dentro de la torre. Voces, pantallas de Tomás y mamá, y la puerta
// «SI RESPONDES A TODO, NADA MALO PODRÁ PASAR».
import { lienzo } from '../../lienzo.mjs';
const t = (n) => n * 8;
const L = lienzo(100);
L.suelo(0, 41, 19);
L.desvanece(42, 61, 19);
L.suelo(62, 99, 19);
L.marca(3, 18, 'P');
L.marca(64, 18, 'C');

export default {
  id: 'sala2', nombre: 'Dentro de la torre',
  filas: L.filas(),
  objetos: [
    { tipo: 'evento', x: 5, y: 0, w: 1, h: 23, id: 'voces', bark: 'voces' },
    { tipo: 'anuncio', x: 10, y: 5, w: 11, h: 7, texto: 'TOMÁS:\n¿POR QUÉ NO\nME CONTESTAS?', zona_izq: t(11), zona_der: t(21), fuerza: 14, bark: 'tomas_pantalla' },
    { tipo: 'anuncio', x: 26, y: 5, w: 11, h: 7, texto: 'MAMÁ:\n¿DÓNDE ESTÁS,\nHIJO?', zona_izq: t(27), zona_der: t(37), fuerza: 14, bark: 'mama_pantalla' },
    { tipo: 'burbuja', clase: 'empuja', eje: 'y', x: 24, y: 16, desde: t(12), hasta: t(18), velocidad: 42 },
    { tipo: 'anuncio', x: 46, y: 3, w: 12, h: 10, grande: true, texto: 'SI RESPONDES A TODO,\nNADA MALO\nPODRÁ PASAR', zona_izq: t(42), zona_der: t(62), fuerza: 34, bark: 'responder' },
    { tipo: 'dialogo', x: 64, y: 0, w: 2, h: 23, id: 'distinguir', marca: 'distinguir' },
    { tipo: 'burbuja', clase: 'empuja', eje: 'x', x: 80, y: 16, desde: t(74), hasta: t(90), velocidad: 50 },
    { tipo: 'burbuja', clase: 'plataforma', eje: 'y', x: 84, y: 14, desde: t(9), hasta: t(16), velocidad: 26 },
    { tipo: 'mia', x: 6, y: 18, orden: 0 },
    { tipo: 'mia', x: 66, y: 18, orden: 1 },
    { tipo: 'mia', x: 96, y: 18, orden: 2 },
    { tipo: 'salida', x: 99, y: 0, w: 1, h: 23, requiere: 'distinguir' },
  ],
};
