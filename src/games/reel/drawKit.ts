/**
 * Reel Bay's drawn stand-in pictures (docs/REEL-PLAN.md section 6): every fish, the float and a few small things, drawn in
 * code until James's paintings arrive (art.ts). Fish face right (nose at +x) and are drawn about `len` pixels long.
 */
import { fishArt, picture } from './art';

export interface FishLook {
  back: string;
  belly: string;
  fin: string;
  /** Half the body's depth as a share of its length. */
  h: number;
  kind?: 'fish' | 'flat' | 'eel' | 'octo' | 'boot';
  bars?: string;
  spots?: string;
  stripe?: string;
  tail?: string;
  /** Big pectoral fins (gurnard, albacore). */
  wings?: string;
}

export const LOOKS: Record<string, FishLook> = {
  sprat: { back: '#4f7fa6', belly: '#e8f3fa', fin: '#9ec2da', h: 0.12 },
  spotty: { back: '#7fa07a', belly: '#e6efd2', fin: '#8fb08a', h: 0.17, spots: '#2e4a3a' },
  mullet: { back: '#6f8a8f', belly: '#eef2ee', fin: '#9db3b6', h: 0.15, stripe: '#4d6468' },
  kahawai: { back: '#2f6b8a', belly: '#e9f2f4', fin: '#2a5870', h: 0.16, spots: '#173a4c', tail: '#2a5870' },
  snapper: { back: '#e0707a', belly: '#fbe0dc', fin: '#d9565f', h: 0.24, spots: '#4aa6d8' },
  gurnard: { back: '#d9533f', belly: '#f8d4c4', fin: '#d9533f', h: 0.17, wings: '#2fa5a0' },
  flounder: { back: '#b8a070', belly: '#efe3c4', fin: '#a08a5a', h: 0.34, kind: 'flat', spots: '#6a5a3a' },
  trevally: { back: '#4c86a8', belly: '#f0f4f2', fin: '#e8c43a', h: 0.21, stripe: '#e8c43a', tail: '#e8c43a' },
  kingfish: { back: '#2f6890', belly: '#f2f5f2', fin: '#e6c53a', h: 0.17, stripe: '#e6c53a', tail: '#e6c53a' },
  bluecod: { back: '#5f86a6', belly: '#d5dfe2', fin: '#4d7494', h: 0.22, spots: '#2f4f6a' },
  parore: { back: '#4a4a3e', belly: '#8c8c78', fin: '#35352c', h: 0.3 },
  moki: { back: '#d8745a', belly: '#f6dcc8', fin: '#c45a44', h: 0.22, bars: '#6a2a24' },
  wrasse: { back: '#e08a38', belly: '#f6dcae', fin: '#4aa0c8', h: 0.19, bars: '#7a4a1e' },
  butterfish: { back: '#4b5f3a', belly: '#9aaa6a', fin: '#3a4a2c', h: 0.13, spots: '#2a3a20' },
  johndory: { back: '#c4b24a', belly: '#f2e9a8', fin: '#9aa23a', h: 0.34, spots: '#2a2a22' },
  tarakihi: { back: '#9aaeb8', belly: '#f4f6f4', fin: '#e6b84a', h: 0.21, stripe: '#3a4a54' },
  hapuku: { back: '#7a7062', belly: '#c4baa8', fin: '#5f574c', h: 0.2 },
  bluenose: { back: '#4f7a96', belly: '#c8d6dc', fin: '#3f6580', h: 0.21 },
  conger: { back: '#54596a', belly: '#b5b8c2', fin: '#454a5a', h: 0.065, kind: 'eel' },
  octopus: { back: '#c4524a', belly: '#e0867a', fin: '#c4524a', h: 0.3, kind: 'octo', spots: '#f4c4b4' },
  albacore: { back: '#27508c', belly: '#e2ecf2', fin: '#e0c43a', h: 0.17, wings: '#3a6ab0', stripe: '#7ab0e0' },
  gumboot: { back: '#2f6a3a', belly: '#1d4326', fin: '#1d4326', h: 0.3, kind: 'boot' },
};

const LOOK_DEFAULT: FishLook = LOOKS.kahawai;

function bodyPath(ctx: CanvasRenderingContext2D, len: number, h: number): void {
  const L = len / 2;
  const H = h * len;
  ctx.beginPath();
  ctx.moveTo(L, 0);
  ctx.bezierCurveTo(L * 0.7, -H * 1.05, -L * 0.3, -H * 1.2, -L * 0.82, -H * 0.18);
  ctx.lineTo(-L * 0.82, H * 0.18);
  ctx.bezierCurveTo(-L * 0.3, H * 1.2, L * 0.7, H * 1.05, L, 0);
  ctx.closePath();
}

