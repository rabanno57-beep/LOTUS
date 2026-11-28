import Phaser from 'phaser';
import { ANCHO, ALTO } from '../config';
import { Controles } from '../systems/Controles';
import { Guardado, type Asistencia } from '../systems/Guardado';
import { Sonido } from '../systems/Sonido';
import { texto, type TextoPixel } from '../systems/Texto';
import { COLOR } from '../systems/Paleta';

interface Opcion { etiqueta: () => string; cambiar?: (dir: number) => void; elegir?: () => void }

const VELOCIDADES = [1, 0.8, 0.6];
const PERSECUCION = [1, 0.6, 0];

/** Pausa con el modo de asistencia. También se abre desde el título. */
export class PauseScene extends Phaser.Scene {
  private c!: Controles;
  private a!: Asistencia;
  private opciones: Opcion[] = [];
  private textos: TextoPixel[] = [];
  private sel = 0;
  private desde = 'Juego';

  constructor() { super('Pausa'); }

  init(datos: { desde?: string }) { this.desde = datos.desde ?? 'Juego'; this.sel = 0; }

  create() {
    this.c = new Controles(this);
    this.c.sincronizar();
    this.a = Guardado.asistencia();
    this.add.rectangle(0, 0, ANCHO, ALTO, 0x07050d, 0.88).setOrigin(0);
    texto(this, ANCHO / 2, 12, this.desde === 'Juego' ? 'PAUSA' : 'MODO DE ASISTENCIA', { color: '#e9dcff', alinear: 'center' }).setOrigin(0.5, 0);
    texto(this, ANCHO / 2, 24, 'La asistencia hace el juego más cómodo.\nÚsala sin culpa: lo importante es la historia.', { color: COLOR.textoSuave, alinear: 'center' }).setOrigin(0.5, 0);

    const ciclo = (lista: number[], actual: number, dir: number) => lista[(lista.indexOf(actual) + dir + lista.length) % lista.length];
    const guardar = () => Guardado.guardarAsistencia(this.a);
    this.opciones = [
      { etiqueta: () => (this.desde === 'Juego' ? 'Continuar' : 'Volver'), elegir: () => this.cerrar() },
      {
        etiqueta: () => `Velocidad del juego:  < ${Math.round(this.a.velocidad * 100)}% >`,
        cambiar: (d) => { this.a.velocidad = ciclo(VELOCIDADES, this.a.velocidad, d); guardar(); },
      },
      {
        etiqueta: () => `Prestar atención sin ir más lento:  < ${this.a.atencionSinFrenar ? 'Sí' : 'No'} >`,
        cambiar: () => { this.a.atencionSinFrenar = !this.a.atencionSinFrenar; guardar(); },
      },
      {
        etiqueta: () => `Botón de atención:  < ${this.a.atencionAlternar ? 'Pulsar para activar/desactivar' : 'Mantener'} >`,
        cambiar: () => { this.a.atencionAlternar = !this.a.atencionAlternar; guardar(); },
      },
      {
        etiqueta: () => `Persecución:  < ${this.a.persecucion === 1 ? 'Normal' : this.a.persecucion > 0 ? 'Lenta' : 'Desactivada'} >`,
        cambiar: (d) => { this.a.persecucion = ciclo(PERSECUCION, this.a.persecucion, d); guardar(); },
      },
    ];
    if (this.desde === 'Juego') {
      this.opciones.push(
        { etiqueta: () => 'Reiniciar sala', elegir: () => { this.scene.stop(); this.scene.get('Juego').scene.restart(); } },
        { etiqueta: () => 'Volver al título', elegir: () => { this.scene.stop('Juego'); this.scene.start('Titulo'); } },
      );
      const p = Guardado.partida();
      const principales = p?.fragmentos.filter((f) => f.endsWith('-principal')).length ?? 0;
      const opcionales = (p?.fragmentos.length ?? 0) - principales;
      texto(this, ANCHO / 2, 138, `Fragmentos de memoria: ${principales} ${principales === 1 ? "principal" : "principales"} · ${opcionales} ${opcionales === 1 ? "opcional" : "opcionales"}`, { color: '#ff8a94', alinear: 'center' }).setOrigin(0.5, 0);
    }
    texto(this, ANCHO / 2, 152, 'FLECHAS mover · ESPACIO saltar · SHIFT atención\nESC pausa · Mando: stick, A, gatillos, Start', { color: COLOR.textoSuave, alinear: 'center' }).setOrigin(0.5, 0);
    this.textos = this.opciones.map((_, i) => texto(this, 24, 50 + i * 12, ''));
    this.pintar();
  }

  private pintar() {
    this.textos.forEach((t, i) => {
      const activa = i === this.sel;
      t.setText(`${activa ? '› ' : '  '}${this.opciones[i].etiqueta()}`).setColor(activa ? '#ffffff' : COLOR.textoSuave);
    });
  }

  update() {
    this.c.actualizar();
    if (this.c.pulsado('pausa')) { this.cerrar(); return; }
    const n = this.opciones.length;
    if (this.c.pulsado('abajo')) { this.sel = (this.sel + 1) % n; Sonido.tocar('menu'); }
    if (this.c.pulsado('arriba')) { this.sel = (this.sel - 1 + n) % n; Sonido.tocar('menu'); }
    const op = this.opciones[this.sel];
    if (op.cambiar && (this.c.pulsado('izquierda') || this.c.pulsado('derecha') || this.c.pulsado('confirmar'))) {
      op.cambiar(this.c.pulsado('izquierda') ? -1 : 1);
      Sonido.tocar('menu');
    } else if (op.elegir && this.c.pulsado('confirmar')) {
      Sonido.tocar('menu');
      op.elegir();
      return;
    }
    this.pintar();
  }

  private cerrar() {
    this.scene.stop();
    this.scene.resume(this.desde);
  }
}
