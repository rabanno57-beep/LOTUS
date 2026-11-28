// Laberinto — Sala 3: la bifurcación. La ruta popular da vueltas; la que debes recordar exige atención.
import { lienzo } from '../../lienzo.mjs';
const L = lienzo(112);
L.suelo(0, 34, 19);
// Ruta popular (arriba, brillante): escaleras y un pasillo que regresa al inicio
L.losa(21, 23, 16);
L.losa(25, 27, 13);
L.losa(29, 62, 10);
// Ruta que debes recordar (abajo, oscura): plataformas reales sobre el vacío
L.real(37, 38, 18);
L.real(41, 42, 17);
L.real(45, 46, 18);
L.real(49, 50, 17);
L.real(53, 54, 18);
L.suelo(57, 111, 19);
// la puerta de madera y el cuarto pequeño
L.bloque(80, 80, 3, 14);
L.bloque(80, 111, 0, 2);
L.marca(3, 18, 'P');
L.marca(58, 18, 'C');

export default {
  id: 'sala3', nombre: 'La bifurcación',
  filas: L.filas(),
  objetos: [
    { tipo: 'texto', x: 26, y: 6, texto: 'LA RUTA MÁS POPULAR', color: '#ffe45c' },
    { tipo: 'texto', x: 22, y: 15, texto: 'LA RUTA QUE\nDEBES RECORDAR', color: '#8affd0' },
    { tipo: 'fragmento', x: 92, y: 18, principal: true, cine: 'recuerdo-promesa', dialogo: 'mia_libreta', marca: 'promesa' },
    { tipo: 'texto', x: 96, y: 9, texto: 'SIGUIENTE DESTINO:\nEL MUNDO DE LOS RECUERDOS', color: '#ffd36b' },
    { tipo: 'anuncio', x: 36, y: 3, w: 6, h: 5, texto: '¡POR AQUÍ!', zona_izq: 0, zona_der: 0 },
    { tipo: 'anuncio', x: 48, y: 3, w: 6, h: 5, texto: 'TODOS\nVAN AQUÍ', zona_izq: 0, zona_der: 0 },
    { tipo: 'bucle', x: 61, y: 0, w: 2, h: 10, destino_x: 140, destino_y: 152, bark: 'popular' },
    { tipo: 'susurro', x: 40, y: 13, texto: 'No eres suficiente.' },
    { tipo: 'susurro', x: 48, y: 12, texto: 'Mira cómo viven los demás.' },
    { tipo: 'susurro', x: 56, y: 14, texto: 'Todos son mejores que tú.' },
    { tipo: 'susurro', x: 66, y: 13, texto: 'Si no respondes ahora,\nte quedarás solo.' },
    { tipo: 'dialogo', x: 68, y: 0, w: 2, h: 23, id: 'mia_comparar' },
    { tipo: 'texto', x: 70, y: 4, texto: 'PARA AVANZAR, DEBES DEJAR\nDE BUSCAR LO QUE NO NECESITAS', color: '#e8c89a' },
    { tipo: 'mia', x: 6, y: 18, orden: 0 },
    { tipo: 'mia', x: 33, y: 18, orden: 1, espera: 'atencion', dice: 'oscura' },
    { tipo: 'mia', x: 42, y: 16, orden: 2, espera: false },
    { tipo: 'mia', x: 50, y: 16, orden: 3, espera: false },
    { tipo: 'mia', x: 62, y: 18, orden: 4 },
    { tipo: 'mia', x: 76, y: 18, orden: 5 },
    { tipo: 'mia', x: 100, y: 18, orden: 6 },
    { tipo: 'salida', x: 111, y: 0, w: 1, h: 23, requiere: 'promesa' },
  ],
};
