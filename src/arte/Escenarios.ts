import { Pincel, tono, mezcla, azar, type Color } from './Pincel';

// Escenarios ilustrados (pixel art) para las cinemáticas, inspirados en las ilustraciones del tráiler:
// paleta suave, luz cálida, contornos oscuros y muchos detalles pequeños.
// Cada uno mide ANCHO_CINE x ALTO_CINE; en pantalla se ve una "ventana" de 124 px de alto
// (VENTANA indica dónde empieza), entre las franjas negras de la cinemática.
export const ANCHO_CINE = 344;
export const ALTO_CINE = 196;
export const ALTO_VENTANA = 124;

/** Fila del escenario donde empieza la parte visible (para que el suelo y los pies queden a la vista). */
export const VENTANA: Record<string, number> = {
  negro: 36, 'casa-atardecer': 46, 'cuarto-noche': 54, 'cuarto-dia': 54, cocina: 54, 'salon-clases': 54,
  'bosque-lluvia': 46, 'bosque-sol': 46, 'botas-arbol': 42, telefono: 20, 'habitacion-pantallas': 34,
  'ciudad-scroll': 44, laberinto: 42, 'escuela-amarilla': 46, 'casa-infancia': 40, 'torre-notificaciones': 44,
  'patio-daniel': 44, 'salon-espejos': 34, 'torre-negra': 48, 'sala-algoritmo': 40, 'habitacion-blanca': 34,
  'salon-pantallas-gris': 34, 'patio-mama': 40, parque: 46,
};

type Pintor = (p: Pincel, r: () => number) => void;
const W = ANCHO_CINE, H = ALTO_CINE;
const LINEA = 0x24161c;

// ---------------------------------------------------------------- piezas reutilizables
/** Luz suave: anillos de trama cada vez menos densos (solo sobre lo ya pintado). */
function resplandor(p: Pincel, cx: number, cy: number, radio: number, color: Color) {
  p.soloSobre((q) => { for (let k = 4; k >= 1; k--) { const r = (radio * k) / 4; const d = 0.12 * (5 - k); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { if (x * x + y * y > r * r) continue; const b = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][((cy + y) & 3) * 4 + ((cx + x) & 3)]; if ((b + 0.5) / 16 < d) q.punto(cx + x, cy + y, color); } } });
}
function cielo(p: Pincel, colores: Color[], alto = H) { p.degradado(0, 0, W, alto, colores); }

function nubes(p: Pincel, r: () => number, color: Color, n: number, yMax: number) {
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = 8 + r() * yMax, w = 18 + r() * 22;
    p.elipse(x, y, w, 5 + r() * 3, color).elipse(x - w * 0.4, y + 2, w * 0.5, 4, color).elipse(x + w * 0.4, y + 2, w * 0.55, 4, color);
    p.soloSobre((q) => q.rect(x - w, y + 3, w * 2, 3, tono(color, 0.9)), [color]);
  }
}

function arbol(p: Pincel, x: number, suelo: number, alto: number, hoja: Color, tronco: Color, r: () => number) {
  p.rect(x - 3, suelo - alto, 6, alto, tronco).rect(x + 1, suelo - alto, 2, alto, tono(tronco, 0.72));
  p.linea(x - 1, suelo - alto * 0.6, x - 8, suelo - alto - 2, tronco);
  for (let i = 0; i < 8; i++) {
    const ox = (r() - 0.5) * 28, oy = (r() - 0.5) * 18;
    p.elipse(x + ox, suelo - alto - 5 + oy, 9 + r() * 6, 7 + r() * 4, i % 3 === 0 ? tono(hoja, 0.82) : hoja);
  }
  p.elipse(x - 6, suelo - alto - 13, 6, 3, tono(hoja, 1.25)).elipse(x + 4, suelo - alto - 9, 4, 2, tono(hoja, 1.2));
}

function piedra(p: Pincel, x: number, y: number, w: number, c: Color) {
  p.elipse(x, y, w, w * 0.55, c).elipse(x - w * 0.3, y - w * 0.22, w * 0.4, w * 0.2, tono(c, 1.25));
  p.soloSobre((q) => q.rect(x - w, y + w * 0.2, w * 2, w, tono(c, 0.8)), [c]);
}

function ventana(p: Pincel, x: number, y: number, w: number, h: number, vidrio: Color, marco: Color, cortina?: Color) {
  p.rect(x - 3, y - 3, w + 6, h + 6, marco).rect(x, y, w, h, vidrio);
  p.trama(x, y, w, h / 2, null, tono(vidrio, 1.08), 0.25);
  p.rect(x + w / 2 - 1, y, 2, h, marco).rect(x, y + h / 2 - 1, w, 2, marco);
  p.linea(x + 3, y + h - 4, x + 9, y + 3, tono(vidrio, 1.3));
  p.rect(x - 5, y + h + 3, w + 10, 2, tono(marco, 0.8));
  if (cortina) { p.rect(x - 8, y - 5, 7, h + 9, cortina).rect(x + w + 1, y - 5, 7, h + 9, cortina); p.rect(x - 6, y - 5, 1, h + 9, tono(cortina, 0.8)).rect(x + w + 3, y - 5, 1, h + 9, tono(cortina, 0.8)); }
}

