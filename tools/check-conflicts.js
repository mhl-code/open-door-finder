#!/usr/bin/env node
/* Lists every override in the country file and what it does against the rules already there.
   applied   = this source fills a gap or outranks the rule it replaces
   agrees    = the rule already says the same thing
   outranked = a higher source says something different, so this one is ignored
   "not live" = the source ranks below minTier, so it is checked here but never changes the app.
   Usage: node tools/check-conflicts.js [country] */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const country = (process.argv[2] || 'jamaica').replace(/[^a-z-]/g, '');
const C = JSON.parse(fs.readFileSync(path.join(root, 'data', `${country}.json`), 'utf8'));
const UI = JSON.parse(fs.readFileSync(path.join(root, 'data', 'ui.json'), 'utf8'));
const el = () => new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => el()), set: (o, k, v) => ((o[k] = v), true) });
const window = { OD_DATA: { ui: UI, country: C } };
const sandbox = { window, document: { querySelector: el, addEventListener() {}, documentElement: {} }, location: { search: '' },
  navigator: { language: 'en' }, localStorage: { getItem: () => null, setItem() {} }, URLSearchParams, Promise, console, getSelection: () => ({}) };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'app.js'), 'utf8'), sandbox);
const out = window.OpenDoorEngine.applyOverrides(C);
const label = (t) => ((C.sourceTiers[t] || {}).label || {}).en || t;
console.log(`Source order (highest first): ${Object.entries(C.sourceTiers).sort((a, b) => b[1].rank - a[1].rank).map(([k]) => label(k)).join(' > ')}`);
console.log(`Base rules count as: ${label(C.baseTier)}. Sources below "${label(C.minTier)}" never change the app.\n`);
for (const o of C.overrides || []) {
  const r = out.overrideLog.find((x) => x.id === o.id);
  console.log(`${o.id}  [${label(o.tier)}, ${o.date}${r.live ? '' : ', not live'}]  ${(o.what || {}).en || ''}`);
  for (const k of ['applied', 'agrees', 'outranked']) if (r[k].length) console.log(`  ${k === 'applied' && !r.live ? 'would fill' : k}: ${r[k].join(', ')}`);
}
