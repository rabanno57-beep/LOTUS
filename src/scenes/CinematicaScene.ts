import Phaser from 'phaser';
import { ANCHO, ALTO } from '../config';
import { Controles } from '../systems/Controles';
import { Sonido } from '../systems/Sonido';
import { texto, type TextoPixel } from '../systems/Texto';
import { paginar } from '../systems/FuentePixel';
import { COLOR } from '../systems/Paleta';
import { NOMBRES, dibujarMarco } from '../systems/Caja';
import { Pincel } from '../arte/Pincel';
import { dibujarEscenario, ANCHO_CINE, VENTANA, ALTO_VENTANA } from '../arte/Escenarios';
import { PERSONAJES, dibujarFigura, type Emocion, type Pose } from '../arte/Personajes';

interface Figura {
  id: string; pose?: Pose; x: number; y: number; espejo?: boolean; emocion?: Emocion; escala?: number; botas?: boolean;
  /** Desplazamiento horizontal durante la toma (camina). */
  mover?: number;
}
interface Toma {
  fondo: string;
  texto?: string;
  quien?: string;
  emocion?: Emocion;
  rotulo?: string;
  ms?: number;
  pan?: [number, number];
  efectos?: string[];
  figuras?: Figura[];
  chat?: { de: string; texto: string }[];
}



// Distribución de la pantalla: franja superior, imagen y panel de texto.
const IMG_Y = 8;
const PANEL_Y = IMG_Y + ALTO_VENTANA; // 132
export { NOMBRES };
const MARGEN_X = (ANCHO_CINE - ANCHO) / 2;

type FiguraViva = { f: Figura; img: Phaser.GameObjects.Image; clave: string; parpadeo: number; paso: number };

/**
 * Reproduce una cinemática (lista de tomas ilustradas) y luego llama a `alFin`.
 * Las tomas que comparten escenario fluyen sin cortes: los personajes se quedan, cambian de gesto,
 * caminan y parpadean. Al cambiar de escenario hay un fundido.
 */
export class CinematicaScene extends Phaser.Scene {
  private tomas: Toma[] = [];
  private alFin?: () => void;
  private i = 0;
  private c!: Controles;
  private capa!: Phaser.GameObjects.Container;
  private fondoImg?: Phaser.GameObjects.Image;
  private fondoActual = '';
  private figuras = new Map<string, FiguraViva>();
  private ui!: Phaser.GameObjects.Container;
  private efectos: Phaser.GameObjects.GameObject[] = [];
  private cuerpo?: TextoPixel;
  private paginas: string[] = [];
  private pagina = 0;
  private visibles = 0;
  private acum = 0;
  private espera = 0;
  private escMs = 0;
  private aviso!: TextoPixel;
  private flecha!: Phaser.GameObjects.Triangle;
  private cambiando = false;
  private sobreJuego = false;
  private hablante?: string;

  constructor() { super('Cinematica'); }

  init(datos: { id: string; alFin?: () => void; sobreJuego?: boolean }) {
    const todas = this.cache.json.get('cinematicas') as Record<string, Toma[]>;
    this.tomas = todas?.[datos.id] ?? [];
    this.alFin = datos.alFin;
    this.sobreJuego = !!datos.sobreJuego;
    this.i = 0;
    this.fondoActual = '';
    this.figuras = new Map();
    this.efectos = [];
  }

