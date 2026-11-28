import Phaser from 'phaser';
import { texto, type TextoPixel } from '../systems/Texto';

/** Habitantes sin rostro: caminan mirando el teléfono, nunca levantan la cabeza. */
export class Figura extends Phaser.GameObjects.Sprite {
  private dir = Math.random() < 0.5 ? -1 : 1;
  private vel = 10 + Math.random() * 6;
  private pausa = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, private izq: number, private der: number, private risa: boolean) {
    super(scene, x, y, 'figura');
    this.setOrigin(0.5, 1).setDepth(25).setAlpha(0.85);
    scene.add.existing(this);
  }

  actualizar(dt: number, reloj: number) {
    if (this.pausa > 0) {
      this.pausa -= dt;
      // la figura que "ríe sola" frente a una pantalla
      if (this.risa) this.setTexture(Math.floor(reloj / 180) % 2 ? 'figura-risa' : 'figura');
      return;
    }
    this.x += this.dir * this.vel * dt;
    this.y = Math.round(this.y);
    if (this.x < this.izq || this.x > this.der) {
      this.dir *= -1;
      this.x = Phaser.Math.Clamp(this.x, this.izq, this.der);
      this.pausa = 0.8 + Math.random() * 2;
    }
    this.setFlipX(this.dir < 0);
    this.setTexture('figura');
  }
}

/** Robot que repite frases sin descanso. Con atención, se calla. */
export class Robot {
  private s: Phaser.GameObjects.Image;
  private dicho: TextoPixel;
  private t = Math.random() * 3;
  private i = Math.floor(Math.random() * 4);

  constructor(scene: Phaser.Scene, x: number, y: number, private frases: string[], private alHablar: () => void) {
    this.s = scene.add.image(x, y, 'robot').setOrigin(0.5, 1).setDepth(25);
    this.dicho = texto(scene, x, y - 14, frases[this.i] ?? '', { color: '#ffe45c', alinear: 'center' }).setOrigin(0.5, 1).setDepth(26);
  }

  actualizar(dt: number, leoX: number, nivelAtencion: number, calma: boolean) {
    this.t += dt;
    if (this.t > 2.2) {
      this.t = 0;
      this.i = (this.i + 1) % this.frases.length;
      this.dicho.setText(this.frases[this.i]);
      if (Math.abs(leoX - this.s.x) < 120 && nivelAtencion < 0.5 && !calma) this.alHablar();
    }
    const cerca = Math.abs(leoX - this.s.x) < 150;
    this.dicho.setAlpha(cerca && !calma ? (1 - nivelAtencion) * (this.t < 1.6 ? 1 : 0.3) : 0);
    this.s.setY(Math.round(this.s.y));
  }
}

/** La fuente de la plaza: en lugar de agua brotan notificaciones luminosas. */
export function crearFuente(scene: Phaser.Scene, x: number, y: number, w: number, h: number) {
  const g = scene.add.graphics().setDepth(19);
  g.fillStyle(0x3a2766).fillRect(x, y + h - 6, w, 6);
  g.fillStyle(0x5a3fa0).fillRect(x, y + h - 6, w, 1);
  g.fillStyle(0x2b1c4d).fillRect(x + w / 2 - 3, y, 6, h - 6);
  const emisor = scene.add.particles(x + w / 2, y + 2, 'notificacion', {
    speedX: { min: -28, max: 28 }, speedY: { min: -70, max: -40 }, gravityY: 90,
    lifespan: 1300, frequency: 160, scale: { start: 0.8, end: 0.3 }, alpha: { start: 1, end: 0 },
  }).setDepth(19);
  return emisor;
}

/** Banco con el anciano que mira una fotografía. Nadie parece verlo. */
export function crearAnciano(scene: Phaser.Scene, x: number, y: number) {
  return scene.add.image(x, y, 'anciano').setOrigin(0.5, 1).setDepth(25);
}

/** El Algoritmo: alto, delgado, cubierto de luces; su rostro es una pantalla negra con cientos de ojos. */
export class Algoritmo {
  readonly c: Phaser.GameObjects.Container;
  private ojos: Phaser.GameObjects.Rectangle[] = [];
  private t = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.c = scene.add.container(x, y).setDepth(28).setAlpha(0);
    const g = scene.add.graphics();
    g.fillStyle(0x07040d).fillRect(-6, -40, 12, 40);
    g.fillRect(-4, -52, 8, 12);
    g.fillRect(-9, -36, 3, 22); g.fillRect(6, -36, 3, 22);
    g.fillStyle(0x16102a).fillRect(-4, -51, 8, 10);
    const luces = scene.add.graphics();
    for (let i = 0; i < 26; i++) {
      luces.fillStyle([0xc46bff, 0x5ff2ff, 0xff5ad9][i % 3], 0.8).fillRect(-6 + ((i * 5) % 12), -38 + ((i * 7) % 38), 1, 1);
    }
    const aura = scene.add.image(0, -26, 'brillo').setBlendMode(Phaser.BlendModes.ADD).setTint(0x9b5cff).setScale(1.4).setAlpha(0.5);
    this.c.add([aura, g, luces]);
    for (let i = 0; i < 8; i++) {
      const o = scene.add.rectangle(0, 0, 1, 1, 0xffffff);
      this.ojos.push(o);
      this.c.add(o);
    }
  }

  aparecer(scene: Phaser.Scene) {
    scene.tweens.add({ targets: this.c, alpha: 1, duration: 900 });
  }

  actualizar(dt: number) {
    this.t += dt;
    this.ojos.forEach((o, i) => {
      const visible = Math.sin(this.t * (3 + i) + i * 2) > 0.2;
      o.setVisible(visible).setPosition(-3 + ((i * 3 + Math.floor(this.t * 2)) % 7), -50 + ((i * 5) % 8));
    });
  }
}
