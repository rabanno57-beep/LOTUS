// Utilidades para dibujar bocetos de salas (las usan los archivos de tools/salas/).
export const FILAS = 23; // 23 filas de 8 px = 184 px de alto (la cámara ve 180)

export function lienzo(ancho) {
  const g = Array.from({ length: FILAS }, () => Array(ancho).fill('.'));
  const rango = (x0, x1, f0, f1, ch) => {
    for (let y = f0; y <= f1; y++) for (let x = x0; x <= x1; x++) if (g[y] && x >= 0 && x < ancho) g[y][x] = ch;
  };
  return {
    ancho,
    /** Suelo sólido desde la fila indicada hasta abajo. */
    suelo: (x0, x1, fila) => rango(x0, x1, fila, FILAS - 1, '#'),
    bloque: (x0, x1, f0, f1) => rango(x0, x1, f0, f1, '#'),
    losa: (x0, x1, fila) => rango(x0, x1, fila, fila, '-'),
    real: (x0, x1, fila) => rango(x0, x1, fila, fila, '='),
    desvanece: (x0, x1, fila) => rango(x0, x1, fila, fila, '~'),
    marca: (x, fila, ch) => rango(x, x, fila, fila, ch),
    vaciar: (x0, x1, f0, f1) => rango(x0, x1, f0, f1, '.'),
    filas: () => g.map((f) => f.join('')),
  };
}

