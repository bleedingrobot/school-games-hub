/* Games Hub: six painted New Zealand animals (not in the original Snap Safari). Each one is a single painted picture in
   animals/ (painted for Games Hub, docs/safari-art/config.json). The puzzle is cut from its outline just like the drawn
   animals; when it is finished it comes alive by moving as a whole (a waddle, a crawl, a flight or a swim).
   Each one needs one right maths answer to unlock (game.js, the hub's question pop-up). */
const NZ_ANIMALS = [
  { id: "kiwi", name: "Kiwi", low: "kiwi", a: "a", went: "waddled off into the bush", move: "waddle" },
  { id: "kea", name: "Kea", low: "kea", a: "a", went: "flew up to the mountains", move: "fly" },
  { id: "tui", name: "Tūī", low: "tūī", a: "a", went: "flew off singing", move: "fly" },
  { id: "tuatara", name: "Tuatara", low: "tuatara", a: "a", went: "crawled back to its burrow", move: "crawl" },
  { id: "korora", name: "Little penguin", low: "little penguin", a: "a", went: "waddled down to the sea", move: "waddle" },
  { id: "dolphin", name: "Hector's dolphin", low: "Hector's dolphin", a: "a", went: "swam out to sea", move: "swim" },
];

/* Loads each picture, trims the empty edges (so the puzzle fills the board) and sizes it so its longer side is 240 units,
   about the size of the drawn animals. The game redraws its picker when a picture arrives. */
NZ_ANIMALS.forEach((A) => {
  A.painted = true;
  A.nz = true;
  A.view = [0, 0, 240, 180];
  A.pic = null;
  const img = new Image();
  img.decoding = "async";
  img.onload = () => {
    const w = img.naturalWidth, h = img.naturalHeight;
    if (!w || !h) return;
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return;
    x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(w - 1, x1 + 2); y1 = Math.min(h - 1, y1 + 2);
    const pic = document.createElement("canvas"); pic.width = x1 - x0 + 1; pic.height = y1 - y0 + 1;
    pic.getContext("2d").drawImage(c, x0, y0, pic.width, pic.height, 0, 0, pic.width, pic.height);
    const k = 240 / Math.max(pic.width, pic.height), vw = pic.width * k, vh = pic.height * k;
    A.view = [0, 0, vw, vh];
    A.ground = vh;
    A.shadow = A.move === "fly" || A.move === "swim" ? null : [vw / 2, vh - 2, vw * 0.38, 7];
    A.pic = pic;
    window.dispatchEvent(new Event("nzpicture"));
  };
  img.src = "animals/" + A.id + ".webp";
});
ANIMALS.push(...NZ_ANIMALS);

/* Draws a painted animal: base is the view-to-device matrix; q moves it (x, y in units), tilts it (rot) and squashes it (sx, sy). */
function drawPainted(g, A, base, q) {
  if (!A.pic) return;
  const vw = A.view[2], vh = A.view[3];
  let m = mMul(base, mMove(q.x || 0, q.y || 0));
  if (q.rot) m = mMul(m, mRot(vw / 2, vh * 0.6, q.rot));
  if (q.sx || q.sy) m = mMul(m, mScale(vw / 2, vh, q.sx || 1, q.sy || 1));
  g.save();
  g.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
  g.drawImage(A.pic, 0, 0, vw, vh);
  g.restore();
}

/* How a painted animal moves: "alive" is a happy wiggle where it stands (1.7 s), "go" is leaving to the right.
   Returns { x, y, rot, sx, sy } in units. */
function paintedPose(A, phase, t) {
  const mv = A.move;
  if (phase === "alive") {
    const k = Math.max(0, 1 - t / 1.5);
    if (mv === "fly") return { y: -Math.abs(Math.sin(t * 6)) * 10 * k, sy: 1 + Math.sin(t * 22) * 0.04 * k };
    if (mv === "swim") return { y: Math.sin(t * 4) * 6, rot: Math.sin(t * 4) * 0.08 };
    return { y: -Math.abs(Math.sin(t * 6)) * 9 * k, rot: Math.sin(t * 6) * 0.05 * k, sy: 1 - Math.abs(Math.cos(t * 6)) * 0.04 * k };
  }
  if (mv === "waddle") return { x: 120 * t, y: -Math.abs(Math.sin(t * 10)) * 4, rot: Math.sin(t * 10) * 0.13 };
  if (mv === "crawl") return { x: 95 * t, y: -Math.abs(Math.sin(t * 8)) * 1.5, rot: Math.sin(t * 8) * 0.035, sx: 1 + Math.sin(t * 8) * 0.02 };
  if (mv === "fly") return { x: 150 * t, y: -40 * t - 26 * t * t - Math.abs(Math.sin(t * 9)) * 6, rot: -0.12, sy: 1 + Math.sin(t * 26) * 0.07 };
  if (mv === "swim") return { x: 160 * t, y: Math.sin(t * 5) * 14, rot: -Math.cos(t * 5) * 0.16 };
  return { x: 140 * t, y: -Math.abs(Math.sin(t * 6)) * 30 };
}

/* When a painted animal's feet (or wings, or tail) make a sound while it leaves: every this many seconds. */
const PAINTED_BEAT = { waddle: Math.PI / 10, crawl: Math.PI / 8, fly: Math.PI / 9, swim: 0.14, hop: Math.PI / 6 };
