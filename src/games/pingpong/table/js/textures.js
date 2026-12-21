/**
 * Pictures drawn in code: the table top (one a cup), net, bat edge and handle, ball, floor and glow, and the soft studio light
 * everything reflects. From Hyper Ping Pong by Danji Tosaka (MIT); the table's words and the ball's stamp are ours.
 */
import * as THREE from 'three';

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

/** The table top in a cup's three colours (the middle, half way, the corners). */
export function tableTop(colours, maxAniso) {
  // 1) Tabletop Color, Roughness & Bump (2048x1024, U=length, V=width)
  const [tc, tctx] = makeCanvas(2048, 1024);
  const grad = tctx.createRadialGradient(1024, 512, 120, 1024, 512, 1220);
  grad.addColorStop(0, colours[0]);
  grad.addColorStop(0.6, colours[1]);
  grad.addColorStop(1, colours[2]);
  tctx.fillStyle = grad;
  tctx.fillRect(0, 0, 2048, 1024);

  // Subtle geometric championship center emblem
  tctx.save();
  tctx.translate(1024, 512);
  tctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
  tctx.lineWidth = 5;
  tctx.beginPath(); tctx.arc(0, 0, 210, 0, Math.PI * 2); tctx.stroke();
  tctx.beginPath(); tctx.arc(0, 0, 155, 0, Math.PI * 2); tctx.stroke();
  tctx.restore();

  // Micro-speckle matte paint grain
  for (let i = 0; i < 18000; i++) {
    const x = Math.random() * 2048;
    const y = Math.random() * 1024;
    tctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.018)' : 'rgba(0,0,0,0.025)';
    tctx.fillRect(x, y, 2, 2);
  }

  // Crisp 2cm matte white perimeter lines & 3mm center line (matte luminance so bloom stays on LEDs/sparks)
  const border = 26;
  tctx.fillStyle = '#eef3f8';
  tctx.fillRect(0, 0, 2048, border);
  tctx.fillRect(0, 1024 - border, 2048, border);
  tctx.fillRect(0, 0, border, 1024);
  tctx.fillRect(2048 - border, 0, border, 1024);
  // Center service line
  tctx.fillRect(0, 512 - 3, 2048, 6);

  const tableColorTex = new THREE.CanvasTexture(tc);
  tableColorTex.colorSpace = THREE.SRGBColorSpace;
  tableColorTex.anisotropy = maxAniso;

  tableColorTex.center.set(0.5, 0.5);
  tableColorTex.rotation = Math.PI / 2;
  return tableColorTex;
}

/** A speckled floor in one colour (grass, sand, snow, a court). */
export function floorTop(colour, maxAniso) {
  const [c, g] = makeCanvas(512, 512);
  g.fillStyle = colour;
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.08)';
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2 + Math.random() * 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 10);
  tex.anisotropy = maxAniso;
  return tex;
}

