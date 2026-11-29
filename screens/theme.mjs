// The Apple-style look, laid over the design's own: the system fonts (SF Pro on Apple devices), iOS dark
// colours (black ground, grey text levels, one indigo tint), flat fills instead of purple-blue gradients,
// no coloured glows, quieter letter-spacing. scripts/import-design.mjs runs every screen through theme();
// the game's own files (play.js, share.js, shell.js …) already carry the same colours.
export const TINT = '#5e5ce6', TINT_TEXT = '#7d7aff';

export const FONT_UI = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', system-ui, sans-serif";
export const FONT_DISPLAY = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'PingFang SC', 'Noto Sans SC', system-ui, sans-serif";

// Every design colour → its iOS dark counterpart (lower-case, 6 digits).
export const HEX = {
  // text levels
  faf8ff: 'f5f5f7', f1edf9: 'f5f5f7', e8e2f5: 'e5e5ea', aaa0c1: 'a1a1a6', d0c8e2: 'c7c7cc', '8f86a8': '86868b',
  // grounds and raised surfaces
  '07040f': '000000', '0a0616': '000000', '0d0719': '000000', '0f0820': '000000', '100a21': '000000', '120a24': '000000', '150927': '000000', '1a0d33': '000000',
  '140c28': '1c1c1e', '1c1234': '1c1c1e', '150c2a': '161618', '160d2c': '161618', '241743': '2c2c2e', '2a1a52': '3a3a3c', '16264f': '0f2a47',
  // the one tint (was violet → blue)
  '8b46f0': '5e5ce6', '9c5af7': '5e5ce6', '3b6fe8': '5e5ce6', '447df4': '5e5ce6', '6e9cff': '5e5ce6',
  c898ff: '7d7aff', ac88ff: '7d7aff', a98bff: '7d7aff', b6a1ff: '7d7aff', b98bff: '7d7aff', e3c8ff: 'b4b3ff', f3e6ff: 'dcdcff', e58cff: 'bf5af2',
  // blue, orange (gold), pink-red
  '79b8ff': '409cff', bcdcff: 'a8d1ff', e3f0ff: 'd6e9ff',
  ffc27a: 'ff9f0a', ffd27a: 'ffb340', ffd8a8: 'ffd29a', f39a62: 'ff8a00', fff1d6: 'ffe3b3', c9b28f: 'a89f91',
  ff7b9f: 'ff375f', ff9fb6: 'ff8aa0', ffc4d3: 'ffc2cd', ffb3c6: 'ff8aa0', fff4e6: 'f5f5f7', c9bde6: 'c7c7cc', '5f5680': '636366',
  // avatar backgrounds: muted, slightly tinted greys
  '3a2470': '2a2952', '1f3566': '1b2d46', '4a1f5c': '3a1f3d', '24405e': '1f3a4f', '3b2a66': '2e2b4f',
};
// rgb triples of rgba() colours → new triple (alpha kept)
const RGB = {
  '28,18,52': '28,28,30', '36,23,67': '44,44,46', '18,10,36': '22,22,24', '12,7,26': '0,0,0', '8,4,18': '0,0,0', '21,9,39': '0,0,0',
  '14,8,29': '0,0,0', '16,10,33': '0,0,0', '22,38,79': '15,42,71', '250,248,255': '255,255,255', '170,160,193': '161,161,166',
  '156,90,247': '94,92,230', '139,70,240': '94,92,230', '172,136,255': '125,122,255', '121,184,255': '64,156,255',
  '255,194,122': '255,159,10', '229,140,255': '191,90,242', '255,210,122': '255,179,64', '255,123,159': '255,55,95',
};