  create() {
    this.c = new Controles(this);
    this.c.sincronizar();
    this.escMs = this.c.mantenido('pausa') ? -100000 : 0;
    this.cameras.main.setBackgroundColor('#07050d');
    this.capa = this.add.container(0, 0).setDepth(0);
    // franjas de cine y panel de texto
    this.add.rectangle(0, 0, ANCHO, IMG_Y, 0x050308).setOrigin(0).setDepth(40);
    this.add.rectangle(0, PANEL_Y, ANCHO, ALTO - PANEL_Y, 0x07050d).setOrigin(0).setDepth(40);
    this.add.rectangle(0, PANEL_Y, ANCHO, 1, 0x2a2040).setOrigin(0).setDepth(41);
    this.ui = this.add.container(0, 0).setDepth(50);
    this.flecha = this.add.triangle(ANCHO - 12, ALTO - 8, 0, 0, 6, 0, 3, 4, 0xe9dcff).setOrigin(0).setDepth(60).setVisible(false);
    this.aviso = texto(this, ANCHO - 3, 0, 'Mantén ESC para saltar', { color: COLOR.textoSuave, borde: false }).setOrigin(1, 0).setDepth(60).setAlpha(0);
    if (!this.tomas.length) { this.terminar(); return; }
    this.cameras.main.fadeIn(300, 7, 5, 13);
    this.mostrar(true);
  }

  // ---------------------------------------------------------------- texturas
  private texEscenario(id: string) {
    const clave = `cine-${id}`;
    if (!this.textures.exists(clave)) dibujarEscenario(id).aTextura(this, clave);
    return clave;
  }

  private texFigura(f: Figura, pose: Pose, parpadeo = false) {
    const clave = `fig-${f.id}-${pose}-${f.emocion ?? 'normal'}-${f.botas ? 'b' : ''}${parpadeo ? '-p' : ''}`;
    if (this.textures.exists(clave)) return clave;
    if (f.id === 'algoritmo') { figuraAlgoritmo().aTextura(this, clave); return clave; }
    const base = PERSONAJES[f.id] ?? PERSONAJES.leo;
    const d = f.botas ? { ...base, calzado: 0xff2b3d } : base;
    dibujarFigura(d, pose, f.emocion ?? 'normal', parpadeo).aTextura(this, clave);
    return clave;
  }

  // ---------------------------------------------------------------- tomas
  private mostrar(primera = false) {
    const t = this.tomas[this.i];
    const mismoFondo = !primera && t.fondo === this.fondoActual;
    this.ui.removeAll(true);
    this.efectos.forEach((e) => e.destroy());
    this.efectos = [];
    this.cuerpo = undefined;
    this.flecha.setVisible(false);
    this.hablante = t.quien && t.quien !== 'narrador' ? t.quien : undefined;

    const oy = IMG_Y - (VENTANA[t.fondo] ?? 40);
    if (!mismoFondo) {
      // escenario nuevo
      this.capa.removeAll(true);
      this.figuras.clear();
      this.fondoImg = this.add.image(0, 0, this.texEscenario(t.fondo)).setOrigin(0);
      this.capa.add(this.fondoImg);
      this.capa.setPosition(-MARGEN_X, oy);
      this.fondoActual = t.fondo;
    }
    this.ponerFiguras(t, !mismoFondo);

    const largo = (t.texto?.length ?? 0) + (t.rotulo?.length ?? 0) * 0.6;
    const duracion = t.ms ?? Math.max(2600, largo * 40 + 1800);
    if (t.pan) {
      this.tweens.killTweensOf(this.capa);
      this.tweens.add({ targets: this.capa, x: -MARGEN_X + t.pan[0], y: oy + t.pan[1], duration: duracion + 800, ease: 'Sine.easeInOut' });
    }
    if (t.chat) this.dibujarChat(t.chat, oy);
    for (const e of t.efectos ?? []) this.efecto(e, t, duracion);
    if (t.rotulo) this.rotulo(t.rotulo, !!t.texto);
    this.espera = t.texto ? 0 : duracion;
    if (t.texto) {
      if (this.hablante) this.cajaDialogo(t);
      else this.narracion(t.texto);
    }
    this.cambiando = false;
  }

