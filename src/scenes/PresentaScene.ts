import Phaser from 'phaser';
import { ANCHO, ALTO } from '../config';
import { Controles } from '../systems/Controles';
import { Sonido } from '../systems/Sonido';
import { texto } from '../systems/Texto';
import { Pincel } from '../arte/Pincel';

export const ESTUDIO = 'LOTUS INNOVATION STUDIO';

/** Logotipo del estudio: una flor de loto en pixel art. */
export function crearLogoLoto(scene: Phaser.Scene) {
  if (scene.textures.exists('logo-loto')) return;
  const p = new Pincel(48, 34);
  const rosa = 0xff8ad0, rosaOsc = 0xc85aa8, lila = 0xb88aff, verde = 0x5ac87a;
  // pétalos laterales
  p.poligono([[24, 30], [4, 14], [8, 12], [20, 22]], lila).poligono([[24, 30], [44, 14], [40, 12], [28, 22]], lila);
  p.poligono([[24, 30], [10, 6], [16, 6], [22, 22]], rosaOsc).poligono([[24, 30], [38, 6], [32, 6], [26, 22]], rosaOsc);
  // pétalo central
  p.poligono([[24, 30], [18, 14], [24, 1], [30, 14]], rosa);
  p.linea(24, 6, 24, 26, 0xffd0ec);
  // hojas y agua
  p.poligono([[8, 31], [24, 28], [40, 31], [24, 33]], verde);
  p.contorno(0x2a1838);
  p.aTextura(scene, 'logo-loto');
}

/** Pantalla de inicio: logo original de LOTUS INNOVATION STUDIO + "presenta". Se puede saltar con cualquier botón. */
export class PresentaScene extends Phaser.Scene {
  private c!: Controles;
  private listo = false;

  constructor() { super('Presenta'); }

  preload() {
    if (!this.textures.exists('logo-lotus')) this.load.image('logo-lotus', 'assets/logo/lotus.png');
  }

  create() {
    this.c = new Controles(this);
    this.c.sincronizar();
    this.listo = false;
    // Logo original del estudio (incluye el nombre), sobre fondo blanco como el original.
    this.cameras.main.setBackgroundColor('#fffffd');
    const tex = this.textures.get('logo-lotus').getSourceImage();
    // esquina superior izquierda en píxeles enteros para que el logo no se vea borroso
    const logo = this.add.image(Math.round((ANCHO - tex.width) / 2), 5, 'logo-lotus').setOrigin(0).setAlpha(0);
    const presenta = texto(this, ANCHO / 2, ALTO - 16, 'presenta', { color: '#6a5a8a', alinear: 'center' }).setOrigin(0.5).setAlpha(0);
    this.tweens.add({ targets: logo, alpha: 1, duration: 900, delay: 300 });
    this.tweens.add({ targets: presenta, alpha: 1, duration: 700, delay: 1300 });
    this.time.delayedCall(700, () => Sonido.tocar('fragmento'));
    this.time.delayedCall(3600, () => this.seguir());
  }

  update() {
    this.c.actualizar();
    if (this.c.pulsado('confirmar') || this.c.pulsado('pausa') || this.c.pulsado('saltar')) this.seguir();
  }

  private seguir() {
    if (this.listo) return;
    this.listo = true;
    this.cameras.main.fadeOut(500, 7, 5, 13);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.start('Titulo'));
  }
}
