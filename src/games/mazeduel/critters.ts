/** The explorers, drawn in code: a round body with ears, a face and little running feet. `r` is the body's radius. */

interface Look {
  body: string;
  belly: string;
  dark: string;
  ears: 'fox' | 'round' | 'eyes' | 'cat' | 'bunny' | 'none' | 'aerial' | 'spikes' | 'horn' | 'helmet' | 'wings';
  cheeks?: string;
  beak?: string;
  square?: boolean;
  patches?: boolean;
}

const LOOKS: Record<string, Look> = {
  fox: { body: '#ff8a3d', belly: '#fff4e6', dark: '#5b2b12', ears: 'fox', cheeks: '#ffc59a' },
  panda: { body: '#ffffff', belly: '#ffffff', dark: '#2b2d3a', ears: 'round', patches: true },
  frog: { body: '#6ccf4f', belly: '#dff7c4', dark: '#22541c', ears: 'eyes', cheeks: '#ff9fb0' },
  cat: { body: '#9aa5bd', belly: '#eef1f8', dark: '#343b52', ears: 'cat', cheeks: '#ffb3c4' },
  bunny: { body: '#ffd9e6', belly: '#ffffff', dark: '#6b3a4c', ears: 'bunny', cheeks: '#ff9dbb' },
  penguin: { body: '#33466f', belly: '#ffffff', dark: '#1a2340', ears: 'none', beak: '#ffb02e', cheeks: '#ffb3c4' },
  robot: { body: '#8fd3e8', belly: '#e9fbff', dark: '#1f4a5c', ears: 'aerial', square: true },
  dino: { body: '#3fb8a0', belly: '#e4f9c9', dark: '#12493f', ears: 'spikes', cheeks: '#8fe6cf' },
  ghost: { body: '#f3efff', belly: '#ffffff', dark: '#4a3b7a', ears: 'none', cheeks: '#d9b8ff' },
  unicorn: { body: '#fbeaff', belly: '#ffffff', dark: '#6b3f8c', ears: 'horn', cheeks: '#ffb0e0' },
  astro: { body: '#f4f6fb', belly: '#7fc4ff', dark: '#20304f', ears: 'helmet' },
  dragon: { body: '#e8495a', belly: '#ffe2a8', dark: '#5a1220', ears: 'wings', cheeks: '#ff9aa4' },
};

export interface Pose {
  /** 0 up, 1 right, 2 down, 3 left, -1 standing. */
  dir: number;
  moving: boolean;
  /** Seconds, for the bounce. */
  t: number;
  dizzy?: boolean;
  /** The ring under them. */
  ring?: string;
}