function pantalla(p: Pincel, x: number, y: number, w: number, h: number, color: Color, r: () => number) {
  p.rect(x - 1, y - 1, w + 2, h + 2, 0x0d0a16).rect(x, y, w, h, color);
  for (let i = 0; i < 3; i++) p.rect(x + 2 + r() * Math.max(1, w - 8), y + 2 + r() * Math.max(1, h - 5), 2 + r() * 5, 1 + r() * 2, tono(color, 1.4));
  p.rect(x, y, w, 1, tono(color, 1.25));
}

function suelo(p: Pincel, y: number, c: Color, r: () => number) {
  p.rect(0, y, W, H - y, c);
  p.rect(0, y, W, 1, tono(c, 1.25));
  for (let i = 0; i < 80; i++) p.punto(r() * W, y + 2 + r() * (H - y), tono(c, r() < 0.5 ? 0.86 : 1.12));
}

function pisoMadera(p: Pincel, y: number, c: Color) {
  p.rect(0, y, W, H - y, c).rect(0, y, W, 1, tono(c, 1.3));
  for (let j = y + 6; j < H; j += 6) p.rect(0, j, W, 1, tono(c, 0.82));
  for (let j = y; j < H; j += 6) for (let x = ((j / 6) % 2) * 22; x < W; x += 44) p.rect(x, j + 1, 1, 5, tono(c, 0.82));
}

function papelTapiz(p: Pincel, alto: number, base: Color, motivo: Color) {
  p.rect(0, 0, W, alto, base);
  for (let x = 4; x < W; x += 12) for (let y = 6; y < alto; y += 12) p.punto(x + ((y / 12) % 2) * 6, y, motivo);
  p.rect(0, alto - 6, W, 6, tono(base, 0.85)).rect(0, alto - 6, W, 1, tono(base, 1.1)); // zócalo
}

function botaGrande(p: Pincel, x: number, y: number, s: number) {
  const rojo = 0xe8303a, oscuro = 0xa01622, luz = 0xff8a94, suela = 0x3a1a1a;
  p.poligono([[x, y], [x + 7 * s, y], [x + 7 * s, y + 9 * s], [x + 12 * s, y + 10 * s], [x + 13 * s, y + 13 * s], [x - s, y + 13 * s]], rojo);
  p.rect(x - s, y + 12 * s, 14 * s, 2 * s, suela);
  p.rect(x + 5 * s, y, 2 * s, 10 * s, oscuro).rect(x + 7 * s, y + 10 * s, 5 * s, 2 * s, oscuro);
  p.rect(x + s, y + s, s, 7 * s, luz).rect(x + 8 * s, y + 10 * s, 3 * s, Math.max(1, s / 2), luz);
  for (let i = 0; i < 4; i++) p.rect(x + 1.5 * s, y + (2 + i * 2) * s, 4 * s, Math.max(1, s / 2), 0x2a1416);
  p.rect(x - 1, y - 1, 7 * s + 2, 2, LINEA);
}

/** Leo dormido: cabeza con el cabello alborotado sobre la almohada, cobija hasta el hombro. */
function leoDurmiendo(p: Pincel, x: number, y: number, cobija: Color) {
  const pelo = 0x7a4626;
  p.elipse(x, y, 10, 9, 0xf0c49c);
  p.elipse(x - 3, y - 5, 12, 7, pelo);
  for (let i = 0; i < 6; i++) p.poligono([[x - 13 + i * 4, y - 7], [x - 10 + i * 4, y - 7], [x - 15 + i * 5, y - 15 + (i % 2) * 4]], pelo);
  p.linea(x + 1, y + 1, x + 3, y + 2, 0x17121c).linea(x + 6, y + 1, x + 8, y + 2, 0x17121c);
  p.punto(x + 9, y + 4, 0xe8907e);
  p.poligono([[x - 14, y + 6], [x + 30, y + 4], [x + 110, y + 6], [x + 110, y + 40], [x - 18, y + 40]], cobija);
  p.linea(x + 10, y + 12, x + 100, y + 14, tono(cobija, 0.8)).linea(x + 30, y + 22, x + 105, y + 22, tono(cobija, 0.8));
}

