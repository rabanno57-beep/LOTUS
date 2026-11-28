import Phaser from 'phaser';

/** Fragmento de memoria. Los principales hacen avanzar la historia y encienden las botas de Leo. */
export class Fragmento {
  readonly brillo: Phaser.GameObjects.Image;
  readonly g: Phaser.GameObjects.Graphics;
  recogido = false;
  private t = Math.random() * 5;

  constructor(scene: Phaser.Scene, readonly x: number, readonly y: number, readonly id: string, readonly principal: boolean) {
    const color = principal ? 0xff6b78 : 0xfff3c4;
    this.brillo = scene.add.image(x, y, 'brillo').setBlendMode(Phaser.BlendModes.ADD).setTint(color)
      .setScale(principal ? 0.9 : 0.6).setDepth(33);
    this.g = scene.add.graphics().setDepth(34);
  }

  get centroY() { return this.y - 7 + Math.sin(this.t * 2.5) * 2; }

  actualizar(dt: number) {
    if (this.recogido) return;
    this.t += dt;
    const cy = Math.round(this.centroY);
    const s = this.principal ? 4 : 3;
    const g = this.g.clear();
    // rombo de luz
    g.fillStyle(this.principal ? 0xff6b78 : 0xfff3c4);
    for (let i = 0; i <= s; i++) g.fillRect(this.x - i, cy - s + i, i * 2 + 1, 1);
    for (let i = s - 1; i >= 0; i--) g.fillRect(this.x - i, cy + s - i, i * 2 + 1, 1);
    g.fillStyle(0xffffff).fillRect(this.x - 1, cy - 1, 2, 2);
    this.brillo.setPosition(this.x, cy).setAlpha(0.55 + Math.sin(this.t * 3) * 0.2);
  }

  ocultar() {
    this.recogido = true;
    this.g.clear();
    this.brillo.setVisible(false);
  }
}
