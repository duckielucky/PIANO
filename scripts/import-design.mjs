// Brings the screens of the VIPERMIX design prototype (design/vipermix-prototype.html, a Claude Design
// export) into the game: every screen's markup as designed, with the game's own scripts where a screen
// shows real data (screens/<Name>.js) and small markup fixes (screens/patches.mjs).
// Run: node scripts/import-design.mjs   → writes dist/screens.js
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import PATCHES from '../screens/patches.mjs';
import { theme } from '../screens/theme.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const html = readFileSync(root + 'design/vipermix-prototype.html', 'utf8');
const m = /<script[^>]*id="dc-data"[^>]*>([\s\S]*?)<\/script>/.exec(html);
if (!m) throw new Error('No dc-data in the prototype');
const data = JSON.parse(m[1]);

// Design-only pages (the flow map, the spec sheets, the reviewer's desktop menu) don't ship.
const SKIP = new Set(['Flow', 'SpecTrack', 'SpecTokens', 'DesktopMenu']);
const screens = {};
for (const [file, d] of Object.entries(data.screens)) {
  const name = file.replace(/\.dc\.html$/, '');
  if (SKIP.has(name)) continue;
  let markup = d.markup, script = d.script || '';
  for (const [find, replace, count = 1] of PATCHES[name] || []) {
    const n = markup.split(find).length - 1;
    if (n !== count) throw new Error(`${name}: expected ${count}× ${JSON.stringify(find.slice(0, 80))}, found ${n}`);
    markup = markup.split(find).join(replace);
  }
  const own = root + 'screens/' + name + '.js';
  if (existsSync(own)) script = readFileSync(own, 'utf8');
  // the Apple-style colours and fonts (screens/theme.mjs)
  screens[file] = { title: d.title, w: d.w, h: d.h, markup: theme(markup), script: theme(script) };
}
for (const name of Object.keys(PATCHES)) if (!data.screens[name + '.dc.html']) throw new Error('Patch for a missing screen: ' + name);

const out = '// The VIPERMIX design screens. Made by scripts/import-design.mjs from design/vipermix-prototype.html; do not edit by hand.\n' +
  'export default ' + JSON.stringify({ screens }) + ';\n';
// The same screen scripts as code, so the page never turns a string into code (new Function / eval).
// A site whose Content-Security-Policy has no 'unsafe-eval' (vipermix.cc/game/) can then run the game.
const classes = '// The screens\' scripts (screens.js) as code. Made by scripts/import-design.mjs; do not edit by hand.\n' +
  '/* global VM */\nexport default DCLogic => ({\n' +
  Object.entries(screens).map(([file, d]) => '  ' + JSON.stringify(file) + ': (() => {\n' + d.script.trim() + '\nreturn Component;\n})(),\n').join('') + '});\n';
const files = { 'dist/screens.js': out, 'dist/screen-classes.js': classes };
// --check: only say whether dist/screens.js and dist/screen-classes.js are what the prototype, scripts and patches make now.
if (process.argv.includes('--check')) {
  for (const [f, text] of Object.entries(files)) {
    const same = existsSync(root + f) && readFileSync(root + f, 'utf8') === text;
    if (!same) { console.error(f + ' is out of date: run npm run design'); process.exit(1); }
  }
} else {
  for (const [f, text] of Object.entries(files)) writeFileSync(root + f, text);
  console.log('screens.js + screen-classes.js:', Object.keys(screens).length, 'screens');
}
