import Phaser from 'phaser';

// Une teclado y mando en un solo "estado" por fotograma.
// "Pulsado" = se presionó en este fotograma; "mantenido" = sigue presionado.
// El teclado se lee de forma global (no por escena) para que una tecla mantenida
// siga contando al cambiar de sala.

type Accion = 'izquierda' | 'derecha' | 'arriba' | 'abajo' | 'saltar' | 'atencion' | 'confirmar' | 'pausa' | 'interactuar';

const TECLAS: Record<Accion, string[]> = {
  izquierda: ['ArrowLeft', 'KeyA'],
  derecha: ['ArrowRight', 'KeyD'],
  arriba: ['ArrowUp', 'KeyW'],
  abajo: ['ArrowDown', 'KeyS'],
  saltar: ['Space', 'KeyZ', 'ArrowUp', 'KeyW'],
  atencion: ['ShiftLeft', 'ShiftRight', 'KeyX'],
  confirmar: ['Space', 'Enter', 'NumpadEnter', 'KeyZ'],
  pausa: ['Escape', 'KeyP'],
  interactuar: ['KeyE', 'KeyC'],
};
const USADAS = new Set(Object.values(TECLAS).flat());

const abajo = new Set<string>();
let escuchando = false;
function escuchar() {
  if (escuchando) return;
  escuchando = true;
  window.addEventListener('keydown', (e) => {
    abajo.add(e.code);
    if (USADAS.has(e.code)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => abajo.delete(e.code));
  window.addEventListener('blur', () => abajo.clear());
}

export class Controles {
  private ahora = new Set<Accion>();
  private antes = new Set<Accion>();

  constructor(private scene: Phaser.Scene) {
    escuchar();
  }

  /** Llamar una vez al inicio de cada update. */
  actualizar() {
    this.antes = this.ahora;
    this.ahora = new Set();
    for (const accion of Object.keys(TECLAS) as Accion[]) {
      if (TECLAS[accion].some((k) => abajo.has(k))) this.ahora.add(accion);
    }
    const pad = this.scene.input.gamepad?.total ? this.scene.input.gamepad.pad1 : undefined;
    if (pad) {
      const b = (i: number) => (pad.buttons[i]?.value ?? 0) > 0.3;
      if (pad.left || pad.leftStick.x < -0.4) this.ahora.add('izquierda');
      if (pad.right || pad.leftStick.x > 0.4) this.ahora.add('derecha');
      if (pad.up || pad.leftStick.y < -0.5) this.ahora.add('arriba');
      if (pad.down || pad.leftStick.y > 0.5) this.ahora.add('abajo');
      if (b(0)) { this.ahora.add('saltar'); this.ahora.add('confirmar'); }
      if (b(4) || b(5) || b(6) || b(7)) this.ahora.add('atencion');
      if (b(9)) this.ahora.add('pausa');
      if (b(2) || b(3)) this.ahora.add('interactuar');
    }
  }

  /** Evita que una tecla que ya estaba pulsada cuente como "recién pulsada" (p. ej. al cerrar un diálogo). */
  sincronizar() {
    this.actualizar();
    this.antes = new Set(this.ahora);
  }

  mantenido(a: Accion) { return this.ahora.has(a); }
  pulsado(a: Accion) { return this.ahora.has(a) && !this.antes.has(a); }
  eje() { return (this.mantenido('derecha') ? 1 : 0) - (this.mantenido('izquierda') ? 1 : 0); }
}
