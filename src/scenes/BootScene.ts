import Phaser from 'phaser';
import { crearTexturas } from '../systems/PixelArt';
import { Sonido } from '../systems/Sonido';
import { registrarFuentes } from '../systems/FuentePixel';
import { Guardado } from '../systems/Guardado';
import { irACapitulo } from '../systems/Flujo';

/** Carga lo común a todo el juego y crea las texturas temporales. */
export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    this.load.json('sfx', 'assets/sfx/efectos.json');
    this.load.json('cinematicas', 'assets/cinematicas/es.json');
  }

  create() {
    crearTexturas(this);
    registrarFuentes(this);
    Sonido.configurar(this.cache.json.get('sfx') ?? {});
    const params = new URLSearchParams(location.search);
    const cine = params.get('cine');
    if (import.meta.env.DEV && cine) { this.scene.start('Cinematica', { id: cine, alFin: () => this.scene.start('Titulo') }); return; }
    const cap = params.get('cap');
    if (import.meta.env.DEV && cap) {
      // Atajo de desarrollo: ?cap=laberinto&sala=sala2 abre esa sala con una partida en ese capítulo.
      const p = Guardado.partida() ?? Guardado.nueva();
      irACapitulo(this, p, cap, params.get('sala') ?? undefined);
      return;
    }
    this.scene.start('Presenta');
  }
}
