import Phaser from 'phaser';
import { DISTRACCION } from '../config';
import { texto, type TextoPixel } from '../systems/Texto';
import { ALTO_CELDA, envolver, medir } from '../systems/FuentePixel';

const COLORES = [0xff5ad9, 0x5ff2ff, 0xffe45c, 0x7dff9b, 0xc89bff];

export interface DatosAnuncio {
  x: number; y: number; w: number; h: number;
  texto: string;
  zonaIzq: number; zonaDer: number; // zona donde atrae a Leo (0,0 = solo decorado)
  fuerza: number;
  grande: boolean;
  bark?: string;
  voz?: string;
}

/**
 * Un anuncio: atrae a Leo cuando está en su zona y no presta atención.
 * Su "distracción" (0..1) hace que el suelo de su zona se desvanezca.
 * Al prestar atención, la pantalla se apaga.
 */
export class Anuncio {
  distraccion = 0;
  private fondo: Phaser.GameObjects.Rectangle;
  private apagado: Phaser.GameObjects.Rectangle;
  private brillo: Phaser.GameObjects.Image;
  private mensaje: TextoPixel;
  private barra: Phaser.GameObjects.Rectangle;
  private chico?: Phaser.GameObjects.Image;
  private t = Math.random() * 10;
  private avisado = false;
  private vozDicha = false;

  constructor(scene: Phaser.Scene, readonly d: DatosAnuncio, private alAvisar: (id: string) => void) {
    Anuncio.ajustarATexto(d);
    const { x, y, w, h } = d;
    const marco = scene.add.graphics().setDepth(10);
    marco.fillStyle(0x120b24).fillRect(x - 2, y - 2, w + 4, h + 4);
    marco.fillStyle(0x3a2766).fillRect(x - 1, y - 1, w + 2, h + 2);
    // poste
    marco.fillStyle(0x120b24).fillRect(x + w / 2 - 2, y + h + 2, 4, 6);
    this.fondo = scene.add.rectangle(x, y, w, h, COLORES[0]).setOrigin(0).setDepth(10);
    this.brillo = scene.add.image(x + w / 2, y + h / 2, 'brillo').setBlendMode(Phaser.BlendModes.ADD)
      .setDisplaySize(w * 2.2, h * 2.2).setAlpha(0.15).setDepth(9);
    if (d.grande) this.chico = scene.add.image(x + w / 2, y + h - 14, 'chico-anuncio').setDepth(11);
    this.mensaje = texto(scene, x + w / 2, y + (d.grande ? 4 : h / 2), d.texto, { color: '#1a0f2e', alinear: 'center', ancho: w - 4, borde: false })
      .setOrigin(0.5, d.grande ? 0 : 0.5).setDepth(11);
    this.barra = scene.add.rectangle(x + 2, y + h - 3, 0, 1, 0x1a0f2e).setOrigin(0).setDepth(11);
    this.apagado = scene.add.rectangle(x, y, w, h, 0x0d0a16).setOrigin(0).setDepth(12).setAlpha(0);
  }

  /**
   * Si el texto no cabe en la pantalla del anuncio (palabras largas o demasiadas líneas),
   * agranda el anuncio lo justo: crece hacia los lados y hacia arriba, sin mover el poste.
   */
  private static ajustarATexto(d: DatosAnuncio) {
    const lineas = envolver(d.texto, d.w - 4).split('\n');
    const anchoTexto = Math.max(...lineas.map((l) => medir(l)));
    const altoTexto = lineas.length * (ALTO_CELDA + 1) - 1;
    const w = Math.max(d.w, anchoTexto + 6);
    const h = d.grande ? d.h : Math.max(d.h, altoTexto + 6);
    d.x -= Math.round((w - d.w) / 2);
    d.y -= h - d.h;
    d.w = w;
    d.h = h;
  }

  get tieneZona() { return this.d.zonaDer > this.d.zonaIzq; }
  enZona(x: number) { return this.tieneZona && x >= this.d.zonaIzq && x <= this.d.zonaDer; }

  /** Devuelve el empuje horizontal sobre Leo (px/s). */
  actualizar(dt: number, leoX: number, atento: boolean, nivelAtencion: number, calma: boolean): number {
    this.t += dt;
    const enZona = !calma && this.enZona(leoX);
    if (enZona && !atento) this.distraccion = Math.min(1, this.distraccion + dt / DISTRACCION.segundosHastaCaer);
    else this.distraccion = Math.max(0, this.distraccion - dt * DISTRACCION.recuperacionPorSegundo);

    if (enZona && this.d.voz && !this.vozDicha) { this.vozDicha = true; this.alAvisar('voz_anuncio'); }
    if (this.distraccion > 0.6 && this.d.bark && !this.avisado) { this.avisado = true; this.alAvisar(this.d.bark); }

    // Pantalla: cambia de color más rápido cuanto más distrae.
    const ritmo = 0.9 - this.distraccion * 0.7;
    const color = COLORES[Math.floor(this.t / ritmo) % COLORES.length];
    this.fondo.setFillStyle(color);
    const apagar = calma ? 1 : nivelAtencion;
    this.apagado.setAlpha(apagar * 0.92);
    this.mensaje.setAlpha(1 - apagar);
    this.chico?.setAlpha(1 - apagar).setY(this.d.y + this.d.h - 14 + (Math.floor(this.t * 4) % 2));
    this.brillo.setTint(color).setAlpha((0.18 + this.distraccion * 0.6) * (1 - apagar));
    this.barra.width = ((this.t * 0.25) % 1) * (this.d.w - 4);
    this.barra.setAlpha(1 - apagar);

    if (!enZona || atento) return 0;
    const centro = this.d.x + this.d.w / 2;
    return Math.sign(centro - leoX) * this.d.fuerza * Math.min(1, this.distraccion * 1.6);
  }

  reiniciar() { this.distraccion = 0; }

  get centro() { return { x: this.d.x + this.d.w / 2, y: this.d.y + 4 }; }
}