  /** Coloca o actualiza los personajes: los que siguen en escena no se recrean. */
  private ponerFiguras(t: Toma, nuevo: boolean) {
    if (!nuevo && t.figuras === undefined && !t.rotulo) return; // mismo escenario y sin cambios: siguen en escena
    const ids = new Set((t.figuras ?? []).map((f) => f.id));
    for (const [id, v] of this.figuras) {
      if (!ids.has(id)) { this.figuras.delete(id); this.tweens.add({ targets: v.img, alpha: 0, duration: 250, onComplete: () => v.img.destroy() }); }
    }
    for (const f of t.figuras ?? []) {
      const escala = f.escala ?? 2;
      const clave = this.texFigura(f, f.pose ?? 'pie');
      const viva = this.figuras.get(f.id);
      if (viva) {
        viva.f = f;
        viva.clave = clave;
        viva.img.setTexture(clave).setFlipX(!!f.espejo).setScale(escala);
        if (viva.img.x !== f.x || viva.img.y !== f.y) this.tweens.add({ targets: viva.img, x: f.x, y: f.y, duration: 500, ease: 'Sine.easeInOut' });
      } else {
        const img = this.add.image(f.x, f.y, clave).setOrigin(0.5, 1).setFlipX(!!f.espejo).setScale(escala);
        this.capa.add(img);
        if (!nuevo) {
          // entra con un pequeño deslizamiento
          img.setAlpha(0).setX(f.x + (f.espejo ? 12 : -12));
          this.tweens.add({ targets: img, alpha: 1, x: f.x, duration: 400, ease: 'Quad.easeOut' });
        }
        this.figuras.set(f.id, { f, img, clave, parpadeo: 1500 + Math.random() * 2500, paso: 0 });
      }
      if (f.mover) {
        const v = this.figuras.get(f.id)!;
        this.tweens.add({ targets: v.img, x: f.x + f.mover, duration: 3200, ease: 'Linear' });
      }
    }
  }

  private narracion(contenido: string) {
    this.paginas = paginar(contenido, ANCHO - 24, 3);
    this.pagina = 0;
    this.cuerpo = texto(this, 12, PANEL_Y + 4, '', { color: '#efe6ff', borde: false });
    this.visibles = 0; this.acum = 0;
    this.ui.add(this.cuerpo);
  }

  private cajaDialogo(t: Toma) {
    const quien = t.quien!;
    const info = NOMBRES[quien] ?? NOMBRES.narrador;
    const derecha = !['leo', 'leoNino'].includes(quien);
    const clave = `retrato-${quien}-${t.emocion ?? 'normal'}`;
    const conRetrato = this.textures.exists(clave);
    const anchoTexto = ANCHO - (conRetrato ? 92 : 24);
    const xTexto = conRetrato && !derecha ? 80 : 12;
    if (conRetrato) {
      const r = this.add.image(derecha ? ANCHO - 6 : 6, ALTO, clave).setOrigin(derecha ? 1 : 0, 1).setFlipX(derecha);
      r.y = ALTO + 4;
      this.tweens.add({ targets: r, y: ALTO, duration: 160, ease: 'Back.easeOut' });
      this.ui.add(r);
    }
    // placa con el nombre, apoyada sobre el borde inferior de la imagen
    const nombre = texto(this, 0, PANEL_Y - 11, info.nombre, { color: info.color, borde: false });
    const wPlaca = nombre.width + 10;
    const xPlaca = derecha ? (conRetrato ? ANCHO - 80 - wPlaca : ANCHO - 8 - wPlaca) : xTexto - 2;
    const placa = this.add.graphics();
    dibujarMarco(placa, xPlaca, PANEL_Y - 13, wPlaca, 13, parseInt(info.color.slice(1), 16), 1);
    nombre.setX(xPlaca + 5);
    this.paginas = paginar(t.texto!, anchoTexto, 3);
    this.pagina = 0;
    this.cuerpo = texto(this, xTexto, PANEL_Y + 4, '', { borde: false });
    this.visibles = 0; this.acum = 0;
    this.ui.add([placa, nombre, this.cuerpo]);
  }

