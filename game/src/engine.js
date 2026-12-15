// The rules of the Blink Atelier.
//
// THE BLINK is the heart: hold SPACE (or the right mouse button, or the
// BLINK button) and the two twins are stacked into one frame, flickering —
// every difference strobes while everything honest sits still. It is a very
// strong tool, so it is rationed: the Blink meter drains while you hold it
// and only refills when you actually find a difference, and you cannot mark
// anything while blinking. Look, memorise, release, mark. That rhythm — and
// deciding when a blink is worth its meter — is the game.
//
// Click a difference in either twin to mark it. A wrong touch cracks the
// canvas: combo lost, seconds lost, and three cracks ruin the painting
// (Gallery Tour). The hint lens (H) rings one unfound difference, three
// times per painting, at a score cost.

import { SCENES } from './scenes.js';
import { FEATS, freshStats } from './feats.js';
import { sfx } from './audio.js';

export const W = 1280, H = 720;
export const PANEL_L = { x: 36, y: 116, w: 572, h: 452 };
export const PANEL_R = { x: 672, y: 116, w: 572, h: 452 };

export const MODES = {
  tour: { name: 'Gallery Tour', desc: '12 paintings in order · 150s each · 3 cracks ruin one', timePer: 150 },
  blitz: { name: 'Blitz 90', desc: '90 seconds total · clear as many paintings as you can', timePer: 0 },
  zen: { name: 'Zen Gallery', desc: 'No timer, no cracks · just you and the twins', timePer: 0 },
};

export const G = {
  screen: 'menu', // menu | play | complete | failed | tourEnd | blitzEnd
  mode: 'tour',
  sceneIdx: 0,
  found: new Set(),
  score: 0, combo: 0, bestComboRun: 0,
  cracks: 0, hintsLeft: 3, hintsUsed: 0,
  timeLeft: 0, elapsed: 0,
  blinkMeter: 100, blinking: false, blinkHeld: false, blinkUsedThis: false,
  stars: [], totalStars: 0, paintingsCleared: 0,
  message: '', messageT: 0,
  hintIdx: -1, hintT: 0,
  ripples: [], // {x,y,t,good} in panel-local coords, drawn on both twins
  featToast: '', featToastT: 0,
  stats: freshStats(),
  featsUnlocked: new Set(),
  paused: false,
  cursor: { x: 286, y: 226, on: false },
  best: loadBest(),
  shot: null,
  lastFindLabel: '',
};

function loadBest() {
  try { return JSON.parse(localStorage.getItem('blink-atelier-best') || '{}'); } catch { return {}; }
}
function saveBest() {
  try { localStorage.setItem('blink-atelier-best', JSON.stringify(G.best)); } catch { /* private mode: play on */ }
}

export const scene = () => SCENES[G.sceneIdx];
export const remaining = () => scene().diffs.length - G.found.size;

export function startRun(mode) {
  G.mode = mode;
  G.score = 0; G.combo = 0; G.bestComboRun = 0;
  G.stars = []; G.totalStars = 0; G.paintingsCleared = 0;
  G.stats = freshStats(); G.featsUnlocked = new Set();
  G.timeLeft = mode === 'blitz' ? 90 : 0;
  G.elapsed = 0;
  startPainting(0);
  G.screen = 'play';
  say(mode === 'tour' ? 'Gallery Tour — restore all 12 paintings' : mode === 'blitz' ? 'Blitz! 90 seconds on the clock' : 'Zen Gallery — take your time');
}

export function startPainting(idx) {
  G.sceneIdx = ((idx % SCENES.length) + SCENES.length) % SCENES.length;
  G.found = new Set();
  G.cracks = 0; G.hintsLeft = 3; G.hintsUsed = 0;
  G.blinkMeter = Math.max(G.blinkMeter, 60);
  if (G.mode === 'tour') G.timeLeft = MODES.tour.timePer;
  G.blinking = false; G.blinkHeld = false; G.blinkUsedThis = false;
  G.hintIdx = -1; G.hintT = 0; G.ripples = []; G.paused = false;
  G.lastFindLabel = '';
}

function say(text) { G.message = text; G.messageT = 3.2; }

