import type Phaser from 'phaser';

// Lee la capa de objetos de un mapa de Tiled y la convierte en datos sencillos.

export interface ObjetoSala {
  tipo: string;
  x: number; y: number; w: number; h: number;
  props: Record<string, string | number | boolean>;
}

export function leerObjetos(map: Phaser.Tilemaps.Tilemap): ObjetoSala[] {
  const capa = map.getObjectLayer('objetos');
  if (!capa) return [];
  return capa.objects.map((o) => {
    const props: ObjetoSala['props'] = {};
    for (const p of (o.properties ?? []) as { name: string; value: string | number | boolean }[]) props[p.name] = p.value;
    return { tipo: o.type ?? '', x: o.x ?? 0, y: o.y ?? 0, w: o.width ?? 0, h: o.height ?? 0, props };
  });
}

export const num = (o: ObjetoSala, k: string, def = 0) => (typeof o.props[k] === 'number' ? (o.props[k] as number) : def);
export const str = (o: ObjetoSala, k: string, def = '') => (o.props[k] !== undefined ? String(o.props[k]) : def);
export const bool = (o: ObjetoSala, k: string, def = false) => (typeof o.props[k] === 'boolean' ? (o.props[k] as boolean) : def);

export function propiedadMapa(map: Phaser.Tilemaps.Tilemap, k: string): unknown {
  const props = (map.properties ?? []) as { name: string; value: unknown }[];
  return Array.isArray(props) ? props.find((p) => p.name === k)?.value : undefined;
}

/** Rectángulo de un objeto (los textos de Tiled se guardan con \n literal). */
export const textoProp = (o: ObjetoSala, k: string) => str(o, k).replace(/\\n/g, '\n');
