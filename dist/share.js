// 分享成绩图: the design's share card (ShareCard.dc.html, 360 × 640), drawn as a 1080 × 1920 picture with a
// QR code to the game, then handed to the phone's share sheet (or saved, on a computer).
import qrcode from './qrcode.js?v=20b0c25e67';

const W = 360, H = 640, S = 3;
const UI = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', system-ui, sans-serif", DISP = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'PingFang SC', system-ui, sans-serif", MONO = UI;
const GRAD = { S: ['#ffe3b3', '#ff9f0a', '#ff8a00', 'rgba(255,159,10,0.45)'], A: ['#dcdcff', '#7d7aff', '#5e5ce6', 'rgba(125,122,255,0.45)'], B: ['#d6e9ff', '#409cff', '#5e5ce6', 'rgba(64,156,255,0.4)'],
  C: ['#f5f5f7', '#c7c7cc', '#a1a1a6', 'rgba(161,161,166,0.3)'], D: ['#ffc2cd', '#ff375f', '#7d7aff', 'rgba(255,55,95,0.35)'] };
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

export async function drawCard(res) {
  const V = window.VM, T = V.T, url = location.origin + (V.ON_SITE ? '/game/' : '/'), host = location.host;
  const cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S;
  const c = cv.getContext('2d'); c.scale(S, S);
  const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1a0d33'); bg.addColorStop(0.55, '#120a24'); bg.addColorStop(1, '#0d0719'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
  // a soft glow behind the grade, and the track's lines fanning down
  const glow = c.createRadialGradient(W / 2, 250, 0, W / 2, 250, 220); glow.addColorStop(0, 'rgba(94,92,230,0.28)'); glow.addColorStop(1, 'rgba(94,92,230,0)'); c.fillStyle = glow; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(255,255,255,0.07)'; c.lineWidth = 1;
  for (const k of [-1.5, -0.5, 0.5, 1.5]) { c.beginPath(); c.moveTo(W / 2 + k * 18, 330); c.lineTo(W / 2 + k * 120, H); c.stroke(); }
  // header: logo, your name
  const lg = c.createLinearGradient(24, 24, 48, 48); lg.addColorStop(0, '#5e5ce6'); lg.addColorStop(1, '#5e5ce6'); c.fillStyle = lg; rr(c, 24, 24, 24, 24, 7); c.fill();
  c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = `800 11px ${DISP}`; c.fillText('V', 36, 36.5);
  c.textAlign = 'left'; c.font = `800 13px ${DISP}`; c.fillStyle = '#f5f5f7'; c.fillText('VIPER', 56, 36.5); const vw = c.measureText('VIPER').width; c.fillStyle = '#7d7aff'; c.fillText('MIX', 56 + vw, 36.5);
  c.textAlign = 'right'; c.font = `11px ${UI}`; c.fillStyle = '#a1a1a6'; c.fillText(V.me().name || T('VIPERMIX 玩家'), W - 24, 36.5);
  // song, level, tempo, date
  c.textAlign = 'center'; c.fillStyle = '#f5f5f7'; c.font = `800 24px ${UI}`;
  let title = res.song; while (c.measureText(title).width > W - 48 && title.length > 4) title = title.slice(0, -2) + '…';
  c.fillText(title, W / 2, 92);
  const d = new Date(), date = d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
  c.font = `12px ${UI}`; c.fillStyle = '#a1a1a6'; c.fillText(`${T(V.LABEL[res.diff] || '')} · ${res.bpm} BPM · ${date}`, W / 2, 118);
  // the grade
  const g = GRAD[res.rank] || GRAD.S, gg = c.createLinearGradient(0, 150, 0, 330); gg.addColorStop(0, g[0]); gg.addColorStop(0.58, g[1]); gg.addColorStop(1, g[2]);
  c.save(); c.shadowColor = g[3]; c.shadowBlur = 0; c.fillStyle = gg; c.font = `800 190px ${DISP}`; c.textBaseline = 'alphabetic'; c.fillText(res.rank || 'S', W / 2, 318); c.restore();
  // a badge: new best, or beating someone
  const badge = res.target && res.score > res.target.score ? T('超越了 {name}', { name: res.target.name }) : res.newBest ? '↗ ' + T('刷新个人最佳') : '';
  if (badge) {
    c.font = `700 12px ${UI}`; const bw = c.measureText(badge).width + 24;
    c.fillStyle = 'rgba(255,159,10,0.14)'; rr(c, W / 2 - bw / 2, 340, bw, 26, 13); c.fill(); c.strokeStyle = 'rgba(255,159,10,0.4)'; c.stroke();
    c.fillStyle = '#ff9f0a'; c.textBaseline = 'middle'; c.fillText(badge, W / 2, 353.5);
  }
  // score (its leading zeros dimmed) and three numbers
  const s7 = String(Math.max(0, Math.round(res.score))).padStart(7, '0'), lead = (s7.match(/^0*/) || [''])[0].slice(0, 6), rest = s7.slice(lead.length);
  c.textBaseline = 'alphabetic'; c.font = `700 38px ${MONO}`; const lw = c.measureText(lead).width, tw = lw + c.measureText(rest).width;
  c.textAlign = 'left'; c.fillStyle = '#86868b'; c.fillText(lead, W / 2 - tw / 2, 422); c.fillStyle = '#f5f5f7'; c.fillText(rest, W / 2 - tw / 2 + lw, 422);
  const stats = [[(Math.round(res.accuracy * 10) / 10).toFixed(1) + '%', T('准确率'), '#f5f5f7'], [String(res.maxCombo), T('最高连击'), '#f5f5f7'], [String(res.perfect), T('完美'), '#7d7aff']];
  c.textAlign = 'center';
  stats.forEach(([v, label, color], i) => { const x = 24 + (W - 48) * (i + 0.5) / 3; c.font = `700 17px ${MONO}`; c.fillStyle = color; c.fillText(v, x, 462); c.font = `11px ${UI}`; c.fillStyle = '#a1a1a6'; c.fillText(label, x, 480); });
  // bottom: QR code to the game
  c.fillStyle = 'rgba(18,10,36,0.85)'; rr(c, 24, H - 96, W - 48, 72, 16); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.11)'; c.stroke();
  c.fillStyle = '#f5f5f7'; rr(c, 34, H - 86, 52, 52, 10); c.fill();
  const qr = qrcode(0, 'M'); qr.addData(url); qr.make();
  const n = qr.getModuleCount(), cell = 44 / n; c.fillStyle = '#120a24';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) c.fillRect(38 + x * cell, H - 82 + y * cell, cell + 0.05, cell + 0.05);
  c.textAlign = 'left'; c.fillStyle = '#f5f5f7'; c.font = `700 13px ${UI}`; c.fillText(T('来挑战我的分数'), 98, H - 63);
  c.fillStyle = '#a1a1a6'; c.font = `11px ${MONO}`; c.fillText(host, 98, H - 44);
  return cv;
}

// Drawn when the results appear, so the share sheet opens right on the tap (Safari needs that).
let ready = null;
export function prepare(res) { ready = { res, blob: drawCard(res).then(cv => new Promise(r => cv.toBlob(r, 'image/png'))) }; }
export async function shareResult(res) {
  const V = window.VM, T = V.T;
  if (!res) { V.say(T('先打完一首歌')); return; }
  if (!ready || ready.res !== res) prepare(res);
  const blob = await ready.blob;
  const file = new File([blob], 'vipermix-' + (res.id || 'score') + '.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'VIPERMIX', text: T('我在 VIPERMIX 打了 {score} 分，来挑战我！', { score: V.fmt(res.score) }) }); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  V.say(T('成绩图已保存'));
}