export function buildTextures(maxAniso) {
  // Tabletop Roughness & Bump
  const [rc, rctx] = makeCanvas(1024, 512);
  rctx.fillStyle = '#6c6c6c'; // ~0.42 base roughness
  rctx.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 28000; i++) {
    const v = 96 + Math.floor(Math.random() * 34);
    rctx.fillStyle = `rgb(${v},${v},${v})`;
    rctx.fillRect(Math.random() * 1024, Math.random() * 512, 2, 2);
  }
  // Slightly glossier white lines
  rctx.fillStyle = '#484848';
  rctx.fillRect(0, 0, 1024, 13);
  rctx.fillRect(0, 499, 1024, 13);
  rctx.fillRect(0, 0, 13, 512);
  rctx.fillRect(1011, 0, 13, 512);
  rctx.fillRect(0, 254, 1024, 4);

  const tableRoughTex = new THREE.CanvasTexture(rc);
  tableRoughTex.anisotropy = maxAniso;

  // 3) 5-Ply Wood + 2-Ply Carbon Edge Texture (256x64)
  const [edC, edCtx] = makeCanvas(256, 64);
  const plies = [
    ['#d9b382', 0, 10], ['#22252b', 10, 6], ['#b88952', 16, 12],
    ['#e5c89c', 28, 8], ['#b88952', 36, 12], ['#22252b', 48, 6], ['#d9b382', 54, 10]
  ];
  plies.forEach(([col, y, h]) => {
    edCtx.fillStyle = col;
    edCtx.fillRect(0, y, 256, h);
  });
  const edgeTex = new THREE.CanvasTexture(edC);
  edgeTex.colorSpace = THREE.SRGBColorSpace;
  edgeTex.wrapS = THREE.RepeatWrapping;

  // 4) Flared Wood Handle Texture (256x256)
  const [hdC, hdCtx] = makeCanvas(256, 256);
  hdCtx.fillStyle = '#3b2416';
  hdCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) {
    hdCtx.fillStyle = i % 2 === 0 ? 'rgba(210,150,90,0.09)' : 'rgba(15,8,4,0.16)';
    hdCtx.fillRect(Math.random() * 256, 0, 2 + Math.random() * 4, 256);
  }
  // Racing inlays
  hdCtx.fillStyle = '#0ea5e9';
  hdCtx.fillRect(68, 0, 14, 256);
  hdCtx.fillRect(174, 0, 14, 256);
  hdCtx.fillStyle = '#f8fafc';
  hdCtx.fillRect(82, 0, 5, 256);
  hdCtx.fillRect(169, 0, 5, 256);
  const handleTex = new THREE.CanvasTexture(hdC);
  handleTex.colorSpace = THREE.SRGBColorSpace;

  // 5) Woven Nylon Net Texture (512x128)
  const [netC, netCtx] = makeCanvas(512, 128);
  netCtx.clearRect(0, 0, 512, 128);
  netCtx.strokeStyle = 'rgba(215, 226, 240, 0.88)';
  netCtx.lineWidth = 2.2;
  for (let x = 0; x <= 512; x += 8) {
    netCtx.beginPath(); netCtx.moveTo(x, 14); netCtx.lineTo(x, 128); netCtx.stroke();
  }
  for (let y = 14; y <= 128; y += 8) {
    netCtx.beginPath(); netCtx.moveTo(0, y); netCtx.lineTo(512, y); netCtx.stroke();
  }
  // White woven cotton top tape
  netCtx.fillStyle = '#f8fafc';
  netCtx.fillRect(0, 0, 512, 15);
  netCtx.fillStyle = 'rgba(148,163,184,0.35)';
  netCtx.fillRect(0, 13, 512, 2);
  const netTex = new THREE.CanvasTexture(netC);
  netTex.colorSpace = THREE.SRGBColorSpace;
  netTex.wrapS = THREE.RepeatWrapping;
  netTex.repeat.set(3, 1);
  netTex.anisotropy = maxAniso;

  // 6) A ball with two stripes, so its spin is clearly visible in mid-air!
  const [blC, blCtx] = makeCanvas(512, 256);
  blCtx.fillStyle = '#fbfaf5';
  blCtx.fillRect(0, 0, 512, 256);
  // Subtle equatorial seam
  blCtx.fillStyle = 'rgba(200, 195, 180, 0.35)';
  blCtx.fillRect(0, 127, 512, 2);
  // Two bright stripes and a star each side
  blCtx.fillStyle = '#ff7a1a';
  blCtx.fillRect(0, 40, 512, 16);
  blCtx.fillRect(0, 200, 512, 16);
  blCtx.fillStyle = '#0284c7';
  blCtx.font = '900 60px Arial, sans-serif';
  blCtx.textAlign = 'center';
  [128, 384].forEach((cx) => blCtx.fillText('★', cx, 150));
  const ballTex = new THREE.CanvasTexture(blC);
  ballTex.colorSpace = THREE.SRGBColorSpace;
  ballTex.anisotropy = maxAniso;

  // 8) Particle Soft Glow Sprite (64x64)
  const [spC, spCtx] = makeCanvas(64, 64);
  const sg = spCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
  sg.addColorStop(0, 'rgba(255,255,255,1)');
  sg.addColorStop(0.35, 'rgba(255,255,255,0.75)');
  sg.addColorStop(1, 'rgba(255,255,255,0)');
  spCtx.fillStyle = sg;
  spCtx.fillRect(0, 0, 64, 64);
  const sparkTex = new THREE.CanvasTexture(spC);

  return { tableRoughTex, edgeTex, handleTex, netTex, ballTex, sparkTex };
}

export function buildLight(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x050812);

  const addPanel = (w, h, color, intensity, pos, rot) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide })
    );
    m.position.set(...pos);
    m.rotation.set(...rot);
    envScene.add(m);
  };

  // Overhead stadium LED strips
  addPanel(5.5, 1.2, 0xe8f4ff, 4.5, [-1.4, 4.8, 0], [Math.PI / 2, 0, 0]);
  addPanel(5.5, 1.2, 0xe8f4ff, 4.5, [1.4, 4.8, 0], [Math.PI / 2, 0, 0]);
  // Cool cyan & warm gold rim accent strips
  addPanel(8, 0.35, 0x38bdf8, 3.2, [-4.5, 2.2, 0], [0, Math.PI / 2, 0]);
  addPanel(8, 0.35, 0xfbbf24, 2.6, [4.5, 2.2, 0], [0, -Math.PI / 2, 0]);
  addPanel(6, 0.5, 0x60a5fa, 2.2, [0, 3.0, -5.5], [0, 0, 0]);
  addPanel(6, 0.5, 0x818cf8, 1.8, [0, 3.0, 5.5], [0, Math.PI, 0]);

  const rt = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return rt.texture;
}

