import Phaser from 'phaser';
import { texto } from './Texto';
import { COLOR } from './Paleta';
import { dibujarMarco } from './Caja';

export interface LineaBurbuja { quien: string; texto: string; ms?: number }
type Objetivo = { x: number; y: number };

const COLOR_QUIEN: Record<string, string> = {
  leo: COLOR.nombreLeo, mia: COLOR.nombreMia, algoritmo: COLOR.nombreAlgoritmo, anuncio: '#ffe45c', narrador: COLOR.nombreNarrador,
  mama: '#ffa86a', tomas: '#ffd35a', mateo: '#7fe08f', daniel: '#8fe0a0', voz: '#ff9ab0',
};

/** Frases cortas que aparecen sobre los personajes sin detener el juego (o en secuencias). */
export class Burbujas {
  private actual?: { c: Phaser.GameObjects.Container; objetivo: Objetivo; alto: number; mitad: number; hasta: number };
  private cola: { lineas: LineaBurbuja[]; resolver: (q: string) => Objetivo; alFin?: () => void } | null = null;
  private reloj = 0;

  constructor(private scene: Phaser.Scene) {}

  /** Muestra una secuencia de frases, una tras otra. */
  secuencia(lineas: LineaBurbuja[], resolver: (quien: string) => Objetivo, alFin?: () => void) {
    this.cola = { lineas: [...lineas], resolver, alFin };
    this.siguiente();
  }

  ocupada() { return !!this.cola; }

  private siguiente() {
    this.actual?.c.destroy();
    this.actual = undefined;
    if (!this.cola) return;
    const l = this.cola.lineas.shift();
    if (!l) {
      const fin = this.cola.alFin;
      this.cola = null;
      fin?.();
      return;
    }
    const t = texto(this.scene, 0, 0, l.texto, { color: COLOR_QUIEN[l.quien] ?? COLOR.texto, ancho: 150, alinear: 'center', borde: false }).setOrigin(0.5, 1);
    const w = Math.ceil(t.width) + 8, h = Math.ceil(t.height) + 5;
    const g = this.scene.add.graphics();
    const borde = parseInt((COLOR_QUIEN[l.quien] ?? '#b9a8e0').slice(1), 16);
    dibujarMarco(g, -Math.round(w / 2), -h, w, h, borde, 0.9);
    g.fillStyle(borde).fillRect(-2, 0, 4, 1).fillRect(-1, 1, 2, 1); // colita
    t.setPosition(0, -2);
    const c = this.scene.add.container(0, 0, [g, t]).setDepth(60);
    this.actual = { c, objetivo: this.cola.resolver(l.quien), alto: h, mitad: Math.ceil(w / 2), hasta: this.reloj + (l.ms ?? 2000) };
    this.colocar();
  }

  private colocar() {
    if (!this.actual) return;
    const cam = this.scene.cameras.main;
    const { c, objetivo, alto, mitad } = this.actual;
    // la burbuja entera (no solo su centro) queda dentro de la pantalla
    const x = Phaser.Math.Clamp(objetivo.x, cam.scrollX + mitad + 2, cam.scrollX + cam.width - mitad - 2);
    const y = Math.max(objetivo.y - 20, cam.scrollY + alto + 4);
    c.setPosition(Math.round(x), Math.round(y));
  }

  actualizar(dtMs: number) {
    this.reloj += dtMs;
    if (this.actual && this.reloj >= this.actual.hasta) this.siguiente();
    this.colocar();
  }

  cancelar() {
    this.cola = null;
    this.actual?.c.destroy();
    this.actual = undefined;
  }
}
