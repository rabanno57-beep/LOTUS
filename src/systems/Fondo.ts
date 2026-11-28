import Phaser from 'phaser';
import { ANCHO, ALTO } from '../config';
import { Pincel, tono, azar, type Color } from '../arte/Pincel';
import type { TemaFondo } from '../chapters/registry';

/**
 * Fondo en capas con parallax: cielo fijo, capa lejana (0.2), capa cercana (0.5) y una capa
 * de "pantallas" (distracciones) que se apaga cuando Leo presta atención.
 */
type Pinta = (p: Pincel, w: number, h: number, r: () => number, pantallas?: Pincel) => void;
interface Tema {
  cielo: Color[];
  estrellas?: number;
  lejos?: Pinta;
  cerca?: Pinta;
  pantallas?: Pinta;
  particulas?: { colores: Color[]; textura: 'pixel' | 'notificacion'; frecuencia: number };
}

const NEON = [0xff5ad9, 0x5ff2ff, 0xffe45c, 0x9b5cff, 0x7dff9b];

function edificios(p: Pincel, w: number, h: number, r: () => number, color: Color, min: number, max: number, anchoMin: number, anchoMax: number, ventanas?: { p: Pincel; colores: Color[]; prob: number }) {
  let x = -Math.floor(r() * 10);
  while (x < w) {
    const bw = anchoMin + Math.floor(r() * (anchoMax - anchoMin)), bh = min + Math.floor(r() * (max - min));
    const top = h - bh;
    p.rect(x + 1, top, bw - 2, bh, color).rect(x, top + 1, bw, bh - 1, color);
    p.rect(x + bw / 2 - 2, top + 2, 4, 1, tono(color, 1.15));
    if (ventanas) {
      for (let wy = top + 5; wy < h - 4; wy += 5 + Math.floor(r() * 3)) {
        for (let wx = x + 2; wx < x + bw - 3; wx += 3 + Math.floor(r() * 3)) {
          if (r() > ventanas.prob) continue;
          ventanas.p.rect(wx, wy, 1 + Math.floor(r() * 3), 1 + Math.floor(r() * 2), ventanas.colores[Math.floor(r() * ventanas.colores.length)]);
        }
      }
    }
    x += bw + 1 + Math.floor(r() * 6);
  }
}

function arboles(p: Pincel, w: number, h: number, r: () => number, hoja: Color, tronco: Color, sep: number, alto: number) {
  for (let x = Math.floor(r() * sep); x < w; x += sep + Math.floor(r() * sep)) {
    const a = alto * (0.7 + r() * 0.5);
    p.rect(x - 2, h - a, 4, a, tronco);
    for (let k = 0; k < 4; k++) p.elipse(x + (r() - 0.5) * 18, h - a - 4 + (r() - 0.5) * 10, 9 + r() * 5, 7 + r() * 3, k % 2 ? hoja : tono(hoja, 0.88));
  }
}

