// The screens' scripts (screens.js) as code. Made by scripts/import-design.mjs; do not edit by hand.
/* global VM */
export default DCLogic => ({
  "Main.dc.html": (() => {
// The game's data for this screen: dist/screens-logic.js
class Component extends DCLogic {
  state = {};
  renderVals() { return VM.screens.main(this); }
}
return Component;
})(),
  "SongSelect.dc.html": (() => {
// The game's data for this screen: dist/screens-logic.js
class Component extends DCLogic {
  state = {};
  renderVals() { return VM.screens.songSelect(this, false); }
}
return Component;
})(),
  "Preparing.dc.html": (() => {
// The game's data for this screen: dist/screens-logic.js
class Component extends DCLogic {
  state = {};
  renderVals() { return VM.screens.preparing(this); }
}
return Component;
})(),
  "PrepareFailed.dc.html": (() => {
// The game's data for this screen: dist/screens-logic.js
class Component extends DCLogic {
  state = {};
  renderVals() { return VM.screens.prepareFailed(this); }
}
return Component;
})(),
  "Difficulty.dc.html": (() => {
class Component extends DCLogic {
  renderVals() {
    return {};
  }
}
return Component;
})(),
  "Countdown.dc.html": (() => {
class Component extends DCLogic {
  renderVals() {
    const n = String(this.props.count ?? '2');
    const k = 4 - parseInt(n, 10);
    const beats = [1, 2, 3].map((i) => ({ c: i <= k ? '#7d7aff' : 'rgba(255,255,255,0.16)' }));
    return { n: n, beats: beats };
  }
}
return Component;
})(),
  "SongSelectEmpty.dc.html": (() => {
class Component extends DCLogic {
  renderVals() {
    return {};
  }
}
return Component;
})(),
  "Leaderboard.dc.html": (() => {
// The game's data for this screen: dist/screens-logic.js
class Component extends DCLogic {
  state = {};
  renderVals() { return VM.screens.leaderboard(this); }
}
return Component;
})(),
  "LeaderboardPlayer.dc.html": (() => {
class Component extends DCLogic {
  renderVals() {
    return {};
  }
}
return Component;
})(),
  "Gameplay.dc.html": (() => {
class Component extends DCLogic {
  renderVals() {
    const chase = !!(this.props.chase ?? false);
    return { chase: chase, notChase: !chase };
  }
}
return Component;
})(),
  "Fever.dc.html": (() => {
class Component extends DCLogic {
  renderVals() {
    return {};
  }
}
return Component;
})(),
  "Pause.dc.html": (() => {
// The game's data for this screen: dist/screens-logic.js
class Component extends DCLogic {
  state = {};
  renderVals() { return VM.screens.pause(this); }
}
return Component;
})(),
  "Results.dc.html": (() => {
// The game's data for this screen: dist/screens-logic.js
class Component extends DCLogic {
  state = {};
  renderVals() { return VM.screens.results(this); }
}
return Component;
})(),
  "ResultsFailed.dc.html": (() => {
// The game's data for this screen: dist/screens-logic.js
class Component extends DCLogic {
  state = {};
  renderVals() { return VM.screens.resultsFailed(this); }
}
return Component;
})(),
  "GameplayChase.dc.html": (() => {
class Component extends DCLogic {
  renderVals() {
    return {};
  }
}
return Component;
})(),
  "ResultsBeat.dc.html": (() => {
class Component extends DCLogic {
  renderVals() {
    return { res: { song: 'Mohicans', diff: 'normal', rank: 'S', score: 308100, pb: 306300, newBest: true, accuracy: 99.7, maxCombo: 309, perfect: 307, great: 1, good: 1, miss: 0, target: { name: '@kira.beats', score: 307500 } } };
  }
}
return Component;
})(),
  "Help.dc.html": (() => {
class Component extends DCLogic {
  renderVals() {
    return {};
  }
}
return Component;
})(),
  "SyncTest.dc.html": (() => {
// The game's data for this screen: dist/screens-logic.js
class Component extends DCLogic {
  state = {};
  renderVals() { return VM.screens.syncTest(this); }
}
return Component;
})(),
  "AudioError.dc.html": (() => {
class Component extends DCLogic {
  renderVals() {
    return {};
  }
}
return Component;
})(),
  "Stage.dc.html": (() => {
class Component extends DCLogic {
  renderVals() {
    return { lineColor: this.props.lineColor ?? '#7d7aff' };
  }
}
return Component;
})(),
  "Settings.dc.html": (() => {
// The game's data for this screen: dist/screens-logic.js
class Component extends DCLogic {
  state = {};
  renderVals() { return VM.screens.settings(this); }
}
return Component;
})(),
  "Rotate.dc.html": (() => {
class Component extends DCLogic {
  renderVals() {
    return {};
  }
}
return Component;
})(),
  "Portrait.dc.html": (() => {
class Component extends DCLogic {
  renderVals() {
    return {};
  }
}
return Component;
})(),
  "Desktop.dc.html": (() => {
class Component extends DCLogic {
  renderVals() {
    return {};
  }
}
return Component;
})(),
  "DesktopKeys.dc.html": (() => {
// The game's data for this screen: dist/screens-logic.js
class Component extends DCLogic {
  state = {};
  renderVals() { return VM.screens.desktopKeys(this); }
}
return Component;
})(),
  "PortraitSongSelect.dc.html": (() => {
// The game's data for this screen: dist/screens-logic.js
class Component extends DCLogic {
  state = {};
  renderVals() { return VM.screens.songSelect(this, true); }
}
return Component;
})(),
  "PortraitResults.dc.html": (() => {
// The game's data for this screen: dist/screens-logic.js
class Component extends DCLogic {
  state = {};
  renderVals() { return VM.screens.results(this); }
}
return Component;
})(),
  "ResultsPlus.dc.html": (() => {
class Component extends DCLogic {
  state = { tab: 'friends' };
  renderVals() {
    const tab = (this.state && this.state.tab) || 'friends';
    const gc = { S: '#ff9f0a', A: '#7d7aff', B: '#409cff' };
    const av = ['#2a2952', '#1b2d46', '#3a1f3d', '#1f3a4f', '#2e2b4f'];
    const data = {
      friends: [
        ['@kira.beats', '0309800', 'S'], ['你', '0306300', 'S'], ['@lumen', '0301200', 'S'], ['@nova_7', '0296400', 'A'], ['@tako', '0288100', 'A']
      ],
      all: [
        ['@zeroframe', '0310000', 'S'], ['@kira.beats', '0309800', 'S'], ['@hikari', '0309500', 'S'], ['@d4nce', '0308900', 'S'], ['@vela', '0308700', 'S']
      ],
      week: [
        ['@kira.beats', '0309800', 'S'], ['你', '0306300', 'S'], ['@mochi', '0299000', 'A'], ['@lumen', '0297700', 'A'], ['@rin', '0281500', 'B']
      ]
    };
    const notes = {
      friends: '示例数据 · 好友 = 互相关注的 VIPERMIX 会员',
      all: '示例数据 · 你排第 [名次]，只显示前 5',
      week: '示例数据 · 每周一 00:00 重置'
    };
    const rows = data[tab].map((r, i) => {
      const me = r[0] === '你';
      return {
        rank: i + 1,
        name: r[0],
        initial: me ? '你' : r[0].charAt(1).toUpperCase(),
        score: r[1],
        grade: r[2],
        gradeColor: gc[r[2]] || '#a1a1a6',
        rankColor: i === 0 ? '#ff9f0a' : '#a1a1a6',
        avatar: me ? '#5e5ce6' : av[i % av.length],
        bg: me ? 'rgba(94,92,230,0.2)' : 'rgba(12,7,26,0.45)',
        border: me ? 'rgba(125,122,255,0.55)' : 'transparent'
      };
    });
    const defs = [['friends', '好友'], ['all', '全站'], ['week', '本周']];
    const tabs = defs.map((d) => ({
      label: d[1],
      pressed: d[0] === tab ? 'true' : 'false',
      bg: d[0] === tab ? '#f5f5f7' : 'transparent',
      color: d[0] === tab ? '#120a24' : '#a1a1a6',
      pick: () => this.setState({ tab: d[0] })
    }));
    return { rows: rows, tabs: tabs, footnote: notes[tab] };
  }
}
return Component;
})(),
  "ShareCard.dc.html": (() => {
class Component extends DCLogic {
  renderVals() {
    return {};
  }
}
return Component;
})(),
  "PortraitMain.dc.html": (() => {
// The game's data for this screen: dist/screens-logic.js
class Component extends DCLogic {
  state = {};
  renderVals() { return VM.screens.main(this); }
}
return Component;
})(),
  "PortraitLeaderboard.dc.html": (() => {
// The game's data for this screen: dist/screens-logic.js
class Component extends DCLogic {
  state = {};
  renderVals() { return VM.screens.leaderboard(this); }
}
return Component;
})(),
  "PortraitLeaderboardSong.dc.html": (() => {
class Component extends DCLogic {
  renderVals() {
    return {};
  }
}
return Component;
})(),
  "PortraitLeaderboardPlayer.dc.html": (() => {
class Component extends DCLogic {
  renderVals() {
    return {};
  }
}
return Component;
})(),
  "PortraitPause.dc.html": (() => {
// The game's data for this screen: dist/screens-logic.js
class Component extends DCLogic {
  state = {};
  renderVals() { return VM.screens.pause(this); }
}
return Component;
})(),
  "PortraitResultsFailed.dc.html": (() => {
// The game's data for this screen: dist/screens-logic.js
class Component extends DCLogic {
  state = {};
  renderVals() { return VM.screens.resultsFailed(this); }
}
return Component;
})(),
  "PortraitSettings.dc.html": (() => {
// The game's data for this screen: dist/screens-logic.js
class Component extends DCLogic {
  state = {};
  renderVals() { return VM.screens.settings(this); }
}
return Component;
})(),
  "PortraitHelp.dc.html": (() => {
class Component extends DCLogic {
  renderVals() {
    return {};
  }
}
return Component;
})(),
  "PortraitSyncTest.dc.html": (() => {
// The game's data for this screen: dist/screens-logic.js
class Component extends DCLogic {
  state = {};
  renderVals() { return VM.screens.syncTest(this); }
}
return Component;
})(),
  "PortraitAudioError.dc.html": (() => {
class Component extends DCLogic {
  renderVals() {
    return {};
  }
}
return Component;
})(),
  "PortraitPreparing.dc.html": (() => {
// The game's data for this screen: dist/screens-logic.js
class Component extends DCLogic {
  state = {};
  renderVals() { return VM.screens.preparing(this); }
}
return Component;
})(),
  "PortraitPrepareFailed.dc.html": (() => {
// The game's data for this screen: dist/screens-logic.js
class Component extends DCLogic {
  state = {};
  renderVals() { return VM.screens.prepareFailed(this); }
}
return Component;
})(),
});
