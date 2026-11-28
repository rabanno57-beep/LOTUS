import Phaser from 'phaser';

/**
 * "Pincel" de pixel art: dibuja figuras SIN suavizado (cada píxel es de un solo color),
 * con tramas (dithering) y contornos automáticos. Lo usan los retratos, las cinemáticas
 * y los fondos. Así todo el arte generado mantiene el estilo pixel art.
 */
export type Color = number; // 0xRRGGBB
const VACIO = -1;

export class Pincel {
  readonly px: Int32Array;

  constructor(readonly w: number, readonly h: number) {
    this.px = new Int32Array(w * h).fill(VACIO);
  }

  dentro(x: number, y: number) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  get(x: number, y: number) { return this.dentro(x, y) ? this.px[y * this.w + x] : VACIO; }
  lleno(x: number, y: number) { return this.get(x, y) !== VACIO; }

  punto(x: number, y: number, c: Color | null) {
    x = Math.round(x); y = Math.round(y);
    if (this.dentro(x, y)) this.px[y * this.w + x] = c === null ? VACIO : c;
    return this;
  }

  rect(x: number, y: number, w: number, h: number, c: Color | null) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.punto(i, j, c);
    return this;
  }

  /** Elipse rellena centrada en (cx, cy). */
  elipse(cx: number, cy: number, rx: number, ry: number, c: Color | null) {
    for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++) {
      for (let i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++) {
        const dx = (i + 0.5 - cx - 0.5) / (rx + 0.35), dy = (j + 0.5 - cy - 0.5) / (ry + 0.35);
        if (dx * dx + dy * dy <= 1) this.punto(i, j, c);
      }
    }
    return this;
  }

  /** Polígono relleno (lista de puntos [x, y]). */
  poligono(pts: [number, number][], c: Color | null) {
    const ys = pts.map((p) => p[1]);
    const minY = Math.floor(Math.min(...ys)), maxY = Math.ceil(Math.max(...ys));
    for (let y = minY; y <= maxY; y++) {
      const py = y + 0.5;
      const cortes: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
        if ((y0 <= py && y1 > py) || (y1 <= py && y0 > py)) cortes.push(x0 + ((py - y0) / (y1 - y0)) * (x1 - x0));
      }
      cortes.sort((a, b) => a - b);
      for (let k = 0; k + 1 < cortes.length; k += 2) {
        for (let x = Math.round(cortes[k]); x < Math.round(cortes[k + 1]); x++) this.punto(x, y, c);
      }
    }
    return this;
  }

  /** Línea de 1 px (Bresenham). */
  linea(x0: number, y0: number, x1: number, y1: number, c: Color | null) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.punto(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
    return this;
  }

  /** Trama de dos colores (dithering) en un rectángulo. densidad 0..1 = proporción del color b. */
  trama(x: number, y: number, w: number, h: number, a: Color | null, b: Color, densidad = 0.5) {
    const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let j = Math.round(y); j < y + h; j++) for (let i = Math.round(x); i < x + w; i++) {
      const umbral = (bayer[(j & 3) * 4 + (i & 3)] + 0.5) / 16;
      if (umbral < densidad) this.punto(i, j, b);
      else if (a !== null) this.punto(i, j, a);
    }
    return this;
  }

  /** Degradado vertical por bandas con trama entre colores (como un cielo de pixel art). */
  degradado(x: number, y: number, w: number, h: number, colores: Color[]) {
    const tramos = colores.length - 1;
    for (let j = 0; j < h; j++) {
      const t = (j / Math.max(1, h - 1)) * tramos;
      const k = Math.min(tramos - 1, Math.floor(t));
      // Bandas sólidas con una franja corta de trama en cada transición (más limpio que tramar todo).
      const f = Math.max(0, Math.min(1, (t - k - 0.5) * 3 + 0.5));
      this.trama(x, y + j, w, 1, colores[k], colores[k + 1], f);
    }
    return this;
  }

  /** Reemplaza solo los píxeles que ya tienen color (para sombrear dentro de una forma). */
  soloSobre(fn: (p: Pincel) => void, sobre?: Color[]) {
    const antes = this.px.slice();
    fn(this);
    for (let i = 0; i < this.px.length; i++) {
      if (antes[i] === VACIO || (sobre && !sobre.includes(antes[i]))) this.px[i] = antes[i];
    }
    return this;
  }

  /** Contorno exterior de 1 px alrededor de todo lo dibujado. */
  contorno(c: Color, diagonales = false) {
    const nuevos: number[] = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.lleno(x, y)) continue;
      let vecino = this.lleno(x - 1, y) || this.lleno(x + 1, y) || this.lleno(x, y - 1) || this.lleno(x, y + 1);
      if (!vecino && diagonales) vecino = this.lleno(x - 1, y - 1) || this.lleno(x + 1, y - 1) || this.lleno(x - 1, y + 1) || this.lleno(x + 1, y + 1);
      if (vecino) nuevos.push(y * this.w + x);
    }
    for (const i of nuevos) this.px[i] = c;
    return this;
  }

  /** Línea interior donde un color toca a otro distinto (contorno entre zonas). */
  bordesEntre(colores: Color[], linea: Color) {
    const marcar: number[] = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const c = this.get(x, y);
      if (!colores.includes(c)) continue;
      const otros = [this.get(x + 1, y), this.get(x, y + 1)];
      if (otros.some((o) => o !== VACIO && o !== c && o !== linea && !colores.includes(o))) marcar.push(y * this.w + x);
    }
    for (const i of marcar) this.px[i] = linea;
    return this;
  }

  /** Copia otro pincel encima (los píxeles vacíos no tapan). */
  pegar(otro: Pincel, dx: number, dy: number, espejo = false) {
    for (let y = 0; y < otro.h; y++) for (let x = 0; x < otro.w; x++) {
      const c = otro.px[y * otro.w + (espejo ? otro.w - 1 - x : x)];
      if (c !== VACIO) this.punto(x + dx, y + dy, c);
    }
    return this;
  }

  /** Crea (o reemplaza) una textura de Phaser con el dibujo. */
  aTextura(scene: Phaser.Scene, clave: string) {
    if (scene.textures.exists(clave)) scene.textures.remove(clave);
    const tex = scene.textures.createCanvas(clave, this.w, this.h)!;
    const ctx = tex.getContext();
    const img = ctx.createImageData(this.w, this.h);
    for (let i = 0; i < this.px.length; i++) {
      const c = this.px[i];
      if (c === VACIO) continue;
      img.data[i * 4] = (c >> 16) & 255;
      img.data[i * 4 + 1] = (c >> 8) & 255;
      img.data[i * 4 + 2] = c & 255;
      img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    tex.refresh();
    return tex;
  }
}

/** Aclara u oscurece un color (f > 1 aclara, f < 1 oscurece). */
export function tono(c: Color, f: number) {
  const r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
  const m = (v: number) => Math.max(0, Math.min(255, Math.round(f >= 1 ? v + (255 - v) * (f - 1) : v * f)));
  return (m(r) << 16) | (m(g) << 8) | m(b);
}

/** Mezcla dos colores. */
export function mezcla(a: Color, b: Color, t: number) {
  const ch = (s: number) => Math.round((((a >> s) & 255) * (1 - t)) + (((b >> s) & 255) * t));
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

/** Generador aleatorio con semilla (para que el arte sea igual cada vez). */
export function azar(semilla: number) {
  let s = semilla >>> 0 || 1;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}
