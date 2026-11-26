// CHALLENGE · PIANO: Beethoven, written out note by note (the music is public domain; these arrangements
// are our own). The game plays them on a built-in piano sound (audio.js renderScore), and the chart is the
// score itself: every note of both hands lands exactly where it sounds, so the timing can be judged tightly.
//
// Writing: one line per hand. A token is a note (C4, F#5, Eb4), a chord (A2+E3), or a rest (r), lasting
// one unit, or k units with *k (E5*3). "|" marks a bar and is only there to read the music.
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function midi(name) {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!m) throw new Error('bad note ' + name);
  return 12 * (Number(m[3]) + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}
// A hand's line → notes in beats (quarter notes), starting at `from` beats.
export function voice(line, unit, hand, from = 0) {
  const notes = []; let at = from;
  for (const token of line.split(/\s+/).filter(x => x && x !== '|')) {
    const [what, times] = token.split('*'), length = unit * (times ? Number(times) : 1);
    if (what !== 'r') for (const name of what.split('+')) notes.push({ t: at, dur: length, midi: midi(name), hand });
    at += length;
  }
  return { notes, end: at };
}
// Sections are played one after another; each section has a right and a left hand of equal length.
function piece(sections, unit) {
  const notes = []; let at = 0;
  for (const [rh, lh] of sections) {
    const a = voice(rh, unit, 'r', at), b = voice(lh, unit, 'l', at);
    notes.push(...a.notes, ...b.notes); at = Math.max(a.end, b.end);
  }
  return { notes: notes.sort((x, y) => x.t - y.t || x.midi - y.midi), beats: at };
}

// ---- Für Elise (Bagatelle No. 25, WoO 59): the A section and the C major episode, in 16ths
const ELISE_A1 = ['E5 D#5 | E5 D#5 E5 B4 D5 C5 | A4*2 r C4 E4 A4 | B4*2 r E4 G#4 B4 | C5*2 r E4 E5 D#5 | E5 D#5 E5 B4 D5 C5 | A4*2 r C4 E4 A4 | B4*2 r E4 C5 B4 | A4*2 r r',
                  'r r | r*6 | A2 E3 A3 r*3 | E2 E3 G#3 r*3 | A2 E3 A3 r*3 | r*6 | A2 E3 A3 r*3 | E2 E3 G#3 r*3 | A2 E3 A3 r'];
const ELISE_A2 = ['E5 D#5 | E5 D#5 E5 B4 D5 C5 | A4*2 r C4 E4 A4 | B4*2 r E4 G#4 B4 | C5*2 r E4 E5 D#5 | E5 D#5 E5 B4 D5 C5 | A4*2 r C4 E4 A4 | B4*2 r E4 C5 B4 | A4*2 r B4 C5 D5',
                  'r r | r*6 | A2 E3 A3 r*3 | E2 E3 G#3 r*3 | A2 E3 A3 r*3 | r*6 | A2 E3 A3 r*3 | E2 E3 G#3 r*3 | A2 E3 A3 r*3'];
const ELISE_B = ['E5*3 G4 F5 E5 | D5*3 F4 E5 D5 | C5*3 E4 D5 C5 | B4*2 r E4 E5 r | r E5 E6 r r D#5 | E5 r r D#5 E5 D#5',
                 'C3 G3 C4 r*3 | G2 G3 B3 r*3 | A2 E3 A3 r*3 | E2 E3 r r*3 | r*6 | r*6'];
const ELISE_END = ['E5 D#5 | E5 D#5 E5 B4 D5 C5 | A4*2 r C4 E4 A4 | B4*2 r E4 G#4 B4 | C5*2 r E4 E5 D#5 | E5 D#5 E5 B4 D5 C5 | A4*2 r C4 E4 A4 | B4*2 r E4 C5 B4 | A4*6',
                   'r r | r*6 | A2 E3 A3 r*3 | E2 E3 G#3 r*3 | A2 E3 A3 r*3 | r*6 | A2 E3 A3 r*3 | E2 E3 G#3 r*3 | A2+E3+A3*6'];
const ELISE = piece([ELISE_A1, ELISE_A2, ELISE_B, ELISE_A1, ELISE_A2, ELISE_B, ELISE_A1, ELISE_A2, ELISE_B, ELISE_END], .25);

