// La Habitación Vacía — sin retos: solo caminar, mirar la pantalla y elegir.
import { lienzo } from '../../lienzo.mjs';
const L = lienzo(72);
L.suelo(0, 71, 19);
L.marca(3, 18, 'P');

export default {
  id: 'sala1', nombre: 'La Habitación Vacía',
  filas: L.filas(),
  objetos: [
    { tipo: 'dialogo', x: 8, y: 0, w: 2, h: 23, id: 'donde' },
    { tipo: 'interactuar', x: 26, y: 13, w: 6, h: 6, texto: 'Mirar la pantalla', cine: 'pantalla-vacia', dialogo: 'daniel_volver', marca: 'visto' },
    { tipo: 'texto', x: 25, y: 10, texto: '(pantalla apagada)', color: '#a8a2b8' },
    { tipo: 'texto', x: 44, y: 8, texto: '«¿QUIERES CONTINUAR?»', color: '#5a5868' },
    { tipo: 'texto', x: 44, y: 13, texto: 'CONTINUAR', color: '#8a8898' },
    { tipo: 'texto', x: 58, y: 13, texto: 'APAGAR', color: '#ff6b78' },
    { tipo: 'interactuar', x: 44, y: 14, w: 6, h: 5, texto: 'Continuar', requiere: 'visto', dialogo: 'continuar', rama: 'continuar' },
    { tipo: 'interactuar', x: 57, y: 14, w: 6, h: 5, texto: 'Apagar', requiere: 'visto', dialogo: 'apagar', rama: 'apagar' },
    { tipo: 'mia', x: 12, y: 18, orden: 0 },
    { tipo: 'mia', x: 36, y: 18, orden: 1 },
    { tipo: 'mia', x: 53, y: 18, orden: 2 },
  ],
};