const TEMAS: Record<TemaFondo, Tema> = {
  ciudad: {
    cielo: [0x0b0620, 0x2a1452], estrellas: 70,
    lejos: (p, w, h, r) => edificios(p, w, h, r, 0x1a1036, 70, 130, 18, 34),
    cerca: (p, w, h, r, pant) => edificios(p, w, h, r, 0x22163f, 50, 110, 26, 48, pant && { p: pant, colores: NEON, prob: 0.55 }),
    particulas: { colores: NEON, textura: 'pixel', frecuencia: 120 },
  },
  casa: {
    cielo: [0xe8d2b4, 0xdcc2a0],
    lejos: (p, w, h, r) => {
      for (let x = 0; x < w; x += 8) p.rect(x, 0, 1, h, 0xd8c09c); // papel tapiz
      for (let x = 30; x < w; x += 110 + Math.floor(r() * 60)) {
        p.rect(x, 40, 46, 36, 0x8a5a3a).rect(x + 3, 43, 40, 30, 0xbfe4ff).rect(x + 22, 43, 2, 30, 0x8a5a3a);
      }
    },
    cerca: (p, w, h, r) => {
      for (let x = 60; x < w; x += 90 + Math.floor(r() * 80)) {
        const k = Math.floor(r() * 3);
        if (k === 0) p.rect(x, 50, 22, 28, 0x5a3a2a).rect(x + 2, 52, 18, 24, [0xffd28a, 0xc8f0c8, 0xffc0c8][Math.floor(r() * 3)]); // cuadro
        else if (k === 1) p.rect(x, h - 60, 40, 60, 0x7a5236).rect(x + 4, h - 54, 32, 4, 0x5a3a26).rect(x + 4, h - 40, 32, 4, 0x5a3a26); // librero
        else p.rect(x, h - 34, 14, 14, 0xb8643a).elipse(x + 7, h - 40, 10, 9, 0x3a8a46); // planta
      }
    },
    pantallas: (p, w, h, r) => { for (let x = 140; x < w; x += 200 + Math.floor(r() * 100)) p.rect(x, h - 62, 40, 26, 0x9ff3ff).rect(x - 2, h - 64, 44, 2, 0x222230); },
  },
  calle: {
    cielo: [0x8ac8ff, 0xffd8a8],
    lejos: (p, w, h, r) => edificios(p, w, h, r, 0xb89ab8, 60, 110, 30, 60),
    cerca: (p, w, h, r) => {
      let x = 0;
      while (x < w) {
        const bw = 60 + Math.floor(r() * 40), bh = 50 + Math.floor(r() * 30);
        p.rect(x, h - bh, bw, bh, [0xe8c8a0, 0xc8d8e8, 0xf0d8c8][Math.floor(r() * 3)]).poligono([[x - 4, h - bh], [x + bw / 2, h - bh - 18], [x + bw + 4, h - bh]], 0xa85a4a);
        p.rect(x + 10, h - bh + 14, 14, 12, 0xbfe4ff).rect(x + bw - 26, h - bh + 14, 14, 12, 0xbfe4ff);
        x += bw + 14;
      }
      arboles(p, w, h, r, 0x4a9a56, 0x6a4a2e, 70, 40);
    },
  },
  escuela: {
    cielo: [0xd8c8b8, 0xccbaa8],
    lejos: (p, w, _h, r) => { for (let x = 20; x < w; x += 140) p.rect(x, 30, 90, 50, 0x2f5a3a).rect(x - 2, 28, 94, 3, 0x8a6a4a); void r; },
    cerca: (p, w, _h, r) => { for (let x = 60; x < w; x += 120 + Math.floor(r() * 40)) p.rect(x, 20, 60, 60, 0xbfe4ff).rect(x + 29, 20, 2, 60, 0x8a8a8a).rect(x - 2, 18, 64, 3, 0x8a8a8a); },
  },
  pantallas: {
    cielo: [0x050508, 0x0c0c14],
    lejos: (p, w, h, r) => { for (let i = 0; i < w / 6; i++) { const x = r() * w, y = r() * (h - 30); p.rect(x, y, 16 + r() * 20, 10 + r() * 14, 0x101018); } },
    pantallas: (p, w, h, r) => { for (let i = 0; i < w / 12; i++) { const x = r() * w, y = r() * (h - 40); p.rect(x, y, 14 + r() * 18, 9 + r() * 12, NEON[Math.floor(r() * NEON.length)]); } },
    particulas: { colores: [0x5ff2ff, 0xffffff], textura: 'pixel', frecuencia: 200 },
  },
  laberinto: {
    cielo: [0x041210, 0x082420],
    lejos: (p, w, h, r) => { for (let x = 0; x < w; x += 44) { p.rect(x, 10, 34, h, 0x0b221d); for (let y = 20; y < h; y += 26) p.rect(x + 5, y, 24, 16, 0x0e2a24); } void r; },
    cerca: (p, w, h, r) => { for (let x = 20; x < w; x += 70 + Math.floor(r() * 30)) p.rect(x, 30, 30, h, 0x0e2c25).rect(x, 30, 30, 2, 0x1d5a4a); },
    pantallas: (p, w, h, r) => { for (let x = 20; x < w; x += 70) for (let y = 40; y < h - 30; y += 30) if (r() < 0.5) p.rect(x + 4, y, 22, 14, r() < 0.5 ? 0x3dffb0 : 0x1d6a5a); },
    particulas: { colores: [0x3dffb0, 0xe8fff4], textura: 'pixel', frecuencia: 160 },
  },
  recuerdos: {
    cielo: [0x6ab4ff, 0xa8d8ff, 0xe8f6ff],
    lejos: (p, w, h, r) => {
      for (let i = 0; i < w / 60; i++) p.elipse(r() * w, 20 + r() * 40, 20 + r() * 14, 6 + r() * 4, 0xffffff);
      for (let x = 0; x < w; x += 4) { const y = h - 40 - Math.sin(x / 50) * 12; p.rect(x, y, 4, h - y, 0x9ccf8a); }
    },
    cerca: (p, w, h, r) => arboles(p, w, h, r, 0x4a9a56, 0x6a4a2e, 60, 50),
    particulas: { colores: [0xfff4c0, 0xffffff], textura: 'pixel', frecuencia: 260 },
  },
  notificaciones: {
    cielo: [0x2a0f2a, 0x5a1a4a, 0x8a2a5a],
    lejos: (p, w, h, r) => edificios(p, w, h, r, 0x3a1238, 80, 140, 20, 40),
    pantallas: (p, w, h, r) => {
      for (let i = 0; i < w / 5; i++) { const x = r() * w, y = r() * (h - 30), s = 2 + r() * 4; p.elipse(x, y, s, s, 0xf5f1e6).punto(x + s - 1, y - s + 1, 0xff4a6a); }
    },
    particulas: { colores: [0xffffff], textura: 'notificacion', frecuencia: 240 },
  },
  espejos: {
    cielo: [0x1e1a10, 0x2a2418],
    lejos: (p, w, h, r) => { for (let x = 6; x < w; x += 40) { p.rect(x, 20, 32, h - 40, 0x8a7434).rect(x + 2, 22, 28, h - 44, 0x3a4660); p.linea(x + 6, 30, x + 16, 60, 0x6a7aa0); } void r; },
    cerca: (p, w, h, r) => { for (let x = 30; x < w; x += 90 + Math.floor(r() * 40)) p.rect(x, 10, 46, h - 30, 0xc8a84a).rect(x + 3, 13, 40, h - 36, 0x5a6a8a).linea(x + 10, 20, x + 26, 60, 0xbfe4ff); },
    pantallas: (p, w, _h, r) => { for (let x = 33; x < w; x += 90 + Math.floor(r() * 40)) p.rect(x + 10, 50 + r() * 40, 20, 26, 0xffe8b0); },
    particulas: { colores: [0xffe8a0, 0xffffff], textura: 'pixel', frecuencia: 200 },
  },
  torre: {
    cielo: [0x050308, 0x1a0a2a, 0x2a0a3a],
    lejos: (p, w, h, r) => { for (let i = 0; i < w / 3; i++) p.punto(r() * w, r() * h, 0x3a1d5a); },
    cerca: (p, w, h, r) => { for (let x = 0; x < w; x += 60) { p.rect(x, 0, 40, h, 0x0a0612); } void r; },
    pantallas: (p, w, h, r) => { for (let x = 0; x < w; x += 60) for (let k = 0; k < 6; k++) p.rect(x + 4 + r() * 30, r() * h, 3, 2, [0xc46bff, 0x5ff2ff, 0xff5ad9][k % 3]); },
    particulas: { colores: [0xc46bff, 0xff5ad9], textura: 'pixel', frecuencia: 110 },
  },
  blanco: {
    cielo: [0xf6f4fa, 0xeae6f2],
    lejos: (p, w, h) => { for (let x = 0; x < w; x += 40) p.rect(x, 0, 1, h, 0xe2deec); },
  },
  gris: {
    cielo: [0x18161e, 0x24222c],
    lejos: (p, w, h, r) => { for (let x = 0; x < w; x += 34) for (let y = 6; y < h - 30; y += 30) p.rect(x, y, 30, 24, 0x2e2c38); void r; },
    pantallas: (p, w, h, r) => { for (let x = 0; x < w; x += 34) for (let y = 6; y < h - 30; y += 30) if (r() < 0.6) p.rect(x + 2, y + 2, 26, 20, 0x6a6878); },
  },
  bosque: {
    cielo: [0x8ac8ff, 0xc8e8ff, 0xfff0c8],
    lejos: (p, w, h, r) => arboles(p, w, h, r, 0x6aaa76, 0x7a5a3e, 40, 70),
    cerca: (p, w, h, r) => arboles(p, w, h, r, 0x3a8a46, 0x5a3a26, 55, 60),
    particulas: { colores: [0xfff4c0], textura: 'pixel', frecuencia: 300 },
  },
  parque: {
    cielo: [0x7ab8ff, 0xc8e8ff, 0xfff0d8],
    lejos: (p, w, h, r) => { for (let i = 0; i < w / 70; i++) p.elipse(r() * w, 20 + r() * 30, 24, 7, 0xffffff); edificios(p, w, h, r, 0xa8b8d0, 40, 80, 30, 60); },
    cerca: (p, w, h, r) => arboles(p, w, h, r, 0x4a9a56, 0x6a4a2e, 50, 55),
    particulas: { colores: [0xffffff, 0xfff4c0], textura: 'pixel', frecuencia: 400 },
  },
};

