// Laberinto — Sala 1: el pasillo de las puertas. La puerta "Juegos" llama a Leo con la voz de Tomás.
import { lienzo } from '../../lienzo.mjs';
const t = (n) => n * 8;
const L = lienzo(84);
L.suelo(0, 36, 19);
L.desvanece(37, 47, 19);  // delante de la puerta "Juegos"
L.suelo(48, 83, 19);
L.losa(60, 63, 15);
L.losa(66, 68, 12);
L.marca(67, 11, 'f');
L.marca(3, 18, 'P');

export default {
  id: 'sala1', nombre: 'El pasillo de las puertas',
  filas: L.filas(),
  objetos: [
    { tipo: 'dialogo', x: 9, y: 0, w: 2, h: 23, id: 'mia_laberinto' },
    { tipo: 'mia', x: 6, y: 18, orden: 0 },
    { tipo: 'mia', x: 31, y: 18, orden: 1, dice: 'que_buscamos' },
    { tipo: 'mia', x: 54, y: 18, orden: 2 },
    { tipo: 'mia', x: 79, y: 18, orden: 3 },
    { tipo: 'anuncio', x: 14, y: 9, w: 5, h: 8, texto: 'AMIGOS', zona_izq: 0, zona_der: 0 },
    { tipo: 'anuncio', x: 21, y: 9, w: 5, h: 8, texto: 'FAMILIA', zona_izq: 0, zona_der: 0 },
    { tipo: 'anuncio', x: 28, y: 9, w: 5, h: 8, texto: 'ESCUELA', zona_izq: 0, zona_der: 0 },
    { tipo: 'anuncio', x: 39, y: 8, w: 7, h: 9, texto: 'JUEGOS', zona_izq: t(36), zona_der: t(48), fuerza: 26, bark: 'juegos', voz: 'si' },
    { tipo: 'anuncio', x: 50, y: 9, w: 5, h: 8, texto: 'VIDEOS', zona_izq: 0, zona_der: 0 },
    { tipo: 'zona_atencion', x: 38, y: 12, w: 9, h: 7, segundos: 1.2, bark: 'mama_voz', marca: 'resistio' },
    { tipo: 'fragmento', x: 44, y: 18, principal: true, requiere: 'resistio', cine: 'recuerdo-torre', marca: 'torre' },
    { tipo: 'texto', x: 34, y: 4, texto: 'Mantén la atención frente a la puerta', color: '#8affd0' },
    { tipo: 'salida', x: 83, y: 0, w: 1, h: 23, requiere: 'torre' },
  ],
};
