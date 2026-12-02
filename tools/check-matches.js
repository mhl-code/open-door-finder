#!/usr/bin/env node
/* Runs the finder's own engine (app.js) on the made-up profiles in data/test-profiles.json
   and prints the match rate.
   A profile passes when the top result is one of its "best" programmes (or nothing is
   offered when "best" is empty), none of its "mustNotShow" programmes appear, and, where
   the profile gives one, the readiness tier (now / next / eventually) is the expected one.
   Overrides are applied first, exactly as the page does.
   A profile with summaryHas is also walked through to the loan officer's summary.
   Usage: node tools/check-matches.js [country] [--show]   (default: jamaica; --show prints those summaries) */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const country = (process.argv.slice(2).find((x) => !x.startsWith('--')) || 'jamaica').replace(/[^a-z-]/g, '');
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
const { match, applyOverrides, readiness, handoff } = window.OpenDoorEngine;
const CFG = applyOverrides(C);

// The page loads its text a moment after start-up, so run once that has happened.
setTimeout(() => {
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
    // Where a profile lists summaryHas, walk it through to the loan officer's summary too.
    const sum = p.expect.summaryHas ? handoff(p.answers, CFG) : '';
    const lost = (p.expect.summaryHas || []).filter((x) => !sum.includes(x)).concat(sum.includes('undefined') ? ['(undefined in summary)'] : []);
    if (p.expect.summaryHas && process.argv.includes('--show')) console.log(`\n${p.id} loan officer's summary:\n${sum}\n`);
    if (topOk && !bad.length && tierOk && !lost.length) pass++;
    else fails.push(`${p.id} ${p.story}\n    expected first: ${p.expect.best.join(' or ') || '(nothing)'}; got: ${got.join(', ') || '(nothing)'}` +
      (bad.length ? `\n    should not show: ${bad.join(', ')}` : '') +
      (tierOk ? '' : `\n    expected tier: ${p.expect.tier}; got: ${tier}`) +
      (lost.length ? `\n    summary missing: ${lost.join('; ')}` : ''));
  }
  const n = T.profiles.length;
  const rate = Math.round((pass / n) * 1000) / 10;
  console.log(`Open Door match test (${country}): ${pass} of ${n} profiles correct = ${rate}%  (target 90%)`);
  if (fails.length) console.log('\nMisses:\n  ' + fails.join('\n  '));
  process.exit(rate >= 90 ? 0 : 1);
}, 0);
