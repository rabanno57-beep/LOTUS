import Phaser from 'phaser';
import { ALTO_CELDA, ESPACIO_FINO, envolver, medir } from './FuentePixel';
import { COLOR } from './Paleta';
import { adaptarTexto } from './Tactil';

/**
 * Texto nítido con la fuente bitmap del juego.
 * Se comporta casi como Phaser.Text: setText, setColor, setOrigin, width, height...
 */
export class TextoPixel extends Phaser.GameObjects.BitmapText {
  private anchoMax = 0;
  private escala = 1;

  constructor(scene: Phaser.Scene, x: number, y: number, contenido: string, borde: boolean, escala: number, anchoMax: number, alinear: number) {
    super(scene, x, y, borde ? 'fuente-borde' : 'fuente', '', ALTO_CELDA * escala, alinear);
    this.anchoMax = anchoMax;
    this.escala = escala;
    scene.add.existing(this);
    this.setText(contenido);
  }

  setText(valor: string | string[]) {
    let t = adaptarTexto(Array.isArray(valor) ? valor.join('\n') : String(valor));
    if (this.anchoMax) t = envolver(t, this.anchoMax / this.escala);
    // Centrado: todas las líneas con ancho par, para que nada quede a medio píxel.
    if (this.align === 1) t = t.split('\n').map((l) => (medir(l) % 2 ? l + ESPACIO_FINO : l)).join('\n');
    return super.setText(t);
  }

  /** El origen siempre en píxeles enteros (si no, las letras se deforman). */
  updateDisplayOrigin() {
    super.updateDisplayOrigin();
    const yo = this as unknown as { _displayOriginX: number; _displayOriginY: number };
    yo._displayOriginX = Math.round(yo._displayOriginX);
    yo._displayOriginY = Math.round(yo._displayOriginY);
    return this;
  }

  setColor(color: string | number) {
    this.setTint(typeof color === 'string' ? parseInt(color.replace('#', ''), 16) : color);
    return this;
  }
}

/** Crea un texto con la fuente pixel. `tam` 8 = normal, 16 = doble. */
export function texto(
  scene: Phaser.Scene, x: number, y: number, contenido: string,
  opciones: { color?: string; ancho?: number; alinear?: 'left' | 'center' | 'right'; tam?: number; borde?: boolean } = {},
) {
  const alinear = { left: 0, center: 1, right: 2 }[opciones.alinear ?? 'left'];
  const escala = Math.max(1, Math.round((opciones.tam ?? 8) / 8));
  const t = new TextoPixel(scene, Math.round(x), Math.round(y), contenido, opciones.borde ?? true, escala, opciones.ancho ?? 0, alinear);
  t.setColor(opciones.color ?? COLOR.texto);
  return t;
}
