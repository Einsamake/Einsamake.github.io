type FieldCube = { x: number; y: number; radius: number; bend: number };
type ParticleField = {
  width: number;
  height: number;
  time: number;
  readingInset: number | undefined;
  cubes: readonly FieldCube[];
};

// Tracks alternate sides so the narrow layout can draw a smaller subset.
const tracks = [
  { side: 'left',  phase: 0.13, duration: 36, offset: 0.12, arc: 0.67, down: true,  radius: 1.05, opacity: 0.26 },
  { side: 'right', phase: 0.47, duration: 40, offset: 0.18, arc: 0.60, down: false, radius: 1.20, opacity: 0.25 },
  { side: 'left',  phase: 0.56, duration: 43, offset: 0.16, arc: 0.67, down: true,  radius: 1.30, opacity: 0.27 },
  { side: 'right', phase: 0.26, duration: 35, offset: 0.11, arc: 0.73, down: true,  radius: 0.90, opacity: 0.23 },
  { side: 'left',  phase: 0.70, duration: 39, offset: 0.35, arc: 0.46, down: false, radius: 0.95, opacity: 0.24 },
  { side: 'right', phase: 0.71, duration: 46, offset: 0.15, arc: 0.69, down: true,  radius: 1.25, opacity: 0.26 },
  { side: 'left',  phase: 0.31, duration: 41, offset: 0.08, arc: 0.48, down: true,  radius: 1.15, opacity: 0.25 },
  { side: 'right', phase: 0.85, duration: 38, offset: 0.34, arc: 0.49, down: true,  radius: 0.95, opacity: 0.22 },
  { side: 'left',  phase: 0.45, duration: 45, offset: 0.31, arc: 0.55, down: true,  radius: 1.40, opacity: 0.23 },
  { side: 'right', phase: 0.16, duration: 37, offset: 0.29, arc: 0.54, down: false, radius: 1.10, opacity: 0.27 },
  { side: 'left',  phase: 0.85, duration: 47, offset: 0.14, arc: 0.63, down: false, radius: 1.15, opacity: 0.23 },
  { side: 'right', phase: 0.62, duration: 42, offset: 0.12, arc: 0.47, down: true,  radius: 1.20, opacity: 0.24 },
] as const;

function smoothStep(value: number) {
  const clamped = Math.min(1, Math.max(0, value));
  return clamped * clamped * (3 - 2 * clamped);
}

export function drawSideParticles(context: CanvasRenderingContext2D, field: ParticleField) {
  const { width, height, time, readingInset, cubes } = field;
  const narrow = width <= 672;
  const lane = Math.min(width * (narrow ? 0.20 : 0.25), readingInset ?? width);
  const count = narrow ? 8 : tracks.length;
  const fadeDistance = Math.min(64, height * 0.12);
  context.fillStyle = '#444';

  for (const track of tracks.slice(0, count)) {
    const progress = (track.phase + time / track.duration) % 1;
    const side = track.side === 'left' ? 1 : -1;
    const inward = (track.offset + track.arc * Math.sin(Math.PI * progress)) * lane;
    let x = side === 1 ? inward : width - inward;
    let y = (track.down ? progress : 1 - progress) * height;

    for (const cube of cubes) {
      const dx = x - cube.x;
      const dy = y - cube.y;
      const proximity = 1 - Math.hypot(dx, dy) / cube.radius;
      if (proximity <= 0) continue;

      // The turn grows near a cube and vanishes smoothly at the edge of its influence.
      const direction = track.down ? 1 : -1;
      const turn = direction * side * smoothStep(proximity) * (0.7 + cube.bend * 0.9);
      const cos = Math.cos(turn);
      const sin = Math.sin(turn);
      x = cube.x + dx * cos - dy * sin;
      y = cube.y + dx * sin + dy * cos;
    }

    const distanceFromSide = side === 1 ? x : width - x;
    const edgeFade = smoothStep(Math.min(y, height - y) / fadeDistance) *
      smoothStep(distanceFromSide / Math.min(18, lane * 0.4));
    const laneFade = smoothStep((lane - distanceFromSide) / Math.max(3, lane * 0.22));
    const opacity = track.opacity * edgeFade * laneFade;
    if (opacity < 0.01) continue;

    context.globalAlpha = opacity;
    context.beginPath();
    context.arc(x, y, track.radius, 0, 2 * Math.PI);
    context.fill();
  }
}
