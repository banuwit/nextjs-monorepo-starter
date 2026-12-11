import type { AuthWaveRibbon } from "../types/auth-waves";

const RIBBONS: readonly AuthWaveRibbon[] = [
  {
    lines: 26,
    alpha: 0.6,
    center: 0.6,
    slope: 0.16,
    sway: 0.05,
    swayFrequency: 1.1,
    swaySpeed: 0.17,
    spread: 0.03,
    spreadWave: 0.11,
    spreadFrequency: 0.9,
    spreadSpeed: 0.13,
    phase: 2.4,
    stops: [
      [0, "rgb(45 74 148 / 0)"],
      [0.18, "rgb(45 74 148 / 1)"],
      [0.5, "rgb(142 34 43 / 1)"],
      [0.8, "rgb(160 128 5 / 1)"],
      [1, "rgb(160 128 5 / 0)"],
    ],
  },
  {
    lines: 52,
    alpha: 0.95,
    center: 0.5,
    slope: -0.3,
    sway: 0.07,
    swayFrequency: 0.85,
    swaySpeed: 0.21,
    spread: 0.1,
    spreadWave: 0.24,
    spreadFrequency: 0.7,
    spreadSpeed: 0.16,
    phase: 0.6,
    stops: [
      [0, "rgb(142 34 43 / 0)"],
      [0.2, "rgb(142 34 43 / 1)"],
      [0.55, "rgb(160 128 5 / 1)"],
      [0.85, "rgb(0 60 28 / 1)"],
      [1, "rgb(0 60 28 / 0)"],
    ],
  },
];

const TAU = 2 * Math.PI;
const SEGMENTS = 90;

function drawRibbon(
  context: CanvasRenderingContext2D,
  ribbon: AuthWaveRibbon,
  width: number,
  height: number,
  seconds: number,
) {
  const gradient = context.createLinearGradient(0, 0, width, 0);
  for (const [offset, color] of ribbon.stops) {
    gradient.addColorStop(offset, color);
  }
  context.strokeStyle = gradient;

  for (let line = 0; line < ribbon.lines; line++) {
    const position = line / (ribbon.lines - 1);
    // Garis tepi pita lebih redup daripada garis tengah.
    context.globalAlpha = ribbon.alpha * (0.3 + 0.7 * Math.sin(position * Math.PI));
    context.beginPath();

    for (let segment = 0; segment <= SEGMENTS; segment++) {
      // Digambar dari -10% sampai 110% lebar agar ujung garis berada di luar kanvas.
      const x = -0.1 + (segment / SEGMENTS) * 1.2;
      const center =
        ribbon.center +
        ribbon.slope * (x - 0.5) +
        ribbon.sway *
          Math.sin(
            x * ribbon.swayFrequency * TAU +
              seconds * ribbon.swaySpeed +
              ribbon.phase,
          );
      const spread =
        ribbon.spread +
        ribbon.spreadWave *
          Math.sin(
            x * ribbon.spreadFrequency * TAU +
              seconds * ribbon.spreadSpeed +
              1.7 * ribbon.phase +
              0.9 * position,
          );
      const ripple =
        0.02 *
        Math.sin(2 * x * TAU + 2.4 * position + 0.35 * seconds + ribbon.phase);
      const px = x * width;
      const py = (center + (position - 0.5) * spread + ripple) * height;

      if (segment === 0) {
        context.moveTo(px, py);
      } else {
        context.lineTo(px, py);
      }
    }

    context.stroke();
  }
}

/** Menggambar satu frame pita garis; `width`/`height` dalam piksel CSS. */
export function drawAuthWaves(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  seconds: number,
) {
  context.clearRect(0, 0, width, height);
  context.lineWidth = 1;
  context.globalCompositeOperation = "source-over";
  for (const ribbon of RIBBONS) {
    drawRibbon(context, ribbon, width, height, seconds);
  }
}
