// Configuración general y valores de "sensación" del juego.
// Todo lo que afecta a cómo se siente el movimiento está aquí para poder afinarlo en un solo lugar.

export const ANCHO = 320;
export const ALTO = 180;
export const TILE = 8;

export const MOVIMIENTO = {
  velocidad: 95, // px/s corriendo
  velocidadAtento: 48, // px/s mientras se presta atención
  aceleracionSuelo: 950, // llega a la velocidad máxima en ~0.1 s
  frenadoSuelo: 1300, // se detiene en ~0.07 s al soltar
  giroSuelo: 2200, // al cambiar de dirección corriendo, gira rápido (con derrape)
  aceleracionAire: 700,
  frenadoAire: 320, // en el aire conserva el impulso si sueltas la dirección
  gravedad: 900,
  gravedadCaida: 1.15, // al bajar cae un poco más rápido: el salto se siente más firme
  saltoVelocidad: 225,
  cortarSalto: 0.45, // al soltar el botón, la velocidad de subida se multiplica por esto
  flotarApice: 0.5, // gravedad cerca del punto más alto si se mantiene el salto
  umbralApice: 45,
  caidaMaxima: 240,
  coyoteMs: 110, // se puede saltar este tiempo después de dejar el borde
  bufferSaltoMs: 130, // si pulsas saltar un poco antes de tocar el suelo, igual salta
  ayudaBorde: 5, // si los pies quedan hasta 5 px bajo un borde, Leo sube solo
};

export const CAMARA = {
  suavizadoX: 0.09, // 0..1: cuanto más bajo, más suave sigue la cámara
  suavizadoY: 0.08,
  mirarAdelante: 24, // px que la cámara se adelanta hacia donde camina Leo
};

export const DISTRACCION = {
  segundosHastaCaer: 0.9, // cuánto aguanta el suelo si Leo se queda mirando un anuncio
  recuperacionPorSegundo: 2.2,
  sueloVuelveBajoDe: 0.25,
};
