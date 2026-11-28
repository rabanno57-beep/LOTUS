import Phaser from 'phaser';
import { COLOR } from '../systems/Paleta';
import { texto, type TextoPixel } from '../systems/Texto';

type Rect = { x: number; y: number; w: number; h: number };

/**
 * Laberinto: un bloque que cambia (aparece o desaparece) cuando sale de la vista,
 * a menos que Leo esté prestando atención. "Aquí las cosas cambian cuando dejas de prestarles atención."
 */
export class Cambiante {
  readonly zona: Phaser.GameObjects.Zone;
  solido: boolean;
  private g: Phaser.GameObjects.Graphics;
  private fuera = 0;
  private yaCambio = false;
  private brillo = 0;

  constructor(scene: Phaser.Scene, readonly r: Rect, solidoAlInicio: boolean, private color: number) {
    this.solido = solidoAlInicio;
    this.zona = scene.add.zone(r.x, r.y, r.w, r.h).setOrigin(0);
    scene.physics.add.existing(this.zona, true);
    this.g = scene.add.graphics().setDepth(21);
  }

  actualizar(dt: number, vista: Phaser.Geom.Rectangle, atento: boolean, leoEncima: boolean) {
    const visible = Phaser.Geom.Rectangle.Overlaps(vista, new Phaser.Geom.Rectangle(this.r.x - 4, this.r.y - 4, this.r.w + 8, this.r.h + 8));
    if (visible) { this.fuera = 0; this.yaCambio = false; }
    else if (!atento && !this.yaCambio && !leoEncima) {
      this.fuera += dt;
      if (this.fuera > 0.25) { this.solido = !this.solido; this.yaCambio = true; this.brillo = 1; }
    }
    this.brillo = Math.max(0, this.brillo - dt * 2);
    const { x, y, w, h } = this.r;
    const g = this.g.clear();
    if (this.solido) {
      g.fillStyle(0x0b221d).fillRect(x, y, w, h);
      g.fillStyle(this.color, 0.9).fillRect(x, y, w, 2);
      for (let i = 2; i < w - 2; i += 8) g.fillStyle(0x1d5a4a).fillRect(x + i, y + 4, 5, Math.max(2, h - 7));
      g.fillStyle(0xffffff, this.brillo * 0.6).fillRect(x, y, w, h);
    } else {
      g.fillStyle(this.color, 0.22);
      for (let i = 0; i < w; i += 3) { g.fillRect(x + i, y, 1, 1); g.fillRect(x + i, y + h - 1, 1, 1); }
      for (let j = 0; j < h; j += 3) { g.fillRect(x, y + j, 1, 1); g.fillRect(x + w - 1, y + j, 1, 1); }
    }
  }
}

/** Notificaciones: burbujas que se mueven. Las blancas sirven de plataforma; las rojas empujan. */
export class Burbuja {
  readonly cuerpo: Phaser.Physics.Arcade.Image;
  private dir = 1;
  readonly empuja: boolean;

  constructor(scene: Phaser.Scene, x: number, y: number, tipo: string, private eje: 'x' | 'y', private desde: number, private hasta: number, private vel: number, fase: number) {
    this.empuja = tipo === 'empuja';
    this.cuerpo = scene.physics.add.image(x, y, this.empuja ? 'burbuja-empuja' : 'burbuja-plataforma').setDepth(22);
    const b = this.cuerpo.body as Phaser.Physics.Arcade.Body;
    b.setAllowGravity(false).setImmovable(true);
    if (this.empuja) b.setCircle(6, 1, 1);
    else b.setSize(this.cuerpo.width, 6).setOffset(0, 1);
    if (fase) this.dir = -1;
    const k = eje === 'x' ? x : y;
    if (k <= desde) this.dir = 1;
    if (k >= hasta) this.dir = -1;
  }

  /** factor < 1 cuando Leo presta atención: el ruido se calma. */
  actualizar(factor: number, t: number) {
    const b = this.cuerpo.body as Phaser.Physics.Arcade.Body;
    const pos = this.eje === 'x' ? this.cuerpo.x : this.cuerpo.y;
    if (pos <= this.desde) this.dir = 1;
    if (pos >= this.hasta) this.dir = -1;
    const v = this.dir * this.vel * factor;
    if (this.eje === 'x') b.setVelocity(v, 0); else b.setVelocity(0, v);
    if (this.empuja) this.cuerpo.setScale(1 + Math.sin(t * 8) * 0.06);
  }
}

