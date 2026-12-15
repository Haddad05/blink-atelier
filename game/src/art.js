// The atelier's paintbox: every brushstroke of the twelve paintings lives
// here. Scenes are staged from small honest primitives — houses, lamps, cats,
// boats, pagodas — never from flat abstract boxes, and every stroke is
// deterministic: the same scene index always paints the same stars, windows
// and waves, so the twin frames differ only where scenes.js says they do.

export const PW = 572; // painting width  (local coordinates)
export const PH = 452; // painting height

function rng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const circ = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const tri = (c, x1, y1, x2, y2, x3, y3, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill(); };
const line = (c, x1, y1, x2, y2, col, w = 3) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };

function sky(c, pal) {
  const g = c.createLinearGradient(0, 0, 0, PH);
  g.addColorStop(0, pal.sky[0]); g.addColorStop(0.55, pal.sky[1]); g.addColorStop(1, pal.sky[2]);
  c.fillStyle = g; c.fillRect(0, 0, PW, PH);
}
function stars(c, seed, n, ymax = 200) {
  const r = rng(seed + 77);
  for (let i = 0; i < n; i++) {
    const x = r() * PW, y = r() * ymax, s = 1 + r() * 2.2;
    c.globalAlpha = 0.35 + r() * 0.65; circ(c, x, y, s, '#ffffff');
  }
  c.globalAlpha = 1;
}
function clouds(c, seed, col, n = 4, ymax = 130) {
  const r = rng(seed + 31);
  c.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const x = 40 + r() * (PW - 80), y = 26 + r() * ymax, w = 46 + r() * 60;
    c.globalAlpha = 0.5;
    for (const [dx, dy, rad] of [[-w / 2, 6, w * 0.32], [0, -6, w * 0.42], [w / 2, 6, w * 0.3]]) {
      c.beginPath(); c.arc(x + dx, y + dy, rad, 0, 7); c.fill();
    }
  }
  c.globalAlpha = 1;
}
function hills(c, col, base, amp, seed) {
  const r = rng(seed + 9);
  c.fillStyle = col; c.beginPath(); c.moveTo(0, PH);
  for (let x = 0; x <= PW; x += 36) c.lineTo(x, base - Math.abs(Math.sin(x * 0.011 + seed)) * amp - r() * 14);
  c.lineTo(PW, PH); c.closePath(); c.fill();
}
function ground(c, col, y = 356) { c.fillStyle = col; c.fillRect(0, y, PW, PH - y); }
function water(c, col, y, seed) {
  c.fillStyle = col; c.fillRect(0, y, PW, PH - y);
  const r = rng(seed + 55);
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = r() * PW, yy = y + 8 + r() * (PH - y - 16), w = 14 + r() * 34;
    c.beginPath(); c.moveTo(x, yy); c.quadraticCurveTo(x + w / 2, yy - 4, x + w, yy); c.stroke();
  }
}
function house(c, x, y, w, h, wall, roof, lit = '#ffd166') {
  c.fillStyle = wall; c.fillRect(x - w / 2, y - h, w, h);
  tri(c, x - w / 2 - 8, y - h, x + w / 2 + 8, y - h, x, y - h - h * 0.42, roof);
  c.fillStyle = '#2b1c12'; c.fillRect(x - 9, y - 34, 18, 34);
  for (const dx of [-w / 4, w / 4]) { c.fillStyle = lit; rr(c, x + dx - 8, y - h + 16, 16, 20, 3); c.fill(); }
}
function pine(c, x, y, col, s = 1) {
  c.fillStyle = '#4a3220'; c.fillRect(x - 4 * s, y - 22 * s, 8 * s, 22 * s);
  for (let i = 0; i < 3; i++) tri(c, x - (34 - i * 8) * s, y - (18 + i * 26) * s, x + (34 - i * 8) * s, y - (18 + i * 26) * s, x, y - (62 + i * 26) * s, col);
}
function person(c, x, y, col) {
  circ(c, x, y - 44, 10, '#f2c49b');
  c.fillStyle = col; rr(c, x - 11, y - 34, 22, 30, 8); c.fill();
  line(c, x - 6, y - 4, x - 8, y + 14, '#263238', 6); line(c, x + 6, y - 4, x + 9, y + 14, '#263238', 6);
  line(c, x - 10, y - 26, x - 20, y - 8, col, 6); line(c, x + 10, y - 26, x + 20, y - 12, col, 6);
  c.fillStyle = '#3a2a1c'; c.beginPath(); c.arc(x, y - 48, 10, Math.PI, 0); c.fill();
}
function lampPost(c, x, y, on) {
  line(c, x, y + 34, x, y - 26, '#1c2430', 5);
  if (on) { const g = c.createRadialGradient(x, y - 34, 2, x, y - 34, 42); g.addColorStop(0, 'rgba(255,209,102,.85)'); g.addColorStop(1, 'rgba(255,209,102,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y - 34, 42, 0, 7); c.fill(); }
  circ(c, x, y - 34, 11, on ? '#ffd166' : '#5a6675');
  c.strokeStyle = '#1c2430'; c.lineWidth = 3; c.beginPath(); c.arc(x, y - 34, 11, 0, 7); c.stroke();
  tri(c, x - 14, y - 42, x + 14, y - 42, x, y - 56, '#1c2430');
}
function cat(c, x, y) {
  // Slate-grey with a cream chest and a pale rim, so the atelier cat stays
  // findable against dark hills and night water alike — a difference must
  // be fair, never a silhouette hunt.
  c.fillStyle = '#4a4a5c';
  c.beginPath(); c.ellipse(x, y + 8, 20, 13, 0, 0, 7); c.fill();
  circ(c, x + 17, y - 4, 11, '#4a4a5c');
  tri(c, x + 9, y - 12, x + 14, y - 24, x + 17, y - 11, '#4a4a5c');
  tri(c, x + 19, y - 11, x + 25, y - 23, x + 27, y - 10, '#4a4a5c');
  c.strokeStyle = '#4a4a5c'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 18, y + 10); c.quadraticCurveTo(x - 34, y - 4, x - 28, y - 20); c.stroke();
  c.fillStyle = '#e8dcc3'; c.beginPath(); c.ellipse(x + 8, y + 12, 10, 7, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(245,236,215,.55)'; c.lineWidth = 2;
  c.beginPath(); c.ellipse(x, y + 8, 20, 13, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
  circ(c, x + 21, y - 5, 2.4, '#ffd166');
}
function signBoard(c, x, y, text) {
  line(c, x - 22, y + 34, x - 22, y + 8, '#4a3220', 5); line(c, x + 22, y + 34, x + 22, y + 8, '#4a3220', 5);
  c.fillStyle = '#7a4a24'; rr(c, x - 44, y - 20, 88, 34, 5); c.fill();
  c.strokeStyle = '#ffd166'; c.lineWidth = 2; rr(c, x - 44, y - 20, 88, 34, 5); c.stroke();
  c.fillStyle = '#fff3d6'; c.font = '900 19px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, x, y - 2);
}
function flagPole(c, x, y, col, flip = 1) {
  line(c, x, y + 44, x, y - 44, '#e8e2d4', 4);
  c.fillStyle = col; c.beginPath();
  c.moveTo(x, y - 44); c.quadraticCurveTo(x + 26 * flip, y - 38, x + 46 * flip, y - 30);
  c.quadraticCurveTo(x + 26 * flip, y - 24, x, y - 18); c.closePath(); c.fill();
  circ(c, x, y - 47, 4, '#ffd166');
}
function balloons(c, x, y, n) {
  const cols = ['#e63946', '#ffd166', '#2a9d8f', '#4361ee', '#ef476f', '#f4a261'];
  for (let i = 0; i < n; i++) {
    const dx = (i - (n - 1) / 2) * 17, dy = -Math.abs(i - (n - 1) / 2) * 7;
    line(c, x, y + 34, x + dx, y + dy + 12, 'rgba(255,255,255,.7)', 1.5);
    c.fillStyle = cols[i % cols.length];
    c.beginPath(); c.ellipse(x + dx, y + dy - 4, 13, 16, 0, 0, 7); c.fill();
    circ(c, x + dx - 4, y + dy - 10, 3.5, 'rgba(255,255,255,.75)');
  }
}
function flowers(c, x, y, col) {
  c.fillStyle = '#7a4a24'; rr(c, x - 34, y + 12, 68, 20, 4); c.fill();
  for (let i = -2; i <= 2; i++) {
    line(c, x + i * 13, y + 14, x + i * 15, y - 8, '#2d9d6b', 3);
    for (let p = 0; p < 5; p++) circ(c, x + i * 15 + Math.cos(p * 1.257) * 7, y - 14 + Math.sin(p * 1.257) * 7, 6, col);
    circ(c, x + i * 15, y - 14, 4.5, '#fff3d6');
  }
}
function boat(c, x, y, hull = '#8a4a2b', sail = '#fff3d6') {
  c.fillStyle = hull; c.beginPath(); c.moveTo(x - 42, y); c.lineTo(x + 42, y); c.lineTo(x + 28, y + 20); c.lineTo(x - 28, y + 20); c.closePath(); c.fill();
  line(c, x, y, x, y - 56, '#4a3220', 4);
  tri(c, x + 3, y - 54, x + 3, y - 6, x + 34, y - 6, sail);
  tri(c, x - 3, y - 48, x - 3, y - 6, x - 26, y - 6, '#e63946');
}
function bird(c, x, y, col = '#ffb703') {
  c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 20, 13, -0.3, 0, 7); c.fill();
  circ(c, x + 17, y - 10, 10, col);
  tri(c, x + 25, y - 12, x + 42, y - 6, x + 25, y - 2, '#e63946');
  circ(c, x + 19, y - 12, 2.4, '#1c2430');
  c.fillStyle = '#2a9d8f'; c.beginPath(); c.ellipse(x - 4, y - 2, 13, 7, -0.5, 0, 7); c.fill();
  line(c, x - 16, y + 4, x - 36, y + 16, '#4361ee', 6);
}
function gull(c, x, y, col) {
  c.strokeStyle = col; c.lineWidth = 3.5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 18, y); c.quadraticCurveTo(x - 6, y - 10, x, y); c.quadraticCurveTo(x + 6, y - 10, x + 18, y); c.stroke();
}
function crate(c, x, y, col) {
  c.fillStyle = col; rr(c, x - 20, y - 18, 40, 36, 3); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; rr(c, x - 20, y - 18, 40, 36, 3); c.stroke();
  line(c, x - 20, y - 18, x + 20, y + 18, 'rgba(0,0,0,.3)', 3); line(c, x + 20, y - 18, x - 20, y + 18, 'rgba(0,0,0,.3)', 3);
}
function stall(c, x, y, text) {
  c.fillStyle = '#6b4f2e'; c.fillRect(x - 46, y, 92, 44);
  for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff3d6' : '#e63946'; c.beginPath(); c.moveTo(x - 54 + i * 18, y - 34); c.lineTo(x - 36 + i * 18, y - 34); c.lineTo(x - 40 + i * 18, y - 12); c.lineTo(x - 50 + i * 18, y - 12); c.closePath(); c.fill(); }
  line(c, x - 48, y - 12, x - 48, y + 44, '#4a3220', 5); line(c, x + 48, y - 12, x + 48, y + 44, '#4a3220', 5);
  c.fillStyle = '#fff3d6'; rr(c, x - 40, y + 8, 80, 24, 4); c.fill();
  c.fillStyle = '#7a2e2e'; c.font = '900 16px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, x, y + 21);
  for (let i = -2; i <= 2; i++) circ(c, x + i * 16, y - 2, 6, ['#ffb703', '#e63946', '#2a9d8f'][Math.abs(i) % 3]);
}
function clockFace(c, x, y, text) {
  line(c, x, y + 52, x, y + 22, '#1c2430', 6);
  circ(c, x, y, 30, '#fff8e7'); c.strokeStyle = '#8a6d2f'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 30, 0, 7); c.stroke();
  const [h, m] = text.split(':').map(Number);
  const ha = ((h % 12) / 12) * Math.PI * 2 - Math.PI / 2, ma = (m / 60) * Math.PI * 2 - Math.PI / 2;
  line(c, x, y, x + Math.cos(ha) * 16, y + Math.sin(ha) * 16, '#1c2430', 5);
  line(c, x, y, x + Math.cos(ma) * 23, y + Math.sin(ma) * 23, '#1c2430', 3.5);
  circ(c, x, y, 4, '#e63946');
  for (let i = 0; i < 12; i++) circ(c, x + Math.cos(i * 0.524) * 24, y + Math.sin(i * 0.524) * 24, 1.8, '#8a6d2f');
}
function moon(c, x, y, s) {
  const g = c.createRadialGradient(x, y, 4, x, y, 52 * s);
  g.addColorStop(0, 'rgba(255,243,214,.5)'); g.addColorStop(1, 'rgba(255,243,214,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, 52 * s, 0, 7); c.fill();
  circ(c, x, y, 26 * s, '#fff3d6');
  circ(c, x - 9 * s, y - 6 * s, 5 * s, '#e8d9b8'); circ(c, x + 8 * s, y + 9 * s, 4 * s, '#e8d9b8');
}
function sun(c, x, y, s) {
  const g = c.createRadialGradient(x, y, 4, x, y, 64 * s);
  g.addColorStop(0, 'rgba(255,209,102,.75)'); g.addColorStop(1, 'rgba(255,209,102,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, 64 * s, 0, 7); c.fill();
  circ(c, x, y, 27 * s, '#ffd166'); circ(c, x, y, 21 * s, '#ffe29a');
}
function starShape(c, x, y, r, col) {
  c.fillStyle = col; c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fill();
}
function fish(c, x, y, col, flip = 1) {
  c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 30, 16, 0, 0, 7); c.fill();
  tri(c, x - 26 * flip, y, x - 46 * flip, y - 15, x - 46 * flip, y + 15, col);
  circ(c, x + 17 * flip, y - 4, 3.4, '#10222e');
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3;
  c.beginPath(); c.arc(x + 4 * flip, y, 11, -1.1, 1.1); c.stroke();
}
function lantern(c, x, y, v) {
  line(c, x, y - 46, x, y - 22, 'rgba(255,255,255,.6)', 2);
  const on = v !== 0, col = typeof v === 'string' ? v : '#e63946';
  if (on) { const g = c.createRadialGradient(x, y, 2, x, y, 46); g.addColorStop(0, 'rgba(255,183,3,.55)'); g.addColorStop(1, 'rgba(255,183,3,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 46, 0, 7); c.fill(); }
  c.fillStyle = on ? col : '#4a4258';
  c.beginPath(); c.ellipse(x, y, 24, 28, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2;
  for (const dx of [-14, 0, 14]) { c.beginPath(); c.ellipse(x + dx / 2, y, Math.abs(dx) || 4, 28, 0, 0, 7); c.stroke(); }
  c.fillStyle = '#ffd166'; c.fillRect(x - 9, y - 32, 18, 6); c.fillRect(x - 9, y + 26, 18, 6);
  line(c, x, y + 32, x, y + 48, '#ffd166', 3);
}
function kite(c, x, y, flip) {
  const cols = ['#e63946', '#ffd166', '#2a9d8f', '#4361ee'];
  const pts = [[0, -34], [24 * flip, 0], [0, 40], [-24 * flip, 0]];
  for (let i = 0; i < 4; i++) tri(c, x, y, x + pts[i][0], y + pts[i][1], x + pts[(i + 1) % 4][0], y + pts[(i + 1) % 4][1], cols[i]);
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x, y + 40); c.quadraticCurveTo(x + 18 * flip, y + 66, x + 4 * flip, y + 92); c.stroke();
  for (let i = 0; i < 3; i++) circ(c, x + (10 - i * 3) * flip, y + 56 + i * 14, 4, cols[i]);
}
function butterfly(c, x, y, col) {
  for (const s of [-1, 1]) {
    c.fillStyle = col;
    c.beginPath(); c.ellipse(x + s * 16, y - 10, 17, 12, s * 0.6, 0, 7); c.fill();
    c.beginPath(); c.ellipse(x + s * 13, y + 10, 13, 9, -s * 0.5, 0, 7); c.fill();
    circ(c, x + s * 18, y - 12, 4, '#fff3d6');
  }
  c.fillStyle = '#2b2b33'; c.beginPath(); c.ellipse(x, y, 5, 18, 0, 0, 7); c.fill();
  line(c, x, y - 16, x - 10, y - 30, '#2b2b33', 2.5); line(c, x, y - 16, x + 10, y - 30, '#2b2b33', 2.5);
}

// One prop, one value. Value 0 means "not in this twin" for the kinds that
// can vanish; strings recolour or re-letter; numbers resize, move or flip.
export function drawProp(c, kind, x, y, v, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); c.translate(-x, -y);
  switch (kind) {
    case 'flag': flagPole(c, x, y, v); break;
    case 'lamp': lampPost(c, x, y, v === 1); break;
    case 'torch': {
      line(c, x, y + 40, x, y - 8, '#4a3220', 7);
      c.fillStyle = '#6b4f2e'; c.fillRect(x - 9, y - 16, 18, 12);
      if (v === 1) { tri(c, x - 11, y - 14, x + 11, y - 14, x, y - 44, '#f4842c'); tri(c, x - 6, y - 14, x + 6, y - 14, x, y - 34, '#ffd166'); }
      break;
    }
    case 'cat': if (v) cat(c, x, y); break;
    case 'bird': if (v) bird(c, x, y); break;
    case 'gull': gull(c, x, y, v); break;
    case 'person': person(c, x, y, v); break;
    case 'pine': pine(c, x, y, v); break;
    case 'crate': crate(c, x, y, v); break;
    case 'sign': signBoard(c, x, y, v); break;
    case 'stall': stall(c, x, y, v); break;
    case 'balloons': balloons(c, x, y, v); break;
    case 'flowers': flowers(c, x, y, v); break;
    case 'boat': boat(c, x + v, y); break;
    case 'moon': moon(c, x, y, v); break;
    case 'sun': sun(c, x, y, v); break;
    case 'star': starShape(c, x, y, 17 * (typeof v === 'number' ? v : 1), typeof v === 'string' ? v : '#ffd166'); break;
    case 'clock': clockFace(c, x, y, v); break;
    case 'lantern': lantern(c, x, y, v); break;
    case 'kite': kite(c, x, y, v); break;
    case 'butterfly': butterfly(c, x, y, v); break;
    case 'fish': if (v) fish(c, x, y, typeof v === 'string' ? v : '#ffb703'); break;
    case 'shell': {
      c.fillStyle = v; c.beginPath(); c.arc(x, y, 17, Math.PI, 0); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(160,80,60,.6)'; c.lineWidth = 2;
      for (let i = -2; i <= 2; i++) line(c, x, y, x + i * 7, y - 15, 'rgba(160,80,60,.6)', 2);
      break;
    }
    case 'snowman': if (v) {
      circ(c, x, y + 22, 24, '#ffffff'); circ(c, x, y - 12, 17, '#ffffff');
      circ(c, x - 6, y - 16, 2.6, '#1c2430'); circ(c, x + 6, y - 16, 2.6, '#1c2430');
      tri(c, x, y - 12, x + 20, y - 8, x, y - 6, '#f4842c');
      c.fillStyle = '#e63946'; c.fillRect(x - 13, y - 2, 26, 7);
      line(c, x - 20, y + 14, x - 40, y - 2, '#6b4f2e', 4); line(c, x + 20, y + 14, x + 40, y + 2, '#6b4f2e', 4);
      circ(c, x, y + 16, 3, '#1c2430'); circ(c, x, y + 28, 3, '#1c2430');
    } break;
    case 'banner': {
      line(c, x - 56, y - 30, x + 56, y - 30, 'rgba(255,255,255,.75)', 2.5);
      for (let i = 0; i < 7; i++) tri(c, x - 52 + i * 16, y - 30, x - 38 + i * 16, y - 30, x - 45 + i * 16, y - 6, i % 2 ? '#fff3d6' : v);
      break;
    }
    case 'telescope': {
      line(c, x, y + 40, x - 20, y + 66, '#8a6d2f', 5); line(c, x, y + 40, x + 20, y + 66, '#8a6d2f', 5); line(c, x, y + 40, x, y + 68, '#8a6d2f', 5);
      c.save(); c.translate(x, y + 30); c.rotate(v * -0.55);
      c.fillStyle = '#c9973f'; rr(c, -8, -58, 16, 66, 6); c.fill();
      c.fillStyle = '#8a6d2f'; rr(c, -11, -66, 22, 14, 4); c.fill();
      circ(c, 0, -59, 6, '#a8dadc'); c.restore();
      break;
    }
    case 'comet': if (v) {
      const g = c.createLinearGradient(x, y, x - 90, y + 44);
      g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(168,218,220,0)');
      c.strokeStyle = g; c.lineWidth = 9; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - 90, y + 44); c.stroke();
      circ(c, x, y, 9, '#ffffff');
    } break;
    case 'window': {
      c.fillStyle = '#3a2f28'; rr(c, x - 17, y - 24, 34, 48, 14); c.fill();
      c.fillStyle = v ? '#ffd166' : '#22303f'; rr(c, x - 12, y - 19, 24, 38, 10); c.fill();
      line(c, x, y - 19, x, y + 19, '#3a2f28', 3); line(c, x - 12, y, x + 12, y, '#3a2f28', 3);
      break;
    }
    case 'turtle': {
      const tx = x + v;
      c.fillStyle = '#2a9d8f'; c.beginPath(); c.ellipse(tx, y, 34, 21, 0, 0, 7); c.fill();
      c.fillStyle = '#1d7268'; c.beginPath(); c.ellipse(tx, y - 3, 25, 15, 0, 0, 7); c.fill();
      circ(c, tx + 38, y - 4, 10, '#57b8a2'); circ(c, tx + 41, y - 7, 2.2, '#10222e');
      for (const [dx, dy] of [[-24, 16], [20, 16], [-30, -12], [24, -14]]) { c.fillStyle = '#57b8a2'; c.beginPath(); c.ellipse(tx + dx, y + dy, 11, 6, dx > 0 ? 0.6 : -0.6, 0, 7); c.fill(); }
      break;
    }
    case 'jelly': {
      const s2 = v;
      c.globalAlpha = 0.85; c.fillStyle = '#f7a8b8';
      c.beginPath(); c.arc(x, y, 24 * s2, Math.PI, 0); c.closePath(); c.fill();
      c.strokeStyle = '#f7a8b8'; c.lineWidth = 4;
      for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * 10 * s2, y); c.quadraticCurveTo(x + i * 13 * s2, y + 22 * s2, x + i * 9 * s2, y + 42 * s2); c.stroke(); }
      c.globalAlpha = 1; circ(c, x - 8 * s2, y - 10 * s2, 3.5, '#ffffff');
      break;
    }
    case 'seahorse': {
      c.save(); c.translate(x, y); c.scale(v, 1);
      c.strokeStyle = '#ffb703'; c.lineWidth = 13; c.lineCap = 'round';
      c.beginPath(); c.moveTo(6, -26); c.quadraticCurveTo(-14, -6, -4, 14); c.quadraticCurveTo(4, 30, -12, 34); c.stroke();
      circ(c, 10, -28, 11, '#ffb703');
      line(c, 18, -26, 34, -22, '#ffb703', 7);
      circ(c, 12, -31, 2.6, '#10222e');
      tri(c, -8, -8, -26, -20, -20, 4, '#f4842c');
      c.restore();
      break;
    }
    case 'crab': if (v) {
      c.fillStyle = '#e63946'; c.beginPath(); c.ellipse(x, y, 24, 15, 0, 0, 7); c.fill();
      for (const sgn of [-1, 1]) {
        circ(c, x + sgn * 32, y - 14, 11, '#e63946'); circ(c, x + sgn * 38, y - 20, 7, '#c1272d');
        for (let i = 0; i < 3; i++) line(c, x + sgn * 20, y + 6 + i * 4, x + sgn * (36 + i * 4), y + 16 + i * 3, '#c1272d', 4);
        line(c, x + sgn * 7, y - 12, x + sgn * 9, y - 24, '#c1272d', 3); circ(c, x + sgn * 9, y - 26, 4, '#ffffff'); circ(c, x + sgn * 9, y - 26, 2, '#10222e');
      }
    } break;
    case 'chest': if (v) {
      c.fillStyle = '#7a4a24'; rr(c, x - 32, y - 8, 64, 34, 4); c.fill();
      c.fillStyle = '#96622f'; c.beginPath(); c.arc(x, y - 8, 32, Math.PI, 0); c.closePath(); c.fill();
      c.fillStyle = '#ffd166'; c.fillRect(x - 5, y - 34, 10, 60);
      circ(c, x, y - 2, 8, '#ffd166'); circ(c, x, y - 2, 3.5, '#7a4a24');
      for (const dx of [-20, -8, 14, 24]) circ(c, x + dx, y - 30 + Math.abs(dx) / 3, 5, '#ffe29a');
    } break;
    case 'fountain': {
      c.fillStyle = '#8d99ae'; c.beginPath(); c.ellipse(x, y + 26, 44, 13, 0, 0, 7); c.fill();
      c.fillStyle = '#a8dadc'; c.beginPath(); c.ellipse(x, y + 23, 38, 10, 0, 0, 7); c.fill();
      c.fillStyle = '#8d99ae'; c.fillRect(x - 6, y - 16, 12, 40);
      circ(c, x, y - 20, 9, '#8d99ae');
      if (v) {
        c.strokeStyle = 'rgba(168,218,220,.9)'; c.lineWidth = 3.5;
        for (const sgn of [-1, 0, 1]) { c.beginPath(); c.moveTo(x, y - 26); c.quadraticCurveTo(x + sgn * 26, y - 52, x + sgn * 36, y + 18); c.stroke(); }
        for (let i = 0; i < 8; i++) circ(c, x - 30 + i * 9, y + 14 - (i % 3) * 7, 2.4, '#caf0f8');
      }
      break;
    }
    case 'camel': {
      const cx = x + v;
      c.fillStyle = '#c98a4b';
      c.beginPath(); c.ellipse(cx, y, 42, 22, 0, 0, 7); c.fill();
      c.beginPath(); c.ellipse(cx - 6, y - 24, 17, 14, 0, 0, 7); c.fill();
      c.strokeStyle = '#c98a4b'; c.lineWidth = 13; c.lineCap = 'round';
      c.beginPath(); c.moveTo(cx + 34, y - 8); c.quadraticCurveTo(cx + 52, y - 34, cx + 62, y - 44); c.stroke();
      c.beginPath(); c.ellipse(cx + 68, y - 46, 13, 8, 0.3, 0, 7); c.fill();
      circ(c, cx + 70, y - 49, 2.4, '#2b1c12');
      for (const dx of [-30, -16, 22, 34]) line(c, cx + dx, y + 16, cx + dx + (dx > 0 ? 4 : -4), y + 52, '#b57a3e', 8);
      c.fillStyle = '#9d0208'; rr(c, cx - 22, y - 38, 34, 16, 4); c.fill();
      c.fillStyle = '#ffd166'; c.fillRect(cx - 22, y - 26, 34, 4);
      break;
    }
    case 'tent': {
      tri(c, x - 52, y + 36, x + 52, y + 36, x, y - 42, v);
      tri(c, x - 16, y + 36, x + 16, y + 36, x, y - 6, '#4a3220');
      line(c, x, y - 42, x, y - 56, '#4a3220', 3);
      tri(c, x, y - 56, x, y - 44, x + 18, y - 50, '#9d0208');
      break;
    }
    case 'cactus': if (v) {
      c.fillStyle = '#2d9d6b'; rr(c, x - 10, y - 44, 20, 82, 10); c.fill();
      rr(c, x - 30, y - 26, 13, 34, 6); c.fill(); rr(c, x - 30, y - 26, 24, 12, 6); c.fill();
      rr(c, x + 17, y - 36, 13, 40, 6); c.fill(); rr(c, x + 6, y - 36, 24, 12, 6); c.fill();
      circ(c, x, y - 48, 7, '#ef476f'); circ(c, x, y - 48, 3, '#ffd166');
    } break;
    case 'beam': if (v) {
      const g = c.createLinearGradient(x, y, x + 230, y + 60);
      g.addColorStop(0, 'rgba(255,243,180,.75)'); g.addColorStop(1, 'rgba(255,243,180,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 240, y + 6); c.lineTo(x + 240, y + 96); c.closePath(); c.fill();
      const g2 = c.createLinearGradient(x, y, x - 230, y + 60);
      g2.addColorStop(0, 'rgba(255,243,180,.5)'); g2.addColorStop(1, 'rgba(255,243,180,0)');
      c.fillStyle = g2; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 240, y + 6); c.lineTo(x - 240, y + 96); c.closePath(); c.fill();
    } break;
    case 'awning': {
      for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#fff3d6' : v; c.beginPath(); c.moveTo(x - 56 + i * 16, y - 18); c.lineTo(x - 40 + i * 16, y - 18); c.lineTo(x - 36 + i * 16, y + 8); c.lineTo(x - 52 + i * 16, y + 8); c.closePath(); c.fill(); }
      c.fillStyle = '#3a2f28'; rr(c, x - 44, y + 12, 88, 40, 4); c.fill();
      c.fillStyle = '#ffd166'; rr(c, x - 38, y + 18, 76, 28, 3); c.fill();
      for (let i = -2; i <= 2; i++) circ(c, x + i * 15, y + 34, 6, '#b5651d');
      break;
    }
    case 'bicycle': {
      c.save(); c.translate(x, y); c.scale(v, 1);
      c.strokeStyle = '#e63946'; c.lineWidth = 4;
      for (const dx of [-26, 26]) { c.beginPath(); c.arc(dx, 18, 17, 0, 7); c.stroke(); }
      line(c, -26, 18, -4, -12, '#e63946', 4); line(c, -4, -12, 20, -14, '#e63946', 4);
      line(c, 20, -14, 26, 18, '#e63946', 4); line(c, -4, -12, 2, 18, '#e63946', 4); line(c, 2, 18, 26, 18, '#e63946', 4);
      line(c, 20, -14, 26, -26, '#263238', 4); line(c, 18, -26, 34, -26, '#263238', 4);
      line(c, -12, -16, 4, -16, '#263238', 5);
      c.fillStyle = '#8a5a33'; rr(c, 24, -22, 22, 16, 3); c.fill();
      c.restore();
      break;
    }
    default: circ(c, x, y, 14, '#ffd166');
  }
  c.restore();
}

