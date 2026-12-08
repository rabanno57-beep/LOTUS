import Phaser from 'phaser';
import { ANCHO, ALTO, MOVIMIENTO, CAMARA } from '../config';
import { capitulo, rutaSala, rutaDialogos, type Capitulo, type TemaFondo } from '../chapters/registry';
import { Controles } from '../systems/Controles';
import { Atencion } from '../systems/Atencion';
import { Guardado, type Asistencia, type Partida } from '../systems/Guardado';
import { Sonido } from '../systems/Sonido';
import { Fondo } from '../systems/Fondo';
import { Burbujas } from '../systems/Burbujas';
import { texto, type TextoPixel } from '../systems/Texto';
import { COLOR } from '../systems/Paleta';
import { claveDialogos, filtrarLineas, type ArchivoDialogos } from '../systems/Dialogos';
import { leerObjetos, num, str, bool, textoProp, propiedadMapa, type ObjetoSala } from '../systems/CargadorDeSalas';
import { avanzar, elegirRama } from '../systems/Flujo';
import { ORIGEN_PIES } from '../systems/PixelArt';
import { Leo } from '../entities/Leo';
import { Mia, type PuntoMia } from '../entities/Mia';
import { Anuncio } from '../entities/Anuncio';
import { PlataformaReal, SueloDesvanece } from '../entities/Plataformas';
import { Ola } from '../entities/Ola';
import { Fragmento } from '../entities/Fragmento';
import { Figura, Robot, Algoritmo, crearFuente, crearAnciano } from '../entities/Decorados';
import { Cambiante, Burbuja, Espejo, Recuerdo, Aviso } from '../entities/Mecanicas';

type Rect = { x: number; y: number; w: number; h: number };
type Disparador = Rect & { tipo: string; id: string; hecho: boolean; o: ObjetoSala };
type Interactivo = Rect & { etiqueta: string; o: ObjetoSala; hecho: boolean; persona?: Phaser.GameObjects.Sprite };

const TEMAS_TRANQUILOS: TemaFondo[] = ['casa', 'calle', 'escuela', 'recuerdos', 'bosque', 'parque', 'blanco'];

/**
 * Escena genérica de juego: carga cualquier sala de cualquier capítulo a partir de su mapa de Tiled.
 * Los objetos del mapa (tipo + propiedades) deciden qué pasa: no hace falta tocar este código para crear salas.
 */
export class GameScene extends Phaser.Scene {
  private cap!: Capitulo;
  private sala!: string;
  private partida!: Partida;
  private asist!: Asistencia;
  private dialogos!: ArchivoDialogos;

  private map!: Phaser.Tilemaps.Tilemap;
  private capaSuelo!: Phaser.Tilemaps.TilemapLayer;
  private capaFalsas?: Phaser.Tilemaps.TilemapLayer;
  private c!: Controles;
  private atencion!: Atencion;
  private burbujas!: Burbujas;
  private fondo!: Fondo;
  private leo!: Leo;
  private mia?: Mia;
  private aviso!: Aviso;
  private anuncios: Anuncio[] = [];
  private reales: PlataformaReal[] = [];
  private suelos: { s: SueloDesvanece; anuncios: Anuncio[] }[] = [];
  private fragmentos: { f: Fragmento; o: ObjetoSala }[] = [];
  private figuras: Figura[] = [];
  private robots: Robot[] = [];
  private disparadores: Disparador[] = [];
  private interactivos: Interactivo[] = [];
  private cambiantes: Cambiante[] = [];
  private burbujasNotif: Burbuja[] = [];
  private espejos: Espejo[] = [];
  private recuerdos: Recuerdo[] = [];
  private objetos: { img: Phaser.GameObjects.Image; o: ObjetoSala; tomado: boolean }[] = [];
  private susurros: { t: TextoPixel; x: number; y: number }[] = [];
  private zonasAtencion: (Rect & { o: ObjetoSala; t: number; hecho: boolean })[] = [];
  private ola?: Ola;
  private algoritmo?: Algoritmo;
  private algoritmoOla?: Algoritmo;
  private puerta?: { zona: Phaser.GameObjects.Zone; g: Phaser.GameObjects.Graphics; r: Rect };

  private ruido!: Phaser.GameObjects.Rectangle;
  private velo!: Phaser.GameObjects.Rectangle;
  private luz!: Phaser.GameObjects.Image;
  private polvo!: Phaser.GameObjects.Particles.ParticleEmitter;
  private chispas!: Phaser.GameObjects.Particles.ParticleEmitter;
  private cargado?: { id: string; img: Phaser.GameObjects.Image };

  private marcas = new Map<string, number>();
  private inicio = { x: 0, y: 0 };
  private reaparicion = { x: 0, y: 0 };
  private reloj = 0;
  private cayoEnSala = false;
  private saliendo = false;
  private calma = false;
  private puertaCerrada = false;
  private enEscena = false; // hay una escena especial (tarjeta, cinemática) en curso
  private offsetCamara = 0;
  private reapariciones = 0;
  private ruidoBase = 0.13;
  // final "Continuar": la sala se repite y se va apagando
  private modoBucle = false;
  private vueltas = 0;
  private apagarMs = 0;
  private pistaBucle?: TextoPixel;
  private veloGris?: Phaser.GameObjects.Rectangle;

  constructor() { super('Juego'); }

  init(datos: { capitulo?: string; sala?: string }) {
    this.cap = capitulo(datos.capitulo ?? 'cap1');
    this.sala = datos.sala ?? this.cap.salas[0];
  }

  preload() {
    const claveMapa = `${this.cap.id}-${this.sala}`;
    if (!this.cache.tilemap.exists(claveMapa)) this.load.tilemapTiledJSON(claveMapa, rutaSala(this.cap.id, this.sala));
    if (!this.textures.exists(`tileset-${this.cap.id}`)) this.load.image(`tileset-${this.cap.id}`, `assets/levels/${this.cap.id}/tileset.png`);
    if (!this.cache.json.exists(claveDialogos(this.cap.id))) this.load.json(claveDialogos(this.cap.id), rutaDialogos(this.cap.id));
  }

