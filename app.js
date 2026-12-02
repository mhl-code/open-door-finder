/* Open Door finder: a few questions in, the right programme and lender out.
   All programmes, questions and rules live in data/<country>.json.
   This file is the engine only; it holds no country rules. */
{
  const $ = (s) => document.querySelector(s);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  let UI = null, C = null;
  const S = { lang: 'en', step: -1, answers: {}, story: false };

  const t = (key) => (UI[S.lang] && UI[S.lang][key]) || UI.en[key] || key;
  const tx = (obj) => (obj == null ? '' : typeof obj === 'string' ? obj : obj[S.lang] || obj.en || '');

  /* ---------- rules engine ---------- */
  // A condition: { "q": "storm", "in": ["yes"] } or { "q": "size", "notIn": ["large"] }
  const holds = (c, a) => {
    if (c.any) return c.any.some((x) => holds({ ...x, ifUnanswered: c.ifUnanswered }, a));
    const v = a[c.q];
    if (v === undefined) return c.ifUnanswered !== false;
    if (c.in) return c.in.includes(v);
    if (c.notIn) return !c.notIn.includes(v);
    return true;
  };

  const match = (a, cfg = C) => {
    const out = [];
    for (const p of cfg.programmes) {
      if (!(p.requires || []).every((c) => holds(c, a))) continue;
      let score = p.base || 0;
      const why = [];
      for (const b of p.boosts || []) {
        if (holds({ ...b, ifUnanswered: false }, a)) { score += b.points || 1; if (b.why) why.push(tx(b.why)); }
      }
      out.push({ p, score, why });
    }
    out.sort((x, y) => y.score - x.score);
    return out;
  };
  // Exposed so tools/check-matches.js can test the same engine the page uses.
  window.OpenDoorEngine = { holds, match };

  const lendersFor = (p, a) => {
    const small = ['micro'].includes(a.size) || ['no', 'working'].includes(a.registered);
    const order = small ? C.lenderOrder.small : C.lenderOrder.default;
    return (p.lenders || [])
      .map((id) => C.lenders.find((l) => l.id === id))
      .filter(Boolean)
      .sort((x, y) => order.indexOf(x.type) - order.indexOf(y.type));
  };

  const bringList = (p, a) => {
    const items = [...(C.bring.always || [])];
    for (const r of C.bring.when || []) if (r.if.every((c) => holds({ ...c, ifUnanswered: false }, a))) items.push(...r.items);
    items.push(...(p.bring || []));
    const seen = new Set();
    return items.map(tx).filter((s) => s && !seen.has(s) && seen.add(s));
  };

  /* ---------- views ---------- */
  const qs = () => C.questions.filter((q) => !q.showIf || q.showIf.every((c) => holds({ ...c, ifUnanswered: false }, S.answers)));

  const header = () => {
    $('#langs').innerHTML = UI.languages.map((l) =>
      `<button type="button" class="lang" data-lang="${esc(l.code)}" aria-pressed="${l.code === S.lang}" lang="${esc(l.code)}">${esc(l.label)}</button>`).join('');
    document.documentElement.lang = S.lang;
    $('#brand').textContent = t('brand');
    $('#country').textContent = tx(C.country.name);
    $('#foot').innerHTML = `${esc(t('prototype'))} ${esc(tx(C.country.checked))}`;
  };

  const start = () => {
    $('#main').innerHTML = `
      <section class="intro">
        <h1>${esc(t('title'))}</h1>
        <p class="lede">${esc(t('lede'))}</p>
        <button type="button" class="go" data-act="begin">${esc(t('begin'))}</button>
        <button type="button" class="ghost" data-act="story">${esc(t('story'))}</button>
        <p class="small">${esc(t('privacy'))}</p>
      </section>`;
  };

  const ask = () => {
    const list = qs();
    const q = list[S.step];
    if (!q) return results();
    const dots = list.map((_, i) => `<i class="${i < S.step ? 'done' : i === S.step ? 'now' : ''}"></i>`).join('');
    $('#main').innerHTML = `
      <section class="ask" aria-live="polite">
        <div class="dots" aria-label="${esc(t('step'))} ${S.step + 1} / ${list.length}">${dots}</div>
        <h2>${esc(tx(q.text))}</h2>
        ${q.help ? `<p class="help">${esc(tx(q.help))}</p>` : ''}
        <div class="opts">${q.options.map((o) =>
          `<button type="button" class="opt" data-q="${esc(q.id)}" data-v="${esc(o.v)}" aria-pressed="${S.answers[q.id] === o.v}">${esc(tx(o.label))}${o.sub ? `<small>${esc(tx(o.sub))}</small>` : ''}</button>`).join('')}</div>
        <div class="nav"><button type="button" class="ghost" data-act="back">${esc(t('back'))}</button>
        <button type="button" class="ghost" data-act="skip">${esc(t('skip'))}</button></div>
      </section>`;
  };

  const term = (word) => {
    const g = C.glossary.find((x) => x.id === word);
    return g ? `<details class="term"><summary>${esc(tx(g.word))}</summary><p>${esc(tx(g.plain))}</p></details>` : '';
  };

  const card = (m, i) => {
    const p = m.p, ls = lendersFor(p, S.answers);
    return `<article class="prog ${i === 0 ? 'best' : ''}">
      ${i === 0 ? `<p class="tag">${esc(t('best'))}</p>` : ''}
      <h3>${esc(tx(p.name))}</h3>
      <p class="plain">${esc(tx(p.plain))}</p>
      ${m.why.length ? `<ul class="why">${m.why.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}
      <dl class="facts">${(p.facts || []).map((f) => `<div><dt>${esc(tx(C.labels[f.k] || f.k))}</dt><dd>${esc(tx(f.v))}</dd></div>`).join('')}</dl>
      <details class="more"><summary>${esc(t('bring'))}</summary><ul class="check">${bringList(p, S.answers).map((b) => `<li>${esc(b)}</li>`).join('')}</ul></details>
      <details class="more" ${i === 0 ? 'open' : ''}><summary>${esc(t('where'))}</summary>
        <p class="small">${esc(tx(p.howTo))}</p>
        <ul class="lenders">${ls.map((l, j) => `<li class="${j < 3 ? 'top' : ''}"><b>${esc(l.name)}</b> <span>${esc(tx(C.lenderTypes[l.type]))}</span></li>`).join('')}</ul>
      </details>
      ${(p.terms || []).map(term).join('')}
      <p class="src">${esc(t('source'))}: ${(p.sources || []).map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join(', ')}${p.verify ? ` · <em>${esc(tx(p.verify))}</em>` : ''}</p>
    </article>`;
  };

  const summary = (ms) => {
    const lines = [t('sumHead'), ''];
    for (const q of qs()) {
      const v = S.answers[q.id]; if (v === undefined) continue;
      const o = q.options.find((x) => x.v === v);
      lines.push(`${tx(q.short || q.text)}: ${o ? tx(o.label) : v}`);
    }
    lines.push('', t('sumAsk') + ' ' + ms.slice(0, 3).map((m) => tx(m.p.name)).join('; '));
    return lines.join('\n');
  };

  const results = () => {
    const ms = match(S.answers);
    store.set('od.answers', S.answers);
    const gaps = (C.notes || []).filter((n) => n.if.every((c) => holds({ ...c, ifUnanswered: false }, S.answers)));
    $('#main').innerHTML = `
      <section class="res" aria-live="polite">
        ${S.story ? `<p class="story">${esc(tx(C.demo.story))}</p>` : ''}
        <h2>${ms.length ? esc(t('found').replace('{n}', Math.min(ms.length, 4))) : esc(t('none'))}</h2>
        <p class="decide">${esc(t('decide'))}</p>
        ${gaps.map((n) => `<p class="note">${esc(tx(n.text))}</p>`).join('')}
        ${ms.slice(0, 4).map(card).join('')}
        <section class="handoff">
          <h3>${esc(t('showLender'))}</h3>
          <pre id="sum">${esc(summary(ms))}</pre>
          <button type="button" class="ghost" data-act="copy">${esc(t('copy'))}</button>
          <span id="copied" class="small" hidden>${esc(t('copied'))}</span>
        </section>
        <button type="button" class="go" data-act="again">${esc(t('again'))}</button>
      </section>`;
    window.scrollTo(0, 0);
  };

  const render = () => { header(); S.step < 0 ? start() : ask(); };

  /* ---------- events ---------- */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.lang) { S.lang = b.dataset.lang; store.set('od.lang', S.lang); header(); const r = $('.res'); r ? results() : render(); return; }
    if (b.dataset.q) { S.answers[b.dataset.q] = b.dataset.v; S.step++; ask(); return; }
    const a = b.dataset.act;
    if (a === 'begin') { S.answers = {}; S.story = false; S.step = 0; ask(); }
    if (a === 'story') { S.answers = { ...C.demo.answers }; S.story = true; S.step = qs().length; results(); }
    if (a === 'back') { S.step = Math.max(-1, S.step - 1); render(); }
    if (a === 'skip') { S.step++; ask(); }
    if (a === 'again') { S.answers = {}; S.story = false; S.step = -1; render(); }
    if (a === 'copy') {
      const txt = $('#sum').textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject())
        .then(() => { $('#copied').hidden = false; })
        .catch(() => { const r = document.createRange(); r.selectNodeContents($('#sum')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
    }
  });

  /* ---------- boot ---------- */
  const country = (new URLSearchParams(location.search).get('country') || 'jamaica').replace(/[^a-z-]/g, '');
  const pre = window.OD_DATA; // set by the single-file build, so the page works with no network at all
  (pre ? Promise.resolve([pre.ui, pre.country]) :
    Promise.all([fetch('data/ui.json').then((r) => r.json()), fetch(`data/${country}.json`).then((r) => r.json())]))
    .then(([ui, c]) => {
      UI = ui; C = c;
      const saved = store.get('od.lang');
      const nav = (navigator.language || 'en').slice(0, 2);
      S.lang = saved || (UI.languages.some((l) => l.code === nav) ? nav : C.country.defaultLang || 'en');
      render();
    })
    .catch(() => { $('#main').innerHTML = '<p class="note">Could not load the programme list. Check your connection and reload.</p>'; });

  if (!pre && 'serviceWorker' in navigator) { try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {} }
}
