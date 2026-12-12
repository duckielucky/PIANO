export const TRACKS = [
  { id: 'midnight', title: 'Midnight Circuit', bpm: 128, root: 45, bars: 32, mood: 'A neon-lit ride through the afterhours.', color: '#aa8cff' },
  { id: 'afterglow', title: 'Afterglow', bpm: 110, root: 48, bars: 24, mood: 'Warm chords. A little room to breathe.', color: '#ffae9d' },
  { id: 'velocity', title: 'Terminal Velocity', bpm: 150, root: 42, bars: 40, mood: 'Fast lanes and late-night energy.', color: '#65edfa' },
];
export const WINDOWS = { perfect: .09, great: .16, good: .24, miss: .27 };
// Hard judges tighter: a note has to land closer to the beat to count at all.
export const HARD_WINDOWS = { perfect: .06, great: .11, good: .17, miss: .2 };
// CHALLENGE (Beethoven, the whole score) is judged tightest of all: ±45 ms for a Perfect.
export const CHALLENGE_WINDOWS = { perfect: .045, great: .075, good: .1, miss: .12 };
export const windowsFor = difficulty => difficulty === 'challenge' ? CHALLENGE_WINDOWS : difficulty === 'hard' ? HARD_WINDOWS : WINDOWS;
// A round lasts three minutes at most: a longer song fades out over the last
// three seconds, and its notes stop before the music is too quiet to follow.
export const SONG_LIMIT = 180, SONG_FADE = 3;
export const limitChart = (notes, length) => notes.filter(n => n.time + (n.duration || 0) <= length - SONG_FADE / 2);
// Tap delay: how late taps land on average, caught up while you play. Every
// tap that hits a note is a sample; once eight are in, the delay moves 60% of
// the way to their median, at most 30 ms at a time, so a steady lag is caught
// up within a few bars and a single stray tap moves nothing.
export const SYNC_RANGE = [-.25, .5];
export function syncStep(samples) {
  if (samples.length < 8) return 0;
  const s = [...samples].sort((a,b) => a - b), median = (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2;
  return Math.abs(median) < .015 ? 0 : Math.max(-.03, Math.min(.03, median * .6));
}
export const POINTS = { perfect: 1000, great: 700, good: 400, miss: 0 };
// Harder levels are worth more: every hit scores its points times this.
export const MULTIPLIER = { easy: 1, normal: 1.5, hard: 2, challenge: 3 };
export function gradeTiming(delta, windows = WINDOWS) {
  const d = Math.abs(delta);
  return d <= windows.perfect ? 'perfect' : d <= windows.great ? 'great' : d <= windows.good ? 'good' : null;
}
export function gradeAccuracy(accuracy) {
  return accuracy >= 98 ? 'S' : accuracy >= 92 ? 'A' : accuracy >= 80 ? 'B' : accuracy >= 65 ? 'C' : 'D';
}
// Built-in songs are written in sections (see the soundtrack): a quiet
// breakdown halfway, a drop after it, and a fill closing every four bars.
export function songSection(track, bar) {
  const half = track.bars / 2;
  if (bar >= half && bar < half + 4) return 'breakdown';
  if (bar === half + 4) return 'drop';
  return bar % 4 === 3 ? 'fill' : 'groove';
}
// The same beat map recorded songs get: every beat, and how hard its bar hits (0 calm, 1 groove, 2 peak).
export function trackMap(track) {
  const beat = 60 / track.bpm, beats = [], levels = [];
  for (let k = 0; k < track.bars * 4; k++) {
    const bar = Math.floor(k / 4), section = songSection(track, bar);
    beats.push(k * beat);
    levels.push(section === 'breakdown' || bar === 0 ? 0 : section === 'drop' || bar > track.bars / 2 + 4 ? 2 : 1);
  }
  return { bpm: track.bpm, beat, beats, levels, downbeat: 0 };
}
// Eighth-note steps per bar for each difficulty and section.
const STEPS = {
  easy: { groove: [0,4], fill: [0,4], breakdown: [0], drop: [0,4] },
  normal: { groove: [0,2,4,6], fill: [0,2,4,5,6,7], breakdown: [0,4], drop: [0,2,4,6] },
  hard: { groove: [0,1,2,3,4,6,7], fill: [0,1,2,3,4,5,6,7], breakdown: [0,2,4,6], drop: [0,1,2,3,4,5,6,7] },
};
// The soundtrack's lead plays one of these steps (semitones above its root) on
// every eighth note, moving one step along every four bars (see audio.js).
export const MELODY = [0,7,12,3,10,7,15,12];
export const melodyNote = (bar, step) => MELODY[(bar * 8 + step + Math.floor(bar / 4)) % 8];
export function makeChart(track, difficulty = 'easy') {
  const beat = 60 / track.bpm, notes = [], plan = STEPS[difficulty] || STEPS.easy, map = trackMap(track);
  // Holds never compete with a second note in their own lane.
  const held = (lane, time) => notes.some(n => n.lane === lane && n.type === 'hold' && time <= n.time + n.duration + .2);
  // Lanes play the lead like piano keys: higher notes further right, a step up
  // always moves right, a step down always moves left, a repeat stays put.
  let last = null, previous = 1;
  for (let bar = 1; bar < track.bars - 1; bar++) {
    const section = songSection(track, bar), peak = map.levels[bar * 4] === 2;
    plan[section].forEach(step => {
      const note = melodyNote(bar, step);
      let lane = Math.round(note / 15 * 3), type = 'tap', duration = 0;
      if (last !== null) lane = note === last ? previous : note > last ? Math.max(lane, Math.min(3, previous + 1)) : Math.min(lane, Math.max(0, previous - 1));
      // Long notes ride the breakdown's held chords, and close every other phrase.
      if (section === 'breakdown' && step === 0) { type = 'hold'; duration = beat * (difficulty === 'easy' ? 2 : 1.5); }
      else if (step === (difficulty === 'easy' ? 4 : 6) && bar % 4 === 2) { type = 'hold'; duration = beat; }
      const time = (bar * 4 + step / 2) * beat;
      if (held(lane, time)) lane = [0,1,2,3].filter(l => !held(l, time)).sort((x, y) => Math.abs(x - lane) - Math.abs(y - lane))[0] ?? lane;
      notes.push({ id: notes.length, lane, time, type, duration, status: 'pending' });
      last = note; previous = lane;
      // The drop, and the downbeats of the loud finish, hit two lanes at once.
      const chord = difficulty !== 'easy' && step === 0 && (section === 'drop' || peak && bar % (difficulty === 'hard' ? 2 : 4) === 0);
      if (chord) { let second = (lane + 2) % 4; if (held(second, time)) second = (second + 1) % 4; if (second !== lane) notes.push({ id: notes.length, lane: second, time, type: 'tap', duration: 0, status: 'pending' }); }
    });
  }
  return notes.sort((a,b) => a.time - b.time || a.lane - b.lane).map((note, id) => ({ ...note, id }));
}
export class Run {
  constructor(notes, difficulty = 'easy') {
    this.difficulty = difficulty; this.windows = windowsFor(difficulty); this.multiplier = MULTIPLIER[difficulty] || 1;
    this.notes = notes; this.score = 0; this.combo = 0; this.maxCombo = 0;
    this.energy = 100; this.counts = { perfect: 0, great: 0, good: 0, miss: 0 }; this.errors = [];
  }
  candidate(lane, time) {
    return this.notes.find(n => n.lane === lane && n.status === 'pending' && gradeTiming(n.time - time, this.windows));
  }
  judge(note, result, error = null) {
    if (note.status === 'hit' || note.status === 'miss') return false;
    note.status = result === 'miss' ? 'miss' : 'hit';
    this.counts[result]++;
    // On Hard a miss costs more energy and a hit wins less back.
    const hard = this.difficulty === 'hard' || this.difficulty === 'challenge';
    if (result === 'miss') { this.combo = 0; this.energy = Math.max(0, this.energy - (hard ? 5 : 2)); }
    else { this.combo++; this.score += Math.round(POINTS[result] * this.multiplier); this.maxCombo = Math.max(this.maxCombo, this.combo); this.energy = Math.min(100, this.energy + (hard ? 1.2 : 1.6)); }
    if (error !== null) this.errors.push(error);
    return true;
  }
  get failed() { return this.difficulty !== 'easy' && this.energy <= 0; }
  get accuracy() {
    const count = Object.values(this.counts).reduce((a,b) => a+b,0);
    return count ? (this.counts.perfect + this.counts.great*.7 + this.counts.good*.4) / count * 100 : 0;
  }
}
