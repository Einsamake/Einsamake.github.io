type FieldCube = { x: number; y: number; radius: number; bend: number };
type ParticleField = {
  width: number;
  height: number;
  time: number;
  contentInset: number | undefined;
  cubes: readonly FieldCube[];
};

// Tracks alternate sides so the narrow layout can draw a smaller subset.
const tracks = [
  { side: 'left',  phase: 0.13, duration: 36, offset: 0.12, arc: 0.60, down: true,  radius: 1.55, opacity: 0.39 },
  { side: 'right', phase: 0.47, duration: 40, offset: 0.18, arc: 0.53, down: false, radius: 1.70, opacity: 0.37 },
  { side: 'left',  phase: 0.56, duration: 43, offset: 0.16, arc: 0.61, down: true,  radius: 1.80, opacity: 0.40 },
  { side: 'right', phase: 0.26, duration: 35, offset: 0.11, arc: 0.64, down: true,  radius: 1.40, opacity: 0.34 },
  { side: 'left',  phase: 0.70, duration: 39, offset: 0.31, arc: 0.42, down: false, radius: 1.45, opacity: 0.36 },
  { side: 'right', phase: 0.71, duration: 46, offset: 0.15, arc: 0.60, down: true,  radius: 1.75, opacity: 0.39 },
  { side: 'left',  phase: 0.31, duration: 41, offset: 0.08, arc: 0.48, down: true,  radius: 1.65, opacity: 0.37 },
  { side: 'right', phase: 0.85, duration: 38, offset: 0.31, arc: 0.43, down: true,  radius: 1.45, opacity: 0.33 },
  { side: 'left',  phase: 0.45, duration: 45, offset: 0.29, arc: 0.45, down: true,  radius: 1.90, opacity: 0.34 },
  { side: 'right', phase: 0.16, duration: 37, offset: 0.29, arc: 0.46, down: false, radius: 1.58, opacity: 0.40 },
  { side: 'left',  phase: 0.85, duration: 47, offset: 0.14, arc: 0.58, down: false, radius: 1.64, opacity: 0.34 },
  { side: 'right', phase: 0.62, duration: 42, offset: 0.12, arc: 0.47, down: true,  radius: 1.72, opacity: 0.36 },
] as const;

function smoothStep(value: number) {
  const clamped = Math.min(1, Math.max(0, value));
  return clamped * clamped * (3 - 2 * clamped);
}

export function drawSideParticles(context: CanvasRenderingContext2D, field: ParticleField) {
  const { width, height, time, contentInset, cubes } = field;
  const narrow = width <= 672;
  const lane = Math.min(width * (narrow ? 0.20 : 0.25), contentInset ?? width);
  const count = narrow ? 8 : tracks.length;
  const fadeDistance = Math.min(64, height * 0.12);
  const particleColor = '#383838';
  context.fillStyle = particleColor;
  context.lineWidth = 0.9;
  context.lineCap = 'round';
  context.setLineDash([]);

  const position = (track: (typeof tracks)[number], progress: number) => {
    const side = track.side === 'left' ? 1 : -1;
    const inward = (track.offset + track.arc * Math.sin(Math.PI * progress)) * lane;
    const startX = side === 1 ? inward : width - inward;
    let x = startX;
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

    // Keep the deflection inside the gutter, even when it is just a few pixels wide.
    const maxBend = lane * 0.18;
    x = startX + maxBend * Math.tanh((x - startX) / maxBend);
    return { x, y };
  };

  for (const track of tracks.slice(0, count)) {
    const progress = (track.phase + time / track.duration) % 1;
    const { x, y } = position(track, progress);
    const side = track.side === 'left' ? 1 : -1;
    const distanceFromSide = side === 1 ? x : width - x;
    const edgeFade = smoothStep(Math.min(y, height - y) / fadeDistance) *
      smoothStep(distanceFromSide / Math.min(18, lane * 0.4));
    const laneFade = smoothStep((lane - distanceFromSide) / Math.max(3, lane * 0.22));
    const opacity = track.opacity * edgeFade * laneFade;
    if (opacity < 0.01) continue;

    const tail = position(track, Math.max(0, progress - 7 / height));
    const gradient = context.createLinearGradient(tail.x, tail.y, x, y);
    gradient.addColorStop(0, '#38383800');
    gradient.addColorStop(1, particleColor);
    context.strokeStyle = gradient;
    context.globalAlpha = opacity * 0.72;
    context.beginPath();
    context.moveTo(tail.x, tail.y);
    context.lineTo(x, y);
    context.stroke();

    context.globalAlpha = opacity;
    context.beginPath();
    context.arc(x, y, track.radius, 0, 2 * Math.PI);
    context.fill();
  }
}
