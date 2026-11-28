declare module 'jsfxr' {
  export const sfxr: {
    toAudio(def: object | string): { play(): unknown; setVolume?(v: number): unknown };
    generate(preset: string): object;
  };
}
