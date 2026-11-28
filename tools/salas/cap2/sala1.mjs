// Capítulo 2 — La habitación sin tiempo: Leo conoce a Mía y aprende a "mirar de otra manera".
import { lienzo } from '../../lienzo.mjs';
const L = lienzo(72);
L.suelo(0, 40, 19);
L.real(43, 45, 18);
L.real(48, 50, 17);
L.suelo(53, 71, 19);
L.marca(3, 18, 'P');

export default {
  id: 'sala1', nombre: 'La habitación sin tiempo',
  filas: L.filas(),
  objetos: [
    { tipo: 'evento', x: 6, y: 0, w: 1, h: 23, id: 'hola', bark: 'hola' },
    { tipo: 'evento', x: 14, y: 0, w: 1, h: 23, id: 'bienvenido', bark: 'bienvenido' },
    { tipo: 'anuncio', x: 10, y: 4, w: 10, h: 6, texto: 'BIENVENIDO A LA\nCIUDAD DEL SCROLL', zona_izq: 0, zona_der: 0 },
    { tipo: 'anuncio', x: 24, y: 6, w: 8, h: 5, texto: 'NO DEJES\nDE MIRAR', zona_izq: 0, zona_der: 0 },
    { tipo: 'mia', x: 34, y: 18, orden: 0, distancia: 30 },
    { tipo: 'mia', x: 39, y: 18, orden: 1, dice: 'mira_otra_manera', espera: 'atencion' },
    { tipo: 'mia', x: 44, y: 17, orden: 2, espera: false },
    { tipo: 'mia', x: 49, y: 16, orden: 3, espera: false },
    { tipo: 'mia', x: 58, y: 18, orden: 4 },
    { tipo: 'mia', x: 67, y: 18, orden: 5 },
    { tipo: 'dialogo', x: 29, y: 0, w: 2, h: 23, id: 'mia_conoce', marca: 'conoce' },
    { tipo: 'texto', x: 36, y: 11, texto: 'mantén SHIFT\nprestar atención', alinear: 'left' },
    { tipo: 'texto', x: 58, y: 9, texto: 'PRIMER DESTINO:\nLA CIUDAD DEL SCROLL', color: '#5ff2ff' },
    { tipo: 'salida', x: 71, y: 0, w: 1, h: 23, requiere: 'conoce' },
  ],
};