export class Fondo {
  private pantallas?: Phaser.GameObjects.Image;
  private particulas?: Phaser.GameObjects.Particles.ParticleEmitter;
  private t = 0;

  constructor(scene: Phaser.Scene, tema: TemaFondo, anchoMundo: number, semilla = 1) {
    const def = TEMAS[tema] ?? TEMAS.ciudad;
    const r = azar(semilla * 7919 + tema.length * 131);
    const clave = `fondo-${tema}-${semilla}`;

    const cielo = new Pincel(ANCHO, ALTO).degradado(0, 0, ANCHO, ALTO, def.cielo);
    for (let i = 0; i < (def.estrellas ?? 0); i++) cielo.punto(r() * ANCHO, r() * ALTO * 0.6, 0xc8b8ff);
    cielo.aTextura(scene, `${clave}-cielo`);
    scene.add.image(0, 0, `${clave}-cielo`).setOrigin(0).setScrollFactor(0).setDepth(0);

    const capa = (pinta: Pinta | undefined, factor: number, sufijo: string, prof: number, y = 0) => {
      if (!pinta) return undefined;
      const w = Math.ceil(ANCHO + anchoMundo * factor) + 16;
      const p = new Pincel(w, ALTO);
      pinta(p, w, ALTO, r);
      p.aTextura(scene, `${clave}-${sufijo}`);
      return scene.add.image(0, y, `${clave}-${sufijo}`).setOrigin(0).setScrollFactor(factor, 0).setDepth(prof);
    };
    capa(def.lejos, 0.2, 'lejos', 1);
    // La capa cercana y sus pantallas se dibujan juntas para que las ventanas coincidan con los edificios.
    const w = Math.ceil(ANCHO + anchoMundo * 0.5) + 16;
    const pc = new Pincel(w, ALTO), pp = new Pincel(w, ALTO);
    def.cerca?.(pc, w, ALTO, r, pp);
    def.pantallas?.(pp, w, ALTO, r);
    if (def.cerca) { pc.aTextura(scene, `${clave}-cerca`); scene.add.image(0, 10, `${clave}-cerca`).setOrigin(0).setScrollFactor(0.5, 0).setDepth(3); }
    if (pp.px.some((v) => v !== -1)) {
      pp.aTextura(scene, `${clave}-pantallas`);
      this.pantallas = scene.add.image(0, 10, `${clave}-pantallas`).setOrigin(0).setScrollFactor(0.5, 0).setDepth(4);
    }

    if (def.particulas) {
      this.particulas = scene.add.particles(0, 0, def.particulas.textura, {
        x: { min: 0, max: ANCHO }, y: ALTO + 4,
        speedY: { min: -18, max: -6 }, speedX: { min: -3, max: 3 },
        lifespan: 9000, frequency: def.particulas.frecuencia, scale: { min: 0.5, max: 1 },
        alpha: { start: 0.7, end: 0 }, tint: def.particulas.colores,
      }).setScrollFactor(0).setDepth(6);
    }
  }

  /** nivel = cuánto presta atención Leo (0..1). calma = ya no hay distracciones. */
  actualizar(dt: number, nivel: number, calma: boolean) {
    this.t += dt;
    const parpadeo = 0.85 + Math.sin(this.t * 7) * 0.08 + Math.sin(this.t * 2.3) * 0.07;
    const apagar = calma ? 0.9 : nivel * 0.8;
    this.pantallas?.setAlpha(parpadeo * (1 - apagar));
    this.particulas?.setAlpha(1 - (calma ? 1 : nivel * 0.9));
  }
}
