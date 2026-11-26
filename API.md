# VIPERMIX Rankings API (v1)

Base address: `https://piano-6x1.pages.dev/api/v1`
Runs as a Cloudflare Pages Function (`functions/api/[[path]].js`) with the D1 database `vipermix-rankings`.

## Players, accounts and "who"

- A **player** is one browser or device. The game makes a random 32-character hex id and keeps it in `localStorage` (`vipermix-player`), together with the name the player typed.
- An **account** is a registered user from your own sign-up system. Linking a player to an account (see below) makes every linked device count as **one person**, shown under the account's name with `"verified": true`.
- Every ranking row has a `who`: the account id when linked, otherwise the player id. Use it to tell people apart.

Scores: each hit is worth Perfect 1000 / Great 700 / Good 400, times the level multiplier (Chill `easy` ×1, Normal `normal` ×1.5, Expert `hard` ×2). Boards count each person's **best** score.

## Public calls (no key; CORS open, so any website can read them)

### `GET /songs`
```json
{ "songs": { "not-like-us": { "plays": 3, "players": 2, "top": { "score": 200000, "name": "Amy Tan", "difficulty": "hard", "verified": true } } } }
```

### `GET /leaderboard?song=<id>&difficulty=<easy|normal|hard>&limit=<1-100>&player=<player id>`
The board for one song and level. `player` (optional) adds `you`: that person's row and rank.
```json
{ "song": "not-like-us", "difficulty": "hard",
  "top": [ { "rank": 1, "who": "wn:amy", "name": "Amy Tan", "verified": true, "score": 200000, "accuracy": 90, "combo": 50, "grade": "A", "plays": 2, "at": 1795604358385 } ],
  "you": { "rank": 1, "who": "wn:amy", "score": 200000 },
  "people": 2, "plays": 3, "players": 2 }
```

### `GET /songs/<id>/recent?limit=<1-100>`
The latest plays of a song: `{ "song", "recent": [ { "who", "name", "verified", "difficulty", "score", "accuracy", "grade", "at" } ] }`.

### `GET /players?limit=<1-200>`
Overall ranking: the sum of each person's best score on every song and level.
`{ "players": [ { "rank", "who", "name", "verified", "total", "songs", "plays" } ] }`

### `GET /players/<player id>`
`{ "who", "account": { "id", "name", "provider" } | null, "rank", "ranked", "total", "recent": [ … up to 30 plays ] }`

### `POST /plays`
Sent by the game when a song ends.
```json
{ "player": { "id": "<32 hex>", "name": "Amy" }, "song": "not-like-us", "difficulty": "hard",
  "score": 150000, "accuracy": 91.2, "combo": 80, "grade": "A", "complete": true, "notes": 120 }
```
Answer: `{ "rank", "players", "plays", "best", "who" }`. Refused with `400` if the score is higher than the song allows, `429` if the same player sends again within 6 seconds.

### `PUT /players/<player id>`  `{ "name": "New name" }`
Changes a player's display name (an account's name wins once linked).

## Key-protected calls (your registration system)

Send `Authorization: Bearer <RANKINGS_API_KEY>`. The key is a Cloudflare Pages secret on the `piano` project; a copy is kept on the owner's Mac at `~/.config/vipermix/rankings-api-key`. Never put it in a web page. Call these from a server.

### `POST /accounts/link`
```json
{ "player": "<32 hex player id from the game>", "account": { "id": "winternet:qlement", "name": "Qlement", "provider": "winternet" } }
```
Account ids: 1–64 characters of `A–Z a–z 0–9 _ . : @ -`. Linking again moves the device to the new account. All of that device's past and future scores count for the account.

### `DELETE /accounts/link`  `{ "player": "<32 hex>" }`
Unlinks the device; its scores count for the device alone again.

### `GET /accounts/<account id>`
`{ "account": { "id", "name", "provider", "created" }, "players": [ { "id", "name", "created" } ], "rank", "total" }`

## How a sign-up page links an account

1. On the game's page, read the player id: `JSON.parse(localStorage.getItem('vipermix-player')).id`.
2. Send it, with your signed-in user, to **your** server.
3. Your server calls `POST /accounts/link` with the API key.

Older addresses without `/v1` (`/api/songs`, `/api/plays` …) still answer, for game pages loaded before v1.
