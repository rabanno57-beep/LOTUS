import Phaser from 'phaser';
import { ANCHO, ALTO, MOVIMIENTO } from './config';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { GameScene } from './scenes/GameScene';
import { DialogueScene } from './scenes/DialogueScene';
import { PauseScene } from './scenes/PauseScene';
import { FinDemoScene } from './scenes/FinDemoScene';
import { CinematicaScene } from './scenes/CinematicaScene';
import { PresentaScene } from './scenes/PresentaScene';
import { esTactil, crearControlesTactiles, prepararAudio } from './systems/Tactil';

prepararAudio();

/** Escala entera: 320x180 se amplía x2, x3, x4... sin difuminar los píxeles. */
function zoomEntero() {
  return Math.max(1, Math.floor(Math.min(window.innerWidth / ANCHO, window.innerHeight / ALTO)));
}

function iniciar() {
  crearControlesTactiles(); // antes del juego, para que el lienzo mida ya la pantalla completa
  const juego = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'juego',
    width: ANCHO,
    height: ALTO,
    backgroundColor: '#07050d',
    pixelArt: true,
    roundPixels: true,
    // En móviles la imagen ocupa toda la pantalla (escala libre); en ordenador, escala entera para píxeles perfectos.
    scale: esTactil
      ? { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH }
      : { mode: Phaser.Scale.NONE, zoom: zoomEntero() },
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: MOVIMIENTO.gravedad }, debug: false, fixedStep: false } }, // paso variable: suave en pantallas de 60, 120 o 144 Hz
    input: { gamepad: true },
    audio: { noAudio: true }, // los efectos los genera jsfxr directamente
    scene: [BootScene, PresentaScene, TitleScene, GameScene, DialogueScene, PauseScene, FinDemoScene, CinematicaScene],
  });

  if (!esTactil) window.addEventListener('resize', () => juego.scale.setZoom(zoomEntero()));

  if (import.meta.env.DEV) {
    (window as unknown as { __juego: unknown }).__juego = {
      juego,
      estado: () => (juego.scene.getScene('Juego') as GameScene | null)?.estadoPrueba?.(),
      escenas: () => juego.scene.getScenes(true).map((s) => s.scene.key),
    };
  }
}

iniciar();