  private rotulo(contenido: string, conTexto: boolean) {
    const lineas = contenido.split('\n');
    const grande = Math.max(...lineas.map((l) => l.length)) * 12 <= ANCHO - 24 && lineas.length <= 2;
    const cy = IMG_Y + ALTO_VENTANA / 2 - (conTexto ? 10 : 0);
    const esCapitulo = contenido.startsWith('CAPÍTULO');
    if (esCapitulo) {
      // tarjeta de capítulo: "CAPÍTULO N" pequeño + título grande entre dos líneas
      const [num, ...resto] = lineas;
      const a = texto(this, ANCHO / 2, cy - 22, num, { color: COLOR.textoSuave, alinear: 'center' }).setOrigin(0.5);
      const b = texto(this, ANCHO / 2, cy + 2, resto.join('\n'), { color: '#f4ecff', alinear: 'center', tam: resto.join('').length * 12 > ANCHO - 24 ? 8 : 16 }).setOrigin(0.5);
      const l1 = this.add.rectangle(ANCHO / 2, cy - 12, 0, 1, 0x9b5cff);
      const l2 = this.add.rectangle(ANCHO / 2, cy + 18, 0, 1, 0x9b5cff);
      [a, b].forEach((o) => o.setAlpha(0));
      this.tweens.add({ targets: [a, b], alpha: 1, duration: 700 });
      this.tweens.add({ targets: [l1, l2], width: 150, duration: 900, ease: 'Quad.easeOut' });
      this.ui.add([l1, l2, a, b]);
      return;
    }
    const t = texto(this, ANCHO / 2, cy, contenido, { color: '#f4ecff', alinear: 'center', tam: grande ? 16 : 8 }).setOrigin(0.5).setAlpha(0);
    this.tweens.add({ targets: t, alpha: 1, duration: 800 });
    this.ui.add(t);
  }

  private dibujarChat(chat: { de: string; texto: string }[], oy: number) {
    // pantalla del teléfono en el escenario 'telefono': x 103..241, y 28..180 (coordenadas del escenario)
    let y = Math.round(36 + oy);
    const ox = -MARGEN_X;
    chat.forEach((m, k) => {
      const ancho = 118;
      const t = texto(this, 0, 0, paginar(m.texto, ancho - 6, 6)[0], { color: m.de === 'sistema' ? '#e8e8f4' : '#1a1020', borde: false });
      const w = Math.ceil(t.width) + 8, h = Math.ceil(t.height) + 4;
      const x = Math.round(m.de === 'leo' ? 238 + ox - w : m.de === 'sistema' ? 172 + ox - w / 2 : 106 + ox);
      const color = m.de === 'leo' ? 0xff8a94 : m.de === 'tomas' ? 0xffd35a : 0x2e3454;
      const caja = this.add.graphics();
      caja.fillStyle(color).fillRect(x + 1, y, w - 2, h).fillRect(x, y + 1, w, h - 2);
      caja.setAlpha(0);
      t.setPosition(x + 4, y + 2).setAlpha(0);
      this.ui.add([caja, t]);
      this.tweens.add({ targets: [caja, t], alpha: 1, delay: 300 + k * 900, duration: 220, onStart: () => Sonido.tocar('notificacion', 0) });
      y += h + 5;
    });
  }