function cuarto(p: Pincel, r: () => number, dia: boolean) {
  const pared = dia ? 0x8a86b0 : 0x3a3a62;
  papelTapiz(p, 168, pared, tono(pared, dia ? 1.08 : 1.15));
  // ventana con cortinas
  ventana(p, 20, 46, 58, 50, dia ? 0xbfe4ff : 0x1c1c3a, dia ? 0x6a6a8a : 0x2a2a4a, dia ? 0xd8c8e8 : 0x4a4270);
  if (!dia) { p.elipse(64, 58, 5, 5, 0xfff4d0); for (let i = 0; i < 6; i++) p.punto(26 + r() * 46, 50 + r() * 40, 0xffffff); }
  else p.elipse(32, 56, 14, 4, 0xffffff);
  // pósters del tráiler: planeta y el invasor pixelado, "GAME ON"
  p.rect(140, 42, 36, 46, 0x26264a).elipse(158, 64, 8, 8, 0xb8b0d8).linea(144, 70, 172, 58, 0xe8e0ff).punto(148, 50, 0xffffff).punto(170, 80, 0xffffff);
  p.rect(186, 46, 34, 40, 0x26264a);
  invasor(p, 192, 56, 0xb8b0d8);
  // repisa con libros
  p.rect(232, 70, 56, 3, 0x5a3e2a);
  for (let i = 0; i < 9; i++) p.rect(236 + i * 5, 58 + (i % 3), 4, 12 - (i % 3), [0xc85a4a, 0x4a8ac8, 0xe8c84a, 0x6ab06a][i % 4]);
  // cama
  p.rect(48, 124, 196, 50, 0x40508a).rect(44, 112, 8, 64, 0x5a3e2a).rect(44, 110, 10, 4, 0x7a5a3e);
  p.elipse(84, 128, 24, 8, 0xe6e6f0).elipse(84, 126, 20, 5, 0xf8f8ff);
  leoDurmiendo(p, 88, 122, dia ? 0x4a5a9a : 0x2c3a6a);
  // mesita de noche con el teléfono (luz)
  p.rect(262, 134, 48, 42, 0x5a3e2a).rect(262, 134, 48, 4, 0x7a5a3e).rect(270, 150, 32, 2, 0x3e2a1c);
  p.rect(276, 126, 22, 9, 0x10101a).rect(278, 127, 18, 7, dia ? 0x9ff3ff : 0xbff8ff);
  pisoMadera(p, 176, dia ? 0x8a6a52 : 0x3e3248);
  if (dia) p.soloSobre((q) => { for (let i = 0; i < 3; i++) q.poligono([[80 + i * 30, 46], [96 + i * 30, 46], [190 + i * 30, 176], [170 + i * 30, 176]], 0xfff0d0); }, [pared, tono(pared, 1.08), tono(pared, 0.85), 0x8a6a52]);
}

function invasor(p: Pincel, x: number, y: number, c: Color) {
  const filas = ['..#.....#..', '...#...#...', '..#######..', '.##.###.##.', '###########', '#.#######.#', '#.#.....#.#', '...##.##...'];
  filas.forEach((f, j) => [...f].forEach((ch, i) => { if (ch === '#') p.rect(x + i * 2, y + j * 2, 2, 2, c); }));
}

function bosque(p: Pincel, r: () => number, sol: boolean) {
  const k = sol ? { cielo: [0x8ac8ff, 0xc8e8ff, 0xfff0c8], lejos: 0x7ab08a, medio: 0x3f8a4e, cerca: 0x2f6a3a, tronco: 0x5a3a26, tierra: 0x7a6a42, agua: 0x6ab0e0, piedra: 0x8a8a92 }
    : { cielo: [0x2a3a5a, 0x3a5070, 0x4a6680], lejos: 0x2a4a48, medio: 0x24442e, cerca: 0x1c3a26, tronco: 0x3a2a22, tierra: 0x3a3428, agua: 0x4a6a8a, piedra: 0x4a4a52 };
  cielo(p, k.cielo, 120);
  nubes(p, r, sol ? 0xffffff : 0x5a6e8a, 7, 40);
  for (let i = 0; i < 12; i++) p.elipse(i * 32 + r() * 10, 112, 26, 34, k.lejos);
  for (let i = 0; i < 9; i++) arbol(p, i * 42 + r() * 10, 150, 40 + r() * 22, k.medio, k.tronco, r);
  suelo(p, 150, k.tierra, r);
  // sendero
  p.poligono([[120, 150], [200, 150], [260, 196], [80, 196]], tono(k.tierra, 1.12));
  // arroyo con reflejos
  p.poligono([[0, 170], [110, 164], [210, 176], [W, 168], [W, 184], [0, 188]], k.agua);
  for (let i = 0; i < 14; i++) p.rect(r() * W, 170 + r() * 14, 4 + r() * 8, 1, tono(k.agua, 1.3));
  for (let i = 0; i < 9; i++) piedra(p, r() * W, 158 + r() * 34, 5 + r() * 6, k.piedra);
  for (let i = 0; i < 5; i++) arbol(p, i * 80 + 10 + r() * 20, 196, 50 + r() * 20, k.cerca, tono(k.tronco, 0.8), r);
  // helechos en primer plano
  for (let i = 0; i < 16; i++) { const x = r() * W; p.poligono([[x, 196], [x - 8, 180 - r() * 8], [x + 2, 192]], k.cerca).poligono([[x, 196], [x + 9, 182 - r() * 8], [x + 1, 192]], tono(k.cerca, 1.15)); }
  if (sol) p.soloSobre((q) => { for (let i = 0; i < 4; i++) q.poligono([[40 + i * 70, 0], [56 + i * 70, 0], [120 + i * 70, 150], [96 + i * 70, 150]], 0xfff4c8); }, [k.lejos, k.medio]);
}

