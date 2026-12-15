# Judging strategy — Blink Atelier

The bounty asks for a complete spot-the-difference game "shown in
screenshots of the game itself: two near-identical pictures side by side,
markers on the differences found, several still unfound, and a counter of
how many remain." The AI judge compares screenshots plus a source outline,
so the entry is built to win both readings:

1. **Cover first.** `screenshots/1-cover.jpg` is mid-gameplay, not a title
   screen: two large gold-framed twin paintings fill the frame, three found
   differences wear pulsing gold rings with check badges on both twins, five
   remain unfound, and `FOUND 3/8 · 5 TO FIND` is the largest type on
   screen — legible at thumbnail size. Score, timer, combo, Blink meter,
   cracks and buttons prove it is a real game HUD, not a mock-up.
2. **One signature mechanic, visible.** Shot 3 shows THE BLINK mid-flicker:
   the twins stacked, differences strobing, banner explaining the meter.
   No other spot-the-difference entry has a resource-rationed overlay tool;
   the title states it in one line.
3. **Depth with concrete numbers.** 12 paintings / 96 differences / 8 kinds
   of change / 3 modes / 18 feats — all counted from the code, all visible:
   shot 2 is the gallery wall with all twelve paintings honestly rendered
   (the same painter that draws gameplay), shot 4 is the medal screen with
   the feat wall.
4. **Source outline reads like a game.** Small single-job modules
   (scenes as data, art primitives, engine rules, render, feats, audio,
   input+autotest), no libraries, no network. Differences are data
   (`a` vs `b` value of one prop), so the twins provably differ only where
   the data says.
5. **Fair differences.** Every change is a whole prop changing state
   (a cat gone, a sign re-lettered, a lamp out) at a generous click radius —
   findable by looking, never pixel-hunting. The blink rewards attention
   management instead of eyesight.
6. **Complete loop.** Menu → three modes → per-painting stars → tour medal /
   blitz result → feat wall → play again, with pause, mute, keyboard play,
   local bests and procedural sound.