  // ---------------------------------------------------------------- efectos
  private efecto(e: string, t: Toma, duracion: number) {
    const reg = <T extends Phaser.GameObjects.GameObject>(o: T) => { this.efectos.push(o); return o; };
    const img = { y: IMG_Y, h: ALTO_VENTANA };
    switch (e) {
      case 'lluvia':
        reg(this.add.particles(0, 0, 'gota', {
          x: { min: -20, max: ANCHO + 40 }, y: img.y - 6, speedY: { min: 260, max: 330 }, speedX: -50, lifespan: 520,
          frequency: 5, alpha: { start: 0.75, end: 0.3 },
        }).setDepth(20));
        reg(this.add.particles(0, 0, 'gota', {
          x: { min: -20, max: ANCHO + 40 }, y: img.y - 6, speedY: { min: 380, max: 420 }, speedX: -70, lifespan: 360,
          frequency: 14, scale: 2, alpha: { start: 0.35, end: 0.1 },
        }).setDepth(21));
        reg(this.add.rectangle(0, img.y, ANCHO, img.h, 0x1a2440, 0.16).setOrigin(0).setDepth(19));
        break;
      case 'brillo':
        reg(this.add.particles(ANCHO / 2, img.y + img.h * 0.65, 'pixel', {
          x: { min: -70, max: 70 }, y: { min: -40, max: 20 }, lifespan: 1000, frequency: 60, scale: { start: 1, end: 0 },
          tint: [0xffe8a0, 0xffffff, 0xff8a94], alpha: { start: 1, end: 0 }, speedY: { min: -10, max: -2 },
        }).setDepth(22));
        break;
      case 'brillo-botas': {
        const fig = t.figuras?.[0];
        if (!fig) break;
        const v = this.figuras.get(fig.id);
        const x = (v?.img.x ?? fig.x) + this.capa.x, y = fig.y + this.capa.y - 3;
        const b = reg(this.add.image(x, y, 'brillo').setBlendMode(Phaser.BlendModes.ADD).setTint(0xff4a5a).setScale(1).setDepth(22));
        this.tweens.add({ targets: b, alpha: { from: 0.35, to: 1 }, scale: { from: 0.8, to: 1.1 }, duration: 800, yoyo: true, repeat: -1 });
        reg(this.add.particles(x, y, 'pixel', { x: { min: -10, max: 10 }, speedY: { min: -18, max: -6 }, lifespan: 900, frequency: 120, tint: [0xff6b78, 0xffffff], scale: { start: 1, end: 0 } }).setDepth(23));
        break;
      }
      case 'pantallas':
      case 'pantallas-cuarto': {
        const luz = reg(this.add.rectangle(0, img.y, ANCHO, img.h, e === 'pantallas' ? 0xc46bff : 0x5ff2ff, 0.08).setOrigin(0).setDepth(19).setBlendMode(Phaser.BlendModes.ADD));
        this.tweens.add({ targets: luz, alpha: { from: 0.03, to: 0.15 }, duration: 160, yoyo: true, repeat: -1, repeatDelay: 300 });
        break;
      }
      case 'notificaciones':
        reg(this.add.particles(0, PANEL_Y + 6, 'notificacion', {
          x: { min: 0, max: ANCHO }, speedY: { min: -70, max: -30 }, speedX: { min: -10, max: 10 }, lifespan: 2600, frequency: 60,
          scale: { min: 0.8, max: 1.6 }, alpha: { start: 1, end: 0.2 },
        }).setDepth(21));
        break;
      case 'luz':
        reg(this.add.rectangle(0, img.y, ANCHO, img.h, 0xffd8a0, 0.12).setOrigin(0).setDepth(19).setBlendMode(Phaser.BlendModes.ADD));
        reg(this.add.particles(0, PANEL_Y, 'pixel', {
          x: { min: 0, max: ANCHO }, speedY: { min: -14, max: -5 }, lifespan: 5000, frequency: 90, tint: [0xffe8a0, 0xffffff],
          alpha: { start: 0.9, end: 0 }, scale: { min: 0.5, max: 1 },
        }).setDepth(21));
        break;
      case 'recuerdo':
        reg(this.add.rectangle(0, img.y, ANCHO, img.h, 0xffe2b0, 0.14).setOrigin(0).setDepth(19));
        reg(this.add.image(ANCHO / 2, img.y + img.h / 2, 'vineta').setDepth(19).setDisplaySize(ANCHO, img.h));
        break;
      case 'temblor': this.cameras.main.shake(500, 0.006); break;
      case 'vibrar': this.time.addEvent({ delay: 500, repeat: 3, callback: () => { this.cameras.main.shake(140, 0.004); Sonido.tocar('notificacion', 0); } }); break;
      case 'pantalla-video':
        reg(this.add.rectangle(ANCHO / 2, img.y + img.h / 2, ANCHO - 70, img.h - 16).setStrokeStyle(6, 0x0c0c12).setDepth(22));
        reg(this.add.rectangle(ANCHO / 2, img.y + img.h - 14, ANCHO - 90, 2, 0xffffff, 0.5).setDepth(23));
        break;
      case 'cuenta': {
        const n = texto(this, ANCHO / 2, img.y + img.h / 2 - 6, '', { color: '#ffffff', alinear: 'center', tam: 32 }).setOrigin(0.5).setDepth(30);
        reg(n);
        for (let k = 0; k < 10; k++) {
          this.time.delayedCall(500 + k * 480, () => {
            n.setText(String(10 - k)).setScale(1.3);
            this.tweens.add({ targets: n, scale: 1, duration: 200 });
            Sonido.tocar('blip', 0);
            this.cameras.main.shake(80, 0.002 + k * 0.0006);
          });
        }
        break;
      }
      case 'blanco':
        this.time.delayedCall(Math.max(0, duracion - 900), () => { this.cameras.main.flash(900, 255, 255, 255); Sonido.tocar('reaparecer'); });
        break;
      case 'apagar': {
        const arriba = reg(this.add.rectangle(0, img.y, ANCHO, 0, 0x000000).setOrigin(0).setDepth(38));
        const abajo = reg(this.add.rectangle(0, PANEL_Y, ANCHO, 0, 0x000000).setOrigin(0, 1).setDepth(38));
        this.tweens.add({ targets: [arriba, abajo], height: img.h / 2, delay: Math.max(0, duracion - 1300), duration: 500, ease: 'Quad.easeIn' });
        break;
      }
      case 'romper':
        this.cameras.main.flash(300, 255, 255, 255);
        reg(this.add.particles(ANCHO / 2, img.y + img.h / 2, 'pixel', {
          speed: { min: 40, max: 160 }, lifespan: 1200, emitting: false, scale: { start: 2, end: 0 }, tint: [0xbfe4ff, 0xffffff, 0xffe8a0],
        }).setDepth(25)).explode(60);
        Sonido.tocar('caer');
        break;
      case 'bloques':
        reg(this.add.particles(0, img.y, 'pixel', {
          x: { min: 100, max: 220 }, speedY: { min: 40, max: 80 }, lifespan: 1800, frequency: 160, scale: 3, gravityY: 60,
          tint: [0xff5a5a, 0x5aa0ff, 0xffe45c, 0x6fd27a],
        }).setDepth(18));
        break;
    }
  }

