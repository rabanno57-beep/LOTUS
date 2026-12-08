// Controles táctiles para móviles y tabletas.
// Los botones en pantalla "pulsan teclas" (envían eventos de teclado), así que todo el juego
// (menús, diálogos, cinemáticas, pausa...) funciona igual que con teclado, sin código aparte.

/** ¿El dispositivo se maneja con el dedo? */
export const esTactil =
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window || navigator.maxTouchPoints > 0) &&
  !window.matchMedia?.('(pointer: fine)').matches;

// ---------------------------------------------------------------- teclas virtuales
const pulsadas = new Map<string, number>(); // código -> cuántas fuentes lo mantienen

function enviar(tipo: 'keydown' | 'keyup', code: string) {
  window.dispatchEvent(new KeyboardEvent(tipo, { code, key: code, bubbles: true, cancelable: true }));
}
function bajar(code: string) {
  const n = pulsadas.get(code) ?? 0;
  pulsadas.set(code, n + 1);
  if (n === 0) enviar('keydown', code);
}
function subir(code: string) {
  const n = pulsadas.get(code) ?? 0;
  if (n <= 1) { pulsadas.delete(code); if (n === 1) enviar('keyup', code); }
  else pulsadas.set(code, n - 1);
}
function soltarTodo() {
  for (const code of [...pulsadas.keys()]) { pulsadas.delete(code); enviar('keyup', code); }
}

// ---------------------------------------------------------------- audio
// jsfxr crea su AudioContext antes del primer toque; en móviles queda "suspendido" para siempre
// si nadie lo reanuda durante un gesto del usuario. Guardamos los contextos y los reanudamos.
const contextos: AudioContext[] = [];
export function prepararAudio() {
  const w = window as unknown as Record<string, typeof AudioContext | undefined>;
  for (const nombre of ['AudioContext', 'webkitAudioContext']) {
    const Original = w[nombre];
    if (!Original) continue;
    const Envuelto = function (this: unknown, ...args: ConstructorParameters<typeof AudioContext>) {
      const ctx = new Original(...args);
      contextos.push(ctx);
      return ctx;
    } as unknown as typeof AudioContext;
    Envuelto.prototype = Original.prototype;
    w[nombre] = Envuelto;
  }
  const reanudar = () => contextos.forEach((c) => { if (c.state !== 'running') c.resume().catch(() => {}); });
  for (const ev of ['pointerdown', 'touchend', 'keydown']) window.addEventListener(ev, reanudar, { capture: true });
}

// ---------------------------------------------------------------- interfaz
const CSS = `
#tactil { position: fixed; inset: 0; pointer-events: none; z-index: 10; user-select: none; -webkit-user-select: none; }
#tactil * { box-sizing: border-box; }
#tactil .zona { position: absolute; pointer-events: auto; touch-action: none; }
#tactil .cruceta { left: max(2vmin, env(safe-area-inset-left)); bottom: 3vmin; width: 40vmin; height: 40vmin; border-radius: 50%;
  background: rgba(20, 12, 40, .35); border: 2px solid rgba(214, 184, 255, .35); }
#tactil .flecha { position: absolute; width: 0; height: 0; opacity: .55; border: 4.5vmin solid transparent; }
#tactil .flecha.on { opacity: 1; }
#tactil .f-izq { left: 3vmin; top: 50%; transform: translateY(-50%); border-right: 6vmin solid #e9dcff; border-left: 0; }
#tactil .f-der { right: 3vmin; top: 50%; transform: translateY(-50%); border-left: 6vmin solid #e9dcff; border-right: 0; }
#tactil .f-arr { top: 3vmin; left: 50%; transform: translateX(-50%); border-bottom: 6vmin solid #e9dcff; border-top: 0; }
#tactil .f-aba { bottom: 3vmin; left: 50%; transform: translateX(-50%); border-top: 6vmin solid #e9dcff; border-bottom: 0; }
#tactil .boton { display: flex; align-items: center; justify-content: center; border-radius: 50%;
  font: bold 3.4vmin/1 system-ui, sans-serif; color: #f4ecff; letter-spacing: .02em; text-align: center;
  background: rgba(40, 22, 80, .45); border: 2px solid rgba(214, 184, 255, .5); }
#tactil .boton.on { background: rgba(155, 92, 255, .75); border-color: #fff; }
#tactil .b-salto { right: max(3vmin, env(safe-area-inset-right)); bottom: 6vmin; width: 22vmin; height: 22vmin; font-size: 4vmin; }
#tactil .b-atencion { right: calc(max(3vmin, env(safe-area-inset-right)) + 24vmin); bottom: 3vmin; width: 19vmin; height: 19vmin; font-size: 2.8vmin;
  background: rgba(120, 30, 60, .45); border-color: rgba(255, 138, 148, .6); }
#tactil .b-e { right: calc(max(3vmin, env(safe-area-inset-right)) + 4vmin); bottom: 30vmin; width: 15vmin; height: 15vmin; font-size: 5vmin; }
#tactil .b-pausa { right: max(2vmin, env(safe-area-inset-right)); top: 2vmin; width: auto; height: auto; padding: 1.6vmin 2.6vmin;
  border-radius: 2vmin; font-size: 2.8vmin; }
#girar { display: none; position: fixed; inset: 0; z-index: 20; background: #07050d; color: #e9dcff;
  font: 600 5vmin/1.4 system-ui, sans-serif; text-align: center; align-items: center; justify-content: center; padding: 8vmin; }
#girar span { display: block; font-size: 16vmin; margin-bottom: 4vmin; }
@media (orientation: portrait) { #girar { display: flex; } }
`;

