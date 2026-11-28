// Final "Apagar" — Sala 2: el patio. Leo ayuda a su mamá a regar las plantas y la escucha.
import { lienzo } from '../../lienzo.mjs';
const L = lienzo(60);
L.suelo(0, 59, 19);
L.losa(44, 50, 15);  // cerca
L.marca(3, 18, 'P');

export default {
  id: 'sala2', nombre: 'El patio',
  propiedades: { fondo: 'parque' },
  filas: L.filas(),
  objetos: [
    { tipo: 'persona', quien: 'mama', x: 18, y: 18, mira: -1, dialogo: 'buenos_dias', marca: 'ayuda' },
    { tipo: 'interactuar', x: 26, y: 16, w: 3, h: 3, texto: 'Regar', icono: 'planta', requiere: 'ayuda', marca: 'regada', bark: 'regar' },
    { tipo: 'interactuar', x: 32, y: 16, w: 3, h: 3, texto: 'Regar', icono: 'planta', requiere: 'ayuda', marca: 'regada', bark: 'regar' },
    { tipo: 'interactuar', x: 38, y: 16, w: 3, h: 3, texto: 'Regar', icono: 'planta', requiere: 'ayuda', marca: 'regada', bark: 'regar' },
    { tipo: 'evento', x: 0, y: 0, w: 1, h: 1, id: 'fotos', automatico: true, requiere: 'regada>=3', dialogo: 'fotos', cine: 'tomas-mensaje', marca: 'fotos_vistas' },
    { tipo: 'evento', x: 0, y: 0, w: 1, h: 1, id: 'mia', automatico: true, requiere: 'fotos_vistas', cine: 'mia-daniel', fin: true },
  ],
};