  // ---------------------------------------------------------------- ciclo
  update(_t: number, delta: number) {
    this.c.actualizar();
    // ESC mantenido: saltar toda la cinemática
    if (this.c.mantenido('pausa')) {
      this.escMs += delta;
      this.aviso.setAlpha(1);
      if (this.escMs > 800) { this.terminar(); return; }
    } else { this.escMs = 0; this.aviso.setAlpha(Math.max(0, this.aviso.alpha - delta / 1500)); }
    this.animarFiguras(delta);
    if (this.cambiando) return;

    let completo = true;
    if (this.cuerpo) {
      const pag = this.paginas[this.pagina];
      completo = this.visibles >= pag.length;
      if (!completo) {
        this.acum += delta;
        while (this.acum >= 24 && this.visibles < pag.length) {
          this.acum -= 24;
          this.visibles++;
          const ch = pag[this.visibles - 1];
          if (this.visibles % 3 === 0 && /\S/.test(ch) && this.hablante) Sonido.tocar(this.hablante === 'leo' || this.hablante === 'leoNino' ? 'blip' : 'blip_mia', 0);
          if ('.,?!;:'.includes(ch)) this.acum -= ch === ',' ? 70 : 160;
        }
        this.cuerpo.setText(pag.slice(0, this.visibles));
        if (this.visibles >= pag.length) this.espera = Math.max(1600, pag.length * 38);
      }
      this.flecha.setVisible(completo && Math.floor(this.time.now / 350) % 2 === 0);
    }
    const pulsa = this.c.pulsado('confirmar') || this.c.pulsado('saltar');
    if (!completo && pulsa && this.cuerpo) {
      this.visibles = this.paginas[this.pagina].length;
      this.cuerpo.setText(this.paginas[this.pagina]);
      this.espera = Math.max(1600, this.visibles * 38);
      return;
    }
    if (completo) this.espera -= delta;
    if (completo && (pulsa || this.espera <= 0)) {
      if (this.cuerpo && this.pagina < this.paginas.length - 1) {
        this.pagina++;
        this.visibles = 0; this.acum = 0;
        this.cuerpo.setText('');
        Sonido.tocar('menu');
        return;
      }
      this.siguiente();
    }
  }

