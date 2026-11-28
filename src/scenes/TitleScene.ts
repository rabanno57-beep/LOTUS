import Phaser from 'phaser';
import { ANCHO, ALTO } from '../config';
import { capitulo } from '../chapters/registry';
import { Controles } from '../systems/Controles';
import { Guardado } from '../systems/Guardado';
import { Sonido } from '../systems/Sonido';
import { Fondo } from '../systems/Fondo';
import { ORIGEN_PIES } from '../systems/PixelArt';
import { texto, type TextoPixel } from '../systems/Texto';
import { COLOR } from '../systems/Paleta';
import { iniciarPaso, irACapitulo, CAPITULOS_ELEGIBLES } from '../systems/Flujo';
import { ESTUDIO } from './PresentaScene';

type Opcion = { etiqueta: string; accion: () => void };

export class TitleScene extends Phaser.Scene {
  private c!: Controles;
  private fondo!: Fondo;
  private opciones: Opcion[] = [];
  private textos: TextoPixel[] = [];
  private sel = 0;
  private menu: 'principal' | 'capitulos' = 'principal';
  private saliendo = false;

  constructor() { super('Titulo'); }

  create() {
    this.c = new Controles(this);
    this.c.sincronizar();
    this.saliendo = false;
    this.textos = [];
    this.fondo = new Fondo(this, 'ciudad', ANCHO, 7);
    const capasFondo = this.children.list.length;
    this.add.rectangle(0, 0, ANCHO, ALTO, 0x07050d, 0.45).setOrigin(0);
    texto(this, ANCHO / 2, 28, 'MÁS ALLÁ DE\nLA PANTALLA', { color: '#f1e8ff', alinear: 'center', tam: 16 }).setOrigin(0.5);
    texto(this, ANCHO / 2, 60, 'Una historia sobre elegir a qué prestar atención', { color: COLOR.textoSuave, alinear: 'center' }).setOrigin(0.5);
    texto(this, ANCHO / 2, 71, `Un juego de ${ESTUDIO}`, { color: '#ff8ad0', alinear: 'center' }).setOrigin(0.5);

    // Leo mirando su teléfono y Mía a su lado
    this.add.image(44, 150, 'leo-telefono-quieto1').setOrigin(0.5, ORIGEN_PIES).setScale(2);
    this.add.image(68, 150, 'mia-quieto1').setOrigin(0.5, ORIGEN_PIES).setScale(2).setFlipX(true);
    this.add.rectangle(0, 150, ANCHO, 30, 0x2b1c4d).setOrigin(0);
    this.add.rectangle(0, 150, ANCHO, 1, 0xd6b8ff).setOrigin(0);
    texto(this, ANCHO / 2, 153, 'FLECHAS o A D: moverse   ESPACIO: saltar   E: hablar\nSHIFT: prestar atención   ESC: pausa', { color: COLOR.textoSuave, alinear: 'center' }).setOrigin(0.5, 0);
    this.children.list.slice(capasFondo).forEach((o) => (o as unknown as Phaser.GameObjects.Components.Depth).setDepth(8));

    const alReanudar = () => this.c.sincronizar();
    this.events.on(Phaser.Scenes.Events.RESUME, alReanudar);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.RESUME, alReanudar));
    this.menuPrincipal();
  }

  private menuPrincipal() {
    this.menu = 'principal';
    const partida = Guardado.partida();
    const lista: Opcion[] = [];
    if (partida) lista.push({ etiqueta: partida.juegoCompletado ? 'Continuar (juego completado)' : 'Continuar', accion: () => this.empezar(() => iniciarPaso(this, partida)) });
    lista.push({ etiqueta: 'Nueva partida', accion: () => this.empezar(() => iniciarPaso(this, Guardado.nueva())) });
    if (partida && partida.capitulosVistos.length) lista.push({ etiqueta: 'Elegir capítulo', accion: () => this.menuCapitulos() });
    lista.push({ etiqueta: 'Modo de asistencia', accion: () => { this.scene.pause(); this.scene.launch('Pausa', { desde: 'Titulo' }); } });
    this.ponerOpciones(lista, 86);
  }

  private menuCapitulos() {
    const partida = Guardado.partida()!;
    this.menu = 'capitulos';
    const lista: Opcion[] = CAPITULOS_ELEGIBLES.filter((id) => partida.capitulosVistos.includes(id)).map((id) => {
      const cap = capitulo(id);
      return { etiqueta: `${cap.numero ? cap.numero + '. ' : ''}${cap.titulo}`, accion: () => this.empezar(() => irACapitulo(this, partida, id)) };
    });
    lista.push({ etiqueta: 'Volver', accion: () => this.menuPrincipal() });
    this.ponerOpciones(lista, 72);
  }

  private ponerOpciones(lista: Opcion[], y: number) {
    this.textos.forEach((t) => t.destroy());
    this.opciones = lista;
    this.sel = 0;
    const paso = lista.length > 5 ? 9 : 13;
    this.textos = lista.map((_, i) => texto(this, ANCHO / 2, y + i * paso, '', { alinear: 'center' }).setOrigin(0.5, 0).setDepth(9));
    this.pintar();
  }

  private pintar() {
    this.textos.forEach((t, i) => {
      const o = this.opciones[i];
      t.setText(i === this.sel ? `› ${o.etiqueta} ‹` : o.etiqueta).setColor(i === this.sel ? '#ffffff' : COLOR.textoSuave);
    });
  }

  private empezar(fn: () => void) {
    if (this.saliendo) return;
    this.saliendo = true;
    this.cameras.main.fadeOut(300, 7, 5, 13);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, fn);
  }

  update(_t: number, delta: number) {
    this.fondo.actualizar(delta / 1000, 0, false);
    this.c.actualizar();
    const n = this.opciones.length;
    if (this.c.pulsado('abajo')) { this.sel = (this.sel + 1) % n; Sonido.tocar('menu'); this.pintar(); }
    if (this.c.pulsado('arriba')) { this.sel = (this.sel - 1 + n) % n; Sonido.tocar('menu'); this.pintar(); }
    if (this.menu === 'capitulos' && this.c.pulsado('pausa')) { this.menuPrincipal(); return; }
    if (this.c.pulsado('confirmar')) { Sonido.tocar('menu'); this.opciones[this.sel].accion(); }
  }
}
