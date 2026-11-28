import Phaser from 'phaser';
import { ORIGEN_PIES } from '../systems/PixelArt';

export interface PuntoMia {
  x: number;
  y: number; // y de los pies
  /** true: espera a Leo aquí. 'atencion': además espera a que Leo preste atención. false: sigue de largo. */
  espera: boolean | 'atencion';
  distancia: number;
  dice?: string;
}

type Trayecto = { x0: number; y0: number; x1: number; y1: number; t: number; dur: number; altura: number; andando: boolean; preparar: number };

/**
 * Mía es una guía: camina o salta de un punto de espera al siguiente cuando Leo se acerca.
 * El jugador no la controla y no puede caerse (no usa físicas).
 */
export class Mia extends Phaser.GameObjects.Sprite {
  private indice = 0;
  private trayecto: Trayecto | null = null;
  private dichos = new Set<string>();
  private atencionVista = false;
  private fase = 0;
  private respiro = Math.random();
  private escX = 1;
  private escY = 1;
  private aterrizandoMs = 0;
  private baseX: number;
  private baseY: number;

  constructor(
    scene: Phaser.Scene,
    private puntos: PuntoMia[],
    private sueloEn: (x: number, y: number) => boolean,
    private alDecir: (id: string) => void,
  ) {
    super(scene, puntos[0]?.x ?? 0, puntos[0]?.y ?? 0, 'mia-quieto1');
    this.baseX = this.x;
    this.baseY = this.y;
    this.setOrigin(0.5, ORIGEN_PIES).setDepth(30);
    scene.add.existing(this);
  }

  /** Coloca a Mía en el último punto de espera antes de x (al reaparecer). */
  reiniciar(x: number) {
    let i = 0;
    this.puntos.forEach((p, k) => { if (p.x <= x + 56 && p.espera !== false) i = k; });
    this.indice = i;
    this.trayecto = null;
    this.baseX = this.puntos[i].x;
    this.baseY = this.puntos[i].y;
  }

  actualizar(dt: number, leo: { x: number; y: number }, atento: boolean) {
    if (atento) this.atencionVista = true;
    this.aterrizandoMs = Math.max(0, this.aterrizandoMs - dt * 1000);
    const k = Math.min(1, dt * 12);
    this.escX += (1 - this.escX) * k;
    this.escY += (1 - this.escY) * k;
    const p = this.puntos[this.indice];
    if (!p) return;

    if (this.trayecto) this.moverse(dt);
    else this.esperar(dt, p, leo);

    this.setPosition(Math.round(this.baseX), Math.round(this.baseY)).setScale(this.escX, this.escY);
  }

  private moverse(dt: number) {
    const tr = this.trayecto!;
    // anticipación: se agacha un instante antes de saltar
    if (tr.preparar > 0) {
      tr.preparar -= dt;
      this.setTexture('mia-aterriza');
      this.escX = 1.15; this.escY = 0.88;
      if (tr.preparar <= 0) { this.escX = 0.8; this.escY = 1.22; }
      return;
    }
    tr.t = Math.min(1, tr.t + dt / tr.dur);
    const t = tr.andando ? suave(tr.t) : tr.t;
    this.baseX = Phaser.Math.Linear(tr.x0, tr.x1, t);
    this.baseY = Phaser.Math.Linear(tr.y0, tr.y1, t) - Math.sin(Math.PI * t) * tr.altura;
    this.setFlipX(tr.x1 < tr.x0);
    if (tr.andando) {
      this.fase += (Math.abs(tr.x1 - tr.x0) / tr.dur) * dt / 26;
      this.setTexture(`mia-andar${(Math.floor(this.fase * 4) % 4) + 1}`);
    } else {
      this.setTexture(tr.t < 0.5 ? 'mia-salto' : 'mia-cae');
    }
    if (tr.t >= 1) {
      if (!tr.andando) { this.escX = 1.25; this.escY = 0.8; this.aterrizandoMs = 110; }
      this.trayecto = null;
      this.atencionVista = false;
    }
  }

  private esperar(dt: number, p: PuntoMia, leo: { x: number; y: number }) {
    this.respiro += dt;
    this.setTexture(this.aterrizandoMs > 0 ? 'mia-aterriza' : this.respiro % 1.3 < 0.7 ? 'mia-quieto1' : 'mia-quieto2');
    this.setFlipX(leo.x < this.x - 4);
    const dx = Math.abs(leo.x - this.x);
    if (p.dice && dx < 110 && !this.dichos.has(p.dice)) {
      this.dichos.add(p.dice);
      this.alDecir(p.dice);
    }
    const siguiente = this.puntos[this.indice + 1];
    if (!siguiente || this.aterrizandoMs > 0) return;
    const cerca = dx < p.distancia || leo.x > this.x + 8;
    const listo = p.espera === false || (cerca && (p.espera !== 'atencion' || this.atencionVista));
    if (listo) this.irA(this.indice + 1);
  }

  private irA(i: number) {
    const a = this.puntos[this.indice], b = this.puntos[i];
    this.indice = i;
    // ¿Hay suelo continuo entre los dos puntos? Entonces camina; si no, salta.
    let continuo = Math.abs(a.y - b.y) < 1;
    for (let x = Math.min(a.x, b.x); continuo && x <= Math.max(a.x, b.x); x += 4) continuo = this.sueloEn(x, a.y + 2);
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    this.fase = 0;
    this.trayecto = {
      x0: this.baseX, y0: this.baseY, x1: b.x, y1: b.y, t: 0, andando: continuo,
      dur: continuo ? dist / 60 : Math.max(0.38, dist / 85),
      altura: continuo ? 0 : 14 + Math.max(0, a.y - b.y) * 0.6 + dist * 0.05,
      preparar: continuo ? 0 : 0.09,
    };
  }
}

/** Arranque y frenado suaves al caminar. */
function suave(t: number) {
  const borde = 0.12;
  if (t < borde) return (t * t) / (2 * borde * (1 - borde));
  if (t > 1 - borde) return 1 - ((1 - t) * (1 - t)) / (2 * borde * (1 - borde));
  return (t - borde / 2) / (1 - borde);
}
