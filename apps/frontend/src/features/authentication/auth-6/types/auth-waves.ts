/** Satu pita garis pada latar panel brand; semua ukuran relatif terhadap kanvas (0–1). */
export type AuthWaveRibbon = {
  lines: number;
  alpha: number;
  center: number;
  slope: number;
  sway: number;
  swayFrequency: number;
  swaySpeed: number;
  spread: number;
  spreadWave: number;
  spreadFrequency: number;
  spreadSpeed: number;
  phase: number;
  /** Gradien horizontal: [posisi 0–1, warna CSS]. */
  stops: readonly (readonly [number, string])[];
};