  /** Parpadeo, rebote al hablar y pasos al caminar. */
  private animarFiguras(delta: number) {
    for (const [id, v] of this.figuras) {
      if (v.f.id === 'algoritmo') { v.img.setAlpha(0.9 + Math.sin(this.time.now / 120) * 0.1); continue; }
      v.parpadeo -= delta;
      let clave = v.clave;
      if (v.parpadeo < 0) {
        clave = this.texFigura(v.f, v.f.pose ?? 'pie', true);
        if (v.parpadeo < -130) v.parpadeo = 2200 + Math.random() * 2600;
      }
      if (v.f.mover) {
        v.paso += delta;
        clave = this.texFigura(v.f, Math.floor(v.paso / 220) % 2 ? 'caminar' : 'pie', v.parpadeo < 0);
      }
      if (v.img.texture.key !== clave) v.img.setTexture(clave);
      const habla = this.hablante && (this.hablante === id || (this.hablante === 'leo' && id === 'leoNino') || (this.hablante === 'leoNino' && id === 'leo'));
      const escribiendo = this.cuerpo && this.visibles < (this.paginas[this.pagina]?.length ?? 0);
      const base = v.f.escala ?? 2;
      v.img.setScale(base, base * (habla && escribiendo ? 1 + Math.abs(Math.sin(this.time.now / 90)) * 0.025 : 1 + Math.sin(this.time.now / 700 + v.f.x) * 0.012));
    }
  }

  private siguiente() {
    this.cambiando = true;
    const sig = this.tomas[this.i + 1];
    if (!sig) {
      this.cameras.main.fadeOut(450, 7, 5, 13);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.terminar());
      return;
    }
    if (sig.fondo === this.fondoActual) {
      // mismo escenario: transición suave del texto, sin fundido a negro
      this.tweens.add({
        targets: this.ui.list, alpha: 0, duration: 140,
        onComplete: () => { this.i++; this.mostrar(); },
      });
      return;
    }
    this.cameras.main.fadeOut(320, 7, 5, 13);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.i++;
      this.mostrar();
      this.cameras.main.fadeIn(360, 7, 5, 13);
    });
  }

  private terminar() {
    if (!this.scene.isActive()) return;
    const fin = this.alFin;
    this.alFin = undefined;
    this.scene.stop();
    if (this.sobreJuego) this.scene.resume('Juego');
    fin?.();
  }
}

/** El Algoritmo en las cinemáticas: alto, delgado, cubierto de luces, con un rostro-pantalla. */
function figuraAlgoritmo() {
  const p = new Pincel(48, 96);
  p.poligono([[16, 95], [18, 40], [24, 30], [30, 40], [32, 95]], 0x07040d);
  p.poligono([[18, 42], [8, 60], [10, 78], [14, 60]], 0x07040d).poligono([[30, 42], [40, 60], [38, 78], [34, 60]], 0x07040d);
  p.elipse(24, 20, 10, 12, 0x07040d).elipse(24, 20, 7, 9, 0x16102a);
  for (let i = 0; i < 12; i++) p.rect(19 + ((i * 5) % 10), 13 + ((i * 7) % 14), 2, 1, i % 3 ? 0xffffff : 0xc46bff);
  for (let i = 0; i < 40; i++) p.punto(16 + ((i * 7) % 16), 34 + ((i * 11) % 60), [0xc46bff, 0x5ff2ff, 0xff5ad9][i % 3]);
  p.contorno(0x5a2a8a);
  return p;
}
