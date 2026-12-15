// The gallery itself: a dark plum wall, spotlights, two gold frames, and a
// HUD built around one unmissable fact — how many differences are still
// hiding. The cover screenshot must read at thumbnail size, so the counter
// is the largest type on screen during play and found differences wear big
// pulsing gold rings with check badges on BOTH twins.

import { SCENES } from './scenes.js';
import { paintScene, PW, PH } from './art.js';
import { G, W, H, PANEL_L, PANEL_R, MODES, scene, remaining, medalFor } from './engine.js';
import { FEATS } from './feats.js';
import { sfx } from './audio.js';

export const BUTTONS = [];
const GOLD = '#e8b64c', GOLD2 = '#ffd166', INK = '#f5ecd7', DIM = '#c9b8a3';

const cache = new Map();
function paintingCanvas(idx, side) {
  const key = `${idx}:${side}`;
  if (!cache.has(key)) {
    const cv = document.createElement('canvas');
    cv.width = PW; cv.height = PH;
    paintScene(cv.getContext('2d'), SCENES[idx], idx, side);
    cache.set(key, cv);
  }
  return cache.get(key);
}

const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
function text(c, str, x, y, font, col = INK, align = 'center') {
  c.font = font; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(str, x, y);
}
function wall(c) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241430'); g.addColorStop(0.7, '#1a0f24'); g.addColorStop(1, '#120a1a');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(232,182,76,.05)';
  for (let x = 0; x < W; x += 128) c.fillRect(x, 0, 2, H);
  c.fillStyle = '#0d0714'; c.fillRect(0, H - 26, W, 26);
  c.fillStyle = 'rgba(232,182,76,.35)'; c.fillRect(0, H - 28, W, 2);
  for (const cx of [PANEL_L.x + PW / 2, PANEL_R.x + PW / 2]) {
    const cone = c.createLinearGradient(0, 0, 0, 600);
    cone.addColorStop(0, 'rgba(255,226,160,.16)'); cone.addColorStop(1, 'rgba(255,226,160,0)');
    c.fillStyle = cone;
    c.beginPath(); c.moveTo(cx - 26, 0); c.lineTo(cx + 26, 0); c.lineTo(cx + 330, 600); c.lineTo(cx - 330, 600); c.closePath(); c.fill();
  }
}
function frame(c, p, label) {
  c.save();
  c.shadowColor = 'rgba(0,0,0,.65)'; c.shadowBlur = 26; c.shadowOffsetY = 10;
  const g = c.createLinearGradient(p.x, p.y, p.x + p.w, p.y + p.h);
  g.addColorStop(0, '#8a6d2f'); g.addColorStop(0.35, '#e8b64c'); g.addColorStop(0.6, '#9c7a33'); g.addColorStop(1, '#e8b64c');
  c.fillStyle = g; rr(c, p.x - 13, p.y - 13, p.w + 26, p.h + 26, 8); c.fill();
  c.restore();
  c.fillStyle = '#2b1c12'; rr(c, p.x - 5, p.y - 5, p.w + 10, p.h + 10, 4); c.fill();
  text(c, label, p.x + p.w / 2, p.y - 27, '700 15px Georgia, serif', GOLD2);
}
function marker(c, x, y, t) {
  const pulse = 1 + Math.sin(t * 4.2) * 0.08;
  c.save();
  c.shadowColor = 'rgba(255,209,102,.9)'; c.shadowBlur = 14;
  c.strokeStyle = GOLD2; c.lineWidth = 5;
  c.beginPath(); c.arc(x, y, 34 * pulse, 0, 7); c.stroke();
  c.strokeStyle = 'rgba(255,248,231,.95)'; c.lineWidth = 2;
  c.beginPath(); c.arc(x, y, 39 * pulse, 0, 7); c.stroke();
  c.restore();
  c.fillStyle = '#2a9d8f'; c.beginPath(); c.arc(x + 27, y - 27, 13, 0, 7); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x + 20, y - 27); c.lineTo(x + 25, y - 21); c.lineTo(x + 34, y - 33); c.stroke();
}
function crackLines(c, p, n) {
  c.strokeStyle = 'rgba(240,240,255,.75)'; c.lineWidth = 2;
  const origins = [[p.x + 70, p.y + 8], [p.x + p.w - 60, p.y + p.h - 6], [p.x + p.w - 8, p.y + 120]];
  for (let i = 0; i < n; i++) {
    let [x, y] = origins[i];
    c.beginPath(); c.moveTo(x, y);
    const dx = i === 1 ? -26 : i === 2 ? -34 : 30, dy = i === 1 ? -34 : 30;
    for (let s = 0; s < 6; s++) { x += dx + (s % 2 ? 14 : -10); y += dy + (s % 2 ? -8 : 12); c.lineTo(x, y); }
    c.stroke();
  }
}
function drawPanel(c, p, side, t) {
  frame(c, p, side === 0 ? '✦  THE ORIGINAL  ✦' : '✦  THE TWIN  ✦');
  c.save(); rr(c, p.x, p.y, p.w, p.h, 3); c.clip();
  c.drawImage(paintingCanvas(G.sceneIdx, side), p.x, p.y);
  if (G.blinking) {
    // The stack: the other twin flickers through this one. Honest paint
    // sits still; every difference strobes.
    const phase = 0.5 + 0.5 * Math.sin(t * 13);
    c.globalAlpha = 0.34 + phase * 0.6;
    c.drawImage(paintingCanvas(G.sceneIdx, 1 - side), p.x, p.y);
    c.globalAlpha = 1;
    c.strokeStyle = `rgba(255,209,102,${0.35 + phase * 0.5})`; c.lineWidth = 4;
    c.strokeRect(p.x + 3, p.y + 3, p.w - 6, p.h - 6);
  }
  for (const i of G.found) {
    const d = scene().diffs[i];
    marker(c, p.x + d.x, p.y + d.y, t);
  }
  if (G.hintIdx >= 0 && G.hintT > 0) {
    const d = scene().diffs[G.hintIdx];
    const rad = 30 + (1.6 - G.hintT) * 26;
    c.strokeStyle = '#7bf1ff'; c.lineWidth = 4; c.setLineDash([10, 8]);
    c.beginPath(); c.arc(p.x + d.x, p.y + d.y, rad, 0, 7); c.stroke(); c.setLineDash([]);
  }
  for (const r of G.ripples) {
    const a = 1 - r.t / 0.7;
    if (r.good) {
      c.strokeStyle = `rgba(255,209,102,${a})`; c.lineWidth = 4;
      c.beginPath(); c.arc(p.x + r.x, p.y + r.y, 20 + r.t * 90, 0, 7); c.stroke();
    } else {
      c.strokeStyle = `rgba(230,57,70,${a})`; c.lineWidth = 6; c.lineCap = 'round';
      const s = 17;
      c.beginPath();
      c.moveTo(p.x + r.x - s, p.y + r.y - s); c.lineTo(p.x + r.x + s, p.y + r.y + s);
      c.moveTo(p.x + r.x + s, p.y + r.y - s); c.lineTo(p.x + r.x - s, p.y + r.y + s);
      c.stroke();
    }
  }
  if (side === 0 && G.cursor.on && G.screen === 'play') {
    const x = p.x + G.cursor.x, y = p.y + G.cursor.y;
    c.strokeStyle = '#7bf1ff'; c.lineWidth = 3;
    c.beginPath(); c.arc(x, y, 20, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(x - 30, y); c.lineTo(x - 12, y); c.moveTo(x + 12, y); c.lineTo(x + 30, y);
    c.moveTo(x, y - 30); c.lineTo(x, y - 12); c.moveTo(x, y + 12); c.lineTo(x, y + 30); c.stroke();
  }
  c.restore();
  if (G.mode === 'tour') crackLines(c, p, Math.min(G.cracks, 3));
}

function button(c, id, x, y, w, h, label, sub = '', active = false) {
  BUTTONS.push({ id, x, y, w, h });
  const g = c.createLinearGradient(0, y, 0, y + h);
  if (active) { g.addColorStop(0, '#ffd166'); g.addColorStop(1, '#e8a33d'); }
  else { g.addColorStop(0, '#3a2450'); g.addColorStop(1, '#271838'); }
  c.fillStyle = g; rr(c, x, y, w, h, 12); c.fill();
  c.strokeStyle = active ? '#fff3d6' : GOLD; c.lineWidth = 2; rr(c, x, y, w, h, 12); c.stroke();
  text(c, label, x + w / 2, y + h / 2 - (sub ? 11 : 0), `900 ${sub ? 21 : 19}px Georgia, serif`, active ? '#3a2408' : GOLD2);
  if (sub) text(c, sub, x + w / 2, y + h / 2 + 16, '600 13.5px system-ui, sans-serif', active ? '#5c3d10' : DIM);
}

function hud(c, t) {
  const s = scene();
  text(c, 'BLINK ATELIER', 36, 30, '900 25px Georgia, serif', GOLD2, 'left');
  text(c, `${s.name} · ${s.sub}`, 36, 58, '600 15px system-ui, sans-serif', DIM, 'left');
  text(c, `${MODES[G.mode].name} · ${G.sceneIdx + 1}/12`, 36, 80, '600 13.5px system-ui, sans-serif', '#9d8bb0', 'left');

  // The counter: biggest type in the room, readable from the doorway.
  const label = `FOUND ${G.found.size}/${s.diffs.length}   ·   ${remaining()} TO FIND`;
  c.font = '900 40px Georgia, serif';
  const tw = c.measureText(label).width + 56;
  const bx = W / 2 - tw / 2;
  const g = c.createLinearGradient(0, 12, 0, 76);
  g.addColorStop(0, '#4a2c14'); g.addColorStop(1, '#2e1a0c');
  c.fillStyle = g; rr(c, bx, 12, tw, 64, 16); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 3; rr(c, bx, 12, tw, 64, 16); c.stroke();
  c.save(); c.shadowColor = 'rgba(255,209,102,.55)'; c.shadowBlur = 12;
  text(c, label, W / 2, 45, '900 40px Georgia, serif', '#ffe9b0');
  c.restore();

  text(c, `SCORE ${G.score.toLocaleString('en-US')}`, W - 36, 30, '900 25px Georgia, serif', INK, 'right');
  if (G.mode === 'zen') text(c, 'ZEN · no clock', W - 36, 60, '700 17px system-ui, sans-serif', DIM, 'right');
  else {
    const secs = Math.max(0, Math.ceil(G.timeLeft));
    const urgent = secs <= 15 && G.screen === 'play';
    text(c, `⏱ ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, W - 36, 60,
      '900 24px system-ui, sans-serif', urgent ? (Math.sin(t * 8) > 0 ? '#ff6b6b' : '#ffd166') : DIM, 'right');
  }
  if (G.combo >= 2) text(c, `COMBO ×${G.combo} 🔥`, W - 36, 86, '900 17px system-ui, sans-serif', '#ffb703', 'right');
}

function bottomBar(c) {
  const y = 592;
  if (G.blinking) {
    c.fillStyle = 'rgba(255,209,102,.14)'; rr(c, 300, y - 6, 680, 34, 10); c.fill();
    text(c, '👁  BLINKING — the differences flicker!  Release to mark one.', W / 2, y + 11, '900 19px system-ui, sans-serif', GOLD2);
  } else if (G.messageT > 0) {
    text(c, G.message, W / 2, y + 11, '700 18px system-ui, sans-serif', INK);
  } else {
    text(c, 'Click a difference in either painting · hold SPACE to blink the twins together', W / 2, y + 11, '600 16px system-ui, sans-serif', DIM);
  }

  // Blink meter
  text(c, 'BLINK', 36, y + 52, '900 15px Georgia, serif', GOLD2, 'left');
  c.fillStyle = '#2c1c40'; rr(c, 96, y + 42, 300, 20, 10); c.fill();
  const mg = c.createLinearGradient(96, 0, 396, 0);
  mg.addColorStop(0, '#4361ee'); mg.addColorStop(1, '#7bf1ff');
  c.fillStyle = G.blinkMeter > 18 ? mg : '#e63946';
  if (G.blinkMeter > 0) { rr(c, 96, y + 42, 300 * G.blinkMeter / 100, 20, 10); c.fill(); }
  c.strokeStyle = 'rgba(232,182,76,.6)'; c.lineWidth = 1.6; rr(c, 96, y + 42, 300, 20, 10); c.stroke();
  text(c, 'finds refill it', 96, y + 76, '600 12px system-ui, sans-serif', '#9d8bb0', 'left');

  if (G.mode === 'tour') {
    text(c, 'CRACKS', 430, y + 52, '900 15px Georgia, serif', GOLD2, 'left');
    for (let i = 0; i < 3; i++) text(c, i < G.cracks ? '💥' : '◇', 512 + i * 30, y + 52, '20px system-ui', i < G.cracks ? '#ff6b6b' : DIM);
  }
  text(c, `★ ${G.totalStars}/36`, 430, y + 78, '800 15px system-ui, sans-serif', GOLD2, 'left');
  text(c, `feats ${G.featsUnlocked.size}/18`, 512, y + 78, '700 14px system-ui, sans-serif', DIM, 'left');

  button(c, 'blink', 700, y + 34, 168, 54, G.blinking ? '👁 BLINKING' : '👁 HOLD: BLINK', '', G.blinking);
  button(c, 'hint', 880, y + 34, 132, 54, `🔍 HINT ×${G.hintsLeft}`);
  button(c, 'pause', 1024, y + 34, 104, 54, G.paused ? '▶ RESUME' : '⏸ PAUSE');
  button(c, 'menu', 1140, y + 34, 104, 54, 'MENU');
  text(c, 'SPACE blink · H hint · P pause · M mute · arrows + Enter mark', W - 40, y + 98, '600 12px system-ui, sans-serif', '#8d7ba3', 'right');
}

function featToast(c) {
  if (G.featToastT <= 0) return;
  c.font = '800 17px system-ui, sans-serif';
  const tw = c.measureText(G.featToast).width + 48;
  c.fillStyle = 'rgba(42,28,8,.94)'; rr(c, W / 2 - tw / 2, 84, tw, 36, 18); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 2; rr(c, W / 2 - tw / 2, 84, tw, 36, 18); c.stroke();
  text(c, `🏅 ${G.featToast}`, W / 2, 103, '800 17px system-ui, sans-serif', GOLD2);
}

function overlayPanel(c, w, h) {
  c.fillStyle = 'rgba(10,5,18,.72)'; c.fillRect(0, 0, W, H);
  const x = W / 2 - w / 2, y = H / 2 - h / 2;
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#33204d'); g.addColorStop(1, '#1e1230');
  c.fillStyle = g; rr(c, x, y, w, h, 20); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 3; rr(c, x, y, w, h, 20); c.stroke();
  return { x, y };
}
function starRow(c, x, y, n, size = 44) {
  for (let i = 0; i < 3; i++) {
    c.save();
    if (i < n) { c.shadowColor = 'rgba(255,209,102,.85)'; c.shadowBlur = 16; }
    text(c, '★', x + (i - 1) * (size + 14), y, `${size}px system-ui`, i < n ? GOLD2 : '#4a3a5c');
    c.restore();
  }
}

function menu(c, t) {
  text(c, '✦  B L I N K   A T E L I E R  ✦', W / 2, 52, '900 56px Georgia, serif', GOLD2);
  text(c, 'Twelve twin paintings. Eight changes hide in each. Hold SPACE to blink the twins together —', W / 2, 94, '600 18px system-ui, sans-serif', INK);
  text(c, 'the differences flicker, but your Blink meter drains and only a find refills it.', W / 2, 118, '600 18px system-ui, sans-serif', INK);

  // The gallery wall: all twelve paintings, honestly rendered.
  const tw = 192, th = 118, gap = 12, x0 = W / 2 - (6 * tw + 5 * gap) / 2, y0 = 142;
  SCENES.forEach((s, i) => {
    const x = x0 + (i % 6) * (tw + gap), y = y0 + Math.floor(i / 6) * (th + 34);
    c.fillStyle = '#8a6d2f'; rr(c, x - 4, y - 4, tw + 8, th + 8, 5); c.fill();
    c.drawImage(paintingCanvas(i, 0), x, y, tw, th);
    text(c, s.name, x + tw / 2, y + th + 15, '700 13.5px Georgia, serif', DIM);
    if (G.stars[i]) text(c, '★'.repeat(G.stars[i]), x + tw - 8, y + 14, '15px system-ui', GOLD2, 'right');
  });

  const modes = [
    ['tour', '1 · GALLERY TOUR', '12 paintings · 150s each · 3 cracks ruin one'],
    ['blitz', '2 · BLITZ 90', '90 seconds · clear as many as you can'],
    ['zen', '3 · ZEN GALLERY', 'no timer · no cracks · pure looking'],
  ];
  modes.forEach(([id, label, sub], i) => {
    const x = W / 2 - 570 + i * 390;
    button(c, `mode:${id}`, x, 472, 370, 76, label, sub + (G.best[id] ? ` · best ${G.best[id].toLocaleString('en-US')}` : ''), i === 0);
  });
  text(c, 'Click a difference in either twin to mark it · wrong touches crack the canvas · H = hint lens · 18 feats on the wall', W / 2, 582, '600 15.5px system-ui, sans-serif', DIM);
  text(c, `96 differences · 8 kinds of change · combo streaks · medals · ${sfx.muted ? 'sound off (M)' : 'sound on (M)'}`, W / 2, 610, '600 15.5px system-ui, sans-serif', '#9d8bb0');
  void t;
}

function complete(c) {
  const stars = G.stars[G.sceneIdx] || 1;
  const { y } = overlayPanel(c, 620, 400);
  text(c, 'PAINTING RESTORED', W / 2, y + 56, '900 40px Georgia, serif', GOLD2);
  text(c, `${scene().name} — all 8 differences found`, W / 2, y + 98, '600 18px system-ui, sans-serif', INK);
  starRow(c, W / 2, y + 152, stars, 52);
  text(c, `Score ${G.score.toLocaleString('en-US')} · ★ ${G.totalStars}/36 · feats ${G.featsUnlocked.size}/18`, W / 2, y + 206, '800 19px system-ui, sans-serif', INK);
  text(c, G.cracks === 0 ? 'Not a single crack. The curator approves.' : `${G.cracks} crack${G.cracks > 1 ? 's' : ''} in the canvas — still a fine restoration.`, W / 2, y + 238, '600 16px system-ui, sans-serif', DIM);
  const last = G.mode === 'tour' && G.sceneIdx >= SCENES.length - 1;
  button(c, 'next', W / 2 - 240, y + 272, 300, 62, last ? 'FINISH THE TOUR →' : 'NEXT PAINTING →', '', true);
  button(c, 'menu', W / 2 + 80, y + 272, 160, 62, 'MENU');
}

function failed(c) {
  const { y } = overlayPanel(c, 620, 360);
  text(c, 'THE TWIN KEEPS ITS SECRETS', W / 2, y + 58, '900 34px Georgia, serif', '#ff8fa3');
  text(c, G.failReason || 'The painting resisted.', W / 2, y + 104, '600 18px system-ui, sans-serif', INK);
  text(c, `${remaining()} of 8 differences were still hiding in ${scene().name}.`, W / 2, y + 136, '600 17px system-ui, sans-serif', DIM);
  text(c, `Score ${G.score.toLocaleString('en-US')} · blink early, mark from memory`, W / 2, y + 172, '700 16px system-ui, sans-serif', DIM);
  button(c, 'retry', W / 2 - 240, y + 212, 300, 62, '↻ TRY THIS PAINTING AGAIN', '', true);
  button(c, 'menu', W / 2 + 80, y + 212, 160, 62, 'MENU');
}

function endScreen(c, blitz) {
  const { x, y } = overlayPanel(c, 900, 540);
  text(c, blitz ? '⏱  BLITZ COMPLETE' : '🏆  THE GRAND TOUR IS COMPLETE', W / 2, y + 50, '900 38px Georgia, serif', GOLD2);
  text(c, medalFor(G.score, G.mode), W / 2, y + 96, '900 30px Georgia, serif', INK);
  text(c, `Score ${G.score.toLocaleString('en-US')} · paintings restored ${G.paintingsCleared}/12 · ★ ${G.totalStars}/36 · best combo ×${G.bestComboRun}`, W / 2, y + 134, '800 18px system-ui, sans-serif', DIM);
  if (!blitz) starRow(c, W / 2, y + 176, Math.min(3, Math.round(G.totalStars / 12)), 40);
  // The feat wall
  text(c, `FEATS ${G.featsUnlocked.size}/18`, W / 2, y + (blitz ? 176 : 222), '900 17px Georgia, serif', GOLD2);
  const fy = y + (blitz ? 204 : 250);
  FEATS.forEach((f, i) => {
    const fx = x + 36 + (i % 3) * 282, fyy = fy + Math.floor(i / 3) * 34;
    const got = G.featsUnlocked.has(f.id);
    text(c, `${got ? '🏅' : '◇'} ${f.name}`, fx, fyy, `700 14.5px system-ui, sans-serif`, got ? GOLD2 : '#6d5c85', 'left');
  });
  button(c, `mode:${G.mode}`, W / 2 - 260, y + 462, 320, 58, '↻ PLAY AGAIN', '', true);
  button(c, 'menu', W / 2 + 80, y + 462, 180, 58, 'MENU');
}

export function render(c, t) {
  BUTTONS.length = 0;
  wall(c);
  if (G.screen === 'menu') { menu(c, t); featToast(c); return; }
  hud(c, t);
  drawPanel(c, PANEL_L, 0, t);
  drawPanel(c, PANEL_R, 1, t);
  bottomBar(c);
  featToast(c);
  if (G.paused && G.screen === 'play') {
    const { y } = overlayPanel(c, 520, 300);
    text(c, '⏸  PAUSED', W / 2, y + 66, '900 40px Georgia, serif', GOLD2);
    text(c, 'The twins wait, patiently identical.', W / 2, y + 112, '600 17px system-ui, sans-serif', DIM);
    button(c, 'pause', W / 2 - 130, y + 152, 260, 60, '▶ RESUME', '', true);
    button(c, 'menu', W / 2 - 130, y + 224, 260, 52, 'MENU');
  }
  if (G.screen === 'complete') complete(c);
  if (G.screen === 'failed') failed(c);
  if (G.screen === 'tourEnd') endScreen(c, false);
  if (G.screen === 'blitzEnd') endScreen(c, true);
}
