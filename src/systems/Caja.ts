import type Phaser from 'phaser';
import { COLOR } from './Paleta';

/** Nombre y color de cada personaje en diálogos y cinemáticas. */
export const NOMBRES: Record<string, { nombre: string; color: string }> = {
  leo: { nombre: 'LEO', color: COLOR.nombreLeo },
  leoNino: { nombre: 'LEO', color: COLOR.nombreLeo },
  mia: { nombre: 'MÍA', color: COLOR.nombreMia },
  mama: { nombre: 'MAMÁ', color: '#ffa86a' },
  tomas: { nombre: 'TOMÁS', color: '#ffd35a' },
  mateo: { nombre: 'MATEO', color: '#7fe08f' },
  daniel: { nombre: 'DANIEL', color: '#8fe0a0' },
  algoritmo: { nombre: 'EL ALGORITMO', color: COLOR.nombreAlgoritmo },
  voz: { nombre: 'UNA VOZ', color: '#ff9ab0' },
  narrador: { nombre: '', color: COLOR.nombreNarrador },
};

/** Dibuja un marco de caja de texto con esquinas recortadas (estilo pixel art). */
export function dibujarMarco(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, borde: number, alfa = 0.95) {
  g.fillStyle(0x0b0716, alfa).fillRect(x + 1, y, w - 2, h).fillRect(x, y + 1, w, h - 2);
  g.fillStyle(borde, 1);
  g.fillRect(x + 2, y, w - 4, 1).fillRect(x + 2, y + h - 1, w - 4, 1);
  g.fillRect(x, y + 2, 1, h - 4).fillRect(x + w - 1, y + 2, 1, h - 4);
  g.fillRect(x + 1, y + 1, 1, 1).fillRect(x + w - 2, y + 1, 1, 1).fillRect(x + 1, y + h - 2, 1, 1).fillRect(x + w - 2, y + h - 2, 1, 1);
  g.fillStyle(0xffffff, 0.06).fillRect(x + 2, y + 1, w - 4, 1);
}
