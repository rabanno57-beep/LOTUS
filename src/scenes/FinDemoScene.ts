import Phaser from 'phaser';
import { ANCHO, ALTO } from '../config';
import { Controles } from '../systems/Controles';
import { Guardado } from '../systems/Guardado';
import { ORIGEN_PIES } from '../systems/PixelArt';
import { texto } from '../systems/Texto';
import { COLOR } from '../systems/Paleta';
import { iniciarPaso } from '../systems/Flujo';
import { ESTUDIO, crearLogoLoto } from './PresentaScene';

const CREDITOS: [string, string][] = [
  ['', 'MÁS ALLÁ DE LA PANTALLA'],
  ['Un juego de', ESTUDIO],
  ['Historia original', ESTUDIO],
  ['Dirección y diseño', ESTUDIO],
  ['Programación', ESTUDIO],
  ['Arte pixel y animación', ESTUDIO],
  ['Personajes', 'Leo · Mía · Mateo · Daniel · Tomás · Mamá'],
  ['Hecho con', 'Phaser 4 · TypeScript · Vite'],
  ['Efectos de sonido', 'jsfxr'],
  ['', 'Gracias por jugar.'],
];

/** Fin del juego: créditos (final "Apagar") o pantalla del final "Continuar". */
export class FinDemoScene extends Phaser.Scene {
  private c!: Controles;
  private listo = 0;
  private final = 'apagar';
  private creditos?: Phaser.GameObjects.Container;

  constructor() { super('FinDemo'); }

  init(datos: { final?: string }) { this.final = datos.final ?? 'apagar'; }

  create() {
    this.c = new Controles(this);
    this.c.sincronizar();
    this.cameras.main.setBackgroundColor('#07050d');
    this.cameras.main.fadeIn(900, 7, 5, 13);
    if (this.final === 'apagar') this.rodarCreditos();
    else this.resumen();
  }

  /** Créditos que suben lentamente; al terminar (o al pulsar) aparece el resumen. */
  private rodarCreditos() {
    crearLogoLoto(this);
    this.listo = this.time.now + 1500;
    const c = this.add.container(0, ALTO + 10);
    let y = 0;
    for (const [rol, nombre] of CREDITOS) {
      if (rol) { c.add(texto(this, ANCHO / 2, y, rol, { color: COLOR.textoSuave, alinear: 'center' }).setOrigin(0.5, 0)); y += 12; }
      c.add(texto(this, ANCHO / 2, y, nombre, { color: rol ? '#f4ecff' : '#ffd8f0', alinear: 'center', tam: rol ? 8 : 16 }).setOrigin(0.5, 0));
      y += rol ? 26 : 40;
    }
    c.add(this.add.image(ANCHO / 2, y + 10, 'logo-loto').setScale(2));
    this.creditos = c;
    // se mueve en píxeles enteros para que el texto pixel no se deforme
    const avance = { y: ALTO + 10 };
    this.tweens.add({ targets: avance, y: -y - 40, duration: (y + ALTO) * 34, ease: 'Linear', onUpdate: () => c.setY(Math.round(avance.y)), onComplete: () => this.resumen() });
  }

  private resumen() {
    if (this.creditos) { this.creditos.destroy(); this.creditos = undefined; }
    this.children.removeAll(true);
    this.listo = this.time.now + 1200;
    const p = Guardado.partida();
    const principales = p?.fragmentos.filter((f) => f.endsWith('-principal')).length ?? 0;
    const opcionales = (p?.fragmentos.length ?? 0) - principales;
    const plural = (n: number, s: string, pl: string) => `${n} ${n === 1 ? s : pl}`;
    const apagar = this.final === 'apagar';
    this.add.image(ANCHO / 2, 66, apagar ? 'leo-atento-quieto1' : 'leo-telefono-quieto1').setOrigin(0.5, ORIGEN_PIES).setScale(3);
    if (apagar) this.add.image(ANCHO / 2, 62, 'brillo').setBlendMode(Phaser.BlendModes.ADD).setTint(0xff5a66).setScale(0.6).setAlpha(0.8);
    texto(this, ANCHO / 2, 78, apagar ? 'FIN' : 'FINAL: CONTINUAR', { color: '#f1e8ff', alinear: 'center', tam: 16 }).setOrigin(0.5, 0);
    texto(this, ANCHO / 2, 100, `Fragmentos de memoria: ${plural(principales, 'principal', 'principales')} · ${plural(opcionales, 'opcional', 'opcionales')}`, { color: '#ff8a94', alinear: 'center' }).setOrigin(0.5, 0);
    texto(this, ANCHO / 2, 114, apagar
      ? `Más allá de la pantalla\n${ESTUDIO}`
      : 'Leo eligió quedarse mirando.\nPuedes volver a la Habitación Vacía y elegir otra vez.', { color: COLOR.textoSuave, alinear: 'center' }).setOrigin(0.5, 0);
    texto(this, ANCHO / 2, 152, apagar ? 'ESPACIO: volver al título' : 'ESPACIO: volver a elegir   ESC: título', { color: COLOR.textoSuave, alinear: 'center' }).setOrigin(0.5, 0);
  }

  update() {
    this.c.actualizar();
    if (this.time.now < this.listo) return;
    if (this.creditos) {
      if (this.c.pulsado('confirmar') || this.c.pulsado('pausa')) { this.tweens.killAll(); this.resumen(); }
      return;
    }
    const p = Guardado.partida();
    if (this.final === 'continuar' && this.c.pulsado('confirmar') && p) { iniciarPaso(this, p); return; }
    if (this.c.pulsado('confirmar') || this.c.pulsado('pausa')) this.scene.start('Titulo');
  }
}
