// Progreso guardado en localStorage.

export interface Asistencia {
  velocidad: number; // 1, 0.8 o 0.6 (velocidad del juego)
  atencionSinFrenar: boolean; // prestar atención no hace más lento a Leo
  atencionAlternar: boolean; // pulsar una vez para activar/desactivar en vez de mantener
  persecucion: number; // 1 normal, 0.6 lenta, 0 desactivada
}

export interface Partida {
  version: 2;
  rama: string; // 'principal', 'continuar' o 'apagar'
  paso: number; // posición dentro de la rama (ver Flujo.ts)
  capitulo: string;
  sala: string;
  fragmentos: string[];
  dialogosVistos: string[];
  capitulosVistos: string[];
  finalesVistos: string[];
  juegoCompletado: boolean;
}

const CLAVE_PARTIDA = 'mas-alla-de-la-pantalla:partida';
const CLAVE_ASISTENCIA = 'mas-alla-de-la-pantalla:asistencia';

export const ASISTENCIA_NORMAL: Asistencia = { velocidad: 1, atencionSinFrenar: false, atencionAlternar: false, persecucion: 1 };

function leer<T>(clave: string): T | null {
  try {
    const t = localStorage.getItem(clave);
    return t ? (JSON.parse(t) as T) : null;
  } catch {
    return null;
  }
}
function escribir(clave: string, valor: unknown) {
  try { localStorage.setItem(clave, JSON.stringify(valor)); } catch { /* sin almacenamiento: se juega sin guardar */ }
}

export const Guardado = {
  partida(): Partida | null {
    const p = leer<Partida>(CLAVE_PARTIDA);
    return p && p.version === 2 ? p : null;
  },
  nueva(capitulo = 'cap1', sala = 'sala1'): Partida {
    const p: Partida = {
      version: 2, rama: 'principal', paso: 0, capitulo, sala, fragmentos: [], dialogosVistos: [],
      capitulosVistos: [], finalesVistos: [], juegoCompletado: false,
    };
    escribir(CLAVE_PARTIDA, p);
    return p;
  },
  guardar(p: Partida) { escribir(CLAVE_PARTIDA, p); },
  asistencia(): Asistencia { return { ...ASISTENCIA_NORMAL, ...(leer<Asistencia>(CLAVE_ASISTENCIA) ?? {}) }; },
  guardarAsistencia(a: Asistencia) { escribir(CLAVE_ASISTENCIA, a); },
};
