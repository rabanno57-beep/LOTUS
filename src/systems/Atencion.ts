import type { Controles } from './Controles';

/**
 * Mecánica principal: "Prestar atención".
 * - activo: si ahora mismo Leo presta atención (decide si las plataformas reales son sólidas).
 * - nivel: valor suavizado 0..1 para los efectos visuales.
 */
export class Atencion {
  activo = false;
  nivel = 0;
  private alternado = false;

  /** Devuelve 'on' / 'off' cuando cambia, para sonidos. */
  actualizar(c: Controles, dt: number, modoAlternar: boolean, bloqueado: boolean): 'on' | 'off' | null {
    const antes = this.activo;
    if (modoAlternar) {
      if (c.pulsado('atencion')) this.alternado = !this.alternado;
      this.activo = this.alternado;
    } else {
      this.alternado = false;
      this.activo = c.mantenido('atencion');
    }
    if (bloqueado) this.activo = false;
    const objetivo = this.activo ? 1 : 0;
    const paso = dt / (this.activo ? 0.12 : 0.2);
    this.nivel = this.nivel < objetivo ? Math.min(objetivo, this.nivel + paso) : Math.max(objetivo, this.nivel - paso);
    return this.activo === antes ? null : this.activo ? 'on' : 'off';
  }

  reiniciar() { this.activo = false; this.nivel = 0; this.alternado = false; }
}