function checkFeats() {
  G.stats.score = G.score;
  G.stats.bestCombo = Math.max(G.stats.bestCombo, G.bestComboRun);
  for (const f of FEATS) {
    if (!G.featsUnlocked.has(f.id) && f.test(G.stats)) {
      G.featsUnlocked.add(f.id);
      G.featToast = `FEAT — ${f.name}: ${f.desc}`;
      G.featToastT = 3.4;
      sfx.feat();
    }
  }
}

// Mark a point in painting-local coordinates. This is the one and only
// marking path: mouse, keyboard cursor and the autotest all come through it.
export function markAt(lx, ly) {
  if (G.screen !== 'play' || G.paused || G.blinking) return 'ignored';
  const diffs = scene().diffs;
  let best = -1, bestDist = 1e9;
  diffs.forEach((d, i) => {
    if (G.found.has(i)) return;
    const dist = Math.hypot(d.x - lx, d.y - ly);
    if (dist < bestDist) { bestDist = dist; best = i; }
  });
  if (best >= 0 && bestDist <= diffs[best].r + 16) {
    const d = diffs[best];
    G.found.add(best);
    G.combo += 1; G.bestComboRun = Math.max(G.bestComboRun, G.combo);
    const gained = 100 + (G.combo - 1) * 25;
    G.score += gained;
    G.blinkMeter = Math.min(100, G.blinkMeter + 20);
    G.ripples.push({ x: d.x, y: d.y, t: 0, good: true });
    G.lastFindLabel = d.label;
    G.stats.foundTotal += 1;
    G.stats.kindsFound.add(d.how);
    if (G.mode === 'blitz') G.stats.blitzFound += 1;
    if (G.hintIdx === best) { G.hintIdx = -1; G.hintT = 0; }
    sfx.find(G.combo);
    say(`Found — ${d.label}  (+${gained})`);
    checkFeats();
    if (G.found.size === diffs.length) completePainting();
    return 'found';
  }
  // A wrong touch cracks the canvas.
  G.combo = 0;
  G.ripples.push({ x: lx, y: ly, t: 0, good: false });
  if (G.mode !== 'zen') {
    G.cracks += 1;
    G.score = Math.max(0, G.score - 40);
    if (G.mode === 'tour' || G.mode === 'blitz') G.timeLeft = Math.max(0, G.timeLeft - 5);
    sfx.crack();
    say(G.cracks >= 3 && G.mode === 'tour' ? 'The canvas cracked apart…' : `Crack! ${3 - G.cracks} ${3 - G.cracks === 1 ? 'crack' : 'cracks'} left · −5s`);
    if (G.mode === 'tour' && G.cracks >= 3) { failPainting('Three cracks ruined the painting.'); return 'failed'; }
  } else {
    sfx.crack();
    say('Not there — the twins are identical at that spot.');
  }
  return 'wrong';
}

function starsFor() {
  let s = 1;
  if (G.cracks === 0 && G.hintsUsed === 0) s = 3;
  else if (G.cracks <= 1 && G.hintsUsed <= 1) s = 2;
  if (G.mode === 'zen') s = G.cracks === 0 ? 3 : 2;
  return s;
}

function completePainting() {
  const stars = starsFor();
  const timeBonus = G.mode === 'tour' ? Math.round(G.timeLeft) * 4 : G.mode === 'blitz' ? 150 : 0;
  G.score += 250 + stars * 100 + timeBonus;
  G.stars[G.sceneIdx] = Math.max(G.stars[G.sceneIdx] || 0, stars);
  G.totalStars = G.stars.reduce((a, b) => a + (b || 0), 0);
  G.paintingsCleared += 1;
  const st = G.stats;
  st.paintingsDone += 1;
  if (G.cracks === 0) st.flawless += 1;
  if (stars === 3) st.threeStars += 1;
  if (!G.blinkUsedThis) st.noBlinkDone += 1;
  if (G.hintsUsed === 0) st.noHintDone += 1;
  if (G.mode === 'tour' && G.timeLeft >= 60) st.speedy += 1;
  if (G.mode === 'tour') st.tourDone = G.paintingsCleared;
  if (G.mode === 'blitz') st.blitzDone = G.paintingsCleared;
  if (G.mode === 'zen') st.zenDone += 1;
  G.blinking = false; G.blinkHeld = false;
  sfx.complete();
  checkFeats();
  if (G.mode === 'tour' && G.paintingsCleared >= SCENES.length) {
    G.screen = 'tourEnd';
    recordBest();
  } else if (G.mode === 'blitz') {
    say(`Painting restored! +${250 + stars * 100 + timeBonus} — next twin, quickly!`);
    startPainting(G.sceneIdx + 1);
  } else {
    G.screen = 'complete';
  }
}

