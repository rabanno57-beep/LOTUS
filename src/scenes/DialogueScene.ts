import Phaser from 'phaser';
import { ANCHO, ALTO } from '../config';
import { Controles } from '../systems/Controles';
import { Sonido } from '../systems/Sonido';
import { texto, type TextoPixel } from '../systems/Texto';
import { COLOR } from '../systems/Paleta';
import type { LineaDialogo } from '../systems/Dialogos';
import { paginar } from '../systems/FuentePixel';
import { NOMBRES, dibujarMarco } from '../systems/Caja';

const CAJA = { x: 6, y: 122, w: ANCHO - 12, h: 54 };
const LINEAS = 3;
const ANCHO_TEXTO = CAJA.w - 18;


/** Caja de diálogo con retratos grandes, encima de la escena de juego (que queda en pausa). */
export class DialogueScene extends Phaser.Scene {
  private lineas: LineaDialogo[] = [];
  private alFin?: () => void;
  private i = 0;
  private paginas: string[] = [];
  private pagina = 0;
  private visibles = 0;
  private acumulado = 0;
  private c!: Controles;
  private cuerpo!: TextoPixel;
  private nombre!: TextoPixel;
  private placa!: Phaser.GameObjects.Graphics;
  private flecha!: Phaser.GameObjects.Triangle;
  private izquierda?: Phaser.GameObjects.Image; // Leo
  private derecha?: Phaser.GameObjects.Image; // quien hable con él
  private cerrando = false;

  constructor() { super('Dialogo'); }

  init(datos: { lineas: LineaDialogo[]; alFin?: () => void }) {
    this.lineas = datos.lineas;
    this.alFin = datos.alFin;
    this.i = 0;
    this.cerrando = false;
  }

  create() {
    this.c = new Controles(this);
    this.c.sincronizar();
    const velo = this.add.rectangle(0, 0, ANCHO, ALTO, 0x07050d, 0.42).setOrigin(0).setAlpha(0);
    this.tweens.add({ targets: velo, alpha: 1, duration: 160 });

    const conRetrato = (q: string) => this.textures.exists(`retrato-${q}-normal`);
    const quienes = this.lineas.map((l) => l.quien);
    this.izquierda = quienes.includes('leo') ? this.add.image(12, CAJA.y, 'retrato-leo-normal').setOrigin(0, 1).setAlpha(0) : undefined;
    const otro = quienes.find((q) => q !== 'leo' && conRetrato(q));
    this.derecha = otro ? this.add.image(ANCHO - 12, CAJA.y, `retrato-${otro}-normal`).setOrigin(1, 1).setFlipX(true).setAlpha(0) : undefined;

    const g = this.add.graphics();
    dibujarMarco(g, CAJA.x, CAJA.y, CAJA.w, CAJA.h, 0x9b5cff);
    this.placa = this.add.graphics();
    this.nombre = texto(this, 0, CAJA.y - 11, '', { borde: false });
    this.cuerpo = texto(this, CAJA.x + 9, CAJA.y + 5, '', { borde: false });
    this.flecha = this.add.triangle(CAJA.x + CAJA.w - 12, CAJA.y + CAJA.h - 8, 0, 0, 6, 0, 3, 4, 0xe9dcff).setOrigin(0);
    // la caja entra deslizándose
    for (const o of [g, this.cuerpo, this.flecha]) {
      const destino = o.y;
      o.y += 8;
      this.tweens.add({ targets: o, y: destino, duration: 160, ease: 'Quad.easeOut' });
    }
    this.mostrar();
  }

  private mostrar() {
    const l = this.lineas[this.i];
    if (!l) { this.cerrar(); return; }
    this.paginas = paginar(l.texto, ANCHO_TEXTO, LINEAS);
    this.pagina = 0;
    this.empezarPagina();

    const info = NOMBRES[l.quien] ?? NOMBRES.narrador;
    const narrador = l.quien === 'narrador';
    const derecha = !narrador && l.quien !== 'leo';
    this.cuerpo.setColor(narrador ? COLOR.nombreNarrador : COLOR.texto);
    // placa con el nombre de quien habla
    this.placa.clear();
    this.nombre.setText(info.nombre).setColor(info.color).setVisible(!!info.nombre);
    if (info.nombre) {
      const w = this.nombre.width + 10;
      // junto al retrato (no encima de él)
      const x = derecha ? (this.derecha ? ANCHO - 80 - w : CAJA.x + CAJA.w - w - 6) : (this.izquierda ? 80 : CAJA.x + 6);
      dibujarMarco(this.placa, x, CAJA.y - 13, w, 13, parseInt(info.color.slice(1), 16), 1);
      this.nombre.setPosition(x + 5, CAJA.y - 11);
    }
    // retratos: quien habla se ilumina y da un pequeño salto; el otro se atenúa
    const poner = (img: Phaser.GameObjects.Image | undefined, quien: string, habla: boolean) => {
      if (!img) return;
      const clave = `retrato-${quien}-${l.emocion ?? 'normal'}`;
      if (habla && this.textures.exists(clave)) img.setTexture(clave);
      this.tweens.killTweensOf(img);
      img.setAlpha(1).setTint(habla ? 0xffffff : 0x6a5e88);
      this.tweens.add({ targets: img, y: { from: habla ? CAJA.y + 3 : img.y, to: habla ? CAJA.y : CAJA.y + 2 }, duration: 140, ease: 'Back.easeOut' });
    };
    poner(this.izquierda, 'leo', l.quien === 'leo');
    poner(this.derecha, l.quien, derecha && this.textures.exists(`retrato-${l.quien}-normal`));
  }

  private empezarPagina() {
    this.visibles = 0;
    this.acumulado = 0;
    this.cuerpo.setText('');
  }

  update(_t: number, delta: number) {
    if (this.cerrando) return;
    this.c.actualizar();
    const l = this.lineas[this.i];
    if (!l) return;
    const pag = this.paginas[this.pagina];
    const completo = this.visibles >= pag.length;
    this.flecha.setVisible(completo && Math.floor(this.time.now / 350) % 2 === 0);
    if (!completo) {
      this.acumulado += delta;
      const porLetra = 1000 / 50;
      while (this.acumulado >= porLetra && this.visibles < pag.length) {
        this.acumulado -= porLetra;
        this.visibles++;
        const ch = pag[this.visibles - 1];
        if (this.visibles % 2 === 0 && /\S/.test(ch) && l.quien !== 'narrador') Sonido.tocar(l.quien === 'leo' ? 'blip' : 'blip_mia', 0);
        // pequeñas pausas en la puntuación: el texto "respira"
        if ('.,?!;:'.includes(ch)) this.acumulado -= ch === ',' ? 60 : 140;
      }
      this.cuerpo.setText(pag.slice(0, this.visibles));
    }
    if (this.c.pulsado('confirmar') || this.c.pulsado('saltar') || this.c.pulsado('interactuar')) {
      if (!completo) {
        this.visibles = pag.length;
        this.cuerpo.setText(pag);
      } else if (this.pagina < this.paginas.length - 1) {
        Sonido.tocar('menu');
        this.pagina++;
        this.empezarPagina();
      } else {
        Sonido.tocar('menu');
        this.i++;
        this.mostrar();
      }
    }
  }

  private cerrar() {
    this.cerrando = true;
    const fin = this.alFin;
    this.scene.stop();
    this.scene.resume('Juego');
    fin?.();
  }
}
