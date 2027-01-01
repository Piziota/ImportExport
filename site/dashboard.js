const $ = id => document.getElementById(id);
const el = (tag, text = '', cls = '') => { const e = document.createElement(tag); e.textContent = text; e.className = cls; return e; };
const link = (text, href) => { const a = el('a', text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; };
const day = offset => new Date(Date.now() + offset * 864e5).toISOString().slice(0, 10);
const showDate = s => new Date(s + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const values = (row, key) => [].concat(row[key]);
const PER_PAGE = 25, TOP = 8;

function daysLeft(date) {
  const n = Math.round((Date.parse(date) - Date.parse(day(0))) / 864e5);
  return n <= 0 ? 'Closes today' : n === 1 ? '1 day left' : n + ' days left';
}
function closesCell(t) {
  const td = el('td', '', 'date');
  td.append(el('strong', daysLeft(t.closes)), el('br'), showDate(t.closes) + (t.time ? ', ' + t.time : ''));
  return td;
}

const SECTIONS = {
  tenders: {
    file: 'tenders.json', list: 'tenders', noun: 'tenders', heading: 'Tenders',
    intro: 'Open World Bank-funded public tenders from every country that has one. Closing times are local to the buyer.',
    search: 'Search work, project or organisation',
    days: [['', 'Closing any time'], [3, 'Closing in 3 days'], [7, 'Closing in 7 days'], [15, 'Closing in 15 days'], [30, 'Closing in 30 days']],
    inDays: (t, n) => t.closes <= day(+n),
    isOpen: t => t.closes >= day(0),
    facets: { country: 'Country', type: 'Category', language: 'Language' },
    charts: { type: 'Tenders by category', country: 'Tenders by country' },
    stats: [['Matching tenders', r => r.length], ['Closing in next 7 days', r => r.filter(t => t.closes <= day(7)).length], ['Published in last 30 days', r => r.filter(t => t.published >= day(-30)).length], ['Countries and regions', r => new Set(r.map(t => t.country).filter(c => c !== 'Not stated')).size]],
    sort: 'closes', dir: 1,
    columns: [['closes', 'Closes', closesCell], ['title', 'Tender'], ['country', 'Country'], ['organisation', 'Organisation'], ['type', 'Category'], ['published', 'Published', t => el('td', showDate(t.published), 'date')]],
    detail: t => [el('p', 'Project: ' + t.project), el('p', 'Notice: ' + [t.notice, t.method].filter(Boolean).join(', ') + ' (' + t.language + ')'), el('p', 'Reference: ' + t.reference), link('Open the official notice', t.url)],
    csv: ['id', 'closes', 'time', 'title', 'country', 'organisation', 'type', 'notice', 'language', 'reference', 'project', 'published', 'url'],
    searchIn: ['title', 'country', 'organisation', 'project', 'reference', 'type'],
    source: ['Source: ', link('World Bank procurement notices', 'https://projects.worldbank.org/en/projects-operations/procurement'), ', reformatted. Confirm every detail on the official notice before bidding.'],
  },
  requests: {
    file: 'leads.json', list: 'leads', noun: 'import requests', heading: 'Import requests',
    intro: 'Open requests from companies looking for suppliers, in all buyer countries the source covers.',
    search: 'Search product or keyword',
    days: [['', 'Published any time'], [7, 'Last 7 days'], [30, 'Last 30 days'], [90, 'Last 90 days']],
    inDays: (l, n) => l.published >= day(-n),
    isOpen: l => l.expires >= day(0),
    india: l => l.targets.includes('India') || l.targets.includes('All countries'),
    facets: { country: 'Buyer country', categories: 'Category', partnership: 'Agreement' },
    charts: { categories: 'Requests by category', country: 'Requests by buyer country' },
    stats: [['Matching requests', r => r.length], ['Published in last 30 days', r => r.filter(l => l.published >= day(-30)).length], ['Closing in next 30 days', r => r.filter(l => l.expires <= day(30)).length], ['Buyer countries', r => new Set(r.map(l => l.country)).size]],
    sort: 'published', dir: -1,
    columns: [['published', 'Published', l => el('td', showDate(l.published), 'date')], ['title', 'Request'], ['country', 'Buyer country'], ['categories', 'Category'], ['partnership', 'Agreement', l => el('td', l.partnership.map(p => p.replace(' agreement', '')).join(', '))], ['expires', 'Open until', l => el('td', showDate(l.expires), 'date exp')]],
    detail: l => [el('p', l.summary), el('p', 'Keywords: ' + l.keywords.map(k => k.replace(/^\d+ - /, '')).join('; '), 'muted'), el('p', 'Looking for partners in: ' + (l.targets.includes('All countries') ? 'All countries' : l.targets.join(', ')), 'muted'), el('p', 'Reference: ' + l.reference, 'muted'), link('View and contact on EEN', l.url)],
    csv: ['reference', 'published', 'expires', 'title', 'country', 'categories', 'partnership', 'summary', 'targets', 'url'],
    searchIn: ['title', 'summary', 'reference', 'country', 'categories', 'keywords'],
    source: ['Source: ', link('Enterprise Europe Network', 'https://een.ec.europa.eu/partnering-opportunities'), ', © European Union, ', link('CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'), '. Filtered, grouped into categories and reformatted.'],
  },
};

let S, picked, shown = [], sort, dir, page = 0;

// `skip` leaves one facet out, so its own menu and chart keep showing the alternatives.
function matching(skip) {
  const words = $('q').value.toLowerCase().split(/\s+/).filter(Boolean), n = $('days').value;
  return S.rows.filter(r => (!n || S.inDays(r, n))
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

function drawMenu(key, counts) {
  const menu = $('m-' + key), panel = menu.querySelector('.panel'), size = picked[key].size;
  menu.classList.toggle('on', size > 0);
  menu.querySelector('summary').textContent = S.facets[key] + (size ? ` (${size})` : '');
  const focused = panel.contains(document.activeElement) && document.activeElement.value;
  const top = panel.scrollTop;
  panel.replaceChildren(...[...counts].sort((a, b) => a[0].localeCompare(b[0])).map(([v, n]) => {
    const label = el('label'), box = el('input');
    box.type = 'checkbox'; box.value = v; box.checked = picked[key].has(v);
    box.onchange = () => toggle(key, v);
    label.append(box, el('span', v), el('span', n));
    return label;
  }));
  panel.scrollTop = top;
  if (focused) [...panel.querySelectorAll('input')].find(b => b.value === focused)?.focus();
}
function drawBars(key, counts) {
  const box = $('c-' + key), max = Math.max(1, ...counts.map(c => c[1]));
  const focused = box.contains(document.activeElement) && document.activeElement.dataset.value;
  box.classList.toggle('dim', picked[key].size > 0);
  const list = counts.filter(([v], i) => i < TOP || picked[key].has(v));
  box.replaceChildren(...list.map(([v, n]) => {
    const b = el('button', '', 'bar'), track = el('span', '', 'track'), fill = el('i');
    b.type = 'button'; b.title = `${v}: ${n}`; b.dataset.value = v;
    b.setAttribute('aria-pressed', picked[key].has(v));
    fill.style.width = `calc((100% - 2.5rem) * ${n / max})`;
    track.append(fill, el('span', n));
    b.append(el('span', v), track);
    b.onclick = () => toggle(key, v);
    return b;
  }));
  if (!list.length) box.append(el('p', 'Nothing matches these filters.', 'muted'));
  if (focused) [...box.children].find(b => b.dataset.value === focused)?.focus();
  $('note-' + key).textContent = 'Click to filter.'
    + (counts.length > list.length ? ` Showing ${list.length} of ${counts.length}; all are in the filter above.` : '')
    + (key === 'categories' ? ' A request can be in several.' : '');
}
function drawRow(r) {
  const tr = el('tr');
  tr.append(...S.columns.map(([key, , cell]) => {
    if (key !== 'title') return cell ? cell(r) : el('td', values(r, key).join(', '));
    const td = el('td', '', 'req'), b = el('button', r.title, 'title');
    b.type = 'button'; b.setAttribute('aria-expanded', 'false');
    b.onclick = () => {
      const open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', !open);
      if (open) return tr.nextSibling.remove();
      const row = el('tr', '', 'detail'), box = el('td');
      box.colSpan = S.columns.length;
      box.append(...S.detail(r));
      row.append(box);
      tr.after(row);
    };
    td.append(b);
    return td;
  }));
  return tr;
}
function drawTable() {
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  page = Math.min(page, pages - 1);
  $('heads').replaceChildren(...S.columns.map(([key, name]) => {
    const th = el('th'), b = el('button', name);
    if (key === sort) th.setAttribute('aria-sort', dir > 0 ? 'ascending' : 'descending');
    b.type = 'button'; b.dataset.sort = key;
    th.append(b);
    return th;
  }));
  $('rows').replaceChildren(...shown.slice(page * PER_PAGE, (page + 1) * PER_PAGE).map(drawRow));
  $('count').textContent = shown.length ? `${shown.length} of ${S.rows.length} ${S.noun}` : `No ${S.noun} match. Remove a filter or press Reset.`;
  $('page').textContent = `Page ${page + 1} of ${pages}`;
  $('prev').disabled = page === 0;
  $('next').disabled = page >= pages - 1;
  $('csv').disabled = !shown.length;
}
function sortShown() {
  shown.sort((a, b) => dir * String(a[sort]).localeCompare(String(b[sort])) || b.published.localeCompare(a.published));
}
function update() {
  page = 0;
  shown = matching();
  sortShown();
  for (const k in S.facets) {
    const counts = tally(k);
    drawMenu(k, counts);
    if (S.charts[k]) drawBars(k, counts);
  }
  $('chips').replaceChildren(...Object.keys(S.facets).flatMap(k => [...picked[k]].map(v => {
    const b = el('button', v + ' ×');
    b.type = 'button'; b.setAttribute('aria-label', 'Remove filter ' + v);
    b.onclick = () => toggle(k, v);
    return b;
  })));
  $('stats').replaceChildren(...S.stats.map(([name, count]) => {
    const card = el('div', '', 'card');
    card.append(el('span', name, 'muted'), el('strong', count(shown)));
    return card;
  }));
  drawTable();
}
function resetFilters() {
  picked = Object.fromEntries(Object.keys(S.facets).map(k => [k, new Set()]));
  $('q').value = ''; $('days').value = ''; $('india').checked = false;
}

function openSection() {
  const name = location.hash === '#requests' ? 'requests' : 'tenders';
  S = SECTIONS[name];
  for (const a of document.querySelectorAll('nav a')) a.toggleAttribute('aria-current', a.hash === '#' + name);
  document.title = S.heading;
  $('heading').textContent = S.heading;
  $('intro').textContent = S.intro;
  $('q').placeholder = S.search;
  $('indiabox').hidden = !S.india;
  $('portals').hidden = name !== 'tenders';
  $('source').replaceChildren(...S.source);
  $('days').replaceChildren(...S.days.map(([v, text]) => new Option(text, v)));
  $('menus').replaceChildren(...Object.keys(S.facets).map(k => {
    const menu = el('details', '', 'menu');
    menu.id = 'm-' + k;
    menu.append(el('summary', '', 'control'), el('div', '', 'panel'));
    return menu;
  }));
  $('charts').replaceChildren(...Object.keys(S.charts).map(k => {
    const card = el('div', '', 'card'), note = el('p', '', 'muted'), bars = el('div');
    note.id = 'note-' + k; bars.id = 'c-' + k;
    card.append(el('h2', S.charts[k]), note, bars);
    return card;
  }));
  sort = S.sort; dir = S.dir;
  resetFilters();
  $('updated').textContent = S.updated ? 'Updated ' + new Date(S.updated).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '';
  update();
  if (S.failed) $('count').textContent = `Could not load the ${S.noun}. Please reload the page.`;
}

function downloadCsv() {
  const cell = v => { v = [].concat(v).join('; '); return '"' + (/^[=+\-@]/.test(v) ? "'" + v : v).replaceAll('"', '""') + '"'; };
  const csv = '\ufeff' + [S.csv, ...shown.map(r => S.csv.map(k => r[k]))].map(r => r.map(cell).join(',')).join('\r\n');
  const a = el('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = `${S.noun.replace(' ', '-')}-${day(0)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

$('heads').onclick = e => {
  const key = e.target.dataset.sort;
  if (!key) return;
  dir = key === sort ? -dir : key === 'published' ? -1 : 1;
  sort = key; page = 0;
  sortShown(); drawTable();
  $('heads').querySelector(`[data-sort=${key}]`).focus();
};
$('days').onchange = $('q').oninput = $('india').onchange = () => update();
$('prev').onclick = () => { page--; drawTable(); };
$('next').onclick = () => { page++; drawTable(); };
$('csv').onclick = downloadCsv;
$('reset').onclick = () => { resetFilters(); update(); };
document.addEventListener('click', e => document.querySelectorAll('.menu[open]').forEach(m => { if (!e.composedPath().includes(m)) m.open = false; }));
document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.menu[open]').forEach(m => { m.open = false; m.querySelector('summary').focus(); }); });

Promise.all(Object.entries(SECTIONS).map(async ([name, s]) => {
  s.rows = [];
  try {
    const r = await fetch(s.file);
    if (!r.ok) throw new Error(r.status);
    const data = await r.json();
    s.rows = data[s.list].filter(s.isOpen);
    s.updated = data.updated;
    for (const row of s.rows) row.text = s.searchIn.flatMap(k => row[k]).join(' ').toLowerCase();
    $('n-' + name).textContent = `(${s.rows.length})`;
  } catch { s.failed = true; }
})).then(() => { openSection(); window.addEventListener('hashchange', openSection); });
