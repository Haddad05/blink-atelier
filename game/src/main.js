// Bootstrap and input for the Blink Atelier. The canvas is a fixed
// 1280×720 stage scaled to the window; every pointer position is mapped
// back into stage coordinates, then into painting-local coordinates, and
// handed to the engine's one marking path — the same path the keyboard
// cursor and the autotest use, so what is tested is what is played.

import { G, W, H, PANEL_L, PANEL_R, startRun, startPainting, markAt, useHint, setBlinkHeld, update, nextPainting, retryPainting, scene } from './engine.js';
import { render, BUTTONS } from './render.js';
import { SCENES } from './scenes.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;
const status = document.getElementById('status');

function fit() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fit);
fit();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) G.shot = shot;

function stagePos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
function panelAt(x, y) {
  for (const p of [PANEL_L, PANEL_R]) {
    if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) return { lx: x - p.x, ly: y - p.y };
  }
  return null;
}
function buttonAt(x, y) {
  return BUTTONS.find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}

export function pressButton(id) {
  sfx.unlock(); sfx.click();
  if (id.startsWith('mode:')) startRun(id.slice(5));
  else if (id === 'hint') useHint();
  else if (id === 'pause') { if (G.screen === 'play') G.paused = !G.paused; }
  else if (id === 'menu') { G.screen = 'menu'; G.paused = false; G.blinking = false; G.blinkHeld = false; }
  else if (id === 'next') nextPainting();
  else if (id === 'retry') retryPainting();
}

let blinkButtonHeld = false;
canvas.addEventListener('pointerdown', e => {
  sfx.unlock();
  const { x, y } = stagePos(e);
  if (e.button === 2) { setBlinkHeld(true); return; }
  const b = buttonAt(x, y);
  if (b) {
    if (b.id === 'blink') { blinkButtonHeld = true; setBlinkHeld(true); }
    else pressButton(b.id);
    return;
  }
  const p = panelAt(x, y);
  if (p && G.screen === 'play') markAt(p.lx, p.ly);
});
window.addEventListener('pointerup', e => {
  if (e.button === 2 || blinkButtonHeld) { blinkButtonHeld = false; setBlinkHeld(false); }
});
canvas.addEventListener('contextmenu', e => e.preventDefault());

window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) { sfx.unlock(); setBlinkHeld(true); } return; }
  if (k === 'm') { sfx.toggleMute(); return; }
  if (G.screen === 'menu') {
    if (k === '1') startRun('tour');
    if (k === '2') startRun('blitz');
    if (k === '3') startRun('zen');
    return;
  }
  if (k === 'h') useHint();
  else if (k === 'p') { if (G.screen === 'play') G.paused = !G.paused; }
  else if (k === 'escape') { G.screen = 'menu'; G.paused = false; setBlinkHeld(false); }
  else if (k === 'enter') {
    if (G.screen === 'complete') nextPainting();
    else if (G.screen === 'failed') retryPainting();
    else if (G.screen === 'play' && G.cursor.on) markAt(G.cursor.x, G.cursor.y);
  } else if (k.startsWith('arrow')) {
    e.preventDefault();
    G.cursor.on = true;
    const step = e.shiftKey ? 6 : 18;
    if (k === 'arrowleft') G.cursor.x = Math.max(8, G.cursor.x - step);
    if (k === 'arrowright') G.cursor.x = Math.min(PANEL_L.w - 8, G.cursor.x + step);
    if (k === 'arrowup') G.cursor.y = Math.max(8, G.cursor.y - step);
    if (k === 'arrowdown') G.cursor.y = Math.min(PANEL_L.h - 8, G.cursor.y + step);
  }
});
window.addEventListener('keyup', e => {
  if (e.code === 'Space') setBlinkHeld(false);
});

// ---- deterministic screenshot staging (?shot=cover|menu|blink|win) ----
function stageShot(name) {
  if (name === 'menu') {
    G.screen = 'menu';
    G.stars = [3, 3, 2, 3, 0, 2, 0, 0, 0, 0, 0, 0];
    G.totalStars = 13;
    G.best = { tour: 8420, blitz: 3150 };
    return;
  }
  if (name === 'cover' || name === 'blink') {
    startRun('tour');
    startPainting(7); // Moon Festival: lanterns, pagoda, a big moon
    G.score = 1240; G.combo = 3; G.bestComboRun = 3;
    G.blinkMeter = name === 'blink' ? 46 : 72;
    G.timeLeft = 104;
    G.stars = [3, 3, 2, 3, 2, 3, 2];
    G.totalStars = 18;
    const picks = name === 'cover' ? [0, 1, 3] : [0, 1];
    for (const i of picks) {
      const d = scene().diffs[i];
      G.found.add(i);
      G.stats.foundTotal += 1; G.stats.kindsFound.add(d.how);
    }
    G.featsUnlocked = new Set(['first-find', 'painting-done', 'flawless', 'three-star', 'combo-4', 'half-tour']);
    G.message = name === 'cover' ? 'Found — the red lantern turned gold  (+150)' : '';
    G.messageT = 99;
    if (name === 'blink') { G.blinkHeld = true; G.blinking = true; G.blinkUsedThis = true; }
    return;
  }
  if (name === 'win') {
    startRun('tour');
    G.paintingsCleared = 12;
    G.stars = SCENES.map((_, i) => (i % 4 === 3 ? 2 : 3));
    G.totalStars = G.stars.reduce((a, b) => a + b, 0);
    G.score = 15840; G.bestComboRun = 8;
    G.featsUnlocked = new Set(['first-find', 'painting-done', 'flawless', 'three-star', 'combo-4', 'combo-8', 'blinker', 'no-hint', 'speedy', 'half-tour', 'full-tour', 'score-5k', 'score-15k', 'all-kinds']);
    G.screen = 'tourEnd';
  }
}
if (shot) stageShot(shot);

