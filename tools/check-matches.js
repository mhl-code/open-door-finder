#!/usr/bin/env node
/* Runs the finder's own engine (app.js) on the made-up profiles in data/test-profiles.json
   and prints the match rate.
   A profile passes when the top result is one of its "best" programmes (or nothing is
   offered when "best" is empty), none of its "mustNotShow" programmes appear, and, where
   the profile gives one, the readiness tier (now / next / eventually) is the expected one.
   Overrides are applied first, exactly as the page does.
   Usage: node tools/check-matches.js [country]   (default: jamaica) */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const country = (process.argv[2] || 'jamaica').replace(/[^a-z-]/g, '');
const C = JSON.parse(fs.readFileSync(path.join(root, 'data', `${country}.json`), 'utf8'));
const UI = JSON.parse(fs.readFileSync(path.join(root, 'data', 'ui.json'), 'utf8'));
const T = JSON.parse(fs.readFileSync(path.join(root, 'data', 'test-profiles.json'), 'utf8'));

// Minimal stand-ins for the browser, so app.js loads without a page.
const el = () => new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => el()), set: (o, k, v) => ((o[k] = v), true) });
const window = { OD_DATA: { ui: UI, country: C } };
const sandbox = {
  window, document: { querySelector: el, addEventListener() {}, documentElement: {} },
  location: { search: '' }, navigator: { language: 'en' }, localStorage: { getItem: () => null, setItem() {} },
  URLSearchParams, Promise, console, getSelection: () => ({ removeAllRanges() {}, addRange() {} })
};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'app.js'), 'utf8'), sandbox);
const { match, applyOverrides, readiness } = window.OpenDoorEngine;
const CFG = applyOverrides(C);

let pass = 0;
const fails = [];
for (const p of T.profiles) {
  const ms = match(p.answers, CFG);
  const got = ms.map((r) => r.p.id);
  const tier = readiness(p.answers, ms, CFG).tier;
  const tierOk = !p.expect.tier || p.expect.tier === tier;
  const top = got[0] || null;
  const topOk = p.expect.best.length ? p.expect.best.includes(top) : top === null;
  const bad = got.filter((id) => (p.expect.mustNotShow || []).includes(id));
  if (topOk && !bad.length && tierOk) pass++;
  else fails.push(`${p.id} ${p.story}\n    expected first: ${p.expect.best.join(' or ') || '(nothing)'}; got: ${got.join(', ') || '(nothing)'}` +
    (bad.length ? `\n    should not show: ${bad.join(', ')}` : '') +
    (tierOk ? '' : `\n    expected tier: ${p.expect.tier}; got: ${tier}`));
}
const n = T.profiles.length;
const rate = Math.round((pass / n) * 1000) / 10;
console.log(`Open Door match test (${country}): ${pass} of ${n} profiles correct = ${rate}%  (target 90%)`);
if (fails.length) console.log('\nMisses:\n  ' + fails.join('\n  '));
process.exit(rate >= 90 ? 0 : 1);
