// Small fixes to the design screens' markup, applied by scripts/import-design.mjs: a fixed sample text
// becomes the real value, a control the design left unwired gets its handler. Each [find, replace, count]
// must match exactly `count` times, so a redesign that moves things fails loudly instead of silently.
const SEARCH = (hint) => [`<input type="search" placeholder="{{ ${hint} }}" style="`, `<input type="search" placeholder="{{ ${hint} }}" value="{{ q }}" oninput="{{ onSearch }}" aria-label="搜索歌曲" style="`];
const SORT_BTN = '<button style="display: inline-flex; align-items: center; gap: 6px; height: 44px; padding: 0 14px; border-radius: 22px; background: rgba(28,18,52,0.85); border: 1px solid rgba(200,152,255,0.18); color: #faf8ff; font: inherit; font-size: 12px; font-weight: 600;';
const EMPTY = [
  ['>你还没有自己的歌</h3>', '>{{ emptyTitle }}</h3>'],
  ['>在 VIPERMIX 买过、领过或上传的歌，会自动出现在这里，拿来就能玩。</p>', '>{{ emptyText }}</p>'],
  ['>去 VIPERMIX 买歌', '>{{ emptyLink }}'],
  ['<button onClick="{{ pickPublic }}"', '<button onClick="{{ emptyAltClick }}"'],
  ['>先玩大众的歌</button>', '>{{ emptyAlt }}</button>'],
];
// "继续上次 · Mohicans · 普通 · S": the song you played last.
const CONTINUE = [
  ['data-song="Mohicans" data-bpm="130" data-diff="normal"', 'data-song="{{ last.id }}" data-bpm="{{ last.bpm }}" data-diff="{{ last.diff }}"'],
  ['>继续上次 · <b style="color: #faf8ff">Mohicans</b> · 普通</span>', '>{{ last.lead }} · <b style="color: #faf8ff">{{ last.title }}</b> · {{ last.diffLabel }}</span>'],
  [`<span style="flex: none; font-family: 'Unbounded', sans-serif; font-size: 11px; font-weight: 800; color: #ffc27a">S</span>`, `<span style="flex: none; font-family: 'Unbounded', sans-serif; font-size: 11px; font-weight: 800; color: {{ last.rankColor }}">{{ last.rank }}</span>`],
];
const SONG_TITLE = ['>我的歌 · 夜航 Night Drive<', '>我的歌 · {{ title }}<'];
// The rings and glow around the grade take the grade's colour (they were always gold).
const RING = [['stroke="#ffc27a"', 'stroke="{{ rankColor }}"', 3], ['stop-color="#ffc27a"', 'stop-color="{{ rankColor }}"', 2]];
export default {
  // The sideways board ran past the bottom of the screen with nothing to scroll (the upright one scrolls):
  // it now ends at the screen's bottom edge and scrolls, like the upright list.
  Leaderboard: [['<ol style="position: absolute; left: 264px; top: 118px; width: 544px; margin: 0; padding: 0; list-style: none; display: flex;',
    '<ol style="position: absolute; left: 264px; top: 118px; bottom: 0; width: 544px; margin: 0; padding: 0 0 14px 0; list-style: none; overflow-y: auto; scrollbar-width: none; display: flex;']],
  // "完成" goes back to where you came from (Settings, or the pause menu in a game).
  SyncTest: [['href="Pause.dc.html"', 'href="Pause.dc.html" data-back="1"']],
  PortraitSyncTest: [['href="Pause.dc.html"', 'href="Pause.dc.html" data-back="1"', 2]],
  DesktopKeys: [['href="Desktop.dc.html"', 'href="Desktop.dc.html" data-back="1"']],
  // The song list reaches the bottom edge on any screen shape (it stopped at the drawn 393 px height).
  SongSelect: [['position: absolute; left: 264px; top: 126px; width: 544px; height: 267px; overflow-y: auto', 'position: absolute; left: 264px; top: 126px; width: 544px; bottom: 0; overflow-y: auto'], ['<span style="flex: 1">排行榜</span>', '<span style="flex: 1; white-space: nowrap">排行榜</span>'], SEARCH('searchHint'), [SORT_BTN, SORT_BTN.replace('<button ', '<button onClick="{{ toggleSort }}" ')], ...EMPTY,
    ['<span style="font-size: 11px; color: #8f86a8">买完回来刷新一下，歌就在「我的歌」里。</span>', '<span style="font-size: 11px; color: #8f86a8">{{ emptyNote }}</span>'],
    ['data-song="{{ sel.title }}"', 'data-song="{{ sel.id }}"', 2]],
  PortraitSongSelect: [SEARCH('hint'), [SORT_BTN, SORT_BTN.replace('<button ', '<button onClick="{{ toggleSort }}" ')], ...EMPTY,
    ['data-song="{{ sel.title }}"', 'data-song="{{ sel.id }}"']],
  Main: CONTINUE,
  PortraitMain: CONTINUE,
  Preparing: [SONG_TITLE],
  PortraitPreparing: [SONG_TITLE],
  PrepareFailed: [SONG_TITLE, ['>暂时生成不了这首歌的音符，先玩别的歌，过一会儿再试。<', '>{{ reason }}<']],
  PortraitPrepareFailed: [SONG_TITLE, ['>暂时生成不了这首歌的音符，先玩别的歌，过一会儿再试。<', '>{{ reason }}<']],
  // The sideways results get the share button the upright ones have.
  // "第 3" / "这首歌你第 3 名" come whole from the results logic, so an own (unranked) song reads properly.
  PortraitResults: [...RING, ['>这首歌你第 <b style="font-family: \'JetBrains Mono\', ui-monospace, monospace; color: #ffc27a">{{ songRank }}</b> 名 · 看看谁比你高</span>', '>{{ rankLead }}<b style="font-family: \'JetBrains Mono\', ui-monospace, monospace; color: #ffc27a">{{ songRank }}</b>{{ rankTail }}</span>']],
  // the help: a little room between "电脑：" and the keys (English "Computer:" has no space of its own)
  PortraitHelp: [['>电脑：<b style="', '>电脑：<b style="margin-left: 0.25em; ']],
  Results: [...RING, ['>第 {{ songRank }}</span>', '>{{ rankNo }}</span>'], ['>更换歌曲</a>\n    </div>', `>更换歌曲</a>\n      <a href="ShareCard.dc.html" aria-label="分享成绩图" style="flex: none; display: flex; align-items: center; justify-content: center; width: 50px; height: 50px; border-radius: 25px; border: 1px solid rgba(200,152,255,0.28); background: rgba(28,18,52,0.7); color: #faf8ff; text-decoration: none; box-sizing: border-box"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"></path></svg></a>\n    </div>`]],
};