// ---- autotest (?autotest=1): a bot curator plays the real loop ----
function autotest() {
  const fails = [];
  const check = (name, cond) => { if (!cond) fails.push(name); };
  const clickDiff = i => { const d = scene().diffs[i]; return markAt(d.x, d.y); };
  const clickEmpty = () => {
    // a spot far from every unfound difference
    for (let x = 20; x < 560; x += 20) for (let y = 20; y < 440; y += 20) {
      if (scene().diffs.every((d, i) => G.found.has(i) || Math.hypot(d.x - x, d.y - y) > d.r + 30)) return markAt(x, y);
    }
    return 'none';
  };
  try {
    check('12 paintings', SCENES.length === 12);
    check('96 differences', SCENES.reduce((n, s) => n + s.diffs.length, 0) === 96);
    check('8 each', SCENES.every(s => s.diffs.length === 8));

    startRun('tour');
    check('tour starts in play', G.screen === 'play' && G.sceneIdx === 0);
    // blink: hold, meter drains, marking is refused while blinking
    const meter0 = G.blinkMeter;
    setBlinkHeld(true); update(0.5);
    check('blinking while held', G.blinking === true);
    check('meter drains', G.blinkMeter < meter0);
    check('no marking while blinking', clickDiff(0) === 'ignored' && G.found.size === 0);
    setBlinkHeld(false); update(0.016);
    check('blink releases', G.blinking === false);
    // hint lens
    check('hint works', useHint() === true && G.hintsLeft === 2 && G.hintIdx >= 0);
    // wrong touch cracks
    check('wrong click cracks', clickEmpty() === 'wrong' && G.cracks === 1 && G.combo === 0);
    // find all eight through the real marking path
    const scoreBefore = G.score;
    for (let i = 0; i < 8; i++) check(`find ${i}`, clickDiff(i) === 'found' || G.screen === 'complete');
    check('painting complete screen', G.screen === 'complete');
    check('score grew', G.score > scoreBefore);
    check('stars awarded', (G.stars[0] || 0) >= 1);
    check('meter refilled by finds', G.blinkMeter > 60);
    // next painting, flawless clear for 3 stars
    nextPainting();
    check('second painting', G.screen === 'play' && G.sceneIdx === 1 && G.found.size === 0);
    for (let i = 0; i < 8; i++) clickDiff(i);
    check('flawless 3 stars', G.stars[1] === 3);
    // three cracks fail a tour painting
    nextPainting();
    clickEmpty(); clickEmpty();
    check('two cracks, still playing', G.screen === 'play' && G.cracks === 2);
    clickEmpty();
    check('third crack fails', G.screen === 'failed');
    retryPainting();
    check('retry restores play', G.screen === 'play' && G.cracks === 0);
    // blitz: clock ends the run
    startRun('blitz');
    check('blitz clock 90', G.timeLeft === 90);
    for (let i = 0; i < 8; i++) clickDiff(i);
    check('blitz auto-advances', G.screen === 'play' && G.sceneIdx === 1 && G.paintingsCleared === 1);
    update(91);
    check('blitz ends on time', G.screen === 'blitzEnd');
    // zen: no timer, no crack limit
    startRun('zen');
    clickEmpty(); clickEmpty(); clickEmpty(); clickEmpty();
    check('zen never fails on cracks', G.screen === 'play');
    update(5);
    check('zen has no clock', G.screen === 'play');
    for (let i = 0; i < 8; i++) clickDiff(i);
    check('zen completes', G.screen === 'complete');
    check('feats unlocked along the way', G.featsUnlocked.size >= 1);
    // full tour to the medal screen
    startRun('tour');
    for (let p = 0; p < 12; p++) {
      for (let i = 0; i < 8; i++) clickDiff(i);
      if (G.screen === 'complete') nextPainting();
    }
    check('tour end reached', G.screen === 'tourEnd');
    check('12 paintings cleared', G.paintingsCleared === 12);
    check('stars total sane', G.totalStars >= 24 && G.totalStars <= 36);
  } catch (err) {
    fails.push(`exception: ${err.message}`);
  }
  const ok = fails.length === 0;
  document.title = ok ? 'AUTOTEST PASS' : `AUTOTEST FAIL: ${fails.join('; ')}`;
  status.textContent = document.title;
  // Leave a handsome final frame behind the verdict.
  stageShot('cover');
  return ok;
}
if (params.get('autotest')) autotest();

// ---- main loop ----
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot || shot === 'blink') update(dt);
  if (shot === 'blink') { G.blinkHeld = true; G.blinking = true; G.blinkMeter = Math.max(G.blinkMeter, 40); }
  // The blink screenshot freezes the flicker at its strongest phase, the
  // instant a player actually reads the differences from.
  render(ctx, shot === 'blink' ? Math.PI / 26 + 4 * Math.PI / 13 : now / 1000);
  const line = G.screen === 'play'
    ? `${scene().name}: found ${G.found.size} of 8, ${8 - G.found.size} to find. Score ${G.score}.`
    : 'Blink Atelier menu.';
  if (status.textContent !== line && !params.get('autotest')) status.textContent = line;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