// ---- Ode to Joy (Symphony No. 9, finale): the theme three times, busier each time (8th-note Alberti bass)
const ODE_TUNE = 'F#4 F#4 G4 A4 | A4 G4 F#4 E4 | D4 D4 E4 F#4 | F#4*1.5 E4*.5 E4*2 | F#4 F#4 G4 A4 | A4 G4 F#4 E4 | D4 D4 E4 F#4 | E4*1.5 D4*.5 D4*2 | E4 E4 F#4 D4 | E4 F#4*.5 G4*.5 F#4 D4 | E4 F#4*.5 G4*.5 F#4 E4 | D4 E4 A3*2 | F#4 F#4 G4 A4 | A4 G4 F#4 E4 | D4 D4 E4 F#4 | E4*1.5 D4*.5 D4*2';
const ODE_HARMONY = 'D A D A D A D D A D A A D A D D'.split(' ');
const ALBERTI = { D: 'D3 A3 F#3 A3', A: 'A2 E3 C#3 E3' }, LONG = { D: 'D3+A3*4', A: 'A2+E3*4' };
const octave = (line, up) => line.replace(/([A-G][#b]?)(\d)/g, (m, n, o) => `${n}${o}+${n}${Number(o) + up}`);
// Pass 1: the tune over long chords. Passes 2 and 3: an 8th-note Alberti bass, and the tune in octaves for pass 3.
const ODE = (() => {
  const notes = []; let at = 0;
  const alberti = ODE_HARMONY.map(h => `${ALBERTI[h]} ${ALBERTI[h]}`).join(' | ');
  for (const [rh, lh, lhUnit] of [[ODE_TUNE, ODE_HARMONY.map(h => LONG[h]).join(' | '), 1], [ODE_TUNE, alberti, .5], [octave(ODE_TUNE, 1), alberti, .5]]) {
    const a = voice(rh, 1, 'r', at), b = voice(lh, lhUnit, 'l', at);
    notes.push(...a.notes, ...b.notes); at = Math.max(a.end, b.end);
  }
  return { notes: notes.sort((x, y) => x.t - y.t || x.midi - y.midi), beats: at };
})();

// ---- Symphony No. 5 "Fate" (first movement): the four-note motif and how it climbs, in 8ths
const FATE = piece([
  ['r G4 G4 G4 | Eb4*8 | r F4 F4 F4 | D4*8', 'r G3 G3 G3 | Eb3*8 | r F3 F3 F3 | D3*8'],
  ['r G4 G4 G4 | Eb4*2 Ab4 Ab4 | Ab4 G4*3 | r Eb5 Eb5 Eb5 | C5*4 | r G4 G4 G4 | D4*2 Ab4 Ab4 | Ab4 G4*3 | r F5 F5 F5 | D5*4',
   'C3*4 | C3*4 | C3*4 | Ab2*4 | Ab2*4 | B2*4 | B2*4 | B2*4 | G2*4 | G2*4'],
  ['r G5 G5 G5 | Eb5*4 | r F5 F5 F5 | D5*4 | r Eb5 Eb5 Eb5 | C5*4 | r D5 D5 D5 | B4*4 | r C5 C5 C5 | Ab4*4 | r Bb4 Bb4 Bb4 | G4*4',
   'C3+G3*4 | C3+G3*4 | B2+G3*4 | B2+G3*4 | C3+G3*4 | C3+G3*4 | G2+D3*4 | G2+D3*4 | Ab2+Eb3*4 | Ab2+Eb3*4 | Eb2+Bb2*4 | Eb2+Bb2*4'],
  ['r G4 G4 G4 | Eb4 r r r | r F4 F4 F4 | D4 r r r | r G4 G4 G4 | Eb4 r r r | r F4 F4 F4 | D4 r r r | G4+G5*2 G4+G5*2 | G4+G5*4',
   'C3 C3 C3 C3 | C3 C3 C3 C3 | B2 B2 B2 B2 | B2 B2 B2 B2 | C3 C3 C3 C3 | C3 C3 C3 C3 | B2 B2 B2 B2 | B2 B2 B2 B2 | G2 G2 G2 G2 | G2*4'],
  ['r Bb4 Bb4 Bb4 | Eb5*4 | F5*4 | Bb4*4 | r Bb4 Bb4 Bb4 | Eb5*2 F5*2 | G5*2 F5*2 | Eb5*4',
   'Eb3*4 | Eb3+Bb3*4 | D3+Bb3*4 | Bb2+F3*4 | Eb3*4 | Eb3+G3*2 D3+Bb3*2 | Eb3+Bb3*2 Bb2+D3*2 | Eb3+G3+Bb3*4'],
  ['r G4 G4 G4 | Eb4*2 Ab4 Ab4 | Ab4 G4*3 | r Eb5 Eb5 Eb5 | C5*4 | r G4 G4 G4 | D4*2 Ab4 Ab4 | Ab4 G4*3 | r F5 F5 F5 | D5*4',
   'C3*4 | C3*4 | C3*4 | Ab2*4 | Ab2*4 | B2*4 | B2*4 | B2*4 | G2*4 | G2*4'],
  ['r G5 G5 G5 | Eb5*4 | r F5 F5 F5 | D5*4 | r Eb5 Eb5 Eb5 | C5*4 | r D5 D5 D5 | B4*4 | C5 G4 Eb4 C4 | G4 Eb4 C4 G3 | C4+C5*4 | C4+Eb4+G4+C5*8',
   'C3+G3*4 | C3+G3*4 | B2+G3*4 | B2+G3*4 | C3+G3*4 | C3+G3*4 | G2+D3*4 | G2+D3*4 | C3*4 | C3*4 | C2+C3*4 | C2+C3*8'],
], .5);

const make = (id, title, titleZh, bpm, key, score) => ({
  id, title, titleZh, composer: 'Beethoven', bpm, key, classical: true, events: score.notes,
  duration: Math.round((score.beats * 60 / bpm + 1.5) * 100) / 100,
});
export const CLASSICS = [
  make('beethoven-fur-elise', 'Für Elise', '致爱丽丝', 126, { name: 'A', mode: 'minor' }, ELISE),
  make('beethoven-ode-to-joy', 'Ode to Joy', '欢乐颂', 160, { name: 'D', mode: 'major' }, ODE),
  make('beethoven-fate', 'Symphony No. 5 “Fate”', '命运交响曲', 216, { name: 'C', mode: 'minor' }, FATE),
];

// ---------- the CHALLENGE chart: the score itself ----------
// Every note, both hands; at most two at once (the lowest and highest of a chord); a note longer than
// 0.6 s becomes a hold. Higher notes sit further right: a note's lane is its pitch's rank among the
// different pitches around it (±1.5 s). A lane is never reused while a hold is down in it, or within 0.09 s of its last note.
export function makeScoreChart(track) {
  const sec = 60 / track.bpm, ev = track.events, groups = new Map();
  for (const e of ev) { const k = Math.round(e.t * sec * 1000); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(e); }
  const times = [...groups.keys()].sort((a, b) => a - b), notes = [], busy = [-9, -9, -9, -9], last = [-9, -9, -9, -9];
  let lastLane = -1, lastMidi = null;
  for (const k of times) {
    const time = k / 1000, group = groups.get(k).sort((a, b) => a.midi - b.midi), pick = group.length > 2 ? [group[0], group.at(-1)] : group;
    const around = [...new Set(ev.filter(e => Math.abs(e.t * sec - time) <= 1.5).map(e => e.midi))].sort((x, y) => x - y);
    const free = (lane, at) => busy[lane] <= at && at - last[lane] >= .09;
    const used = new Set();
    for (const e of pick) {
      // Lane by rank: where the note's pitch sits among the different pitches around it, so all four lanes get used.
      let lane = around.length > 1 ? Math.min(3, Math.floor(around.indexOf(e.midi) / around.length * 4)) : 1;
      // The same note again keeps its lane; a new note moves the way the tune moves.
      if (pick.length === 1 && lastMidi !== null && e.midi === lastMidi && lastLane >= 0) lane = lastLane;
      else if (pick.length === 1 && lastMidi !== null && lane === lastLane && e.midi !== lastMidi) lane = Math.max(0, Math.min(3, lane + (e.midi > lastMidi ? 1 : -1)));
      if (used.has(lane) || !(free(lane, time) || (pick.length === 1 && e.midi === lastMidi && busy[lane] <= time))) {
        const order = [1, -1, 2, -2, 3, -3].map(d => lane + d).filter(l => l >= 0 && l < 4);
        const other = order.find(l => !used.has(l) && free(l, time));
        if (other === undefined) continue;
        lane = other;
      }
      const seconds = e.dur * sec, hold = seconds >= .6;
      const note = { time, lane, type: hold ? 'hold' : 'tap', duration: hold ? Math.min(2, seconds - .12) : 0, status: 'pending' };
      notes.push(note); used.add(lane); last[lane] = time; busy[lane] = hold ? time + note.duration + .1 : time;
    }
    if (pick.length === 1) { lastLane = notes.at(-1)?.time === time ? notes.at(-1).lane : lastLane; lastMidi = pick[0].midi; }
    else { lastLane = -1; lastMidi = null; }
  }
  return notes.map((n, id) => ({ ...n, id }));
}