export function drawCritter(c: CanvasRenderingContext2D, id: string, x: number, y: number, r: number, pose: Pose) {
  const k = LOOKS[id] ?? LOOKS.fox;
  const run = pose.moving ? Math.sin(pose.t * 18) : 0;
  const hop = pose.moving ? Math.abs(run) * r * 0.16 : Math.sin(pose.t * 2.4) * r * 0.03;
  const lookX = pose.dizzy ? 0 : pose.dir === 1 ? 0.22 : pose.dir === 3 ? -0.22 : 0;
  const lookY = pose.dizzy ? 0 : pose.dir === 0 ? -0.16 : pose.dir === 2 ? 0.1 : 0;
  const disc = (dx: number, dy: number, rx: number, ry: number, fill: string) => {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(dx * r, dy * r, rx * r, ry * r, 0, 0, Math.PI * 2);
    c.fill();
  };
  const shape = (points: [number, number][], fill: string) => {
    c.fillStyle = fill;
    c.beginPath();
    points.forEach(([px, py], i) => (i ? c.lineTo(px * r, py * r) : c.moveTo(px * r, py * r)));
    c.closePath();
    c.fill();
  };
  c.save();
  c.translate(x, y);
  disc(0, 0.86, 0.85, 0.26, 'rgb(0 0 0 / 28%)');
  if (pose.ring) {
    c.strokeStyle = pose.ring;
    c.lineWidth = r * 0.17;
    c.beginPath();
    c.ellipse(0, r * 0.84, r * 0.98, r * 0.34, 0, 0, Math.PI * 2);
    c.stroke();
  }
  if (id !== 'ghost') {
    disc(-0.36, 0.82 - Math.max(0, run) * 0.22, 0.24, 0.17, k.dark);
    disc(0.36, 0.82 - Math.max(0, -run) * 0.22, 0.24, 0.17, k.dark);
  }
  c.translate(0, -hop);
  if (pose.dizzy) c.rotate(Math.sin(pose.t * 9) * 0.25);
  // Ears and other things behind the head.
  for (const s of [-1, 1]) {
    if (k.ears === 'fox' || k.ears === 'cat') {
      shape([[s * 0.86, -1.16], [s * 0.18, -0.74], [s * 0.86, -0.3]], k.body);
      shape([[s * 0.76, -0.95], [s * 0.4, -0.7], [s * 0.76, -0.46]], k.ears === 'fox' ? k.dark : '#ffb3c4');
    } else if (k.ears === 'round') disc(s * 0.68, -0.72, 0.32, 0.32, k.dark);
    else if (k.ears === 'bunny') {
      disc(s * 0.36, -1.18, 0.2, 0.58, k.body);
      disc(s * 0.36, -1.14, 0.1, 0.42, '#ff9dbb');
    } else if (k.ears === 'eyes') disc(s * 0.5, -0.74, 0.36, 0.36, k.body);
    else if (k.ears === 'horn') shape([[s * 0.8, -0.98], [s * 0.3, -0.76], [s * 0.78, -0.42]], k.body);
    else if (k.ears === 'wings') {
      shape([[s * 0.7, -0.1], [s * 1.5, -0.75], [s * 1.38, -0.1], [s * 1.5, 0.25], [s * 0.75, 0.35]], '#b92f45');
      shape([[s * 0.5, -1.2], [s * 0.24, -0.8], [s * 0.68, -0.66]], '#ffd98a');
    }
  }
  if (k.ears === 'spikes') for (const px of [-0.45, 0, 0.45]) shape([[px - 0.24, -0.78], [px, -1.28 + Math.abs(px) * 0.4], [px + 0.24, -0.78]], '#ffc84a');
  if (k.ears === 'aerial') {
    c.fillStyle = k.dark;
    c.fillRect(-0.05 * r, -1.25 * r, 0.1 * r, 0.4 * r);
    disc(0, -1.28, 0.16, 0.16, Math.sin(pose.t * 6) > 0 ? '#ff5470' : '#ffd23f');
  }
  // Body.
  c.lineWidth = r * 0.09;
  c.strokeStyle = k.dark;
  c.fillStyle = k.body;
  c.beginPath();
  if (k.square) c.roundRect(-0.84 * r, -0.86 * r, 1.68 * r, 1.66 * r, 0.38 * r);
  else if (id === 'ghost') {
    c.arc(0, -0.05 * r, 0.86 * r, Math.PI, 0);
    const w = Math.sin(pose.t * 7) * 0.08;
    c.lineTo(0.86 * r, 0.8 * r);
    for (let i = 0; i < 4; i++) c.quadraticCurveTo((0.65 - i * 0.43) * r, (i % 2 ? 0.95 : 0.6 + w) * r, (0.43 - i * 0.43) * r, 0.8 * r);
  } else c.ellipse(0, 0, 0.88 * r, 0.86 * r, 0, 0, Math.PI * 2);
  c.closePath();
  c.fill();
  c.stroke();
  if (k.ears === 'horn') {
    shape([[-0.17, -0.74], [0, -1.55], [0.17, -0.74]], '#ffcf4a');
    disc(-0.42, -0.72, 0.26, 0.2, '#ff8fd2');
    disc(-0.72, -0.44, 0.2, 0.26, '#9b8cff');
  }
  disc(lookX, 0.3 + lookY * 0.5, 0.52, 0.42, k.belly);
  if (k.ears === 'helmet') {
    c.fillStyle = '#20304f';
    c.beginPath();
    c.roundRect((-0.62 + lookX * 0.4) * r, (-0.52 + lookY * 0.4) * r, 1.24 * r, 0.82 * r, 0.36 * r);
    c.fill();
    disc(lookX, 0.6, 0.18, 0.1, '#ff5470');
  }
  // Face.
  const ex = lookX * 1.2;
  const ey = (k.ears === 'eyes' ? -0.7 : -0.14) + lookY;
  const gap = k.ears === 'eyes' ? 0.5 : 0.33;
  for (const s of [-1, 1]) {
    if (k.patches) disc(ex + s * gap, ey + 0.02, 0.25, 0.29, k.dark);
    disc(ex + s * gap, ey, 0.19, 0.22, '#ffffff');
    if (pose.dizzy) {
      c.strokeStyle = k.dark;
      c.lineWidth = r * 0.07;
      c.beginPath();
      for (let a = 0; a < 9; a += 0.4) c.lineTo((ex + s * gap + Math.cos(a + pose.t * 8) * a * 0.018) * r, (ey + Math.sin(a + pose.t * 8) * a * 0.018) * r);
      c.stroke();
    } else {
      disc(ex + s * gap + lookX * 0.3, ey + 0.02 + lookY * 0.3, 0.11, 0.14, '#1d1a2b');
      disc(ex + s * gap + lookX * 0.3 + 0.04, ey - 0.05 + lookY * 0.3, 0.04, 0.05, '#ffffff');
    }
    if (k.cheeks) disc(ex + s * 0.56, 0.18 + lookY, 0.13, 0.08, k.cheeks);
  }
  if (k.ears !== 'helmet') {
    if (k.beak) shape([[ex - 0.16, 0.1 + lookY], [ex + 0.16, 0.1 + lookY], [ex, 0.34 + lookY]], k.beak);
    else {
      if (k.ears === 'fox' || k.ears === 'cat' || k.ears === 'round' || k.ears === 'bunny') disc(ex, 0.12 + lookY, 0.09, 0.07, k.dark);
      c.strokeStyle = k.dark;
      c.lineWidth = r * 0.07;
      c.lineCap = 'round';
      c.beginPath();
      if (pose.dizzy) c.ellipse(ex * r, (0.32 + lookY) * r, 0.1 * r, 0.12 * r, 0, 0, Math.PI * 2);
      else c.arc(ex * r, (0.16 + lookY) * r, 0.17 * r, 0.25, Math.PI - 0.25);
      c.stroke();
    }
  }
  c.restore();
}