// The stage behind the props: one silhouette world per painting.
function backdrop(c, scene, idx) {
  const pal = scene.pal;
  sky(c, pal);
  switch (scene.backdrop) {
    case 'harbour': {
      stars(c, idx, 40, 150); clouds(c, idx, '#7b4a7a', 3, 90);
      hills(c, pal.far, 250, 60, idx);
      house(c, 70, 268, 64, 62, '#5c3a5e', '#33204d'); house(c, 500, 262, 58, 56, '#66406a', '#33204d');
      water(c, pal.ground, 292, idx);
      c.fillStyle = '#4a3220'; c.fillRect(0, 356, PW, 14);
      for (let x = 12; x < PW; x += 44) c.fillRect(x, 370, 9, 34);
      ground(c, '#241a3d', 404);
      boat(c, 420, 318, '#5c3a5e', '#e8d9ff');
      break;
    }
    case 'observatory': {
      stars(c, idx, 130, 300);
      hills(c, pal.far, 300, 80, idx); hills(c, pal.mid, 356, 50, idx + 3);
      ground(c, pal.ground, 392);
      c.fillStyle = '#24344d'; c.fillRect(206, 238, 160, 158);
      c.fillStyle = '#31486b'; c.beginPath(); c.arc(286, 238, 84, Math.PI, 0); c.closePath(); c.fill();
      c.fillStyle = '#0a1626'; rr(c, 300, 158, 26, 84, 8); c.fill();
      c.fillStyle = '#ffd166'; rr(c, 262, 330, 48, 66, 20); c.fill();
      pine(c, 120, 410, '#0f2d20', 1.2); pine(c, 462, 414, '#0f2d20', 1.1);
      break;
    }
    case 'winter': {
      stars(c, idx, 50, 160); clouds(c, idx, '#dbeafe', 3, 80);
      hills(c, pal.far, 262, 70, idx);
      house(c, 96, 292, 92, 88, '#7a4a3a', '#eef6fb'); house(c, 478, 286, 88, 82, '#5c5e7a', '#eef6fb');
      house(c, 286, 272, 76, 70, '#6d4356', '#eef6fb');
      ground(c, pal.ground, 340);
      const r = rng(idx + 4);
      c.fillStyle = '#ffffff';
      for (let i = 0; i < 90; i++) { c.globalAlpha = 0.5 + r() * 0.5; circ(c, r() * PW, r() * 330, 1.6 + r() * 2, '#ffffff'); }
      c.globalAlpha = 1;
      pine(c, 190, 386, '#1d4d33', 1.15); pine(c, 392, 390, '#17402b', 1.05);
      break;
    }
    case 'temple': {
      clouds(c, idx, '#b7e4c7', 3, 80);
      hills(c, pal.far, 280, 90, idx);
      for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#8a7a5c' : '#9c8a68'; c.fillRect(286 - (150 - i * 26), 330 - i * 44, (150 - i * 26) * 2, 44); }
      c.fillStyle = '#6b5a3e'; c.fillRect(262, 92, 48, 30);
      c.fillStyle = '#2b1c12'; rr(c, 272, 286, 28, 46, 12); c.fill();
      ground(c, pal.ground, 356);
      for (const x of [36, 92, 480, 536]) pine(c, x, 400, '#0b3d2e', 1.25);
      break;
    }
    case 'aquarium': {
      const r = rng(idx + 6);
      c.fillStyle = 'rgba(255,255,255,.16)';
      for (let i = 0; i < 5; i++) tri(c, 60 + i * 110, 0, 110 + i * 110, 0, 70 + i * 110, 300, 'rgba(255,255,255,.07)');
      for (let i = 0; i < 60; i++) { c.globalAlpha = 0.25 + r() * 0.5; c.strokeStyle = '#caf0f8'; c.lineWidth = 1.6; c.beginPath(); c.arc(r() * PW, r() * 380, 2 + r() * 5, 0, 7); c.stroke(); }
      c.globalAlpha = 1;
      hills(c, pal.mid, 400, 40, idx);
      ground(c, pal.ground, 404);
      for (const x of [40, 150, 430, 536]) {
        c.strokeStyle = '#2a9d8f'; c.lineWidth = 7; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x, 440); c.quadraticCurveTo(x - 14, 380, x + 6, 330); c.stroke();
        c.beginPath(); c.moveTo(x + 16, 440); c.quadraticCurveTo(x + 30, 396, x + 18, 356); c.stroke();
      }
      fish(c, 230, 190, '#4361ee', 1); fish(c, 350, 220, '#f4a261', -1);
      break;
    }
    case 'clocktower': {
      stars(c, idx, 60, 170); clouds(c, idx, '#5c4a7a', 3, 90);
      house(c, 84, 356, 110, 120, '#4a3a6b', '#2c2140'); house(c, 488, 356, 110, 116, '#54406e', '#2c2140');
      c.fillStyle = '#5c4a7a'; c.fillRect(238, 130, 96, 226);
      tri(c, 226, 130, 346, 130, 286, 62, '#2c2140');
      c.fillStyle = '#ffd166'; rr(c, 268, 286, 36, 70, 16); c.fill();
      ground(c, pal.ground, 356);
      c.fillStyle = 'rgba(255,255,255,.08)';
      for (let x = 0; x < PW; x += 48) c.fillRect(x, 356, 2, 96);
      pine(c, 170, 396, '#241a3d', 0.95); pine(c, 402, 396, '#241a3d', 0.95);
      break;
    }
    case 'greenhouse': {
      clouds(c, idx, '#d8f3dc', 3, 70);
      hills(c, pal.far, 320, 60, idx);
      c.fillStyle = 'rgba(216,243,220,.13)';
      c.beginPath(); c.arc(286, 356, 240, Math.PI, 0); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(216,243,220,.5)'; c.lineWidth = 5;
      for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(286, 356, 240 - i * 52, Math.PI, 0); c.stroke(); }
      for (const a of [0.25, 0.5, 0.75]) line(c, 286, 356, 286 + Math.cos(Math.PI * a) * 240, 356 - Math.sin(Math.PI * a) * 240, 'rgba(216,243,220,.5)', 3);
      ground(c, pal.ground, 356);
      for (const x of [60, 130, 442, 512]) pine(c, x, 410, '#0f4028', 1.1);
      c.fillStyle = '#1b6b4a';
      for (let x = 24; x < PW; x += 38) { c.beginPath(); c.ellipse(x, 428, 20, 12, 0, 0, 7); c.fill(); }
      break;
    }
    case 'festival': {
      stars(c, idx, 110, 260);
      hills(c, pal.far, 320, 60, idx);
      for (let i = 0; i < 4; i++) {
        const w = 190 - i * 36, y = 336 - i * 52;
        c.fillStyle = i % 2 ? '#4a1e3c' : '#5c2447'; c.fillRect(286 - w / 2, y - 40, w, 40);
        tri(c, 286 - w / 2 - 22, y - 40, 286 + w / 2 + 22, y - 40, 286, y - 72, '#2c1030');
        c.fillStyle = '#ffd166';
        for (let x = 286 - w / 2 + 16; x < 286 + w / 2 - 8; x += 30) c.fillRect(x, y - 28, 13, 17);
      }
      ground(c, pal.ground, 356);
      // Festival ground: a stone path to the pagoda, paper lanterns along
      // it, and the crowd's silhouettes — the foreground must feel inhabited.
      c.fillStyle = '#241238';
      c.beginPath(); c.moveTo(236, 452); c.lineTo(262, 356); c.lineTo(310, 356); c.lineTo(340, 452); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,209,102,.16)';
      for (let i = 0; i < 5; i++) c.beginPath(), c.ellipse(286, 372 + i * 18, 16 + i * 5, 5, 0, 0, 7), c.fill();
      for (const [lx, ly] of [[206, 392], [366, 392], [178, 428], [398, 428]]) {
        line(c, lx, ly + 18, lx, ly - 6, '#12081f', 4);
        circ(c, lx, ly - 14, 9, '#ffb703'); circ(c, lx, ly - 14, 5, '#ffe29a');
      }
      for (const [px, col] of [[52, '#93335f'], [96, '#4a1e5c'], [470, '#93335f'], [516, '#4a1e5c']]) person(c, px, 424, col);
      c.strokeStyle = 'rgba(255,209,102,.65)'; c.lineWidth = 2;
      for (const y0 of [150, 196]) {
        c.beginPath(); c.moveTo(0, y0); c.quadraticCurveTo(286, y0 + 44, PW, y0); c.stroke();
        for (let i = 0; i < 9; i++) { const t = i / 8, x = t * PW, y = y0 + Math.sin(t * Math.PI) * 34; circ(c, x, y + 8, 5, i % 2 ? '#ffd166' : '#e63946'); }
      }
      break;
    }
    case 'desert': {
      clouds(c, idx, '#ffe0a3', 3, 80);
      hills(c, pal.far, 300, 70, idx); hills(c, pal.mid, 356, 46, idx + 2);
      ground(c, pal.ground, 372);
      c.strokeStyle = 'rgba(150,98,47,.5)'; c.lineWidth = 3;
      for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(20 + i * 80, 420); c.quadraticCurveTo(60 + i * 80, 406, 100 + i * 80, 420); c.stroke(); }
      drawProp(c, 'tent', 470, 300, '#d9a05b', 0.8);
      drawProp(c, 'camel', 120, 318, 0, 0.72);
      break;
    }
    case 'lighthouse': {
      stars(c, idx, 100, 220); clouds(c, idx, '#33506e', 3, 90);
      water(c, pal.ground, 330, idx);
      c.fillStyle = '#26344d';
      c.beginPath(); c.moveTo(120, 452); c.lineTo(210, 300); c.lineTo(362, 300); c.lineTo(452, 452); c.closePath(); c.fill();
      for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#e63946' : '#fff8e7'; c.fillRect(258, 150 + i * 32, 56, 32); }
      c.fillStyle = '#1c2430'; c.fillRect(250, 122, 72, 28);
      circ(c, 286, 136, 12, '#ffd166');
      tri(c, 246, 122, 326, 122, 286, 92, '#1c2430');
      c.fillStyle = '#ffd166'; rr(c, 274, 262, 24, 38, 10); c.fill();
      break;
    }
    case 'bakery': {
      stars(c, idx, 40, 140); clouds(c, idx, '#8a5a72', 3, 80);
      house(c, 92, 356, 130, 168, '#8a5a6b', '#4a2c3a');
      house(c, 286, 356, 120, 140, '#a06a72', '#52303f');
      house(c, 480, 356, 130, 160, '#7a5064', '#452a38');
      ground(c, pal.ground, 356);
      c.fillStyle = 'rgba(255,255,255,.09)';
      for (let x = 0; x < PW; x += 44) c.fillRect(x, 356, 2, 96);
      pine(c, 196, 400, '#2c1a24', 0.9); pine(c, 382, 400, '#2c1a24', 0.9);
      break;
    }
    case 'skygarden': {
      stars(c, idx, 90, 240); clouds(c, idx, '#f7a8b8', 5, 300);
      for (const [x, y, w] of [[110, 300, 150], [462, 286, 140], [286, 372, 330]]) {
        c.fillStyle = '#6d4aa0'; c.beginPath(); c.ellipse(x, y + 26, w / 2, 26, 0, 0, 7); c.fill();
        tri(c, x - w / 3, y + 34, x + w / 3, y + 34, x, y + 104, '#4a3578');
        c.fillStyle = pal.ground; c.beginPath(); c.ellipse(x, y + 16, w / 2, 20, 0, 0, 7); c.fill();
      }
      pine(c, 150, 318, '#2d6b3f', 0.95); pine(c, 428, 304, '#2d6b3f', 0.9); pine(c, 210, 392, '#2d6b3f', 1.05); pine(c, 366, 392, '#2d6b3f', 1.0);
      house(c, 286, 300, 70, 58, '#fff3d6', '#93335f');
      break;
    }
    default: hills(c, pal.far, 320, 60, idx); ground(c, pal.ground, 356);
  }
}

// Paint one twin. `side` 0 = left original, 1 = right altered copy.
export function paintScene(c, scene, idx, side) {
  c.save();
  c.beginPath(); c.rect(0, 0, PW, PH); c.clip();
  backdrop(c, scene, idx);
  for (const p of scene.props) drawProp(c, p.kind, p.x, p.y, p.v, p.s);
  for (const d of scene.diffs) drawProp(c, d.kind, d.x, d.y, side === 0 ? d.a : d.b);
  // A whisper of canvas grain and vignette so it reads as a painting.
  const v = c.createRadialGradient(PW / 2, PH / 2, PH * 0.42, PW / 2, PH / 2, PH * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.28)');
  c.fillStyle = v; c.fillRect(0, 0, PW, PH);
  c.restore();
}