// Gradients that were the "AI look" become flat; the grade letters keep a soft two-tone of one hue.
const GRADIENTS = [
  [/linear-gradient\((?:90|135)deg, ?#(?:8b46f0|9c5af7), ?#(?:3b6fe8|447df4)\)/g, TINT],
  [/linear-gradient\(90deg, ?#b98bff, ?#6e9cff\)/g, TINT],
  [/linear-gradient\(90deg, ?#9c5af7, ?#ff7b9f\)/g, '#ff375f'],
  [/linear-gradient\(90deg, ?#9c5af7, ?#ffc27a\)/g, '#ff9f0a'],
  [/linear-gradient\(180deg, ?#fff1d6 0%, ?#ffc27a 58%, ?#f39a62 100%\)/g, 'linear-gradient(180deg, #ffd60a 0%, #ff9f0a 100%)'],
  [/linear-gradient\(180deg, ?#ffc4d3 0%, ?#ff7b9f 60%, ?#b6a1ff 100%\)/g, 'linear-gradient(180deg, #ff8aa0 0%, #ff375f 100%)'],
];

export function theme(s) {
  // the starfield and the violet haze on the horizon go: a plain black stage
  s = s.replace(/<circle cx="[\d.]+" cy="[\d.]+" r="(?:0?\.\d+|1(?:\.\d+)?)" opacity="0?\.\d+"><\/circle>/g, '')
    .replace(/stop-color="#9c5af7" stop-opacity="0?\.\d+"/g, 'stop-color="#9c5af7" stop-opacity="0"');
  for (const [re, to] of GRADIENTS) s = s.replace(re, to);
  // coloured glows go; plain depth shadows stay
  const NONE = '0 0 0 rgba(0,0,0,0)';
  s = s.replace(/0 10px 28px rgba\(139,70,240,0\.3[58]\)/g, NONE)
    .replace(/0 0 \d+px #c898ff(?:, ?0 0 2px #ffffff)?/g, NONE)
    .replace(/0 0 40px rgba\(156,90,247,0\.35\)/g, NONE)
    .replace(/text-shadow: ?[^;"\\]*0 0 \d+px[^;"\\]*/g, 'text-shadow: none');
  // fonts: the system face; numbers line up with tabular figures instead of a code font
  s = s.replace(/font-family: ?'Unbounded', ?sans-serif/g, `font-family: ${FONT_DISPLAY}; letter-spacing: -0.02em`)
    .replace(/font-family: ?'JetBrains Mono', ?ui-monospace, ?monospace/g, `font-family: ${FONT_UI}; font-variant-numeric: tabular-nums`)
    .replace(/font-family: ?'PingFang SC', ?'Noto Sans SC', ?'Microsoft YaHei', ?system-ui, ?sans-serif/g, `font-family: ${FONT_UI}`)
    .replace(/font-family="'JetBrains Mono', ui-monospace, monospace"/g, `font-family="${FONT_UI}"`)
    .replace(/font-family: ?system-ui, -apple-system, 'Segoe UI', 'PingFang SC', sans-serif/g, `font-family: ${FONT_UI}`);
  // wide tracking (spaced-out capitals) → Apple's near-zero tracking
  s = s.replace(/letter-spacing: ?0?\.(?:06|1\d|2\d?|3|4)\d*em/g, 'letter-spacing: 0.01em');
  // softer blur materials like iOS, solid hairlines instead of dashed outlines
  s = s.replace(/backdrop-filter: ?blur\((?:8|10|12)px\)(?: saturate\(0\.6\))?/g, 'backdrop-filter: blur(20px) saturate(1.8)')
    .replace(/(border(?:-\w+)?: ?\d+(?:\.\d+)?px )dashed/g, '$1solid');
  // colours (rgba first, then the low-alpha violet lines become neutral hairlines, then hex)
  s = s.replace(/rgba\((200,152,255|200, 152, 255), ?(0?\.\d+|1)\)/g, (_, __, a) => +a < 0.4 ? `rgba(255,255,255,${Math.round(+a * 55) / 100})` : `rgba(125,122,255,${a})`);
  s = s.replace(/rgba\((\d+, ?\d+, ?\d+), ?(0?\.?\d*)\)/g, (m, rgb, a) => { const k = rgb.replace(/ /g, ''); return RGB[k] ? `rgba(${RGB[k]},${a})` : m; });
  s = s.replace(/#([0-9a-fA-F]{6})\b/g, (m, h) => { const k = h.toLowerCase(); return HEX[k] ? '#' + HEX[k] : m; });
  return s;
}
