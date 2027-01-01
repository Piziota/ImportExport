const $ = id => document.getElementById(id);
const el = (tag, text = '', cls = '') => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };
const button = (text, cls, onclick) => { const b = el('button', text, cls); b.type = 'button'; b.onclick = onclick; return b; };
const link = (text, href) => { const a = el('a', text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; };
const num = n => n.toLocaleString('en-GB');
const day = offset => new Date(Date.now() + offset * 864e5).toISOString().slice(0, 10);
const showDate = s => new Date(s + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const values = (row, key) => [].concat(row[key]);
const PER_PAGE = 20;
const topCount = key => (key === 'category' || key === 'categories' ? 12 : 7); // shown before "Show all"

const SECTIONS = {
  tenders: {
    files: [['tenders.json', 'World Bank'], ['tenders-eu.json', 'European Union (TED)']], list: 'tenders',
    noun: ['tender', 'tenders'], heading: 'Find public tenders to supply',
    intro: 'EU tenders for goods, and World Bank-funded tenders worldwide. EU buyers can refuse bidders from some non-EU countries, so check you are eligible first.',
    search: 'Product, work or organisation',
    dateLabel: 'Closing within',
    days: [['', 'Any time'], [3, '3 days'], [7, '7 days'], [15, '15 days'], [30, '30 days']],
    inDays: (t, n) => t.closes <= day(+n),
    closes: t => t.closes,
    facets: { category: 'Category', country: 'Country', language: 'Language', source: 'Source' },
    sorts: [['published', -1, 'Newest first'], ['closes', 1, 'Closing soonest'], ['country', 1, 'Country A to Z']],
    // EU titles read "Product in English – title in the buyer's language".
    split: t => {
      const i = t.source.startsWith('European') ? t.title.indexOf(' – ') : -1;
      return i > 0 ? [t.title.slice(0, i), t.title.slice(i + 3)] : [t.title, t.project ?? ''];
    },
    meta: t => [t.organisation, t.category, t.value && 'Est. ' + t.value],
    facts: t => [['Buyer', t.organisation], ['Country', values(t, 'country').join(', ')], ['Category', t.category], ['Estimated value', t.value], ['Language', t.language], ['Type of notice', [t.notice, t.method].filter(Boolean).join(', ')], ['Published', showDate(t.published)], ['Reference', t.reference || t.id], ['Source', t.source]],
    action: 'Open official notice',
    csv: ['id', 'closes', 'time', 'title', 'country', 'organisation', 'category', 'value', 'language', 'deposit', 'bidIn', 'docs', 'notice', 'reference', 'project', 'published', 'source', 'url'],
    searchIn: ['title', 'country', 'organisation', 'project', 'reference', 'category', 'id'],
    credit: ['Sources: ', link('TED, © European Union', 'https://ted.europa.eu/'), ' and ', link('World Bank procurement notices', 'https://projects.worldbank.org/en/projects-operations/procurement'), ', reformatted. Closing times are local to the buyer. Confirm every detail on the official notice before bidding.'],
  },
  requests: {
    files: [['leads.json', 'Enterprise Europe Network']], list: 'leads',
    noun: ['import request', 'import requests'], heading: 'Find companies looking for suppliers',
    intro: 'Open requests from businesses that want to buy, import or outsource. Contact them through Enterprise Europe Network.',
    search: 'Product or keyword',
    dateLabel: 'Published within',
    days: [['', 'Any time'], [7, '7 days'], [30, '30 days'], [90, '90 days']],
    inDays: (l, n) => l.published >= day(-n),
    closes: l => l.expires,
    india: l => l.targets.includes('India') || l.targets.includes('All countries'),
    facets: { categories: 'Category', country: 'Buyer country', partnership: 'Agreement' },
    sorts: [['published', -1, 'Newest first'], ['expires', 1, 'Closing soonest'], ['country', 1, 'Country A to Z']],
    split: l => [l.title, l.summary],
    meta: l => [l.categories.slice(0, 2).join(', ') + (l.categories.length > 2 ? ` +${l.categories.length - 2}` : ''), 'Published ' + showDate(l.published)],
    facts: l => [['Buyer country', l.country], ['Categories', l.categories.join(', ')], ['Agreement', l.partnership.join(', ')], ['Looking in', l.targets.includes('All countries') ? 'All countries' : l.targets.join(', ')], ['Keywords', l.keywords.map(k => k.replace(/^\d+ - /, '')).join(', ')], ['Published', showDate(l.published)], ['Reference', l.reference]],
    action: 'View and contact on EEN',
    csv: ['reference', 'published', 'expires', 'title', 'country', 'categories', 'partnership', 'summary', 'targets', 'url'],
    searchIn: ['title', 'summary', 'reference', 'country', 'categories', 'keywords'],
    credit: ['Source: ', link('Enterprise Europe Network', 'https://een.ec.europa.eu/partnering-opportunities'), ', © European Union, ', link('CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'), '. Filtered, grouped into categories and reformatted.'],
  },
};

let S, picked, facetUi, shown = [], page = 0, days = '';

// `skip` leaves one facet out, so its own list keeps showing the alternatives.
function matching(skip) {
  const words = $('q').value.toLowerCase().split(/\s+/).filter(Boolean);
  return S.rows.filter(r => (!days || S.inDays(r, days))
    && (!S.india || !$('india').checked || S.india(r))
    && words.every(w => r.text.includes(w))
    && Object.keys(S.facets).every(k => k === skip || !picked[k].size || values(r, k).some(v => picked[k].has(v))));
}
function tally(key) {
  const n = new Map([...picked[key]].map(v => [v, 0]));
  for (const r of matching(key)) for (const v of values(r, key)) n.set(v, (n.get(v) || 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
function toggle(key, value) {
  if (!picked[key].delete(value)) picked[key].add(value);
  update();
}

function drawFacet(key) {
  const ui = facetUi[key], all = ui.counts, find = ui.find.value.trim().toLowerCase();
  const found = find ? all.filter(([v]) => v.toLowerCase().includes(find)) : all;
  const list = ui.open || find ? found : found.filter(([v], i) => i < topCount(key) || picked[key].has(v));
  const focused = ui.box.contains(document.activeElement) && document.activeElement.value, top = ui.box.scrollTop;
  ui.box.replaceChildren(...list.map(([v, n]) => {
    const label = el('label', '', 'option'), box = el('input');
    box.type = 'checkbox'; box.value = v; box.checked = picked[key].has(v);
    box.onchange = () => toggle(key, v);
    label.append(box, el('span', v), el('span', num(n)));
    return label;
  }));
  if (!list.length) ui.box.append(el('p', 'No match', 'option'));
  ui.box.classList.toggle('all', ui.open);
  ui.box.scrollTop = top;
  if (focused) [...ui.box.querySelectorAll('input')].find(b => b.value === focused)?.focus();
  ui.find.hidden = all.length <= 22 && !find;
  ui.more.hidden = Boolean(find) || all.length <= topCount(key);
  ui.more.textContent = ui.open ? 'Show fewer' : `Show all ${all.length}`;
}
function buildFacets() {
  facetUi = {};
  $('facets').replaceChildren(...Object.entries(S.facets).map(([key, name]) => {
    const group = el('section', '', 'facet'), find = el('input', '', 'find'), box = el('div', '', 'options');
    const more = button('', 'text', () => { facetUi[key].open = !facetUi[key].open; drawFacet(key); });
    find.type = 'search'; find.placeholder = 'Find a ' + name.toLowerCase(); find.setAttribute('aria-label', find.placeholder);
    find.oninput = () => drawFacet(key);
    box.setAttribute('role', 'group'); box.setAttribute('aria-label', name);
    facetUi[key] = { find, box, more, open: false, counts: [] };
    group.append(el('h3', name), find, box, more);
    return group;
  }));
}

function dueBadge(row) {
  const date = S.closes(row), n = Math.round((Date.parse(date) - Date.parse(day(0))) / 864e5);
  const text = n <= 0 ? 'Closes today' : n === 1 ? '1 day left' : n <= 60 ? n + ' days left' : 'Open';
  const due = el('p', '', 'due' + (n <= 3 ? ' urgent' : n <= 7 ? ' soon' : ''));
  due.append(el('strong', text), document.createTextNode(' '), el('span', (n > 60 ? 'until ' : '') + showDate(date) + (row.time ? ', ' + row.time : '')));
  return due;
}
function drawResult(row) {
  S = SECTIONS[row.section];
  const li = el('li', '', 'result'), main = el('div'), h = el('h3'), meta = el('p', '', 'meta');
  const [title, sub] = S.split(row);
  h.append(button(title, '', () => openDetail(row)));
  main.append(h);
  if (sub) main.append(el('p', sub, 'sub'));
  const countries = values(row, 'country');
  meta.append(el('b', countries.length > 2 ? `${countries[0]} +${countries.length - 1}` : countries.join(', ')), ...S.meta(row).filter(Boolean).map(m => el('span', m)));
  main.append(meta);
  const due = dueBadge(row);
  if (due.lastChild.textContent) due.insertBefore(el('br'), due.lastChild);
  li.append(main, due);
  return li;
}
const EU = new Set('Austria,Belgium,Bulgaria,Croatia,Cyprus,Czechia,Denmark,Estonia,Finland,France,Germany,Greece,Hungary,Ireland,Italy,Latvia,Lithuania,Luxembourg,Malta,Netherlands,Poland,Portugal,Romania,Slovakia,Slovenia,Spain,Sweden'.split(','));
const EEA = new Set([...EU, 'Norway', 'Iceland', 'Liechtenstein']);
const AREAS = {
  EU, EEA, UK: new Set(['United Kingdom']), US: new Set(['United States']),
  UAE: new Set(['United Arab Emirates']), SA: new Set(['Saudi Arabia']),
  GULF: new Set(['United Arab Emirates', 'Saudi Arabia', 'Kuwait', 'Qatar', 'Bahrain', 'Oman']),
};
const RULE_GROUPS = [['bid', 'Bid papers'], ['product', 'Product certificates'], ['export', 'Export and customs papers']];
let rules;
const loadRules = () => rules ??= fetch('compliance.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => d.rules).catch(e => { rules = null; throw e; });

// Ticks are kept in this browser only. If storage is blocked they last until the page closes.
let have = new Set();
try { have = new Set(JSON.parse(localStorage.getItem('papers') || '[]')); } catch { /* start empty */ }
function saveTicks() { try { localStorage.setItem('papers', JSON.stringify([...have])); } catch { /* storage blocked */ } }

const shipsGoods = row => row.source === 'World Bank' ? row.category.startsWith('Goods') : !row.categories || row.categories.some(c => c !== 'Services & tourism');
function applies({ when: w }, row) {
  const inArea = area => values(row, 'country').some(c => area.has(c));
  const starts = list => list.some(code => row.cpv?.startsWith(code));
  return (!w.feed || w.feed === row.source)
    && (!w.where || inArea(AREAS[w.where]))
    && (!w.goods || shipsGoods(row))
    && (!w.category || w.category.includes(row.category))
    && (!w.proof || w.proof.some(code => row.proof?.includes(code)))
    && (!w.hs || !row.code || w.hs.some(p => row.code.startsWith(p)))
    && (!w.types || (row.types ? row.types.some(t => w.types.includes(t)) // from the Export check page
      : row.cpv ? Boolean(w.cpv) && starts(w.cpv) && !(w.notCpv && starts(w.notCpv))
        : Boolean(row.categories?.some(c => w.categories.includes(c)))));
}

const YES_NO = { yes: 'Yes', no: 'No', some: 'For some lots' };
function bidderFacts(row) {
  const box = el('section', '', 'bidder'), dl = el('dl');
  box.append(el('h3', 'Can you bid?'));
  if (row.source === 'World Bank') {
    box.append(el('p', 'World Bank rules let eligible firms from all countries bid. Some smaller tenders are only advertised locally, and a few firms are banned, so check the notice.'),
      link('World Bank procurement rules', 'https://thedocs.worldbank.org/en/doc/c84273d1b230aeb2b0b8134de5dc8cd7-0290012025/original/Procurement-Regulations-7th-Edition-Sep-2025.pdf'));
    return box;
  }
  box.append(el('p', 'Ask the buyer first. India is not a member of the WTO procurement agreement, so an Indian company has no guaranteed right to bid and the buyer may refuse.'),
    link('Who is a member (WTO)', 'https://www.wto.org/english/tratop_e/gproc_e/memobs_e.htm'));
  for (const [k, v] of [['Bid deposit', YES_NO[row.deposit]], ['Bid languages', row.bidIn?.join(', ')], ['Electronic signature', YES_NO[row.esign]], ['Reserved for certain groups', row.reserved && 'Yes, such as sheltered workshops']]) {
    if (!v && k.startsWith('Reserved')) continue;
    const div = el('div');
    div.append(el('dt', k), el('dd', v || 'Not stated'));
    dl.append(div);
  }
  box.append(dl);
  if (row.docs) box.append(link('Get the tender documents', row.docs));
  return box;
}

const the = country => (country.startsWith('United') ? 'the ' : '') + country;
// Says plainly which part of the product we have no checked rule for.
function productGap(row, list) {
  const where = values(row, 'country'), ask = ' Ask the buyer which certificates they need.';
  if (!where.some(c => Object.values(AREAS).some(a => a.has(c)))) return 'We have no checked product rules for this country yet.' + ask;
  const uncovered = (row.types || []).filter(t => !list.some(r => r.when.types.includes(t)) && !(t === 'children' && row.types.includes('toy'))).map(t => TYPES.find(x => x.id === t).name);
  if (uncovered.length) return `Not covered yet for ${the(where[0])}: ${uncovered.join('; ')}.${ask}`;
  if (!list.length) return 'We do not have checked rules for this type of product yet.' + ask;
  if (where.includes('United Kingdom')) return 'These rules are for England, Scotland and Wales. Northern Ireland differs.';
  return '';
}

const LEVELS = { usually: 'Usually needed', depends: 'Depends on product', notice: 'Asked for in this notice' };
function drawChecklist(box, row, all, title = 'Papers you may need') {
  const mine = all.filter(r => applies(r, row)), count = el('p', '', 'ready'), bar = el('progress');
  const progress = () => {
    const ready = mine.filter(r => have.has(r.id)).length;
    count.textContent = `${ready} of ${mine.length} ready`;
    bar.value = ready; bar.max = mine.length;
    clear.hidden = !have.size;
  };
  const clear = button('Clear my ticks', 'text', () => { have.clear(); saveTicks(); drawChecklist(box, row, all, title); });
  bar.setAttribute('aria-label', 'Papers ready');
  box.replaceChildren(el('h3', title));
  if (!mine.length) return box.append(el('p', 'This is not a supply of goods, so there is no export checklist. The official notice lists what bidders must send.'));
  box.append(count, bar);
  for (const [group, name] of RULE_GROUPS) {
    const list = mine.filter(r => r.group === group);
    const gap = group === 'product' && shipsGoods(row) ? productGap(row, list) : '';
    if (!list.length && !gap) continue;
    box.append(el('h4', name));
    if (gap) box.append(el('p', gap, 'gap'));
    if (group === 'bid' && row.proof?.some(code => !list.some(r => r.when.proof?.includes(code)))) box.append(el('p', 'This notice also asks for proof that is not in this list. Read it in full.', 'gap'));
    const ul = el('ul', '', 'papers');
    ul.append(...list.map(r => {
      const li = el('li'), label = el('label'), tick = el('input'), name = el('span'), level = row.categories && group === 'product' ? 'depends' : r.level;
      tick.type = 'checkbox'; tick.checked = have.has(r.id);
      tick.onchange = () => { tick.checked ? have.add(r.id) : have.delete(r.id); saveTicks(); progress(); };
      name.append(el('b', r.name), el('small', LEVELS[level], level));
      label.append(tick, name);
      const from = el('p', 'From: ' + r.issuer + '. ', 'from');
      from.append(link(r.source, r.url));
      li.append(label, el('p', r.about), from);
      return li;
    }));
    box.append(ul);
  }
  const tools = el('p', '', 'tools');
  tools.append(button('Print checklist', 'text', () => window.print()), clear);
  box.append(tools, el('p', `A guide, not legal advice, and not a complete list. The official notice and the buyer decide. Rules checked ${showDate(mine.map(r => r.checked).sort()[0])}. Your ticks stay on this device.`, 'from'));
  progress();
}
function checklist(row) {
  const box = el('section', '', 'checklist');
  box.append(el('h3', 'Papers you may need'), el('p', 'Loading…'));
  loadRules().then(all => drawChecklist(box, row, all)).catch(() => box.lastChild.textContent = 'Could not load the checklist. Please close this and try again.');
  return box;
}

function openDetail(row) {
  S = SECTIONS[row.section];
  const [title, sub] = S.split(row), h = el('h2', title), dl = el('dl');
  h.id = 'd-title';
  for (const [k, v] of S.facts(row)) {
    if (!v) continue;
    const div = el('div');
    div.append(el('dt', k), el('dd', v));
    dl.append(div);
  }
  $('d-tag').textContent = values(row, 'country').slice(0, 2).join(', ');
  $('d-body').replaceChildren(h, dueBadge(row), ...(sub ? [el('p', sub)] : []), dl, ...(row.source === 'Enterprise Europe Network' ? [] : [bidderFacts(row)]), ...(shipsGoods(row) ? [button('Check my product for this buyer', 'ghost checkthis', () => checkFor(row))] : []), checklist(row));
  $('d-link').textContent = S.action;
  $('d-link').href = row.url;
  $('detail').showModal();
  $('d-body').scrollTop = 0;
}

function drawResults() {
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  $('results').replaceChildren(...shown.slice(page * PER_PAGE, (page + 1) * PER_PAGE).map(drawResult));
  $('page').textContent = `Page ${num(page + 1)} of ${num(pages)}`;
  $('prev').disabled = page === 0;
  $('next').disabled = page >= pages - 1;
  $('pager').hidden = pages === 1;
}
function sortShown() {
  const [key, dir] = S.sorts[$('sort').value];
  const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  shown.sort((a, b) => dir * cmp(String(a[key]), String(b[key])) || cmp(b.published, a.published));
}
function update() {
  page = 0;
  shown = matching();
  sortShown();
  for (const k in S.facets) { facetUi[k].counts = tally(k); drawFacet(k); }
  const noun = S.noun[shown.length === 1 ? 0 : 1];
  $('count').replaceChildren(el('strong', num(shown.length)), ` open ${noun}`);
  $('showresults').textContent = `Show ${num(shown.length)} ${noun}`;
  const active = Object.keys(S.facets).flatMap(k => [...picked[k]].map(v => [v, () => toggle(k, v)]));
  $('chips').replaceChildren(...active.map(([v, off]) => {
    const b = button(v + ' ×', '', off);
    b.setAttribute('aria-label', 'Remove filter ' + v);
    return b;
  }));
  const on = active.length + (days ? 1 : 0) + (S.india && $('india').checked ? 1 : 0);
  $('openfilters').textContent = on ? `Filters (${on})` : 'Filters';
  $('reset').hidden = !on && !$('q').value;
  $('empty').hidden = shown.length > 0;
  $('csv').disabled = !shown.length;
  drawResults();
}
function resetFilters() {
  picked = Object.fromEntries(Object.keys(S.facets).map(k => [k, new Set()]));
  days = '';
  $('q').value = ''; $('india').checked = false;
  $('days').querySelector('input').checked = true;
  for (const k in facetUi) facetUi[k].find.value = '';
}

const FEEDS = {
  'European Union (TED)': ['Tenders', 'EU public tenders for goods, in Europe', 'https://ted.europa.eu/'],
  'World Bank': ['Tenders', 'World Bank-funded tenders worldwide', 'https://projects.worldbank.org/en/projects-operations/procurement'],
  'Enterprise Europe Network': ['Import requests', 'Companies looking for suppliers', 'https://een.ec.europa.eu/partnering-opportunities'],
};
function openSources() {
  document.title = $('heading').textContent = 'Where the data comes from';
  $('intro').textContent = 'Which websites give this site its tenders and import requests, and why the others are not used.';
  $('feeds').replaceChildren(...Object.values(SECTIONS).flatMap(s => s.feeds.map(f => {
    const [kind, about, url] = FEEDS[f.source], card = el('div', '', 'feed');
    // The refresh runs daily, so two days without one means the source has stopped.
    const stale = !f.updated || Date.now() - Date.parse(f.updated) > 2 * 864e5;
    card.append(el('h3', f.source), el('p', about),
      el('p', num(f.count), 'big'), el('p', 'open ' + kind.toLowerCase()),
      el('p', !f.updated ? 'Could not be loaded' : stale ? 'Not updating' : 'Working', 'state' + (stale ? ' stale' : '')),
      el('p', f.updated ? 'Last new data: ' + showDate(f.updated.slice(0, 10)) : 'Please reload the page'),
      link('Visit website', url));
    return card;
  })));
  if ($('unused').children.length) return;
  fetch('sources.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(({ checked, groups }) => {
    $('unused-title').textContent = `Not giving data (${groups.reduce((n, g) => n + g.sites.length, 0)})`;
    $('unused-note').textContent = `Websites we looked at but do not take data from. List updated ${showDate(checked)}.`;
    $('unused').replaceChildren(...groups.map(g => {
      const row = el('div', '', 'reason'), head = el('div'), h = el('h3', g.title + ' '), ul = el('ul');
      h.append(el('span', g.sites.length));
      head.append(h, el('p', g.about));
      ul.append(...g.sites.map(s => { const li = el('li'); li.append(link(s.name, s.url)); if (s.note) li.append(el('span', s.note)); return li; }));
      row.append(head, ul);
      return row;
    }));
  }).catch(() => { $('unused-title').textContent = 'Could not load the list of other websites. Please reload the page.'; });
}

function openSection() {
  const name = ['#requests', '#check', '#sources'].includes(location.hash) ? location.hash.slice(1) : 'tenders';
  for (const a of document.querySelectorAll('nav a')) a.hash === '#' + name ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  const sources = name === 'sources', check = name === 'check';
  $('browse').hidden = $('searchform').hidden = sources || check;
  $('sources-view').hidden = !sources;
  $('check-view').hidden = $('checkform').hidden = !check;
  showFilters(false);
  if (sources) return openSources();
  if (check) return openCheck();
  S = SECTIONS[name];
  document.title = S.heading;
  $('heading').textContent = S.heading;
  $('intro').textContent = S.failed.length ? `Could not load ${S.failed.join(' and ')}. Please reload the page.` : S.intro;
  $('q').placeholder = S.search;
  $('indiabox').hidden = !S.india;
  $('portals').hidden = name !== 'tenders';
  $('source').replaceChildren(...S.credit);
  $('updated').textContent = S.updated ? 'Updated ' + new Date(S.updated).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '';
  $('datelegend').textContent = S.dateLabel;
  $('days').replaceChildren(...S.days.map(([v, text]) => {
    const label = el('label'), radio = el('input');
    radio.type = 'radio'; radio.name = 'days'; radio.value = v;
    radio.onchange = () => { days = v; update(); };
    label.append(radio, el('span', text));
    return label;
  }));
  $('sort').replaceChildren(...S.sorts.map(([, , text], i) => new Option(text, i)));
  buildFacets();
  resetFilters();
  update();
}
function showFilters(open) {
  const was = document.body.classList.contains('filtering');
  document.body.classList.toggle('filtering', open);
  if (open) $('closefilters').focus();
  else if (was) $('openfilters').focus();
}

function downloadCsv() {
  const cell = v => { v = [].concat(v ?? '').join('; '); return '"' + (/^[=+\-@]/.test(v) ? "'" + v : v).replaceAll('"', '""') + '"'; };
  const csv = '\ufeff' + [S.csv, ...shown.map(r => S.csv.map(k => r[k]))].map(r => r.map(cell).join(',')).join('\r\n');
  const a = el('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = `${S.noun[1].replace(' ', '-')}-${day(0)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function turn(by) {
  page += by;
  drawResults();
  document.querySelector('.toolbar').scrollIntoView();
  $('results').querySelector('button').focus({ preventScroll: true });
}

let typing;
$('q').oninput = () => { clearTimeout(typing); typing = setTimeout(update, 120); };
$('searchform').onsubmit = e => { e.preventDefault(); clearTimeout(typing); update(); document.querySelector('.toolbar').scrollIntoView(); };
$('india').onchange = update;
$('sort').onchange = () => { page = 0; sortShown(); drawResults(); };
$('prev').onclick = () => turn(-1);
$('next').onclick = () => turn(1);
$('csv').onclick = downloadCsv;
$('reset').onclick = $('emptyreset').onclick = () => { resetFilters(); update(); };
$('openfilters').onclick = () => showFilters(true);
$('closefilters').onclick = $('showresults').onclick = () => showFilters(false);
$('closedetail').onclick = () => $('detail').close();
$('detail').onclick = e => { if (e.target === $('detail')) $('detail').close(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') showFilters(false); });

async function load(name) {
  const s = SECTIONS[name];
  const parts = await Promise.all(s.files.map(async ([file, source]) => {
    try {
      const r = await fetch(file);
      if (!r.ok) throw new Error(r.status);
      const data = await r.json();
      return { source, updated: data.updated, rows: data[s.list].map(row => ({ ...row, source, section: name })) };
    } catch { return { source, failed: source, rows: [] }; }
  }));
  s.rows = parts.flatMap(p => p.rows).filter(r => s.closes(r) >= day(0));
  if (name === 'requests') { // the same request is sometimes posted several times
    const seen = new Set();
    s.rows = s.rows.filter(r => { const k = r.country + r.title; return !seen.has(k) && seen.add(k); });
  }
  for (const row of s.rows) {
    row.url ??= `https://ted.europa.eu/en/notice/-/detail/${row.id}`; // left out of the EU file to keep it small
    row.text = s.searchIn.flatMap(k => row[k] ?? '').join(' ').toLowerCase();
  }
  s.updated = parts.map(p => p.updated).filter(Boolean).sort()[0]; // the oldest, so stale data shows
  s.failed = parts.map(p => p.failed).filter(Boolean);
  s.feeds = parts.map(p => ({ source: p.source, updated: p.updated, count: s.rows.filter(r => r.source === p.source).length }));
  $('n-' + name).textContent = num(s.rows.length);
}
Promise.all(Object.keys(SECTIONS).map(load)).then(() => { openSection(); window.addEventListener('hashchange', openSection); });