// ---------------------------------------------------------------- escenarios
const ESCENARIOS: Record<string, Pintor> = {
  negro: (p, r) => {
    p.rect(0, 0, W, H, 0x07050d);
    for (let i = 0; i < 40; i++) p.punto(r() * W, r() * H, 0x14101e);
  },

  'casa-atardecer': (p, r) => {
    cielo(p, [0x2a2050, 0x6a4a8a, 0xe8907e, 0xffc48a], 130);
    nubes(p, r, 0xb87a9a, 5, 50);
    for (let x = 0; x < W; x += 30 + r() * 20) p.rect(x, 96 + r() * 16, 28, 40, 0x3a2e52); // tejados lejanos
    arbol(p, 30, 172, 40, 0x2f5a3a, 0x4a3226, r);
    // casa (como en el tráiler): techo plano, toldo, ventana iluminada, aire acondicionado
    p.rect(70, 74, 196, 98, 0x6a5e86).rect(70, 74, 196, 6, 0x4a3e66).rect(62, 66, 212, 10, 0x2c2440).rect(150, 50, 26, 18, 0x4a3e66);
    p.soloSobre((q) => q.trama(70, 80, 196, 92, null, 0x74689a, 0.18));
    p.rect(206, 104, 38, 68, 0x2c2440).rect(210, 108, 30, 64, 0x3a3052).rect(236, 136, 2, 6, 0xc8b8a0);
    p.rect(200, 96, 50, 6, 0x2c2440);
    ventana(p, 96, 100, 74, 42, 0xffd28a, 0x2c2440);
    leoDurmiendo(p, 128, 128, 0x3a4a7a);
    p.soloSobre((q) => q.rect(0, 146, W, 50, 0x2c2440), [0x3a4a7a]);
    p.rect(250, 150, 16, 12, 0x8a86a0).rect(252, 152, 12, 1, 0x5a5670).rect(252, 156, 12, 1, 0x5a5670); // aire acondicionado
    p.rect(60, 162, 220, 14, 0x5a5078).rect(60, 162, 220, 1, 0x7a70a0);
    for (let i = 0; i < 9; i++) p.elipse(80 + i * 22, 162, 12, 7, i % 2 ? 0x2f5a3a : 0x3a6a46);
    p.rect(296, 40, 3, 140, 0x2c2440).linea(297, 44, 344, 30, 0x2c2440).linea(297, 48, 344, 56, 0x2c2440); // poste y cables
    suelo(p, 176, 0x4a4466, r);
  },

  'cuarto-noche': (p, r) => cuarto(p, r, false),
  'cuarto-dia': (p, r) => cuarto(p, r, true),

  cocina: (p, r) => {
    papelTapiz(p, 176, 0xe8d2b4, 0xd8c09c);
    p.rect(110, 70, 230, 26, 0xf0ece4); for (let x = 110; x < 340; x += 8) for (let y = 70; y < 96; y += 8) p.rect(x, y, 7, 7, 0xf8f4ec); // azulejos
    for (let i = 0; i < 4; i++) p.rect(116 + i * 56, 22, 50, 40, 0xc8925a).rect(118 + i * 56, 24, 46, 36, 0xb8804a).rect(160 + i * 56, 38, 2, 6, 0xf0d8b0); // alacenas
    p.rect(14, 54, 70, 122, 0xe4e4e8).rect(16, 56, 66, 54, 0xf0f0f4).rect(74, 72, 3, 18, 0x9a9a9a).rect(74, 120, 3, 22, 0x9a9a9a); // refrigerador
    p.rect(24, 64, 8, 8, 0xff6a6a).rect(40, 66, 6, 6, 0x6ab0ff).rect(54, 62, 10, 6, 0xffd060); // imanes
    p.rect(110, 96, 230, 56, 0xa8724a).rect(110, 96, 230, 4, 0xd8a878).rect(110, 112, 230, 1, 0x8a5a3a);
    for (let i = 0; i < 5; i++) p.rect(118 + i * 46, 118, 38, 30, 0x9a6440).rect(134 + i * 46, 128, 6, 2, 0xd8b890);
    p.rect(190, 84, 24, 12, 0x5a5a62).rect(186, 82, 32, 3, 0x7a7a82); // olla
    ventana(p, 250, 26, 60, 34, 0xbfe4ff, 0xa8724a, 0xffd8c0);
    pisoMadera(p, 176, 0xc8a882);
    p.soloSobre((q) => q.trama(0, 0, W, H, null, 0xfff0c8, 0.08));
    void r;
  },

  'salon-clases': (p, r) => {
    papelTapiz(p, 180, 0xd8c8b8, 0xccb8a6);
    p.rect(20, 40, 140, 66, 0x8a6a4a).rect(24, 44, 132, 58, 0x2f5a3a);
    p.linea(34, 56, 70, 56, 0xe8f0e8).linea(34, 64, 90, 64, 0xe8f0e8).linea(34, 72, 60, 72, 0xe8f0e8);
    p.linea(108, 60, 132, 80, 0xe8f0e8).linea(132, 60, 108, 80, 0xe8f0e8);
    p.rect(30, 104, 120, 3, 0x6a4a3a);
    ventana(p, 214, 32, 100, 70, 0xbfe4ff, 0x8a8a8a);
    p.elipse(250, 90, 24, 14, 0x6ab06a);
    p.elipse(188, 32, 9, 9, 0xf4f4f4).linea(188, 32, 188, 26, LINEA).linea(188, 32, 192, 34, LINEA); // reloj
    for (let fila = 0; fila < 2; fila++) for (let i = 0; i < 4; i++) {
      const x = 22 + i * 82 + fila * 10, y = 140 + fila * 26;
      p.rect(x + 8, y - 12, 26, 14, 0x3a4a6a).rect(x, y, 52, 5, 0xa8724a).rect(x, y, 52, 1, 0xd8a878).rect(x + 4, y + 5, 3, 16, 0x6a4a3a).rect(x + 45, y + 5, 3, 16, 0x6a4a3a);
    }
    pisoMadera(p, 186, 0xb09a86);
    void r;
  },

  'bosque-lluvia': (p, r) => bosque(p, r, false),
  'bosque-sol': (p, r) => bosque(p, r, true),

  'botas-arbol': (p, r) => {
    p.degradado(0, 0, W, H, [0x1e3326, 0x2a4632, 0x324a36]);
    for (let i = 0; i < 14; i++) p.elipse(r() * W, r() * 130, 22, 15, i % 2 ? 0x24442e : 0x2a4c34);
    // tronco grande con corteza y raíces
    p.rect(232, 0, 64, 170, 0x5a3a26).rect(276, 0, 20, 170, 0x3e281a).rect(238, 0, 6, 170, 0x7a5236);
    for (let y = 6; y < 160; y += 14) p.linea(248, y, 252 + (y % 3) * 3, y + 9, 0x3e281a).linea(266, y + 5, 262, y + 13, 0x3e281a);
    p.poligono([[226, 170], [244, 150], [250, 172]], 0x5a3a26).poligono([[290, 172], [300, 150], [318, 172]], 0x4a301e);
    suelo(p, 168, 0x3a3428, r);
    for (let i = 0; i < 6; i++) p.elipse(40 + i * 40, 182, 14, 3, 0x4a6a8a); // charcos
    botaGrande(p, 148, 126, 3);
    botaGrande(p, 186, 128, 3);
    for (let i = 0; i < 14; i++) { const x = r() * 220; p.poligono([[x, 196], [x - 8, 172 - r() * 10], [x + 2, 190]], 0x2f6a3a); }
  },

  telefono: (p) => {
    p.degradado(0, 0, W, H, [0x141020, 0x1a1428]);
    p.elipse(172, 110, 110, 90, 0x1c2238); // halo de la pantalla
    p.soloSobre((q) => q.trama(0, 0, W, H, null, 0x24304e, 0.3), [0x1c2238]);
    // mano
    p.elipse(172, 224, 96, 56, 0xe8b890).elipse(96, 176, 16, 30, 0xe8b890).elipse(250, 172, 14, 26, 0xe8b890);
    p.soloSobre((q) => q.rect(0, 190, W, 10, 0xd8a47c), [0xe8b890]);
    // teléfono
    p.rect(98, 18, 148, 178, 0x0c0c12).rect(100, 20, 144, 176, 0x16161e).rect(103, 28, 138, 152, 0x1d2238);
    p.rect(160, 22, 24, 3, 0x2a2a36).rect(98, 60, 1, 20, 0x2a2a36);
    p.linea(108, 32, 120, 32, 0x3a4468).rect(222, 31, 14, 3, 0x3a4468); // barra de estado
  },

  'habitacion-pantallas': (p, r) => {
    p.rect(0, 0, W, H, 0x07070c);
    for (let fila = 0; fila < 5; fila++) for (let col = 0; col < 12; col++) {
      if (r() < 0.15) continue;
      const x = col * 29 + 4 + r() * 4, y = fila * 28 + 6 + r() * 4;
      pantalla(p, x, y, 24, 18, r() < 0.75 ? 0x12121c : [0xff5ad9, 0x5ff2ff, 0xffe45c, 0x9b5cff][Math.floor(r() * 4)], r);
    }
    p.rect(0, 150, W, 46, 0x0c0c14);
    for (let i = 0; i < 30; i++) p.rect(r() * W, 152 + r() * 40, 10 + r() * 12, 1, 0x1a1a2a); // reflejos en el suelo espejo
  },

  'ciudad-scroll': (p, r) => {
    cielo(p, [0x0b0620, 0x2a1452, 0x4a2270], 150);
    for (let i = 0; i < 60; i++) p.punto(r() * W, r() * 80, 0xc8b8ff);
    for (let i = 0; i < 14; i++) {
      const w = 22 + r() * 26, h = 70 + r() * 90, x = i * 26 + r() * 6 - 10;
      p.rect(x, H - h, w, h, 0x22163f).rect(x + 1, H - h - 1, w - 2, 1, 0x22163f).rect(x + w / 2 - 2, H - h + 2, 4, 1, 0x3a2766);
      for (let k = 0; k < 22; k++) p.rect(x + 2 + r() * (w - 6), H - h + 5 + r() * (h - 10), 2, 2, [0xff5ad9, 0x5ff2ff, 0xffe45c, 0x9b5cff][k % 4]);
    }
    pantalla(p, 118, 46, 96, 54, 0xff5ad9, r);
    p.rect(162, 100, 6, 30, 0x120b24);
  },

  laberinto: (p, r) => {
    p.rect(0, 0, W, H, 0x061a16);
    // pasillo en perspectiva que se pierde al fondo
    p.poligono([[0, 0], [150, 70], [150, 140], [0, H]], 0x0b2620).poligono([[W, 0], [194, 70], [194, 140], [W, H]], 0x0b2620);
    p.rect(150, 70, 44, 70, 0x041210).rect(164, 96, 16, 44, 0x0e2a24);
    for (let i = 0; i < 6; i++) {
      const t = i / 6, x0 = t * 140, y0 = t * 64, h = H - t * 120;
      pantalla(p, x0 + 6, y0 + h * 0.25, 18 - t * 10, h * 0.22, r() < 0.5 ? 0x123a30 : 0x3dffb0, r);
      pantalla(p, W - x0 - 24 + t * 10, y0 + h * 0.3, 18 - t * 10, h * 0.2, r() < 0.5 ? 0x123a30 : 0x3dffb0, r);
    }
    p.rect(150, 36, 44, 30, 0x0e2a24).elipse(172, 51, 11, 11, 0xe8fff4).linea(172, 51, 172, 44, 0x0e2a24).linea(172, 51, 178, 54, 0x0e2a24); // reloj
    suelo(p, 182, 0x0a2420, r);
  },

  'escuela-amarilla': (p, r) => {
    cielo(p, [0x6ab4ff, 0xa8d8ff, 0xe0f2ff], 130);
    nubes(p, r, 0xffffff, 5, 30);
    p.rect(60, 70, 224, 106, 0xf2c84a).rect(56, 64, 232, 8, 0xc8942e).rect(60, 72, 224, 4, 0xd8ac3a);
    p.soloSobre((q) => q.trama(60, 76, 224, 100, null, 0xe8bc40, 0.2));
    for (const x of [76, 120, 214, 258]) ventana(p, x, 90, 22, 22, 0xbfe4ff, 0xffffff);
    p.rect(152, 116, 40, 60, 0x8a5a3a).rect(156, 120, 32, 56, 0x9a6a44).rect(171, 120, 2, 56, 0x6a4a2a);
    p.rect(146, 108, 52, 6, 0xc8942e);
    p.rect(300, 40, 2, 136, 0x8a8a8a).rect(302, 42, 22, 14, 0x3a8a4a); // asta con bandera
    arbol(p, 22, 176, 40, 0x4a9a56, 0x6a4a2e, r);
    for (let x = 0; x < W; x += 8) p.rect(x, 168, 2, 10, 0xe8e0d0); // cerca
    p.rect(0, 170, W, 2, 0xe8e0d0);
    suelo(p, 176, 0x9ac46a, r);
  },

  'casa-infancia': (p, r) => {
    papelTapiz(p, 162, 0xf2e2c8, 0xe6d0b0);
    // repisa con LA fotografía, iluminada
    p.rect(214, 70, 96, 5, 0x8a5a3a).rect(214, 75, 96, 2, 0x6a4a2a);
    p.rect(244, 44, 26, 26, 0x5a3a2a).rect(246, 46, 22, 22, 0xffe8b0).elipse(252, 56, 3, 4, 0x7a4626).elipse(262, 56, 3, 4, 0x1c1820);
    resplandor(p, 257, 57, 34, 0xfff4d0);
    for (let i = 0; i < 4; i++) p.rect(40 + i * 30, 50 + (i % 2) * 8, 20, 18, 0x5a3a2a).rect(42 + i * 30, 52 + (i % 2) * 8, 16, 14, [0xbfe4ff, 0xffd28a, 0xc8f0c8, 0xffc0c8][i]);
    // mesa con fotos, sillón y juguetes
    p.rect(40, 116, 120, 6, 0xa8724a).rect(44, 122, 4, 40, 0x6a4a3a).rect(152, 122, 4, 40, 0x6a4a3a);
    for (let i = 0; i < 4; i++) p.rect(54 + i * 24, 110, 14, 6, [0xffffff, 0xfff0d0, 0xffffff, 0xe8e0ff][i]);
    p.rect(190, 120, 120, 30, 0xc86a5a).rect(186, 110, 128, 12, 0xb85a4a).rect(190, 150, 8, 12, 0x5a3a2a).rect(302, 150, 8, 12, 0x5a3a2a);
    pisoMadera(p, 162, 0xc8a882);
    p.elipse(170, 178, 70, 10, 0xd86a5a); // tapete
    for (let i = 0; i < 6; i++) p.rect(110 + i * 7, 168 - (i % 3) * 6, 6, 6, [0xff5a5a, 0x5aa0ff, 0xffe45c, 0x6fd27a][i % 4]); // bloques
    void r;
  },

  'torre-notificaciones': (p, r) => {
    p.degradado(0, 0, W, H, [0x2a0f2a, 0x5a1a4a, 0x8a2a5a]);
    p.rect(134, 10, 76, 186, 0x1a0a1e).rect(138, 16, 68, 4, 0xff5ad9).rect(150, 150, 44, 46, 0x2a0f2a);
    for (let y = 30; y < 140; y += 16) for (let x = 142; x < 200; x += 14) p.rect(x, y, 8, 8, r() < 0.5 ? 0x3a1238 : 0xff9ae6);
    for (let i = 0; i < 80; i++) {
      const x = r() * W, y = r() * 170, s = 2 + r() * 5;
      p.elipse(x, y, s, s, 0xf5f1e6).punto(x + s - 1, y - s + 1, 0xff4a6a);
    }
    suelo(p, 182, 0x2a0f2a, r);
  },

  'patio-daniel': (p, r) => {
    cielo(p, [0x8ac8ff, 0xd8f0ff], 110);
    nubes(p, r, 0xffffff, 4, 30);
    p.rect(0, 74, W, 62, 0xe8d8c0).rect(0, 74, W, 4, 0xc8b8a0);
    ventana(p, 30, 88, 40, 30, 0xbfe4ff, 0xffffff, 0xffd8e0);
    suelo(p, 136, 0x8ac46a, r);
    const carton = 0xc89a5a;
    const cajas: [number, number, number, number][] = [[64, 140, 20, 22], [88, 130, 16, 32], [108, 146, 24, 16], [136, 124, 14, 38], [154, 140, 22, 22], [180, 134, 18, 28], [202, 148, 26, 14], [232, 138, 16, 24]];
    for (const [x, y, w, h] of cajas) {
      p.rect(x, y, w, h, carton).rect(x, y, w, 2, tono(carton, 1.2)).rect(x + w - 3, y, 3, h, tono(carton, 0.8));
      for (let k = 0; k < Math.floor(w / 6); k++) for (let j = 0; j < Math.floor(h / 8); j++) p.rect(x + 3 + k * 5, y + 5 + j * 7, 2, 3, 0x5a3a2a);
    }
    p.rect(104, 158, 100, 3, carton).rect(104, 157, 100, 1, tono(carton, 1.25)); // el puente de cartón
    p.rect(136, 116, 2, 8, 0x8a5a3a).rect(138, 116, 6, 4, 0xff6a6a); // banderita
  },

  'salon-espejos': (p, r) => {
    p.degradado(0, 0, W, H, [0x2a2418, 0x3a3020]);
    for (let i = 0; i < 7; i++) {
      const x = 8 + i * 48;
      p.rect(x, 22, 40, 138, 0xc8a84a).rect(x + 2, 24, 36, 134, 0x8a7434).rect(x + 4, 26, 32, 130, mezcla(0xbfe4ff, 0xe8e0ff, r()));
      p.trama(x + 4, 26, 32, 130, null, 0xd8ecff, 0.2);
      p.linea(x + 9, 34, x + 21, 64, 0xffffff).linea(x + 11, 34, x + 23, 64, 0xffffff);
      p.rect(x + 16, 16, 8, 6, 0xe8c85a); // adorno
    }
    suelo(p, 160, 0x3a3020, r);
    for (let i = 0; i < 7; i++) p.rect(8 + i * 48 + 4, 164, 32, 22, 0x4a4030); // reflejos en el piso
    p.trama(0, 160, W, 36, null, 0x5a4a30, 0.25);
  },

  'torre-negra': (p, r) => {
    p.degradado(0, 0, W, H, [0x050308, 0x1a0a2a, 0x2a0a3a]);
    for (let i = 0; i < 90; i++) p.punto(r() * W, r() * 120, 0x6a4a8a);
    p.rect(126, 0, 92, 172, 0x07040d);
    for (let i = 0; i < 70; i++) p.rect(130 + r() * 84, r() * 166, 3, 2, [0xc46bff, 0x5ff2ff, 0xff5ad9][i % 3]);
    p.poligono([[0, 178], [126, 168], [218, 168], [W, 178], [W, 182], [0, 182]], 0x1a1424);
    p.rect(160, 140, 24, 28, 0x120a1e); // entrada
    p.rect(0, 182, W, 14, 0x050308);
  },

  'sala-algoritmo': (p, r) => {
    p.rect(0, 0, W, H, 0x07040d);
    for (let i = 0; i < 34; i++) { const a = (i / 34) * Math.PI * 2; pantalla(p, 172 + Math.cos(a) * 150 - 10, 70 + Math.sin(a) * 50, 18, 12, r() < 0.5 ? 0x1a1030 : 0x3a1d5a, r); }
    p.elipse(172, 190, 160, 30, 0x120a1e).elipse(172, 186, 120, 18, 0x1a1028).elipse(172, 184, 60, 8, 0x2a1a40);
  },

  'habitacion-blanca': (p, r) => {
    p.degradado(0, 0, W, H, [0xfafaff, 0xf0eef6]);
    p.trama(0, 146, W, 50, 0xf0eef6, 0xe4e0ec, 0.3);
    p.rect(0, 146, W, 1, 0xd8d2e4);
    p.elipse(172, 150, 30, 4, 0xe0dcea); // sombra
    p.rect(150, 86, 44, 30, 0x2a2a34).rect(153, 89, 38, 24, 0x101018).rect(170, 116, 4, 32, 0x2a2a34).rect(162, 146, 20, 3, 0x2a2a34);
    void r;
  },

  'salon-pantallas-gris': (p, r) => {
    p.rect(0, 0, W, H, 0x18161e);
    for (let i = 0; i < 45; i++) {
      const x = (i % 9) * 38 + 4, y = Math.floor(i / 9) * 32 + 6;
      pantalla(p, x, y, 32, 24, 0x4a4858, r);
      // en todas aparece la misma silueta frente a un teléfono
      p.elipse(x + 16, y + 10, 3, 3, 0x2a2834).rect(x + 13, y + 13, 6, 8, 0x2a2834).rect(x + 18, y + 15, 2, 3, 0x9ff3ff);
    }
    suelo(p, 166, 0x24222c, r);
  },

  'patio-mama': (p, r) => {
    cielo(p, [0x8ac8ff, 0xfff0c8], 110);
    p.rect(0, 50, W, 96, 0xe8d8c0).trama(0, 50, W, 96, null, 0xdccab0, 0.15);
    ventana(p, 40, 70, 50, 36, 0xbfe4ff, 0xffffff, 0xffd8e0);
    p.rect(250, 70, 94, 6, 0x8a5a3a);
    for (let x = 254; x < W; x += 12) p.rect(x, 76, 3, 62, 0x8a5a3a);
    p.rect(278, 62, 9, 7, 0x6a4a3a).punto(286, 63, 0xffd060).punto(282, 61, 0x6a4a3a); // pájaro sobre la cerca
    suelo(p, 140, 0x8ac46a, r);
    for (let i = 0; i < 5; i++) {
      const x = 110 + i * 26;
      p.rect(x, 152, 14, 12, 0xb8643a).rect(x - 1, 151, 16, 3, 0xd07a4a);
      p.elipse(x + 7, 144, 8, 7, 0x3a8a46).elipse(x + 4, 140, 3, 2, 0xff8ab0).elipse(x + 10, 142, 2, 2, 0xffe060);
    }
  },

  parque: (p, r) => {
    cielo(p, [0x7ab8ff, 0xc8e8ff, 0xfff0d8], 130);
    nubes(p, r, 0xffffff, 5, 30);
    for (let x = 0; x < W; x += 34) p.rect(x, 104 + r() * 10, 30, 40, 0xa8b8d0); // edificios lejanos
    for (let i = 0; i < 7; i++) arbol(p, 14 + i * 54, 150, 34 + r() * 16, i % 2 ? 0x4a9a56 : 0x3f8a4a, 0x6a4a2e, r);
    suelo(p, 150, 0x8ac46a, r);
    p.rect(0, 168, W, 12, 0xd8c8a0).rect(0, 168, W, 1, 0xe8dcc0); // camino
    p.rect(118, 148, 64, 4, 0x8a5a3a).rect(118, 141, 64, 3, 0x8a5a3a).rect(122, 152, 3, 12, 0x5a3a2a).rect(175, 152, 3, 12, 0x5a3a2a); // banca
    p.rect(250, 110, 2, 56, 0x3a3a44).elipse(251, 108, 4, 3, 0xfff4c0); // farola
    for (let i = 0; i < 30; i++) p.punto(r() * W, 152 + r() * 14, [0xff8ab0, 0xffe060, 0xffffff][i % 3]); // flores
  },
};

export function existeEscenario(id: string) { return id in ESCENARIOS; }

/** Dibuja un escenario completo con su semilla (siempre igual). */
export function dibujarEscenario(id: string) {
  const p = new Pincel(ANCHO_CINE, ALTO_CINE);
  (ESCENARIOS[id] ?? ESCENARIOS.negro)(p, azar(id.length * 977 + id.charCodeAt(0)));
  return p;
}