/** Espejo con el reflejo de Leo (el Reino de las Vidas Perfectas). */
export class Espejo {
  private reflejo: Phaser.GameObjects.Sprite;
  private marco: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, readonly r: Rect, readonly texto?: string) {
    this.marco = scene.add.graphics().setDepth(8);
    this.marco.fillStyle(0xc8a84a).fillRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
    this.marco.fillStyle(0x5a6a8a).fillRect(r.x, r.y, r.w, r.h);
    this.marco.fillStyle(0xbfe4ff, 0.35).fillRect(r.x + 3, r.y + 3, 2, r.h - 10).fillRect(r.x + 6, r.y + 3, 1, r.h - 16);
    this.reflejo = scene.add.sprite(0, 0, 'leo-atento-quieto1').setOrigin(0.5, 1).setDepth(9).setTint(0xd8e8ff).setAlpha(0);
  }

  actualizar(leo: { x: number; textura: string; mira: number }, t: number) {
    const dentro = leo.x > this.r.x + 4 && leo.x < this.r.x + this.r.w - 4;
    // "La imagen sonrió antes que él": el reflejo se adelanta un poco
    const x = Phaser.Math.Clamp(leo.x + Math.sin(t * 1.3) * 2, this.r.x + 5, this.r.x + this.r.w - 5);
    this.reflejo.setTexture(leo.textura.replace('telefono', 'atento')).setFlipX(leo.mira < 0)
      .setPosition(Math.round(x), this.r.y + this.r.h - 2).setAlpha(dentro ? 0.6 : 0);
  }
}

/** Plataformas de recuerdo: aparecen cuando se lleva un objeto a su lugar. */
export class Recuerdo {
  readonly zona: Phaser.GameObjects.Zone;
  activo = false;
  private g: Phaser.GameObjects.Graphics;
  private t = 0;

  constructor(scene: Phaser.Scene, readonly r: Rect, readonly grupo: string) {
    this.zona = scene.add.zone(r.x, r.y, r.w, r.h).setOrigin(0);
    scene.physics.add.existing(this.zona, true);
    this.g = scene.add.graphics().setDepth(21);
  }

  dibujar(dt: number) {
    this.t += dt;
    const { x, y, w, h } = this.r;
    const g = this.g.clear();
    if (!this.activo) {
      g.fillStyle(0xffe2b0, 0.1 + Math.sin(this.t * 2) * 0.05);
      for (let i = 0; i < w; i += 4) g.fillRect(x + i, y, 2, 1);
      return;
    }
    const a = Math.min(1, this.t);
    g.fillStyle(0xa8724a, a).fillRect(x, y, w, h);
    g.fillStyle(0xffe2b0, a).fillRect(x, y, w, 1);
    g.fillStyle(0x6a4a3a, a).fillRect(x, y + h - 1, w, 1);
  }

  activar() { this.activo = true; this.t = 0; }
}

/** Indicador "E" sobre algo con lo que se puede interactuar. */
export class Aviso {
  private t: TextoPixel;
  constructor(scene: Phaser.Scene) {
    this.t = texto(scene, 0, 0, '', { color: COLOR.texto, alinear: 'center' }).setOrigin(0.5, 1).setDepth(55).setVisible(false);
  }
  mostrar(x: number, y: number, etiqueta: string, reloj: number) {
    this.t.setText(`E: ${etiqueta}`);
    // que el aviso nunca se salga de la pantalla
    const cam = this.t.scene.cameras.main, mitad = this.t.width / 2 + 3;
    const cx = Math.min(Math.max(x, cam.scrollX + mitad), cam.scrollX + cam.width - mitad);
    this.t.setPosition(Math.round(cx), Math.round(y - 2 + Math.sin(reloj / 200))).setVisible(true);
  }
  ocultar() { this.t.setVisible(false); }
}
