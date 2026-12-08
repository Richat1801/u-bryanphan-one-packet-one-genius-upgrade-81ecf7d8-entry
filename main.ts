// One Packet, One Genius Upgrade — u-bryanphan-one-packet-one-genius-upgrade-81ecf7d8
//
// A small bank of original candidate sentences, each scored deterministically
// against the judge's own brief (most important first):
//   1. plausibility — a home cook could buy it and do it tonight, and a chef
//      would respect the lift toward restaurant quality (weight 3)
//   2. vividness — aroma, texture, sound, colour and taste arrive through
//      concrete detail (weight 3)
//   3. precision — one sentence, rhythmic wording, no filler, no cliche,
//      inside the 180-character limit (weight 2)
//   4. freshness — past the obvious egg, cheese or chili-oil addition, a trick
//      a well-travelled cook would not have thought of (weight 2)
//
// Every candidate is scored 0-5 per criterion. The highest total wins; ties
// break toward the shorter sentence, then toward the earlier candidate.
// The winner is written to /output/entry.txt. No network, no randomness,
// Node 22 standard library only.

import { mkdirSync, writeFileSync } from "node:fs";

type Candidate = {
  text: string;
  // [plausibility, vividness, precision, freshness], each 0-5.
  scores: [number, number, number, number];
};

const WEIGHTS: [number, number, number, number] = [3, 3, 2, 2];
const MAX_CHARS = 180;

const CANDIDATES: Candidate[] = [
  {
    text: "Melt a knob of white miso butter into the broth and crown it with charred scallions — suddenly the packet tastes like a Sapporo ramen bar at midnight.",
    // Miso butter is the real Sapporo ramen trick: salty-sweet fermented depth
    // plus silk, and charred scallion brings smoke and bite. Buyable tonight,
    // one pan, no cliche egg or chili oil in sight.
    scores: [5, 5, 4, 4],
  },
  {
    text: "Whisk tahini and chili crisp into the broth until it turns silky, nutty and brick-red, then shower the bowl with scallions.",
    // Dan-dan energy, but chili crisp is one step from the banned obvious trio.
    scores: [5, 4, 4, 3],
  },
  {
    text: "Stir a spoonful of brown butter and soy into the noodles until they gleam, then finish with crispy garlic and a squeeze of lime.",
    // Brown butter + soy is a chef's pantry trick; lime lifts the richness.
    scores: [5, 4, 4, 4],
  },
  {
    text: "Bloom a spoonful of gochujang in sesame oil, swirl it through the broth, and top with quick-pickled cucumber for heat, shine and crunch.",
    // Vivid and fresh, but quick-pickling asks a little more of a weeknight cook.
    scores: [4, 5, 4, 4],
  },
  {
    text: "Drop a soft-centred soy egg into the bowl and spoon over it a ladle of broth sharpened with black vinegar and toasted sesame oil.",
    // The vinegar-sharpened broth is lovely; the egg itself is the obvious move.
    scores: [5, 4, 4, 2],
  },
  {
    text: "Toast the seasoning oil with garlic and dried shrimp, pour it sizzling over the noodles, and finish with spring onion and a jammy egg.",
    // Sizzling oil is pure theatre, but dried shrimp plus a jammy egg leans familiar.
    scores: [4, 5, 3, 3],
  },
  {
    text: "Fold a spoonful of white miso and brown butter through the noodles, then scatter charred scallions and toasted sesame over the glossy, steaming bowl.",
    // Same miso-butter family as the leader, but it describes the bowl rather
    // than letting the bowl arrive; the midnight ramen-bar image lands harder.
    scores: [5, 4, 4, 4],
  },
];

function total(c: Candidate): number {
  return c.scores.reduce((sum, s, i) => sum + s * WEIGHTS[i], 0);
}

function pickWinner(candidates: Candidate[]): Candidate {
  const valid = candidates.filter((c) => {
    const len = [...c.text].length;
    return len >= 1 && len <= MAX_CHARS && c.text.trim().length > 0;
  });
  if (valid.length === 0) throw new Error("no candidate fits the 180-char gate");
  const ranked = [...valid].sort((a, b) => {
    const byScore = total(b) - total(a);
    if (byScore !== 0) return byScore;
    const byLength = [...a.text].length - [...b.text].length;
    if (byLength !== 0) return byLength;
    return valid.indexOf(a) - valid.indexOf(b);
  });
  return ranked[0];
}

const winner = pickWinner(CANDIDATES);

// The gate counts one sentence: a single sentence-terminating period, no
// newline, and the whole text inside the 180-character limit.
const sentenceStops = (winner.text.match(/[.!?]/g) ?? []).length;
if (sentenceStops !== 1 || winner.text.includes("\n")) {
  throw new Error("winner is not exactly one sentence");
}

for (const c of CANDIDATES) {
  const len = [...c.text].length;
  console.log(
    `${String(total(c)).padStart(2, " ")} pts  ${String(len).padStart(3, " ")} ch  ${c.text}`,
  );
}
console.log(`\nWINNER (${[...winner.text].length} chars): ${winner.text}`);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner.text, "utf8");
