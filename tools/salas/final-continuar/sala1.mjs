// Final "Continuar": un salón de pantallas que se repite sin salida y se va apagando.
// La forma de terminarlo: después de unas vueltas, mantener SHIFT (dejar de mirar).
import { lienzo } from '../../lienzo.mjs';
const L = lienzo(56);
L.suelo(0, 55, 19);
L.marca(3, 18, 'P');

export default {
  id: 'sala1', nombre: 'El salón que se repite',
  propiedades: { modo: 'bucle' },
  filas: L.filas(),
  objetos: [
    { tipo: 'evento', x: 6, y: 0, w: 1, h: 23, id: 'inicio', bark: 'inicio' },
    { tipo: 'anuncio', x: 10, y: 5, w: 8, h: 6, texto: 'LA MISMA\nCONVERSACIÓN', zona_izq: 0, zona_der: 0 },
    { tipo: 'anuncio', x: 24, y: 4, w: 8, h: 6, texto: 'LA MISMA\nFOTOGRAFÍA', zona_izq: 0, zona_der: 0 },
    { tipo: 'anuncio', x: 38, y: 5, w: 8, h: 6, texto: 'LA MISMA TARDE\nEN EL PARQUE', zona_izq: 0, zona_der: 0 },
    { tipo: 'salida', x: 55, y: 0, w: 1, h: 23 },
  ],
};
