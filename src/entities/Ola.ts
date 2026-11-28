import Phaser from 'phaser';

/** Ola de notificaciones que persigue a Leo por el callejón. Si lo alcanza, Leo reaparece. */
export class Ola {
  x: number;
  activa = true;
  private espera: number;
  private burbujas: Phaser.GameObjects.Image[] = [];
  private frente: Phaser.GameObjects.Rectangle;
  private t = 0;

  constructor(scene: Phaser.Scene, private inicioX: number, private velocidad: number, private retraso: number, alto: number) {
    this.x = inicioX;
    this.espera = retraso;
    this.frente = scene.add.rectangle(0, 0, 400, alto, 0x2a0f3a, 0.75).setOrigin(1, 0).setDepth(40);
    for (let i = 0; i < 26; i++) {
      this.burbujas.push(scene.add.image(0, 0, 'notificacion').setDepth(41).setAlpha(0.95));
    }
  }

  reiniciar() {
    this.x = this.inicioX;
    this.espera = this.retraso;
    this.activa = true;
    this.burbujas.forEach((b) => b.setVisible(true));
    this.frente.setVisible(true).setAlpha(0.75);
  }

  detener(scene: Phaser.Scene) {
    this.activa = false;
    scene.tweens.add({ targets: [this.frente, ...this.burbujas], alpha: 0, duration: 900 });
  }

  /** multiplicador: 1 normal, 0.6 lenta, 0 desactivada (modo de asistencia). */
  actualizar(dt: number, multiplicador: number) {
    this.t += dt;
    if (this.activa) {
      if (this.espera > 0) this.espera -= dt;
      else this.x += this.velocidad * multiplicador * dt;
    }
    this.frente.setPosition(this.x - 6, 0);
    this.burbujas.forEach((b, i) => {
      const fila = i % 13, col = Math.floor(i / 13);
      const vaiven = Math.sin(this.t * 6 + i * 1.7) * 3;
      b.setPosition(this.x - 4 - col * 12 + vaiven, 30 + fila * 11 + Math.sin(this.t * 3 + i) * 2);
    });
  }

  alcanza(leoX: number) { return this.activa && leoX - 3 < this.x; }
}
