import type Phaser from 'phaser';
import { Guardado, type Partida } from './Guardado';
import { capitulo } from '../chapters/registry';

// Orden de la historia: cinemáticas y capítulos jugables.
// Al final de la Habitación Vacía, la elección del jugador abre una de dos ramas.

export type Paso = { cine: string } | { cap: string };

export const RAMAS: Record<string, Paso[]> = {
  principal: [
    { cine: 'prologo' },
    { cine: 'cinco-minutos' },
    { cap: 'cap1' },
    { cine: 'noche' },
    { cine: 'cuenta-regresiva' },
    { cap: 'cap2' },
    { cap: 'ciudad-scroll' },
    { cap: 'laberinto' },
    { cap: 'recuerdos' },
    { cap: 'notificaciones' },
    { cap: 'espejos' },
    { cap: 'algoritmo' },
    { cap: 'habitacion-vacia' },
  ],
  continuar: [
    { cap: 'final-continuar' },
    { cine: 'final-continuar' },
  ],
  apagar: [
    { cine: 'despertar' },
    { cap: 'final-apagar' },
    { cine: 'noche-final' },
    { cap: 'epilogo' },
    { cine: 'epilogo-fin' },
  ],
};

/** Capítulos que se pueden elegir desde el título una vez alcanzados. */
export const CAPITULOS_ELEGIBLES = ['cap1', 'cap2', 'ciudad-scroll', 'laberinto', 'recuerdos', 'notificaciones', 'espejos', 'algoritmo', 'habitacion-vacia', 'final-apagar', 'epilogo'];

function pasoActual(p: Partida): Paso | undefined {
  return RAMAS[p.rama]?.[p.paso];
}

/** Arranca el paso en el que está la partida guardada. */
export function iniciarPaso(scene: Phaser.Scene, p: Partida) {
  const paso = pasoActual(p);
  if (!paso) { terminarRama(scene, p); return; }
  if ('cine' in paso) {
    scene.scene.start('Cinematica', { id: paso.cine, alFin: () => avanzar(scene, Guardado.partida() ?? p) });
  } else {
    const cap = capitulo(paso.cap);
    if (!p.capitulosVistos.includes(cap.id)) p.capitulosVistos.push(cap.id);
    if (p.capitulo !== cap.id) { p.capitulo = cap.id; p.sala = cap.salas[0]; }
    Guardado.guardar(p);
    scene.scene.start('Juego', { capitulo: cap.id, sala: p.sala });
  }
}

/** Pasa al siguiente paso de la historia. */
export function avanzar(scene: Phaser.Scene, p: Partida) {
  p.paso++;
  const paso = pasoActual(p);
  if (paso && 'cap' in paso) { p.capitulo = paso.cap; p.sala = capitulo(paso.cap).salas[0]; }
  Guardado.guardar(p);
  iniciarPaso(scene, p);
}

/** El jugador eligió en la Habitación Vacía. */
export function elegirRama(scene: Phaser.Scene, p: Partida, rama: 'continuar' | 'apagar') {
  p.rama = rama;
  p.paso = -1;
  if (!p.finalesVistos.includes(rama)) p.finalesVistos.push(rama);
  avanzar(scene, p);
}

function terminarRama(scene: Phaser.Scene, p: Partida) {
  if (p.rama === 'continuar') {
    // El final "Continuar" termina, pero se puede volver a elegir.
    p.rama = 'principal';
    p.paso = RAMAS.principal.findIndex((x) => 'cap' in x && x.cap === 'habitacion-vacia');
    p.capitulo = 'habitacion-vacia';
    p.sala = 'sala1';
    Guardado.guardar(p);
    scene.scene.start('FinDemo', { final: 'continuar' });
    return;
  }
  p.juegoCompletado = true;
  Guardado.guardar(p);
  scene.scene.start('FinDemo', { final: 'apagar' });
}

/** Para "Elegir capítulo": coloca la partida al inicio de ese capítulo. */
export function irACapitulo(scene: Phaser.Scene, p: Partida, id: string, sala?: string) {
  for (const [rama, pasos] of Object.entries(RAMAS)) {
    const i = pasos.findIndex((x) => 'cap' in x && x.cap === id);
    if (i >= 0) {
      p.rama = rama; p.paso = i; p.capitulo = id; p.sala = sala ?? capitulo(id).salas[0];
      Guardado.guardar(p);
      iniciarPaso(scene, p);
      return;
    }
  }
}