  create() {
    // Las propiedades se reinician aquí porque Phaser reutiliza la escena al cambiar de sala.
    Object.assign(this, {
      anuncios: [], reales: [], suelos: [], fragmentos: [], figuras: [], robots: [], disparadores: [], interactivos: [],
      cambiantes: [], burbujasNotif: [], espejos: [], recuerdos: [], objetos: [], susurros: [], zonasAtencion: [],
      ola: undefined, algoritmo: undefined, algoritmoOla: undefined, puerta: undefined, mia: undefined, cargado: undefined,
      marcas: new Map(), reloj: 0, reapariciones: 0, cayoEnSala: false, saliendo: false, calma: false, puertaCerrada: false,
      enEscena: false, offsetCamara: 0, modoBucle: false, vueltas: 0, apagarMs: 0, pistaBucle: undefined, veloGris: undefined,
    });
    this.dialogos = this.cache.json.get(claveDialogos(this.cap.id)) ?? { dialogos: {}, burbujas: {}, robots: [] };
    this.partida = Guardado.partida() ?? Guardado.nueva(this.cap.id, this.sala);
    this.partida.capitulo = this.cap.id;
    this.partida.sala = this.sala;
    Guardado.guardar(this.partida);
    this.asist = Guardado.asistencia();

    this.map = this.make.tilemap({ key: `${this.cap.id}-${this.sala}` });
    const tiles = this.map.addTilesetImage('tileset', `tileset-${this.cap.id}`)!;
    this.capaSuelo = (this.map.createLayer('suelo', tiles, 0, 0) as Phaser.Tilemaps.TilemapLayer).setDepth(20);
    this.capaSuelo.setCollisionByExclusion([-1]);
    if (this.map.getLayer('falsas')) this.capaFalsas = (this.map.createLayer('falsas', tiles, 0, 0) as Phaser.Tilemaps.TilemapLayer).setDepth(20);
    else this.capaFalsas = undefined;
    const W = this.map.widthInPixels, H = this.map.heightInPixels;

    const tema = (propiedadMapa(this.map, 'fondo') as TemaFondo) ?? this.cap.fondo;
    this.modoBucle = propiedadMapa(this.map, 'modo') === 'bucle';
    this.fondo = new Fondo(this, tema, W, this.cap.salas.indexOf(this.sala) + 1);
    this.ruidoBase = TEMAS_TRANQUILOS.includes(tema) ? 0 : 0.13;
    this.ruido = this.add.rectangle(0, 0, ANCHO, ALTO, this.cap.color, this.ruidoBase).setOrigin(0).setScrollFactor(0).setDepth(15);
    this.velo = this.add.rectangle(0, 0, ANCHO, ALTO, 0xff5ad9, 0).setOrigin(0).setScrollFactor(0).setDepth(45);

    this.c = new Controles(this);
    this.atencion = new Atencion();
    this.burbujas = new Burbujas(this);
    this.aviso = new Aviso(this);

    const objetos = leerObjetos(this.map);
    this.crearObjetos(objetos);

    this.leo = new Leo(this, this.inicio.x, this.inicio.y, (x, y) => this.capaSuelo.hasTileAtWorldXY(x, y));
    this.leo.iluminarBotas(this.principales());
    this.luz = this.add.image(0, 0, 'brillo').setBlendMode(Phaser.BlendModes.ADD).setTint(COLOR.real).setScale(2.6).setAlpha(0).setDepth(29);
    this.crearMia(objetos);

    // Colisiones
    this.physics.world.setBounds(0, -200, W, H + 400, true, true, false, false);
    this.physics.add.collider(this.leo, this.capaSuelo);
    const desdeArriba = (top: number) => {
      const b = this.leo.body;
      return b.velocity.y >= 0 && b.prev.y + b.height <= top + 3;
    };
    for (const p of this.reales) this.physics.add.collider(this.leo, p.zona, undefined, () => this.atencion.activo && desdeArriba(p.r.y));
    for (const { s } of this.suelos) this.physics.add.collider(this.leo, s.zona, undefined, () => s.solido);
    for (const k of this.cambiantes) this.physics.add.collider(this.leo, k.zona, undefined, () => k.solido);
    for (const r of this.recuerdos) this.physics.add.collider(this.leo, r.zona, undefined, () => r.activo && desdeArriba(r.r.y));
    for (const b of this.burbujasNotif) {
      if (b.empuja) {
        this.physics.add.overlap(this.leo, b.cuerpo, () => {
          if (this.leo.bloqueado) return;
          const dir = Math.sign(this.leo.x - b.cuerpo.x) || this.leo.mira * -1;
          this.leo.empujar(dir * 170, -130);
          Sonido.tocar('notificacion', 150);
        });
      } else {
        this.physics.add.collider(this.leo, b.cuerpo, undefined, () => desdeArriba((b.cuerpo.body as Phaser.Physics.Arcade.Body).top));
      }
    }
    if (this.puerta) this.physics.add.collider(this.leo, this.puerta.zona, undefined, () => this.puertaCerrada);

    // Partículas
    this.polvo = this.add.particles(0, 0, 'pixel', {
      speedX: { min: -30, max: 30 }, speedY: { min: -22, max: -4 }, lifespan: { min: 220, max: 420 },
      scale: { start: 0.9, end: 0 }, alpha: { start: 0.8, end: 0 }, gravityY: 40, tint: [0xd6c8f0, 0xb9a8e0, 0xffffff],
      emitting: false,
    }).setDepth(32);
    this.chispas = this.add.particles(0, 0, 'pixel', {
      speed: { min: 30, max: 90 }, lifespan: 450, scale: { start: 1, end: 0 }, tint: [COLOR.botas, 0xffffff, this.cap.color],
      emitting: false,
    }).setDepth(33);

    // Cámara
    const cam = this.cameras.main;
    cam.setBounds(0, 0, W, H);
    cam.startFollow(this.leo, true, CAMARA.suavizadoX, CAMARA.suavizadoY);
    cam.setScroll(Phaser.Math.Clamp(this.leo.x - ANCHO / 2, 0, Math.max(0, W - ANCHO)), H - ALTO);
    cam.fadeIn(200, 7, 5, 13);

    const alReanudar = () => {
      this.c.sincronizar();
      this.asist = Guardado.asistencia();
      this.aplicarVelocidad();
    };
    this.events.on(Phaser.Scenes.Events.RESUME, alReanudar);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.RESUME, alReanudar));
    this.aplicarVelocidad();
    this.c.sincronizar();

    if (this.modoBucle) {
      this.veloGris = this.add.rectangle(0, 0, ANCHO, ALTO, 0x101014, 0).setOrigin(0).setScrollFactor(0).setDepth(44);
    }
    const tarjeta = (this.dialogos as Partial<ArchivoDialogos>).tarjeta;
    if (tarjeta && this.sala === this.cap.salas[0] && !this.partida.dialogosVistos.includes(`tarjeta:${this.cap.id}`)) this.mostrarTarjeta();

    if (import.meta.env.DEV) this.atajosDesarrollo();
  }

  // ---------------------------------------------------------------- construcción de la sala
  private crearObjetos(objetos: ObjetoSala[]) {
    for (const o of objetos) {
      const r = { x: o.x, y: o.y, w: o.w, h: o.h };
      switch (o.tipo) {
        case 'inicio': this.inicio = { x: o.x, y: o.y }; break;
        case 'control': this.disparadores.push({ tipo: 'control', x: o.x - 8, y: o.y - 40, w: 16, h: 48, id: '', hecho: false, o }); break;
        case 'plataforma_real': this.reales.push(new PlataformaReal(this, { x: o.x, y: o.y, w: o.w, h: 6 })); break;
        case 'suelo_desvanece': this.suelos.push({ s: new SueloDesvanece(this, r), anuncios: [] }); break;
        case 'anuncio':
          this.anuncios.push(new Anuncio(this, {
            x: o.x, y: o.y, w: o.w, h: o.h, texto: textoProp(o, 'texto'),
            zonaIzq: num(o, 'zona_izq'), zonaDer: num(o, 'zona_der'), fuerza: num(o, 'fuerza', 24), grande: bool(o, 'grande'),
            bark: str(o, 'bark') || undefined, voz: str(o, 'voz') || undefined,
          }, (id) => this.decir(id)));
          break;
        case 'texto':
          {
            const t = texto(this, o.x, o.y, textoProp(o, 'texto'), { color: str(o, 'color') || COLOR.textoSuave, alinear: (str(o, 'alinear') || 'left') as 'left' })
              .setDepth(18).setAlpha(0.95);
            // que los carteles nunca queden cortados por el borde del mapa (la cámara no pasa de ahí)
            t.setPosition(
              Math.round(Phaser.Math.Clamp(t.x, 4, Math.max(4, this.map.widthInPixels - 4 - t.width))),
              Math.round(Phaser.Math.Clamp(t.y, 4, Math.max(4, this.map.heightInPixels - 4 - t.height))),
            );
          }
          break;
        case 'robot': this.robots.push(new Robot(this, o.x, o.y, this.dialogos.robots ?? ['¡Mira esto!'], () => Sonido.tocar('notificacion', 400))); break;
        case 'figura': this.figuras.push(new Figura(this, o.x, o.y, num(o, 'rango_izq', o.x - 40), num(o, 'rango_der', o.x + 40), bool(o, 'risa'))); break;
        case 'anciano': crearAnciano(this, o.x, o.y); break;
        case 'fuente': crearFuente(this, o.x, o.y, o.w, o.h); break;
        case 'fragmento': {
          const id = str(o, 'id');
          if (!this.partida.fragmentos.includes(id)) this.fragmentos.push({ f: new Fragmento(this, o.x, o.y, id, bool(o, 'principal')), o });
          break;
        }
        case 'ola':
          this.ola = new Ola(this, o.x, num(o, 'velocidad', 50), num(o, 'retraso', 1), this.map.heightInPixels);
          if (bool(o, 'algoritmo')) { this.algoritmoOla = new Algoritmo(this, o.x, o.y); this.algoritmoOla.c.setAlpha(1).setDepth(42); }
          break;
        case 'puerta': {
          const zona = this.add.zone(o.x, o.y, o.w, o.h).setOrigin(0);
          this.physics.add.existing(zona, true);
          this.puerta = { zona, g: this.add.graphics().setDepth(22), r };
          this.dibujarPuerta();
          break;
        }
        case 'salida': case 'dialogo': case 'evento': case 'bucle':
          this.disparadores.push({ ...r, tipo: o.tipo, id: str(o, 'id'), hecho: false, o });
          break;
        case 'persona': {
          const quien = str(o, 'quien', 'mama');
          const s = this.add.sprite(o.x, o.y, `npc-${quien}`).setOrigin(0.5, ORIGEN_PIES).setDepth(30).setFlipX(num(o, 'mira', -1) < 0);
          const tieneAccion = ['dialogo', 'cine', 'marca', 'fin', 'evento'].some((k) => o.props[k] !== undefined);
          this.interactivos.push({ x: o.x - 14, y: o.y - 24, w: 28, h: 28, etiqueta: str(o, 'texto', 'Hablar'), o, hecho: !tieneAccion, persona: s });
          break;
        }
        case 'interactuar':
          this.interactivos.push({ ...r, etiqueta: str(o, 'texto', 'Mirar'), o, hecho: false });
          if (str(o, 'icono')) this.add.image(o.x + o.w / 2, o.y + o.h - 4, `icono-${str(o, 'icono')}`).setDepth(24);
          break;
        case 'cambiante': this.cambiantes.push(new Cambiante(this, r, bool(o, 'solido', true), this.cap.color)); break;
        case 'burbuja':
          this.burbujasNotif.push(new Burbuja(this, o.x, o.y, str(o, 'clase', 'plataforma'), (str(o, 'eje', 'x') as 'x' | 'y'),
            num(o, 'desde', o.x - 24), num(o, 'hasta', o.x + 24), num(o, 'velocidad', 30), num(o, 'fase', 0)));
          break;
        case 'espejo': this.espejos.push(new Espejo(this, r, str(o, 'texto') || undefined)); break;
        case 'reconstruye': this.recuerdos.push(new Recuerdo(this, { x: o.x, y: o.y, w: o.w, h: Math.max(6, o.h) }, str(o, 'grupo'))); break;
        case 'objeto': {
          const img = this.add.image(o.x, o.y - 6, `icono-${str(o, 'icono', 'mochila')}`).setDepth(33);
          this.tweens.add({ targets: img, y: o.y - 9, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
          this.objetos.push({ img, o, tomado: false });
          break;
        }
        case 'destino':
          this.disparadores.push({ ...r, tipo: 'destino', id: str(o, 'id'), hecho: false, o });
          this.add.rectangle(o.x + o.w / 2, o.y + o.h / 2, o.w, o.h).setStrokeStyle(1, 0xffe2b0, 0.4).setDepth(17);
          break;
        case 'susurro':
          this.susurros.push({ t: texto(this, o.x, o.y, textoProp(o, 'texto'), { color: '#ff9ab0', alinear: 'center' }).setOrigin(0.5).setDepth(26).setAlpha(0), x: o.x, y: o.y });
          break;
        case 'zona_atencion': this.zonasAtencion.push({ ...r, o, t: 0, hecho: false }); break;
      }
    }
    // Cada suelo que se desvanece obedece a los anuncios cuya zona lo cubre.
    for (const s of this.suelos) {
      s.anuncios = this.anuncios.filter((a) => a.tieneZona && a.d.zonaIzq < s.s.r.x + s.s.r.w && a.d.zonaDer > s.s.r.x);
    }
    this.reaparicion = { ...this.inicio };
  }

  private crearMia(objetos: ObjetoSala[]) {
    const puntos: PuntoMia[] = objetos
      .filter((o) => o.tipo === 'mia')
      .sort((a, b) => num(a, 'orden', a.x) - num(b, 'orden', b.x))
      .map((o) => {
        const e = o.props.espera;
        return {
          x: o.x, y: o.y, distancia: num(o, 'distancia', 44), dice: str(o, 'dice') || undefined,
          espera: e === 'atencion' ? 'atencion' : e === false || e === 'false' ? false : true,
        };
      });
    if (!puntos.length) return;
    this.mia = new Mia(this, puntos, (x, y) => this.capaSuelo.hasTileAtWorldXY(x, y), (id) => this.decir(id));
  }

  // ---------------------------------------------------------------- bucle principal
  update(_t: number, delta: number) {
    const dt = (Math.min(delta, 50) / 1000) * this.asist.velocidad;
    this.reloj += dt * 1000;
    this.c.actualizar();

    if (this.c.pulsado('pausa') && !this.saliendo) {
      this.scene.pause();
      this.scene.launch('Pausa', { desde: 'Juego' });
      return;
    }

    const sinAtencion = this.leo.bloqueado || !this.cap.atencion;
    const cambio = this.atencion.actualizar(this.c, dt, this.asist.atencionAlternar, sinAtencion);
    if (cambio) Sonido.tocar(cambio === 'on' ? 'atencion_on' : 'atencion_off', 80);
    this.leo.atento = this.atencion.activo;
    const nivel = this.atencion.nivel;

    let empuje = 0;
    for (const a of this.anuncios) empuje += a.actualizar(dt, this.leo.x, this.atencion.activo, nivel, this.calma);
    this.leo.empuje = this.leo.bloqueado ? 0 : empuje;

    const velAtento = this.asist.atencionSinFrenar ? MOVIMIENTO.velocidad : MOVIMIENTO.velocidadAtento;
    const { x: lx, y: ly, mira } = this.leo;
    for (const ev of this.leo.actualizar(this.c, this.reloj, dt, velAtento)) {
      switch (ev.tipo) {
        case 'salto': Sonido.tocar('salto'); this.polvo.explode(5, lx, ly); break;
        case 'aterrizar': Sonido.tocar('aterrizar', 80); this.polvo.explode(Math.round(3 + ev.fuerza * 6), lx, ly); break;
        case 'paso': if (Math.random() < 0.6) this.polvo.explode(1, lx - mira * 3, ly); break;
        case 'derrape': this.polvo.explode(5, lx + mira * 3, ly); Sonido.tocar('aterrizar', 120); break;
        case 'borde': this.polvo.explode(2, lx + mira * 3, ly); break;
      }
    }

    const b = this.leo.body;
    for (const { s, anuncios } of this.suelos) {
      const d = anuncios.reduce((m, a) => Math.max(m, a.distraccion), 0);
      const encima = b.right > s.r.x && b.left < s.r.x + s.r.w && b.bottom > s.r.y - 2 && b.top < s.r.y + s.r.h;
      const ev = s.actualizar(d, encima, this.reloj);
      if (ev === 'falla') Sonido.tocar('suelo_falla', 200);
      if (ev === 'cae') { Sonido.tocar('caer', 200); this.cameras.main.shake(120, 0.004); }
    }
    for (const p of this.reales) p.dibujar(dt, nivel);
    const vista = this.cameras.main.worldView;
    for (const k of this.cambiantes) {
      const encima = b.right > k.r.x && b.left < k.r.x + k.r.w && b.bottom > k.r.y - 2 && b.top < k.r.y + k.r.h;
      k.actualizar(dt, vista, this.atencion.activo, encima);
    }
    for (const bu of this.burbujasNotif) bu.actualizar(this.atencion.activo ? 0.25 : 1, this.reloj / 1000);
    for (const e of this.espejos) e.actualizar({ x: this.leo.x, textura: this.leo.textura, mira: this.leo.mira }, this.reloj / 1000);
    for (const r of this.recuerdos) r.dibujar(dt);
    this.capaFalsas?.setAlpha(1 - nivel * 0.75).setTint(nivel > 0.5 ? 0xff9ab0 : 0xffffff);
    for (const s of this.susurros) {
      const d = Math.hypot(s.x - this.leo.x, s.y - this.leo.y);
      s.t.setAlpha(Math.max(0, 1 - d / 90) * (1 - nivel));
    }

    this.mia?.actualizar(dt, this.leo, this.atencion.activo);
    for (const f of this.figuras) f.actualizar(dt, this.reloj);
    for (const r of this.robots) r.actualizar(dt, this.leo.x, nivel, this.calma);
    this.algoritmo?.actualizar(dt);
    for (const { f, o } of this.fragmentos) {
      const visible = this.cumple(str(o, 'requiere'));
      f.g.setVisible(visible);
      f.brillo.setVisible(visible && !f.recogido);
      if (!visible) continue;
      f.actualizar(dt);
      if (!f.recogido && Math.abs(f.x - this.leo.x) < 8 && Math.abs(f.centroY - (this.leo.y - 7)) < 11) this.recoger(f, o);
    }
    this.actualizarObjetos();
    this.actualizarInteractivos();
    this.actualizarZonasAtencion(dt);
    if (this.ola) {
      this.ola.actualizar(dt, this.asist.persecucion);
      if (this.algoritmoOla) { this.algoritmoOla.c.setPosition(this.ola.x + 4, this.map.heightInPixels - 32); this.algoritmoOla.actualizar(dt); }
      if (this.ola.alcanza(this.leo.x) && !this.enEscena) this.reaparecer();
    }

    this.revisarDisparadores();
    if (this.leo.y > this.map.heightInPixels + 24) this.reaparecer();
    if (this.modoBucle) this.actualizarBucle(dt);

    // Efectos visuales de la atención y la distracción
    const dMax = this.anuncios.reduce((m, a) => Math.max(m, a.distraccion), 0);
    this.ruido.setAlpha(this.calma ? 0 : this.ruidoBase * (1 - nivel));
    this.velo.setAlpha(dMax * 0.2);
    this.luz.setPosition(this.leo.x, this.leo.y - 30).setAlpha(nivel * 0.28);
    this.fondo.actualizar(dt, nivel, this.calma);
    this.burbujas.actualizar(dt * 1000);

    this.offsetCamara = Phaser.Math.Linear(this.offsetCamara, -this.leo.mira * CAMARA.mirarAdelante, Math.min(1, dt * 1.8));
    this.cameras.main.setFollowOffset(this.offsetCamara, 10);
  }

  private actualizarObjetos() {
    for (const ob of this.objetos) {
      if (ob.tomado || this.cargado) continue;
      if (Math.abs(ob.img.x - this.leo.x) < 9 && Math.abs(ob.o.y - this.leo.y) < 16) {
        ob.tomado = true;
        this.tweens.killTweensOf(ob.img);
        this.cargado = { id: str(ob.o, 'id'), img: ob.img };
        Sonido.tocar('fragmento');
        const bark = str(ob.o, 'bark');
        if (bark) this.decir(bark, true);
      }
    }
    if (this.cargado) this.cargado.img.setPosition(this.leo.x, this.leo.y - 24 + Math.sin(this.reloj / 250) * 1.5);
  }

  private actualizarInteractivos() {
    let cerca: Interactivo | undefined;
    for (const it of this.interactivos) {
      const visible = this.cumple(str(it.o, 'requiere'));
      it.persona?.setVisible(visible);
      if (it.persona && visible) {
        // las personas miran a Leo cuando se acerca
        if (Math.abs(this.leo.x - it.persona.x) < 60) it.persona.setFlipX(this.leo.x < it.persona.x);
      }
      if (!visible || it.hecho || this.enEscena) continue;
      const dentro = this.leo.x > it.x - 4 && this.leo.x < it.x + it.w + 4 && this.leo.y > it.y && this.leo.y < it.y + it.h + 20;
      if (dentro) cerca = it;
    }
    if (!cerca) { this.aviso.ocultar(); return; }
    const ax = cerca.persona ? cerca.persona.x : cerca.x + cerca.w / 2;
    const ay = cerca.persona ? cerca.persona.y - 20 : cerca.y - 2;
    this.aviso.mostrar(ax, ay, cerca.etiqueta, this.reloj);
    if (this.c.pulsado('interactuar')) {
      const it = cerca;
      if (bool(it.o, 'una_vez', !it.persona)) it.hecho = true;
      this.aviso.ocultar();
      Sonido.tocar('menu');
      if (str(it.o, 'evento') === 'sentarse') { this.leo.sentado = true; this.leo.bloqueado = true; }
      this.ejecutar(it.o);
    }
  }

  private actualizarZonasAtencion(dt: number) {
    for (const z of this.zonasAtencion) {
      if (z.hecho) continue;
      const dentro = this.leo.x > z.x && this.leo.x < z.x + z.w && this.leo.y > z.y && this.leo.y < z.y + z.h + 8;
      if (dentro && this.atencion.activo) {
        z.t += dt;
        if (z.t >= num(z.o, 'segundos', 1.2)) { z.hecho = true; this.chispas.explode(12, this.leo.x, this.leo.y - 20); this.ejecutar(z.o); }
      } else z.t = Math.max(0, z.t - dt);
    }
  }

  private revisarDisparadores() {
    const x = this.leo.x, y = this.leo.y - 6;
    for (const d of this.disparadores) {
      if (d.hecho || x < d.x || x > d.x + d.w || y < d.y || y > d.y + d.h) continue;
      if (!this.cumple(str(d.o, 'requiere'))) continue;
      switch (d.tipo) {
        case 'control': this.reaparicion = { x: d.o.x, y: d.o.y }; d.hecho = true; break;
        case 'salida':
          if (this.modoBucle) { this.vuelta(); break; }
          d.hecho = true; this.salir(); break;
        case 'dialogo': d.hecho = true; this.ejecutar({ ...d.o, props: { ...d.o.props, dialogo: d.id } }); break;
        case 'bucle': {
          const bark = str(d.o, 'bark');
          this.cameras.main.flash(200, 60, 255, 180);
          this.leo.colocar(num(d.o, 'destino_x', this.inicio.x), num(d.o, 'destino_y', this.inicio.y));
          this.mia?.reiniciar(this.leo.x);
          if (bark) this.decir(bark, true);
          Sonido.tocar('reaparecer');
          break;
        }
        case 'destino':
          if (this.cargado?.id === d.id) {
            d.hecho = true;
            this.cargado.img.destroy();
            this.cargado = undefined;
            for (const r of this.recuerdos) if (r.grupo === d.id) { r.activar(); this.chispas.explode(10, r.r.x + r.r.w / 2, r.r.y); }
            Sonido.tocar('fragmento');
            this.cameras.main.flash(300, 255, 226, 176);
            this.ejecutar(d.o);
          }
          break;
        case 'evento':
          d.hecho = true;
          if (d.id === 'algoritmo') this.eventoAlgoritmo(d.o);
          else if (d.id === 'silencio') this.eventoSilencio();
          else this.ejecutar(d.o);
          break;
      }
    }
  }

  // ---------------------------------------------------------------- acciones de historia
  /** Condición simple: "marca", "!marca", "marca>=3" o varias separadas por coma. */
  private cumple(cond?: string) {
    if (!cond) return true;
    return cond.split(',').every((c) => {
      c = c.trim();
      const m = c.match(/^(\w[\w-]*)>=(\d+)$/);
      if (m) return (this.marcas.get(m[1]) ?? 0) >= +m[2];
      if (c.startsWith('!')) return !this.marcas.has(c.slice(1));
      return this.marcas.has(c);
    });
  }

  private marcar(m: string) {
    for (const k of m.split(',')) this.marcas.set(k.trim(), (this.marcas.get(k.trim()) ?? 0) + 1);
    // eventos que esperaban esta marca
    for (const d of this.disparadores) {
      if (d.tipo === 'evento' && !d.hecho && bool(d.o, 'automatico') && this.cumple(str(d.o, 'requiere'))) { d.hecho = true; this.ejecutar(d.o); }
    }
  }

  /**
   * Ejecuta las propiedades de historia de un objeto, en orden:
   * bark → dialogo → cine → marca → rama / fin.
   */
  private ejecutar(o: ObjetoSala, alFin?: () => void) {
    const bark = str(o, 'bark');
    if (bark) this.decir(bark, true);
    const pasos: ((sig: () => void) => void)[] = [];
    const dlg = str(o, 'dialogo');
    if (dlg) pasos.push((sig) => this.abrirDialogo(dlg, sig, true));
    const cine = str(o, 'cine');
    if (cine) pasos.push((sig) => this.verCinematica(cine, sig));
    pasos.push((sig) => {
      if (str(o, 'evento') === 'sentarse') { /* ya se sentó */ }
      if (str(o, 'evento') === 'levantarse') { this.leo.sentado = false; this.leo.bloqueado = false; }
      const m = str(o, 'marca');
      if (m) this.marcar(m);
      const rama = str(o, 'rama');
      if (rama === 'continuar' || rama === 'apagar') { this.saliendo = true; elegirRama(this, this.partida, rama); return; }
      if (bool(o, 'fin')) { this.terminarCapitulo(); return; }
      sig();
    });
    const correr = (i: number) => { if (i < pasos.length) pasos[i](() => correr(i + 1)); else alFin?.(); };
    correr(0);
  }

  private verCinematica(id: string, alFin: () => void) {
    this.burbujas.cancelar();
    this.scene.pause();
    this.scene.launch('Cinematica', { id, sobreJuego: true, alFin });
  }

  private terminarCapitulo() {
    if (this.saliendo) return;
    this.saliendo = true;
    this.cameras.main.fadeOut(700, 7, 5, 13);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => avanzar(this, this.partida));
  }

  private principales() { return this.partida.fragmentos.filter((f) => f.endsWith('-principal')).length; }

  private reaparecer() {
    Sonido.tocar('reaparecer', 150);
    this.chispas.explode(14, this.leo.x, Math.min(this.leo.y, this.map.heightInPixels) - 6);
    this.cayoEnSala = true;
    this.reapariciones++;
    this.leo.colocar(this.reaparicion.x, this.reaparicion.y);
    this.anuncios.forEach((a) => a.reiniciar());
    this.suelos.forEach(({ s }) => s.reiniciar());
    this.ola?.reiniciar();
    this.mia?.reiniciar(this.reaparicion.x);
    this.cameras.main.flash(110, 120, 70, 200);
    this.chispas.explode(10, this.leo.x, this.leo.y - 6);
  }

  private salir() {
    const i = this.cap.salas.indexOf(this.sala);
    const siguiente = this.cap.salas[i + 1];
    if (!siguiente) { this.terminarCapitulo(); return; }
    this.saliendo = true;
    this.partida.sala = siguiente;
    Guardado.guardar(this.partida);
    this.cameras.main.fadeOut(140, 7, 5, 13);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.restart({ capitulo: this.cap.id, sala: siguiente }));
  }

  private decir(id: string, forzar = false) {
    const lineas = this.dialogos.burbujas?.[id];
    if (!lineas || this.enEscena) return;
    if (this.burbujas.ocupada()) { if (!forzar) return; this.burbujas.cancelar(); }
    this.burbujas.secuencia(lineas, (q) => this.posicionDe(q));
  }

  private posicionDe(quien: string) {
    if (quien === 'mia' && this.mia) return { x: this.mia.x, y: this.mia.y - 14 };
    if (quien === 'algoritmo') {
      const a = this.algoritmo ?? this.algoritmoOla;
      if (a) return { x: a.c.x, y: a.c.y - 52 };
    }
    if (quien === 'anuncio' && this.anuncios.length) {
      const a = this.anuncios.reduce((m, a) => (Math.abs(a.centro.x - this.leo.x) < Math.abs(m.centro.x - this.leo.x) ? a : m));
      return { x: a.centro.x, y: a.d.y };
    }
    const persona = this.interactivos.find((it) => it.persona && str(it.o, 'quien') === quien);
    if (persona?.persona) return { x: persona.persona.x, y: persona.persona.y - 18 };
    return { x: this.leo.x, y: this.leo.y - 14 };
  }

  private abrirDialogo(id: string, alFin?: () => void, forzar = false) {
    const lineas = this.dialogos.dialogos?.[id];
    if (!lineas || (!forzar && this.partida.dialogosVistos.includes(id))) { alFin?.(); return; }
    const condiciones = new Set<string>(this.cayoEnSala ? ['cayo'] : []);
    for (const k of this.marcas.keys()) condiciones.add(k);
    this.burbujas.cancelar();
    this.aviso.ocultar();
    this.scene.pause();
    this.scene.launch('Dialogo', {
      lineas: filtrarLineas(lineas, condiciones),
      alFin: () => {
        if (!this.partida.dialogosVistos.includes(id)) this.partida.dialogosVistos.push(id);
        Guardado.guardar(this.partida);
        alFin?.();
      },
    });
  }

  private recoger(f: Fragmento, o: ObjetoSala) {
    f.ocultar();
    Sonido.tocar('fragmento');
    this.partida.fragmentos.push(f.id);
    Guardado.guardar(this.partida);
    this.chispas.explode(18, f.x, f.centroY);
    if (!f.principal) {
      const aviso = texto(this, f.x, f.y - 20, 'Fragmento de memoria (opcional)', { color: '#fff3c4', alinear: 'center' })
        .setOrigin(0.5, 1).setDepth(60);
      this.tweens.add({ targets: aviso, y: aviso.y - 12, alpha: 0, delay: 1300, duration: 700, onComplete: () => aviso.destroy() });
      return;
    }
    // Fragmento principal: la luz viaja hasta las botas de Leo y luego sigue la historia.
    this.enEscena = true;
    this.leo.bloqueado = true;
    const luz = this.add.image(f.x, f.centroY, 'brillo').setBlendMode(Phaser.BlendModes.ADD).setTint(0xff6b78).setScale(0.5).setDepth(35);
    this.tweens.add({
      targets: luz, x: this.leo.x, y: this.leo.y - 2, scale: 0.25, duration: 900, ease: 'Sine.easeInOut',
      onComplete: () => {
        luz.destroy();
        this.leo.iluminarBotas(this.principales());
        this.chispas.explode(24, this.leo.x, this.leo.y - 2);
        this.cameras.main.flash(250, 255, 120, 130);
        Sonido.tocar('fragmento');
        const aviso = texto(this, ANCHO / 2, 40, str(o, 'titulo', 'FRAGMENTO DE MEMORIA'), { color: '#ff8a94', alinear: 'center' })
          .setOrigin(0.5).setScrollFactor(0).setDepth(70).setAlpha(0);
        this.tweens.add({ targets: aviso, alpha: 1, duration: 400, yoyo: true, hold: 1500 });
        this.time.delayedCall(2300, () => {
          this.enEscena = false;
          this.ejecutar(o, () => { this.leo.bloqueado = false; this.c.sincronizar(); });
        });
      },
    });
  }

  private eventoAlgoritmo(o: ObjetoSala) {
    this.enEscena = true;
    this.leo.bloqueado = true;
    this.algoritmo = new Algoritmo(this, num(o, 'algoritmo_x', this.leo.x - 96), num(o, 'algoritmo_y', this.leo.y));
    this.algoritmo.aparecer(this);
    Sonido.tocar('algoritmo');
    this.cameras.main.shake(400, 0.003);
    this.burbujas.cancelar();
    let enjambre: Phaser.GameObjects.Particles.ParticleEmitter | undefined;
    this.burbujas.secuencia(this.dialogos.burbujas.algoritmo, (q) => this.posicionDe(q), () => {
      enjambre?.stop();
      this.enEscena = false;
      this.leo.bloqueado = false;
      this.c.sincronizar();
    });
    // "Miles de notificaciones aparecieron alrededor de ellos."
    this.time.delayedCall(12200, () => {
      enjambre = this.add.particles(this.leo.x, this.leo.y - 30, 'notificacion', {
        x: { min: -150, max: 150 }, y: { min: -60, max: 40 }, speedY: { min: -10, max: 10 }, speedX: { min: -10, max: 10 },
        lifespan: 900, frequency: 25, alpha: { start: 0, end: 1, ease: 'Quad.easeIn' }, scale: { start: 0.6, end: 1 },
      }).setDepth(44);
      for (let i = 0; i < 6; i++) this.time.delayedCall(i * 140, () => Sonido.tocar('notificacion', 0));
      this.cameras.main.shake(900, 0.004);
    });
  }

  private eventoSilencio() {
    this.calma = true;
    this.puertaCerrada = true;
    this.dibujarPuerta();
    this.ola?.detener(this);
    Sonido.tocar('puerta');
    this.cameras.main.shake(140, 0.005);
    this.burbujas.cancelar();
  }

  private dibujarPuerta() {
    if (!this.puerta) return;
    const { g, r } = this.puerta;
    g.clear();
    g.fillStyle(0x6e5ca3).fillRect(r.x - 1, r.y - 2, r.w + 2, 2);
    if (this.puertaCerrada) {
      g.fillStyle(0x4a3f6b).fillRect(r.x, r.y, r.w, r.h);
      g.fillStyle(0x8f83b8).fillRect(r.x, r.y, 1, r.h);
      g.fillStyle(0xd6c8f0).fillRect(r.x + r.w - 2, r.y + r.h / 2, 1, 2);
    } else {
      g.fillStyle(0x07040d).fillRect(r.x, r.y, r.w, r.h);
    }
  }

  // ---------------------------------------------------------------- final "Continuar"
  private vuelta() {
    this.vueltas++;
    this.leo.colocar(this.inicio.x, this.inicio.y);
    this.cameras.main.flash(200, 80, 80, 90);
    Sonido.tocar('reaparecer');
    const lineas = this.dialogos.burbujas?.[`vuelta${Math.min(this.vueltas, 4)}`];
    if (lineas) { this.burbujas.cancelar(); this.burbujas.secuencia(lineas, (q) => this.posicionDe(q)); }
    this.veloGris?.setAlpha(Math.min(0.75, this.vueltas * 0.18));
    if (this.vueltas >= 2 && !this.pistaBucle) {
      this.pistaBucle = texto(this, ANCHO / 2, 20, 'Mantén SHIFT para dejar de mirar', { color: '#e8e4f0', alinear: 'center' })
        .setOrigin(0.5).setScrollFactor(0).setDepth(70);
      this.tweens.add({ targets: this.pistaBucle, alpha: { from: 0.4, to: 1 }, duration: 800, yoyo: true, repeat: -1 });
    }
  }

  private actualizarBucle(dt: number) {
    // Cada vuelta todo se apaga un poco más; prestar atención (mantener) permite terminar.
    if (this.vueltas >= 2 && this.atencion.activo) {
      this.apagarMs += dt * 1000;
      this.veloGris?.setAlpha(Math.min(1, 0.4 + this.apagarMs / 2000));
      if (this.apagarMs > 2000 && !this.saliendo) this.terminarCapitulo();
    } else this.apagarMs = Math.max(0, this.apagarMs - dt * 2000);
  }

  // ---------------------------------------------------------------- tarjeta de capítulo
  private mostrarTarjeta() {
    this.enEscena = true;
    this.leo.bloqueado = true;
    const t = this.dialogos.tarjeta;
    const capa = this.add.rectangle(0, 0, ANCHO, ALTO, 0x07050d, 0.92).setOrigin(0);
    const numero = texto(this, ANCHO / 2, 52, this.cap.numero ? `CAPÍTULO ${this.cap.numero}` : '', { color: COLOR.textoSuave, alinear: 'center' }).setOrigin(0.5);
    const titulo = texto(this, ANCHO / 2, 76, t.titulo, { color: '#e9dcff', alinear: 'center', tam: t.titulo.length * 12 > ANCHO - 24 ? 8 : 16 }).setOrigin(0.5);
    const lineas = texto(this, ANCHO / 2, 108, '', { color: '#ff8ae6', alinear: 'center' }).setOrigin(0.5, 0);
    const l1 = this.add.rectangle(ANCHO / 2, 62, 0, 1, this.cap.color);
    const l2 = this.add.rectangle(ANCHO / 2, 92, 0, 1, this.cap.color);
    this.tweens.add({ targets: [l1, l2], width: 170, duration: 900, ease: 'Quad.easeOut' });
    const elementos = [capa, numero, titulo, lineas, l1, l2];
    elementos.forEach((e) => e.setScrollFactor(0).setDepth(80));
    const completo = t.lineas.join('\n');
    let i = 0;
    const escribir = this.time.addEvent({
      delay: 45, repeat: Math.max(0, completo.length - 1), startAt: -600,
      callback: () => { i++; lineas.setText(completo.slice(0, i)); if (completo[i - 1] !== ' ') Sonido.tocar('blip', 0); },
    });
    const cerrar = () => {
      if (!this.enEscena) return;
      escribir.remove();
      this.partida.dialogosVistos.push(`tarjeta:${this.cap.id}`);
      Guardado.guardar(this.partida);
      this.tweens.add({ targets: elementos, alpha: 0, duration: 500, onComplete: () => elementos.forEach((e) => e.destroy()) });
      this.enEscena = false;
      this.leo.bloqueado = false;
    };
    this.time.delayedCall(4200, cerrar);
    this.input.keyboard?.once('keydown', () => this.time.delayedCall(250, cerrar));
  }

  private aplicarVelocidad() {
    const v = this.asist.velocidad;
    this.physics.world.timeScale = 1 / v;
    this.tweens.timeScale = v;
    this.time.timeScale = v;
  }

  private atajosDesarrollo() {
    // Solo en desarrollo: teclas 1-6 para saltar a una sala del capítulo.
    const kb = this.input.keyboard!;
    this.cap.salas.forEach((s, i) => {
      kb.on(`keydown-${['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX'][i]}`, () => this.scene.restart({ capitulo: this.cap.id, sala: s }));
    });
  }

  /** Estado legible para las pruebas automáticas (solo desarrollo). */
  estadoPrueba() {
    return {
      capitulo: this.cap.id, sala: this.sala, x: Math.round(this.leo.x), y: Math.round(this.leo.y), suelo: this.leo.enSuelo(),
      atencion: this.atencion.activo, mia: this.mia ? { x: Math.round(this.mia.x), y: Math.round(this.mia.y) } : null,
      fragmentos: [...this.partida.fragmentos], ola: this.ola ? Math.round(this.ola.x) : null, enEscena: this.enEscena,
      reapariciones: this.reapariciones, distraccion: this.anuncios.map((a) => +a.distraccion.toFixed(2)),
      marcas: [...this.marcas.keys()], cargado: this.cargado?.id ?? null, vueltas: this.vueltas, bloqueado: this.leo.bloqueado,
    };
  }
}
