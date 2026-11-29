// Finds the beats of a song you picked (我的歌), off the page's thread so the screen keeps moving.
import { analyzePcm } from './beat-analysis.js?v=95db1b40a0';
self.onmessage = e => {
  try {
    const { channels, sampleRate } = e.data;
    let last = 0;
    const analysis = analyzePcm(channels, sampleRate, p => { const now = Date.now(); if (now - last > 120) { last = now; self.postMessage({ progress: p }); } });
    self.postMessage({ analysis });
  } catch (err) { self.postMessage({ error: String(err && err.message || err) }); }
};
