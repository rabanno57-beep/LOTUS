import { sfxr } from 'jsfxr';

// Efectos de sonido con jsfxr. Las definiciones están en public/assets/sfx/efectos.json
// (mismo formato que https://sfxr.me, así que se pueden ajustar allí y pegarlas de vuelta).

type Reproductor = { play: () => unknown; setVolume?: (v: number) => unknown };

const BASE = {
  oldParams: true, wave_type: 0, p_env_attack: 0, p_env_sustain: 0.1, p_env_punch: 0, p_env_decay: 0.2,
  p_base_freq: 0.4, p_freq_limit: 0, p_freq_ramp: 0, p_freq_dramp: 0, p_vib_strength: 0, p_vib_speed: 0,
  p_arp_mod: 0, p_arp_speed: 0, p_duty: 0.5, p_duty_ramp: 0, p_repeat_speed: 0, p_pha_offset: 0, p_pha_ramp: 0,
  p_lpf_freq: 1, p_lpf_ramp: 0, p_lpf_resonance: 0, p_hpf_freq: 0, p_hpf_ramp: 0,
  sound_vol: 0.25, sample_rate: 44100, sample_size: 8,
};

let definiciones: Record<string, Partial<typeof BASE>> = {};
const cache = new Map<string, Reproductor>();
const ultimo = new Map<string, number>();
let silenciado = false;

export const Sonido = {
  configurar(defs: Record<string, Partial<typeof BASE>>) { definiciones = defs; },
  silenciar(v: boolean) { silenciado = v; },
  /** Reproduce un efecto. minMs evita que suene en bucle demasiado seguido. */
  tocar(nombre: string, minMs = 30) {
    if (silenciado || !definiciones[nombre]) return;
    const t = performance.now();
    if (t - (ultimo.get(nombre) ?? -1e9) < minMs) return;
    ultimo.set(nombre, t);
    try {
      let r = cache.get(nombre);
      if (!r) {
        r = sfxr.toAudio({ ...BASE, ...definiciones[nombre] }) as Reproductor;
        cache.set(nombre, r);
      }
      r.play();
    } catch {
      /* el navegador aún no permite audio: se ignora */
    }
  },
};
