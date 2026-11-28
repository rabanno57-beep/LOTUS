import Phaser from 'phaser';
import { COLOR } from '../systems/Paleta';
import { DISTRACCION } from '../config';

type Rect = { x: number; y: number; w: number; h: number };

/** Plataforma real: solo es sólida (y visible) mientras Leo presta atención. Se atraviesa desde abajo. */
export class PlataformaReal {
  readonly zona: Phaser.GameObjects.Zone;
  private g: Phaser.GameObjects.Graphics;
  private t = Math.random() * 6;

  constructor(scene: Phaser.Scene, readonly r: Rect) {
    this.zona = scene.add.zone(r.x, r.y, r.w, r.h).setOrigin(0);
    scene.physics.add.existing(this.zona, true);
    this.g = scene.add.graphics().setDepth(21);
  }

  dibujar(dt: number, nivel: number) {
    this.t += dt;
    const { x, y, w } = this.r;
    const g = this.g.clear();
    // Siempre queda un rastro muy tenue (puntos), para que el jugador intuya que ahí hay algo.
    const tenue = 0.12 + Math.sin(this.t * 2) * 0.05;
    g.fillStyle(COLOR.real, tenue * (1 - nivel));
    for (let i = 0; i < w; i += 3) g.fillRect(x + i, y, 1, 1);
    if (nivel <= 0.01) return;
    g.fillStyle(COLOR.real, 0.25 * nivel).fillRect(x - 1, y - 1, w + 2, 8);
    g.fillStyle(COLOR.real, 0.9 * nivel).fillRect(x, y, w, 5);
    g.fillStyle(0xffffff, nivel).fillRect(x, y, w, 1);
    g.fillStyle(0xd9b86a, 0.9 * nivel).fillRect(x, y + 5, w, 1);
  }
}

/** Suelo que se desvanece cuando Leo se queda mirando un anuncio. */
export class SueloDesvanece {
  readonly zona: Phaser.GameObjects.Zone;
  solido = true;
  private g: Phaser.GameObjects.Graphics;
  private avisoSonado = false;

  constructor(scene: Phaser.Scene, readonly r: Rect) {
    this.zona = scene.add.zone(r.x, r.y, r.w, r.h).setOrigin(0);
    scene.physics.add.existing(this.zona, true);
    this.g = scene.add.graphics().setDepth(20);
  }

  /** d = distracción del anuncio que lo controla (0..1). Devuelve 'cae' cuando deja de ser sólido. */
  actualizar(d: number, leoEncima: boolean, reloj: number): 'cae' | 'falla' | null {
    let ev: 'cae' | 'falla' | null = null;
    if (this.solido && d >= 1) { this.solido = false; ev = 'cae'; }
    else if (!this.solido && d < DISTRACCION.sueloVuelveBajoDe && !leoEncima) this.solido = true;
    if (d > 0.4 && this.solido && !this.avisoSonado) { this.avisoSonado = true; ev = ev ?? 'falla'; }
    if (d < 0.1) this.avisoSonado = false;

    const { x, y, w } = this.r;
    const g = this.g.clear();
    if (!this.solido) {
      g.fillStyle(0xc89bff, 0.12);
      for (let i = 0; i < w; i += 2) g.fillRect(x + i, y + (i % 4 === 0 ? 0 : 3), 1, 1);
      return ev;
    }
    // parpadeo creciente
    const parpadeo = d > 0.05 ? (Math.floor(reloj / (140 - d * 100)) % 2 ? 0.45 : 1) : 1;
    const a = (1 - d * 0.75) * parpadeo;
    for (let i = 0; i < w; i += 8) {
      g.fillStyle(0x6e5ca3, a).fillRect(x + i, y + 1, 8, 5);
      g.fillStyle(0xe6dcff, a).fillRect(x + i, y, 8, 1);
      g.fillStyle(0x3d2f66, a).fillRect(x + i + 7, y + 1, 1, 5);
      // grietas cuando falla
      if (d > 0.3) g.fillStyle(0x120b24, a).fillRect(x + i + ((i / 8) % 3) + 2, y + 1, 1, 3);
    }
    return ev;
  }

  reiniciar() { this.solido = true; this.avisoSonado = false; }
}
