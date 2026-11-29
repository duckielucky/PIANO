// VIPERMIX rankings API (Cloudflare Pages Function + D1 database "DB"). Full reference: API.md.
//
// A "player" is one browser/device (random 32-hex id the game keeps). A player can be linked to an
// "account" (a registered user, e.g. from a sign-up system) with the key-protected link call; every
// player linked to the same account then ranks as one person, under the account's name ("verified").
//
// Public (CORS open):
//   GET  /api/v1/songs                                     plays, players and top score per song
//   GET  /api/v1/leaderboard?song=&difficulty=&limit=&player=   one song+level: best per person, and "you"
//   GET  /api/v1/songs/:song/recent?limit=                 latest plays of a song
//   GET  /api/v1/players?limit=                            overall ranking (sum of bests per song+level)
//   GET  /api/v1/players/:player                           a player's rank, total and history
//   POST /api/v1/plays                                     a finished game
//   PUT  /api/v1/players/:player                           change a player's display name
// Key-protected (Authorization: Bearer RANKINGS_API_KEY):
//   POST   /api/v1/accounts/link     { player, account: { id, name, provider? } }
//   DELETE /api/v1/accounts/link     { player }
//   GET    /api/v1/accounts/:id      an account's players, rank and total
//   GET  /api/v1/people/:who                               one person's best per song+level (the player sheet)
// Seasons: every play belongs to a season. Season 1 is the first scoring (×1 … ×3 per level); season 2 the
// design screens' scoring (scaled to the song's tempo). Reads take ?season= (default 1, so older pages keep
// working) and ?period=week for the last seven days.
// The game's older addresses (/api/songs, /api/plays …) still answer, for pages loaded before v1.
const DIFFICULTIES = ['easy', 'normal', 'hard', 'challenge'];
const MULTIPLIER = { easy: 1, normal: 1.5, hard: 2, challenge: 3 };
// Season 2: every note perfect = round(round(bpm × 2.38) × level) × 1000 (dist/vm.js maxScore).
const SCALE2 = { easy: 0.36, normal: 1, hard: 2.09, challenge: 2.5 };
const maxScore2 = (bpm, difficulty) => Math.round(Math.round(Math.max(60, Math.min(220, bpm)) * 2.38) * SCALE2[difficulty]) * 1000;
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, name TEXT NOT NULL, created INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS plays (id INTEGER PRIMARY KEY AUTOINCREMENT, player TEXT NOT NULL, song TEXT NOT NULL, difficulty TEXT NOT NULL,
     score INTEGER NOT NULL, accuracy REAL NOT NULL, combo INTEGER NOT NULL, grade TEXT NOT NULL, complete INTEGER NOT NULL, at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, name TEXT NOT NULL, provider TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS plays_board ON plays (song, difficulty, score DESC)`,
  `CREATE INDEX IF NOT EXISTS plays_player ON plays (player, at DESC)`,
];
let ready = false;
async function setup(db) {
  if (ready) return;
  await db.batch(SCHEMA.map(sql => db.prepare(sql)));
  const cols = (await db.prepare('PRAGMA table_info(players)').all()).results.map(c => c.name);
  if (!cols.includes('account')) await db.prepare('ALTER TABLE players ADD COLUMN account TEXT').run();     // linked account (or NULL)
  const playCols = (await db.prepare('PRAGMA table_info(plays)').all()).results.map(c => c.name);
  if (!playCols.includes('season')) await db.prepare('ALTER TABLE plays ADD COLUMN season INTEGER NOT NULL DEFAULT 1').run();
  await db.prepare('CREATE INDEX IF NOT EXISTS plays_season ON plays (season, song, difficulty, score DESC)').run();
  ready = true;
}

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization' };
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...CORS } });
const fail = (status, error) => json({ error }, status);
const cleanName = s => String(s || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);
const validPlayer = s => typeof s === 'string' && /^[a-f0-9]{32}$/.test(s);
const validSong = s => typeof s === 'string' && /^[a-z0-9][a-z0-9-]{0,59}$/.test(s);
const validAccount = s => typeof s === 'string' && /^[A-Za-z0-9_.:@-]{1,64}$/.test(s);
const level = s => (DIFFICULTIES.includes(s) ? s : null);
const limitOf = (url, d, max) => Math.min(max, Math.max(1, Math.floor(Number(url.searchParams.get('limit'))) || d));

// One row per person: a linked account counts once, whichever device played. "who" is the account id
// or, for an unlinked device, the player id.
// The season and period are numbers checked before they go into the SQL (seasonOf, sinceOf).
const PEOPLE_IN = (season, since = 0) => `SELECT p.*, COALESCE(pl.account, p.player) AS who, COALESCE(a.name, pl.name) AS name, (pl.account IS NOT NULL) AS verified
  FROM plays p JOIN players pl ON pl.id = p.player LEFT JOIN accounts a ON a.id = pl.account WHERE p.season = ${season | 0}${since ? ` AND p.at >= ${since | 0}` : ''}`;
const BOARD_IN = (season, since) => `WITH r AS (SELECT x.*, ROW_NUMBER() OVER (PARTITION BY who ORDER BY score DESC, at ASC) AS rn, COUNT(*) OVER (PARTITION BY who) AS plays
    FROM (${PEOPLE_IN(season, since)} AND p.song = ?1 AND p.difficulty = ?2) x)
  SELECT who, name, verified, score, accuracy, combo, grade, plays, at FROM r WHERE rn = 1 ORDER BY score DESC, at ASC`;
// Sum of each person's best score per song and level (optionally one level), with how many of those bests are S.
const TOTALS_IN = (season, since, difficulty) => `WITH best AS (SELECT x.*, ROW_NUMBER() OVER (PARTITION BY who, song, difficulty ORDER BY score DESC, at ASC) AS rn, COUNT(*) OVER (PARTITION BY who, song, difficulty) AS n
    FROM (${PEOPLE_IN(season, since)}${difficulty ? ` AND p.difficulty = '${difficulty}'` : ''}) x)
  SELECT who, MAX(name) AS name, MAX(verified) AS verified, SUM(score) AS total, COUNT(DISTINCT song) AS songs, SUM(n) AS plays, SUM(grade = 'S') AS s FROM best WHERE rn = 1 GROUP BY who ORDER BY total DESC`;
const BOARD = BOARD_IN(1);
const TOTALS = TOTALS_IN(1);
const seasonOf = url => (Number(url.searchParams.get('season')) === 2 ? 2 : 1);
const sinceOf = url => (url.searchParams.get('period') === 'week' ? Date.now() - 7 * 864e5 : 0);
const whoOf = async (db, player) => (await db.prepare('SELECT COALESCE(account, id) AS who FROM players WHERE id = ?').bind(player).first())?.who || player;
const ranked = rows => rows.map((r, i) => ({ rank: i + 1, ...r, verified: !!r.verified }));

async function authorized(request, env) {
  const key = env.RANKINGS_API_KEY, got = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!key || !got) return false;
  const enc = new TextEncoder(), [a, b] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(got)), crypto.subtle.digest('SHA-256', enc.encode(key))]);
  return crypto.subtle.timingSafeEqual ? crypto.subtle.timingSafeEqual(a, b) : new Uint8Array(a).every((x, i) => x === new Uint8Array(b)[i]);
}

export async function onRequest({ request, env, params }) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (!env.DB) return fail(503, 'Rankings are not set up');
  const db = env.DB, url = new URL(request.url), method = request.method;
  let path = [].concat(params.path || []);
  if (path[0] === 'v1') path = path.slice(1);          // /api/v1/… and the game's older /api/… are the same
  try {
    await setup(db);

    // ---- a finished game
    if (path[0] === 'plays' && path.length === 1 && method === 'POST') {
      const b = await request.json().catch(() => null);
      const me = b?.player, name = cleanName(me?.name), difficulty = level(b?.difficulty);
      const score = Math.floor(Number(b?.score)), notes = Math.floor(Number(b?.notes)), accuracy = Math.min(100, Math.max(0, Number(b?.accuracy) || 0));
      if (!validPlayer(me?.id) || !name || !validSong(b?.song) || !difficulty) return fail(400, 'bad play');
      // A score can't be more than every note hit perfectly on that level.
      const season = Number(b?.season) === 2 ? 2 : 1, bpm = Number(b?.bpm);
      if (!(notes > 0 && notes <= 6000)) return fail(400, 'impossible score');
      if (season === 1 && !(score >= 0 && score <= notes * 1000 * MULTIPLIER[difficulty])) return fail(400, 'impossible score');
      if (season === 2 && !(bpm >= 40 && bpm <= 260 && score >= 0 && score <= maxScore2(bpm, difficulty) + notes)) return fail(400, 'impossible score');   // + rounding: each note's points are rounded
      const last = await db.prepare('SELECT at FROM plays WHERE player = ? ORDER BY at DESC LIMIT 1').bind(me.id).first();
      if (last && Date.now() - last.at < 6000) return fail(429, 'too fast');           // one game every 6 seconds at most
      await db.batch([
        db.prepare('INSERT INTO players (id, name, created) VALUES (?1, ?2, ?3) ON CONFLICT(id) DO UPDATE SET name = excluded.name').bind(me.id, name, Date.now()),
        db.prepare('INSERT INTO plays (player, song, difficulty, score, accuracy, combo, grade, complete, at, season) VALUES (?,?,?,?,?,?,?,?,?,?)')
          .bind(me.id, b.song, difficulty, score, accuracy, Math.max(0, Math.floor(Number(b.combo) || 0)), String(b.grade || '').slice(0, 3), b.complete ? 1 : 0, Date.now(), season),
      ]);
      const who = await whoOf(db, me.id), board = (await db.prepare(BOARD_IN(season)).bind(b.song, difficulty).all()).results;
      const i = board.findIndex(r => r.who === who), counts = await db.prepare('SELECT COUNT(*) AS plays FROM plays WHERE song = ? AND season = ?').bind(b.song, season).first();
      const above = i > 0 ? { name: board[i - 1].name, score: board[i - 1].score, who: board[i - 1].who } : null;
      return json({ rank: i + 1, players: board.length, plays: counts.plays, best: board[i]?.score === score, who, season, top: board[0] ? { name: board[0].name, score: board[0].score } : null, above });
    }

    // ---- every song: plays, players and the top score
    if (path[0] === 'songs' && path.length === 1 && method === 'GET') {
      const people = PEOPLE_IN(seasonOf(url), sinceOf(url));
      const counts = (await db.prepare(`SELECT song, COUNT(*) AS plays, COUNT(DISTINCT who) AS players FROM (${people}) GROUP BY song`).all()).results;
      const tops = (await db.prepare(`WITH r AS (SELECT x.*, ROW_NUMBER() OVER (PARTITION BY song ORDER BY score DESC, at ASC) AS rn FROM (${people}) x)
        SELECT song, difficulty, score, name, verified FROM r WHERE rn = 1`).all()).results;
      const songs = {};
      for (const c of counts) songs[c.song] = { plays: c.plays, players: c.players };
      for (const t of tops) if (songs[t.song]) songs[t.song].top = { score: t.score, name: t.name, difficulty: t.difficulty, verified: !!t.verified };
      return json({ songs });
    }

    // ---- one song + level: the board, and where "you" stand
    const boardRequest = (path[0] === 'leaderboard' && path.length === 1) || (path[0] === 'songs' && path.length === 2);
    if (boardRequest && method === 'GET') {
      const song = path[0] === 'leaderboard' ? url.searchParams.get('song') : path[1], difficulty = level(url.searchParams.get('difficulty')) || 'easy';
      if (!validSong(song)) return fail(400, 'bad song');
      const season = seasonOf(url), all = ranked((await db.prepare(BOARD_IN(season, sinceOf(url))).bind(song, difficulty).all()).results);
      const player = url.searchParams.get('player'), who = validPlayer(player) ? await whoOf(db, player) : null;
      const counts = await db.prepare(`SELECT COUNT(*) AS plays, COUNT(DISTINCT who) AS players FROM (${PEOPLE_IN(season)} AND p.song = ?)`).bind(song).first();
      const out = { song, difficulty, top: all.slice(0, limitOf(url, 50, 100)), you: who ? all.find(r => r.who === who) || null : null, people: all.length, plays: counts.plays, players: counts.players };
      if (path[0] === 'songs')          // the game's song screen also shows the latest plays
        out.recent = (await db.prepare(`SELECT who, name, verified, difficulty, score, grade, at FROM (${PEOPLE_IN(season)} AND p.song = ?) ORDER BY at DESC LIMIT 15`).bind(song).all()).results.map(r => ({ ...r, verified: !!r.verified }));
      return json(out);
    }
    if (path[0] === 'songs' && path.length === 3 && path[2] === 'recent' && method === 'GET') {
      if (!validSong(path[1])) return fail(400, 'bad song');
      const recent = (await db.prepare(`SELECT who, name, verified, difficulty, score, accuracy, grade, at FROM (${PEOPLE_IN(seasonOf(url))} AND p.song = ?) ORDER BY at DESC LIMIT ?`).bind(path[1], limitOf(url, 15, 100)).all()).results;
      return json({ song: path[1], recent: recent.map(r => ({ ...r, verified: !!r.verified })) });
    }

    // ---- overall ranking
    if (path[0] === 'players' && path.length === 1 && method === 'GET') {
      const difficulty = level(url.searchParams.get('difficulty')), all = ranked((await db.prepare(TOTALS_IN(seasonOf(url), sinceOf(url), difficulty)).all()).results);
      const player = url.searchParams.get('player'), who = validPlayer(player) ? await whoOf(db, player) : null;
      return json({ players: all.slice(0, limitOf(url, 50, 200)), people: all.length, you: who ? all.find(r => r.who === who) || null : null });
    }

    // ---- one player: rank, total and history; or a new display name
    if (path[0] === 'players' && path.length === 2 && validPlayer(path[1])) {
      if (method === 'PUT') {
        const b = await request.json().catch(() => null), name = cleanName(b?.name);
        if (!name) return fail(400, 'bad name');
        await db.prepare('UPDATE players SET name = ? WHERE id = ?').bind(name, path[1]).run();
        return json({ ok: true, name });
      }
      if (method === 'GET') {
        const season = seasonOf(url), who = await whoOf(db, path[1]), all = (await db.prepare(TOTALS_IN(season)).all()).results, i = all.findIndex(r => r.who === who);
        const recent = (await db.prepare(`SELECT song, difficulty, score, accuracy, grade, at FROM (${PEOPLE_IN(season)}) WHERE who = ? ORDER BY at DESC LIMIT 30`).bind(who).all()).results;
        const account = who !== path[1] ? await db.prepare('SELECT id, name, provider FROM accounts WHERE id = ?').bind(who).first() : null;
        return json({ who, account, rank: i + 1 || null, ranked: all.length, total: all[i]?.total || 0, recent });
      }
    }

    // ---- one person (player id or account id): best per song and level, for the leaderboard's player sheet
    if (path[0] === 'people' && path.length === 2 && method === 'GET' && (validPlayer(path[1]) || validAccount(path[1]))) {
      const season = seasonOf(url), who = path[1];
      const bests = (await db.prepare(`WITH r AS (SELECT x.*, ROW_NUMBER() OVER (PARTITION BY song, difficulty ORDER BY score DESC, at ASC) AS rn, COUNT(*) OVER (PARTITION BY song, difficulty) AS n
          FROM (${PEOPLE_IN(season)}) x WHERE who = ?1) SELECT song, difficulty, score, accuracy, grade, n AS plays, at, name FROM r WHERE rn = 1 ORDER BY at DESC LIMIT 60`).bind(who).all()).results;
      if (!bests.length) return json({ who, name: null, rank: null, total: 0, bests: [] });
      const all = (await db.prepare(TOTALS_IN(season)).all()).results, i = all.findIndex(r => r.who === who);
      return json({ who, name: bests[0].name, rank: i + 1 || null, people: all.length, total: all[i]?.total || 0, s: all[i]?.s || 0, bests: bests.map(({ name, ...b }) => b) });
    }

    // ---- accounts (for a registration system; needs the API key)
    if (path[0] === 'accounts') {
      if (!(await authorized(request, env))) return fail(401, 'API key required');
      if (path[1] === 'link' && path.length === 2 && (method === 'POST' || method === 'DELETE')) {
        const b = await request.json().catch(() => null);
        if (!validPlayer(b?.player)) return fail(400, 'bad player');
        if (method === 'DELETE') { await db.prepare('UPDATE players SET account = NULL WHERE id = ?').bind(b.player).run(); return json({ ok: true, player: b.player, account: null }); }
        const a = b?.account, name = cleanName(a?.name);
        if (!validAccount(a?.id) || !name) return fail(400, 'bad account');
        await db.batch([
          db.prepare('INSERT INTO accounts (id, name, provider, created) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(id) DO UPDATE SET name = excluded.name, provider = CASE WHEN excluded.provider != \'\' THEN excluded.provider ELSE accounts.provider END')
            .bind(a.id, name, String(a.provider || '').slice(0, 30), Date.now()),
          db.prepare("INSERT INTO players (id, name, created, account) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(id) DO UPDATE SET account = excluded.account").bind(b.player, name, Date.now(), a.id),
        ]);
        return json({ ok: true, player: b.player, account: { id: a.id, name } });
      }
      if (path.length === 2 && method === 'GET' && validAccount(path[1])) {
        const account = await db.prepare('SELECT id, name, provider, created FROM accounts WHERE id = ?').bind(path[1]).first();
        if (!account) return fail(404, 'no such account');
        const players = (await db.prepare('SELECT id, name, created FROM players WHERE account = ?').bind(path[1]).all()).results;
        const all = (await db.prepare(TOTALS).all()).results, i = all.findIndex(r => r.who === path[1]);
        return json({ account, players, rank: i + 1 || null, total: all[i]?.total || 0 });
      }
    }
    return fail(404, 'not found');
  } catch (error) {
    return fail(503, 'Rankings are unavailable');
  }
}
