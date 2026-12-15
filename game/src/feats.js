// Eighteen feats for the atelier wall. Each is a pure test over the run's
// statistics, so the engine can re-check the whole wall after every find and
// the autotest can prove the wall is reachable.

export const FEATS = [
  { id: 'first-find', name: 'First Blink', desc: 'Find your first difference', test: s => s.foundTotal >= 1 },
  { id: 'painting-done', name: 'Restorer', desc: 'Complete a painting', test: s => s.paintingsDone >= 1 },
  { id: 'flawless', name: 'Steady Hand', desc: 'Finish a painting with no cracks', test: s => s.flawless >= 1 },
  { id: 'three-star', name: 'Gallery Gold', desc: 'Earn three stars on a painting', test: s => s.threeStars >= 1 },
  { id: 'combo-4', name: 'Warm Eye', desc: 'Reach a ×4 combo', test: s => s.bestCombo >= 4 },
  { id: 'combo-8', name: 'Eagle Eye', desc: 'Reach a ×8 combo', test: s => s.bestCombo >= 8 },
  { id: 'blinker', name: 'Blink Artist', desc: 'Hold a blink for 3 seconds total', test: s => s.blinkSeconds >= 3 },
  { id: 'no-blink', name: 'Unaided', desc: 'Finish a painting without blinking', test: s => s.noBlinkDone >= 1 },
  { id: 'no-hint', name: 'No Lens Needed', desc: 'Finish a painting without a hint', test: s => s.noHintDone >= 1 },
  { id: 'speedy', name: 'Swift Curator', desc: 'Finish a painting with 60s to spare', test: s => s.speedy >= 1 },
  { id: 'half-tour', name: 'Half the Gallery', desc: 'Complete 6 paintings in one tour', test: s => s.tourDone >= 6 },
  { id: 'full-tour', name: 'Grand Tour', desc: 'Complete all 12 paintings', test: s => s.tourDone >= 12 },
  { id: 'blitz-3', name: 'Blitz Hand', desc: 'Clear 3 paintings in one Blitz', test: s => s.blitzDone >= 3 },
  { id: 'blitz-24', name: 'Blitz Storm', desc: 'Find 24 differences in one Blitz', test: s => s.blitzFound >= 24 },
  { id: 'zen', name: 'Zen Curator', desc: 'Complete a painting in Zen', test: s => s.zenDone >= 1 },
  { id: 'score-5k', name: 'Five Thousand', desc: 'Score 5,000 in one run', test: s => s.score >= 5000 },
  { id: 'score-15k', name: 'Fifteen Thousand', desc: 'Score 15,000 in one run', test: s => s.score >= 15000 },
  { id: 'all-kinds', name: 'Every Trick', desc: 'Find all 8 kinds of change', test: s => s.kindsFound.size >= 8 },
];

export function freshStats() {
  return {
    foundTotal: 0, paintingsDone: 0, flawless: 0, threeStars: 0, bestCombo: 0,
    blinkSeconds: 0, noBlinkDone: 0, noHintDone: 0, speedy: 0, tourDone: 0,
    blitzDone: 0, blitzFound: 0, zenDone: 0, score: 0, kindsFound: new Set(),
  };
}