/** Botón que mantiene pulsadas unas teclas mientras el dedo esté encima. */
function boton(padre: HTMLElement, clase: string, etiqueta: string, codigos: string[]) {
  const b = document.createElement('div');
  b.className = `zona boton ${clase}`;
  b.textContent = etiqueta;
  padre.appendChild(b);
  const dedos = new Set<number>();
  const fin = (e: PointerEvent) => {
    if (!dedos.delete(e.pointerId)) return;
    if (dedos.size === 0) { codigos.forEach(subir); b.classList.remove('on'); }
  };
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    if (dedos.size === 0) { codigos.forEach(bajar); b.classList.add('on'); }
    dedos.add(e.pointerId);
  });
  b.addEventListener('pointerup', fin);
  b.addEventListener('pointercancel', fin);
  b.addEventListener('lostpointercapture', fin);
}

/** Cruceta: se puede deslizar el dedo de una dirección a otra sin levantarlo. */
function cruceta(padre: HTMLElement) {
  const z = document.createElement('div');
  z.className = 'zona cruceta';
  const flechas = {
    ArrowLeft: 'f-izq', ArrowRight: 'f-der', ArrowUp: 'f-arr', ArrowDown: 'f-aba',
  } as const;
  const el: Record<string, HTMLElement> = {};
  for (const [code, clase] of Object.entries(flechas)) {
    const f = document.createElement('div');
    f.className = `flecha ${clase}`;
    z.appendChild(f);
    el[code] = f;
  }
  padre.appendChild(z);
  let activas = new Set<string>();
  let dedo: number | null = null;
  const poner = (nuevas: Set<string>) => {
    for (const c of activas) if (!nuevas.has(c)) { subir(c); el[c].classList.remove('on'); }
    for (const c of nuevas) if (!activas.has(c)) { bajar(c); el[c].classList.add('on'); }
    activas = nuevas;
  };
  const leer = (e: PointerEvent) => {
    const r = z.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const radio = r.width / 2, muerta = radio * 0.18;
    const s = new Set<string>();
    if (Math.abs(dx) > muerta && Math.abs(dx) >= Math.abs(dy) * 0.6) s.add(dx < 0 ? 'ArrowLeft' : 'ArrowRight');
    // arriba/abajo solo si el dedo va claramente en vertical (arriba también salta)
    if (Math.abs(dy) > radio * 0.45 && Math.abs(dy) > Math.abs(dx) * 1.2) s.add(dy < 0 ? 'ArrowUp' : 'ArrowDown');
    poner(s);
  };
  z.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (dedo !== null) return;
    dedo = e.pointerId;
    z.setPointerCapture(e.pointerId);
    leer(e);
  });
  z.addEventListener('pointermove', (e) => { if (e.pointerId === dedo) leer(e); });
  const fin = (e: PointerEvent) => { if (e.pointerId !== dedo) return; dedo = null; poner(new Set()); };
  z.addEventListener('pointerup', fin);
  z.addEventListener('pointercancel', fin);
  z.addEventListener('lostpointercapture', fin);
}

/** Pantalla completa y horizontal (donde el navegador lo permite: Android sí, iPhone no). */
function pantallaCompleta() {
  const doc = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void };
  const yaEsta = document.fullscreenElement || (document as unknown as { webkitFullscreenElement?: Element }).webkitFullscreenElement;
  if (yaEsta) return;
  const p = doc.requestFullscreen?.({ navigationUI: 'hide' }) ?? (doc.webkitRequestFullscreen?.(), undefined);
  Promise.resolve(p)
    .then(() => (screen.orientation as unknown as { lock?: (o: string) => Promise<void> })?.lock?.('landscape'))
    .catch(() => {});
}

/** Crea los controles en pantalla (solo en dispositivos táctiles). */
export function crearControlesTactiles() {
  if (!esTactil) return;
  document.documentElement.classList.add('tactil');
  const estilo = document.createElement('style');
  estilo.textContent = CSS;
  document.head.appendChild(estilo);

  const capa = document.createElement('div');
  capa.id = 'tactil';
  cruceta(capa);
  boton(capa, 'b-salto', 'SALTO', ['Space']);
  boton(capa, 'b-atencion', 'ATENCIÓN', ['ShiftLeft']);
  boton(capa, 'b-e', 'E', ['KeyE']);
  boton(capa, 'b-pausa', 'PAUSA', ['Escape']);
  document.body.appendChild(capa);

  const girar = document.createElement('div');
  girar.id = 'girar';
  girar.innerHTML = '<div><span>⟳</span>Gira el teléfono para jugar en horizontal</div>';
  document.body.appendChild(girar);

  // primer toque: pantalla completa; al salir de la app, se sueltan todos los botones
  window.addEventListener('pointerdown', pantallaCompleta, { once: true, capture: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) soltarTodo(); });
  window.addEventListener('blur', soltarTodo);
  // sin menú contextual ni lupa al mantener pulsado
  window.addEventListener('contextmenu', (e) => e.preventDefault());
}

/** En móviles, los textos de ayuda nombran los botones en pantalla en vez de las teclas. */
export function adaptarTexto(t: string) {
  if (!esTactil) return t;
  return t
    .replace(/ · Mando: stick, A, gatillos, Start/g, '')
    .replace(/FLECHAS o A D/g, 'CRUCETA')
    .replace(/\bFLECHAS\b/g, 'CRUCETA')
    .replace(/\bESPACIO\b/g, 'SALTO')
    .replace(/\bSHIFT\b/g, 'ATENCIÓN')
    .replace(/\bESC\b/g, 'PAUSA');
}