function failPainting(reason) {
  G.screen = 'failed';
  G.failReason = reason;
  G.blinking = false; G.blinkHeld = false;
  sfx.fail();
}

function recordBest() {
  const key = G.mode;
  if (!G.best[key] || G.score > G.best[key]) { G.best[key] = G.score; saveBest(); }
}

export function nextPainting() {
  if (G.mode === 'tour' && G.sceneIdx >= SCENES.length - 1) { G.screen = 'tourEnd'; recordBest(); return; }
  startPainting(G.sceneIdx + 1);
  G.screen = 'play';
  say(`${scene().name} — ${remaining()} differences hide in the twin`);
}

export function retryPainting() {
  startPainting(G.sceneIdx);
  G.screen = 'play';
  say('A fresh canvas, the same twins. Steady now.');
}

export function useHint() {
  if (G.screen !== 'play' || G.paused || G.hintsLeft <= 0) return false;
  const unfound = scene().diffs.map((d, i) => i).filter(i => !G.found.has(i));
  if (!unfound.length) return false;
  G.hintIdx = unfound[Math.floor(Math.random() * unfound.length)];
  G.hintT = 1.6;
  G.hintsLeft -= 1; G.hintsUsed += 1;
  G.score = Math.max(0, G.score - 60);
  G.combo = 0;
  sfx.hint();
  say('The lens rings one hiding place… (−60)');
  return true;
}

export function setBlinkHeld(held) {
  if (held && !G.blinkHeld && G.screen === 'play' && !G.paused && G.blinkMeter > 2) sfx.blinkOn();
  if (!held && G.blinkHeld && G.blinking) sfx.blinkOff();
  G.blinkHeld = held;
}

export function update(dt) {
  G.elapsed += dt;
  if (G.messageT > 0) G.messageT -= dt;
  if (G.featToastT > 0) G.featToastT -= dt;
  if (G.hintT > 0) { G.hintT -= dt; if (G.hintT <= 0) G.hintIdx = -1; }
  for (const r of G.ripples) r.t += dt;
  G.ripples = G.ripples.filter(r => r.t < 0.7);

  const wantBlink = G.blinkHeld && G.screen === 'play' && !G.paused && G.blinkMeter > 0;
  if (wantBlink && !G.blinking) { G.blinking = true; G.blinkUsedThis = true; }
  if (!wantBlink) G.blinking = false;
  if (G.blinking) {
    G.blinkMeter = Math.max(0, G.blinkMeter - 26 * dt);
    G.stats.blinkSeconds += dt;
    if (G.blinkMeter <= 0) { G.blinking = false; say('Blink meter empty — find a difference to refill it.'); }
    checkFeats();
  }

  if (G.screen === 'play' && !G.paused && G.mode !== 'zen') {
    G.timeLeft -= dt;
    if (G.timeLeft <= 0) {
      G.timeLeft = 0;
      if (G.mode === 'blitz') {
        G.screen = 'blitzEnd';
        G.blinking = false; G.blinkHeld = false;
        recordBest();
        sfx.complete();
      } else {
        failPainting('Time ran out with differences still hiding.');
      }
    }
  }
}

export function medalFor(score, mode) {
  if (mode === 'tour') {
    if (score >= 14000) return 'Grand Curator';
    if (score >= 11000) return 'Master Restorer';
    if (score >= 8000) return 'Gallery Keeper';
    return 'Apprentice of the Atelier';
  }
  if (mode === 'blitz') {
    if (score >= 6000) return 'Blitz Grand Curator';
    if (score >= 4000) return 'Blitz Master';
    if (score >= 2000) return 'Blitz Keeper';
    return 'Blitz Apprentice';
  }
  return 'Zen Curator';
}
