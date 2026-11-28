import Phaser from 'phaser';
import { MOVIMIENTO as M } from '../config';
import { ORIGEN_PIES } from '../systems/PixelArt';
import type { Controles } from '../systems/Controles';

export type EventoLeo =
  | { tipo: 'salto' }
  | { tipo: 'aterrizar'; fuerza: number }
  | { tipo: 'paso' }
  | { tipo: 'derrape' }
  | { tipo: 'borde' };

/**
 * Leo: correr, salto variable, coyote time, jump buffer y ayuda en los bordes.
 * La física usa un sprite invisible; lo que se ve es `visual`, que puede estirarse y
 * aplastarse (squash & stretch) sin cambiar la caja de colisión.
 */
export class Leo extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;
  mira = 1; // 1 derecha, -1 izquierda
  atento = false;
  bloqueado = false;
  /** Empuje horizontal externo (anuncios que lo jalan). px/s */
  empuje = 0;
  /** Sentado (por ejemplo, en la banca del parque). */
  sentado = false;

  private visual: Phaser.GameObjects.Sprite;
  private brilloBotas: Phaser.GameObjects.Image;
  private nivelBotas = 0;
  private vxMov = 0;
  private ultimoSuelo = -1e9;
  private ultimoPulsoSalto = -1e9;
  private saltando = false;
  private enSueloAntes = true;
  private vyAnterior = 0;
  // animación
  private escX = 1;
  private escY = 1;
  private fase = 0;
  private respiro = 0;
  private aterrizandoMs = 0;
  private derrapando = false;
  private pose = 'quieto1';

  constructor(scene: Phaser.Scene, x: number, y: number, private solidoEn: (x: number, y: number) => boolean) {
    super(scene, x, y, 'leo-telefono-quieto1');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, ORIGEN_PIES).setVisible(false);
    this.body.setSize(6, 14).setOffset(2, 4);
    this.body.setMaxVelocity(400, M.caidaMaxima);
    this.body.setCollideWorldBounds(true);

    this.visual = scene.add.sprite(x, y, 'leo-telefono-quieto1').setOrigin(0.5, ORIGEN_PIES).setDepth(31);
    this.brilloBotas = scene.add.image(x, y, 'brillo').setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xff5a66).setAlpha(0).setScale(0.35).setDepth(32);
    // El dibujo se coloca DESPUÉS de que la física mueve a Leo: así no tiembla respecto a la cámara.
    scene.events.on(Phaser.Scenes.Events.POST_UPDATE, this.sincronizarVisual, this);
  }

  /** Cuántos fragmentos principales tiene: las botas brillan más. */
  iluminarBotas(n: number) {
    this.nivelBotas = n;
    this.escX = 1.25; this.escY = 0.8;
  }

  colocar(x: number, y: number) {
    this.setPosition(x, y);
    this.body.reset(x, y);
    Object.assign(this, { vxMov: 0, empuje: 0, saltando: false, ultimoSuelo: -1e9, ultimoPulsoSalto: -1e9, vyAnterior: 0 });
    // pequeño "aparecer": estirado hacia arriba
    this.escX = 0.6; this.escY = 1.5;
  }

  enSuelo() { return this.body.blocked.down || this.body.touching.down; }

  /** Clave de la textura que se está mostrando (para reflejos en espejos). */
  get textura() { return this.visual.texture.key; }

  /** Golpe de una burbuja de notificación: lo aparta sin hacerle daño. */
  empujar(vx: number, vy: number) {
    this.vxMov = vx;
    this.body.setVelocity(vx, vy);
    this.saltando = false;
    this.escX = 1.2; this.escY = 0.85;
  }

  actualizar(c: Controles, reloj: number, dt: number, velocidadAtento: number): EventoLeo[] {
    const eventos: EventoLeo[] = [];
    const b = this.body;
    const suelo = this.enSuelo();
    if (suelo) this.ultimoSuelo = reloj;
    if (suelo && !this.enSueloAntes) {
      const fuerza = Phaser.Math.Clamp(this.vyAnterior / M.caidaMaxima, 0.25, 1);
      eventos.push({ tipo: 'aterrizar', fuerza });
      this.saltando = false;
      this.escX = 1 + 0.32 * fuerza;
      this.escY = 1 - 0.26 * fuerza;
      this.aterrizandoMs = 60 + 60 * fuerza;
    }
    this.enSueloAntes = suelo;

    // --- Movimiento horizontal: aceleración, frenado y giro rápido ---
    const eje = this.bloqueado ? 0 : c.eje();
    if (eje !== 0) this.mira = eje;
    const max = this.atento ? velocidadAtento : M.velocidad;
    const objetivo = eje * max;
    const girando = eje !== 0 && Math.sign(this.vxMov) === -eje && Math.abs(this.vxMov) > 20;
    let acel: number;
    if (suelo) acel = girando ? M.giroSuelo : eje !== 0 ? M.aceleracionSuelo : M.frenadoSuelo;
    else acel = eje !== 0 ? M.aceleracionAire : M.frenadoAire;
    this.vxMov = acercar(this.vxMov, objetivo, acel * dt);
    b.setVelocityX(this.vxMov + this.empuje);

    // derrape al cambiar de dirección corriendo
    const derrape = suelo && girando && Math.abs(this.vxMov) > 45;
    if (derrape && !this.derrapando) eventos.push({ tipo: 'derrape' });
    this.derrapando = derrape;

    // --- Salto: buffer + coyote time ---
    if (!this.bloqueado && c.pulsado('saltar')) this.ultimoPulsoSalto = reloj;
    const puedeSaltar = reloj - this.ultimoSuelo <= M.coyoteMs;
    if (!this.bloqueado && reloj - this.ultimoPulsoSalto <= M.bufferSaltoMs && puedeSaltar && !this.saltando) {
      b.setVelocityY(-M.saltoVelocidad);
      this.saltando = true;
      this.ultimoSuelo = -1e9;
      this.ultimoPulsoSalto = -1e9;
      this.escX = 0.76; this.escY = 1.26; // estirarse al despegar
      this.aterrizandoMs = 0;
      eventos.push({ tipo: 'salto' });
    }
    // salto variable: soltar el botón corta la subida
    const vy = b.velocity.y;
    if (this.saltando && vy < 0 && !c.mantenido('saltar')) {
      b.setVelocityY(vy * M.cortarSalto);
      this.saltando = false;
    }
    // gravedad: flota en el punto más alto si mantiene el botón; cae un poco más rápido después
    const apice = Math.abs(vy) < M.umbralApice && c.mantenido('saltar') && !suelo;
    if (apice) b.setGravityY(-M.gravedad * (1 - M.flotarApice));
    else if (vy > 0 && !suelo) b.setGravityY(M.gravedad * (M.gravedadCaida - 1));
    else b.setGravityY(0);

    // --- Ayuda en bordes: si los pies quedan apenas por debajo de un borde, sube a Leo ---
    if (!suelo && eje !== 0 && vy > -90 && (eje > 0 ? b.blocked.right : b.blocked.left)) {
      const fx = eje > 0 ? b.right + 1 : b.left - 1;
      const topeTile = Math.floor((b.bottom - 1) / 8) * 8;
      const subir = b.bottom - topeTile;
      if (subir > 0 && subir <= M.ayudaBorde && this.solidoEn(fx, b.bottom - 1) && !this.solidoEn(fx, topeTile - 1) && !this.solidoEn(fx, topeTile - 14)) {
        b.reset(this.x + eje * 2, this.y - subir);
        b.setVelocity(this.vxMov, Math.min(vy, 0));
        eventos.push({ tipo: 'borde' });
      }
    }

    this.vyAnterior = b.velocity.y;
    this.animar(suelo, dt, eventos);
    return eventos;
  }

  private animar(suelo: boolean, dt: number, eventos: EventoLeo[]) {
    const vx = this.body.velocity.x, vy = this.body.velocity.y;
    this.aterrizandoMs = Math.max(0, this.aterrizandoMs - dt * 1000);
    let pose: string;
    if (!suelo) {
      pose = vy < -70 ? 'sube' : vy < 70 ? 'apice' : 'cae';
      this.fase = 0;
    } else if (this.aterrizandoMs > 0 || this.sentado) {
      pose = 'aterriza';
    } else if (this.derrapando) {
      pose = 'derrape';
    } else if (Math.abs(vx) > 8) {
      const antes = Math.floor(this.fase * 4) % 4;
      this.fase += (Math.abs(vx) * dt) / 30; // un ciclo cada 30 px recorridos
      const cuadro = Math.floor(this.fase * 4) % 4;
      if (cuadro !== antes && (cuadro === 0 || cuadro === 2)) eventos.push({ tipo: 'paso' });
      pose = `correr${cuadro + 1}`;
    } else {
      this.fase = 0;
      this.respiro += dt;
      pose = this.respiro % 1.1 < 0.6 ? 'quieto1' : 'quieto2';
    }
    this.pose = pose;
    // el estiramiento vuelve suavemente a la normalidad
    const k = Math.min(1, dt * 14);
    this.escX += (1 - this.escX) * k;
    this.escY += (1 - this.escY) * k;
  }

  private sincronizarVisual() {
    if (!this.visual.active) return;
    const clave = `leo-${this.atento ? 'atento' : 'telefono'}-${this.pose}`;
    if (this.visual.texture.key !== clave) this.visual.setTexture(clave);
    this.visual.setPosition(Math.round(this.x), Math.round(this.y))
      .setFlipX(this.mira < 0)
      .setScale(this.escX, this.escY);
    const pulso = 0.75 + Math.sin(this.scene.time.now / 300) * 0.25;
    this.brilloBotas.setPosition(this.visual.x, this.visual.y - 2)
      .setAlpha(this.nivelBotas > 0 ? Math.min(0.9, 0.35 + this.nivelBotas * 0.25) * pulso : 0);
  }

  destroy(fromScene?: boolean) {
    this.scene?.events.off(Phaser.Scenes.Events.POST_UPDATE, this.sincronizarVisual, this);
    this.visual?.destroy();
    this.brilloBotas?.destroy();
    super.destroy(fromScene);
  }
}

function acercar(v: number, objetivo: number, paso: number) {
  if (v < objetivo) return Math.min(v + paso, objetivo);
  return Math.max(v - paso, objetivo);
}
