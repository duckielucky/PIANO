// Online rankings: every finished game on a built-in song is sent to /api (Cloudflare Pages Functions
// with a D1 database). Players pick a name once; the browser keeps a random player id. The game works
// the same without the rankings (offline, or the server unreachable).
const KEY = 'vipermix-player';
const hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');
export const cleanName = s => String(s || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);

export function player() {
  try { const p = JSON.parse(localStorage.getItem(KEY)); if (p && /^[a-f0-9]{32}$/.test(p.id)) return { id: p.id, name: cleanName(p.name) }; } catch {}
  const p = { id: hex(16), name: '' };
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch {}
  return p;
}
export function setName(name) {
  const p = { ...player(), name: cleanName(name) };
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch {}
  return p;
}

// Who "you" are on the boards: your device, or the account it is linked to (the server says which).
let myWho = null;
function remember(who) { myWho = who; }
export const isMe = row => !!row && (row.who === (myWho || player().id));

// The rankings live with the game's own site (Cloudflare Pages). When vipermix.cc serves the game at
// /game/, they're asked from there across sites (the API answers any site: CORS is open).
const RANKINGS_HOST = 'https://piano-6x1.pages.dev';
const API = (globalThis.location && location.pathname.startsWith('/game') ? RANKINGS_HOST : '') + '/api/v1/';
async function call(path, options = {}) {
  const res = await fetch(API + path, { ...options, headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(8000) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || String(res.status)), { status: res.status });
  return data;
}
export const submitPlay = play => call('plays', { method: 'POST', body: JSON.stringify(play) }).then(r => { statsAt = 0; if (r.who) remember(r.who); return r; });
export const songBoard = (song, difficulty) => call(`songs/${encodeURIComponent(song)}?difficulty=${encodeURIComponent(difficulty)}&player=${player().id}`).then(r => { if (r.you) remember(r.you.who); return r; });
// The difficulty screen: the top three on this song and level, and where you stand.
export const topScores = (song, difficulty) => call(`leaderboard?song=${encodeURIComponent(song)}&difficulty=${encodeURIComponent(difficulty)}&limit=3&player=${player().id}`).then(r => { if (r.you) remember(r.you.who); return r; });
export const playerBoard = () => call('players');
export const myPlays = id => call('players/' + id).then(r => { if (r.who) remember(r.who); return r; });
export const rename = (id, name) => call('players/' + id, { method: 'PUT', body: JSON.stringify({ name }) });

// How many people played each song: asked once a minute at most (the song list shows it).
let stats = null, statsAt = 0;
export async function songStats() {
  if (stats && Date.now() - statsAt < 60000) return stats;
  stats = (await call('songs')).songs || {}; statsAt = Date.now();
  return stats;
}

// "3 min ago", "yesterday"…
export function ago(when, lang) {
  const s = Math.max(1, Math.round((Date.now() - when) / 1000)), zh = lang === 'zh';
  if (s < 60) return zh ? '刚刚' : 'just now';
  const m = Math.round(s / 60); if (m < 60) return zh ? `${m} 分钟前` : `${m} min ago`;
  const h = Math.round(m / 60); if (h < 24) return zh ? `${h} 小时前` : `${h} h ago`;
  const d = Math.round(h / 24); return zh ? `${d} 天前` : d === 1 ? 'yesterday' : `${d} days ago`;
}

// Season 2 (the design screens): the same boards, for one season, this week or all time.
const q = o => Object.entries(o).filter(([, v]) => v !== '' && v != null).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
export const board = (song, difficulty, season) => call(`leaderboard?${q({ song, difficulty, season, limit: 50, player: player().id })}`).then(r => { if (r.you) remember(r.you.who); return r; });
export const songs = (period, season) => call(`songs?${q({ period, season })}`).then(r => r.songs || {});
export const players = (period, difficulty, season) => call(`players?${q({ period, difficulty, season, limit: 50, player: player().id })}`).then(r => { if (r.you) remember(r.you.who); return r; });
export const profile = (who, season) => call(`people/${encodeURIComponent(who)}?${q({ season, player: player().id })}`);
export const myWhoNow = () => myWho || player().id;