/** One fish, centred on (x, y), nose to the right. `wag` is the tail's swing (-1..1). */
export function drawFish(
  ctx: CanvasRenderingContext2D, id: string, x: number, y: number, len: number,
  o: { flip?: boolean; wag?: number; alpha?: number; silhouette?: string; rot?: number } = {},
): void {
  const look = LOOKS[id] ?? LOOK_DEFAULT;
  const sil = o.silhouette;
  const col = (c: string) => sil ?? c;
  ctx.save();
  ctx.translate(x, y);
  if (o.rot) ctx.rotate(o.rot);
  if (o.flip) ctx.scale(-1, 1);
  ctx.globalAlpha = o.alpha ?? 1;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const wag = o.wag ?? 0;
  const L = len / 2;
  const H = look.h * len;
  const line = sil ? sil : 'rgba(20,40,60,0.55)';
  const lw = Math.max(1, len / 60);

  if (look.kind === 'boot') {
    // An old gumboot: leg, ankle and a turned-up toe.
    const k = len / 100;
    ctx.fillStyle = col('#2f6a3a');
    ctx.strokeStyle = line;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(-30 * k, -48 * k);
    ctx.lineTo(-4 * k, -48 * k);
    ctx.lineTo(-2 * k, -4 * k);
    ctx.bezierCurveTo(14 * k, -2 * k, 40 * k, -8 * k, 50 * k, 4 * k);
    ctx.bezierCurveTo(54 * k, 18 * k, 40 * k, 24 * k, 30 * k, 24 * k);
    ctx.lineTo(-30 * k, 24 * k);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (!sil) {
      ctx.fillStyle = '#1d4326';
      ctx.fillRect(-30 * k, 14 * k, 80 * k, 10 * k);
      ctx.fillStyle = '#9bd0a0';
      ctx.fillRect(-26 * k, -44 * k, 5 * k, 38 * k);
      ctx.fillStyle = '#6a8a40';
      ctx.beginPath();
      ctx.arc(-18 * k, 6 * k, 5 * k, 0, 6.3);
      ctx.arc(2 * k, -30 * k, 4 * k, 0, 6.3);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (look.kind === 'octo') {
    const r = len * 0.3;
    ctx.fillStyle = col(look.back);
    ctx.strokeStyle = line;
    ctx.lineWidth = lw;
    for (let i = 0; i < 6; i++) {
      const a = -0.6 + i * 0.34;
      const sw = Math.sin(wag * 2 + i) * len * 0.05;
      ctx.beginPath();
      ctx.moveTo(-r * 0.2, (i - 2.5) * r * 0.28);
      ctx.bezierCurveTo(-L * 0.6, (i - 2.5) * r * 0.5 + sw, -L * 0.8, (i - 2.5) * r * 0.9 - sw, -L * 1.0, (i - 2.5) * r * 0.8 + a * 8);
      ctx.lineWidth = len * 0.09;
      ctx.strokeStyle = col(look.back);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(r * 0.25, 0, r * 1.05, r * 0.85, 0, 0, 6.3);
    ctx.fillStyle = col(look.back);
    ctx.fill();
    if (!sil) {
      ctx.fillStyle = look.spots ?? '#fff';
      for (const [dx, dy] of [[0.1, -0.35], [0.5, -0.1], [0.0, 0.2], [0.55, 0.35]]) {
        ctx.beginPath();
        ctx.arc(r * dx + r * 0.2, r * dy, r * 0.09, 0, 6.3);
        ctx.fill();
      }
      eye(ctx, r * 0.7, -r * 0.15, len * 0.07);
    }
    ctx.restore();
    return;
  }

  // Tail first (behind the body).
  const tailSw = wag * len * 0.06;
  ctx.fillStyle = col(look.tail ?? look.fin);
  ctx.strokeStyle = line;
  ctx.lineWidth = lw;
  if (look.kind === 'eel') {
    ctx.beginPath();
    ctx.moveTo(-L * 0.8, -H * 0.8);
    ctx.quadraticCurveTo(-L * 1.0, tailSw, -L * 0.8, H * 0.8);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-L * 0.74, 0);
    ctx.lineTo(-L * 1.06, -H * 1.05 + tailSw);
    ctx.quadraticCurveTo(-L * 0.9, tailSw * 0.5, -L * 1.06, H * 1.05 + tailSw);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // Dorsal fin and belly fin.
  if (look.kind !== 'eel') {
    ctx.fillStyle = col(look.fin);
    ctx.beginPath();
    ctx.moveTo(L * 0.3, -H * 0.95);
    ctx.quadraticCurveTo(-L * 0.05, -H * 1.9, -L * 0.5, -H * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(L * 0.05, H * 0.95);
    ctx.quadraticCurveTo(-L * 0.2, H * 1.7, -L * 0.45, H * 0.8);
    ctx.closePath();
    ctx.fill();
  }

  // The body, clipped for its markings.
  ctx.save();
  bodyPath(ctx, len, look.h);
  ctx.fillStyle = col(look.back);
  if (!sil) {
    const g = ctx.createLinearGradient(0, -H, 0, H);
    g.addColorStop(0, look.back);
    g.addColorStop(0.55, look.back);
    g.addColorStop(0.62, look.belly);
    g.addColorStop(1, look.belly);
    ctx.fillStyle = g;
  }
  ctx.fill();
  ctx.clip();
  if (!sil) {
    if (look.bars) {
      ctx.fillStyle = look.bars;
      ctx.globalAlpha = 0.55 * (o.alpha ?? 1);
      for (let i = 0; i < 3; i++) ctx.fillRect(-L * 0.45 + i * L * 0.4, -H * 1.3, len * 0.07, H * 2.6);
      ctx.globalAlpha = o.alpha ?? 1;
    }
    if (look.stripe) {
      ctx.fillStyle = look.stripe;
      ctx.globalAlpha = 0.85 * (o.alpha ?? 1);
      ctx.fillRect(-L * 0.8, -H * 0.12, L * 1.6, Math.max(2, H * 0.22));
      ctx.globalAlpha = o.alpha ?? 1;
    }
    if (look.spots) {
      ctx.fillStyle = look.spots;
      ctx.globalAlpha = 0.6 * (o.alpha ?? 1);
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.arc(-L * 0.5 + ((i * 37) % 100) / 100 * L * 1.3, -H * 0.7 + ((i * 53) % 100) / 100 * H * 0.9, Math.max(1.2, len * 0.016 + (i % 3) * 0.6), 0, 6.3);
        ctx.fill();
      }
      ctx.globalAlpha = o.alpha ?? 1;
    }
  }
  ctx.restore();
  bodyPath(ctx, len, look.h);
  ctx.stroke();
  if (!sil) {
    // Gill line, side fin and eye.
    ctx.strokeStyle = 'rgba(20,40,60,0.35)';
    ctx.beginPath();
    ctx.moveTo(L * 0.4, -H * 0.55);
    ctx.quadraticCurveTo(L * 0.3, 0, L * 0.4, H * 0.55);
    ctx.stroke();
    if (look.wings) {
      ctx.fillStyle = look.wings;
      ctx.beginPath();
      ctx.moveTo(L * 0.3, H * 0.1);
      ctx.quadraticCurveTo(-L * 0.1, H * 1.5, -L * 0.35, H * 0.9);
      ctx.quadraticCurveTo(-L * 0.1, H * 0.4, L * 0.3, H * 0.1);
      ctx.fill();
    }
    eye(ctx, L * 0.62, -H * 0.2, Math.max(2, len * 0.034));
  }
  ctx.restore();
}

function eye(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 6.3);
  ctx.fill();
  ctx.fillStyle = '#10202c';
  ctx.beginPath();
  ctx.arc(x + r * 0.2, y, r * 0.6, 0, 6.3);
  ctx.fill();
}

/** The red-and-white float, sitting on the water at (x, y) (its waterline), `s` pixels tall. */
export function drawFloat(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, dip = 0): void {
  const art = picture('float');
  if (art) {
    // James's painted float: ball and antenna about 1.15 s tall, its red-white middle near the water line.
    const fh = s * 1.15;
    const fw = fh * (art.naturalWidth / art.naturalHeight);
    ctx.drawImage(art, x - fw / 2, y + dip * s - s * 0.98, fw, fh);
    return;
  }
  ctx.save();
  ctx.translate(x, y + dip * s);
  const w = s * 0.34;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(30,20,20,0.7)';
  ctx.lineWidth = Math.max(1, s * 0.05);
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.2, w, s * 0.38, 0, 0, 6.3);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#ee2f2f';
  ctx.fillRect(-w, -s * 0.7, w * 2, s * 0.36);
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.2, w, s * 0.38, 0, 0, 6.3);
  ctx.stroke();
  ctx.fillStyle = '#ffd23a';
  ctx.fillRect(-s * 0.04, -s * 0.98, s * 0.08, s * 0.3);
  ctx.restore();
}

/** Draws a painted picture (if there is one) or the drawn fish into a small box; used by FishPic. */
export function drawFishPicture(ctx: CanvasRenderingContext2D, id: string, w: number, h: number, o: { silhouette?: boolean } = {}): void {
  ctx.clearRect(0, 0, w, h);
  const img = o.silhouette ? null : picture(fishArt(id));
  if (img) {
    const k = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    ctx.drawImage(img, (w - img.naturalWidth * k) / 2, (h - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
    return;
  }
  const look = LOOKS[id] ?? LOOK_DEFAULT;
  const boxLen = look.kind === 'boot' ? Math.min(w * 0.9, h * 1.6) : Math.min(w * 0.82, (h * 0.8) / Math.max(0.2, look.h * 2.3));
  drawFish(ctx, id, w / 2, h / 2, boxLen, o.silhouette ? { silhouette: '#12303f' } : {});
}
