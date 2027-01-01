// Export check: product words -> customs code -> rules, papers and matching buyers.
// Loaded before dashboard.js and uses its helpers when called.

// `hs` lists the customs code prefixes that tick a box automatically. The last five can be true of many products.
const TYPES = [
  { id: 'device', name: 'Medical device', hs: '3005 300610 300640 300670 401512 8713 9018 9019 9020 9021 9022', cats: ['Health & medical', 'Health, medical & biotech'] },
  { id: 'ivd', name: 'Lab or diagnostic test', hs: '3822', cats: ['Health & medical', 'Laboratory & instruments', 'Health, medical & biotech'] },
  { id: 'medicine', name: 'Medicine or active ingredient', hs: '3001 3002 3003 3004 300660 2936 2937 2941', cats: ['Health & medical', 'Health, medical & biotech'] },
  { id: 'animal', name: 'Meat, fish, dairy, eggs or honey', hs: '02 03 04 16', cats: ['Food & drink'] },
  { id: 'plant', name: 'Fresh or dried plant food', hs: '07 08 09 10 12', cats: ['Food & drink', 'Agriculture & forestry'] },
  { id: 'food', name: 'Processed food or drink', hs: '11 1507 1508 1509 151 17 18 19 20 21 22', cats: ['Food & drink'] },
  { id: 'clothing', name: 'Clothing', hs: '61 62 6504 6505', cats: ['Clothing & textiles'] },
  { id: 'textile', name: 'Fabric or home textiles', hs: '50 51 52 53 54 55 56 57 58 59 60 63', cats: ['Clothing & textiles'] },
  { id: 'leather', name: 'Leather, shoes or bags', hs: '41 42 43 64', cats: ['Clothing & textiles'] },
  { id: 'machine', name: 'Machinery', hs: '84', not: '8415 8418 8443 8450 8470 8471 8472 8473', cats: ['Machinery & industrial'] },
  { id: 'toy', name: 'Toy', hs: '9503', cats: ['Sports, toys & leisure'] },
  { id: 'electrical', name: 'Runs on electricity', hs: '85 841451 8415 8418 842211 8443 8450 8467 8470 8471 8472 9405', not: '850590 8544 8546 8547', cats: ['Electronics & electrical'] },
  { id: 'radio', name: 'Has Wi-Fi, Bluetooth or radio', hs: '851713 851714 851762 8525 8526 8527', cats: ['Electronics & electrical', 'IT, software & telecom'] },
  { id: 'children', name: 'Made for children', hs: '6111 6209 8715 9503', cats: [] },
  { id: 'ppe', name: 'Protects the wearer from a risk', hs: '640340 650610 9020', cats: ['Clothing & textiles'] },
  { id: 'organic', name: 'Sold as organic', hs: '', cats: ['Food & drink'] },
];
const startsWithAny = (code, list = '') => list.split(' ').some(p => p && code.startsWith(p));
const typesFor = code => TYPES.filter(t => startsWithAny(code, t.hs) && !startsWithAny(code, t.not)).map(t => t.id);

// Everyday words that the official list spells or names differently.
const SAY = {
  aluminium: 'aluminum', tyre: 'tires pneumatic', jewellery: 'jewelry', fibre: 'fiber', moulded: 'molded', grey: 'gray',
  baby: 'babies', infant: 'babies', romper: 'babies garments', onesie: 'babies garments', tshirt: 't-shirts', tee: 't-shirts', jean: 'trousers cotton', denim: 'denim cotton',
  hoodie: 'sweaters pullovers', jumper: 'sweaters pullovers', kurti: 'blouses', kurta: 'shirts', jacket: 'jackets apparel', blazer: 'jackets blazers', coat: 'overcoats', legging: 'trousers knitted', pajama: 'pajamas', pyjama: 'pajamas', nighty: 'nightdresses', bra: 'brassieres', lingerie: 'panties brassieres',
  bedsheet: 'bed linen', bedding: 'bed linen', sheet: 'sheet linen', towel: 'terry toweling linen', napkin: 'table linen', rug: 'carpets', curtain: 'curtains', pillow: 'pillows', scarf: 'shawls scarves', stole: 'shawls scarves', yarn: 'yarn',
  shoe: 'footwear', sandal: 'footwear', slipper: 'footwear', sneaker: 'sports footwear', boot: 'footwear ankle', handbag: 'handbags', purse: 'handbags', wallet: 'pocket handbag', backpack: 'travel sports bags', belt: 'belts',
  basmati: 'rice milled', chilli: 'capsicum pimenta', chili: 'capsicum pimenta', chilly: 'capsicum pimenta', peanut: 'peanuts', groundnut: 'peanuts', prawn: 'shrimps prawns', shrimp: 'shrimps prawns', ghee: 'butter fats derived milk', jaggery: 'cane sugar raw', pickle: 'vegetables fruit vinegar acetic', chip: 'chips', instant: 'extracts essences concentrates', pepper: 'pepper piper', chutney: 'sauces', ketchup: 'tomato ketchup', biscuit: 'sweet biscuits cookies', cookie: 'sweet biscuits cookies', noodle: 'pasta', okra: 'vegetables fresh other', chickpea: 'chickpeas', lentil: 'lentils', flour: 'flour', atta: 'wheat flour', spice: 'spices', masala: 'spices mixtures', lychee: 'fruit', makhana: 'seeds',
  tablet: 'medicaments doses', capsule: 'medicaments doses', medicine: 'medicaments doses', paracetamol: 'medicaments doses', drug: 'medicaments doses', antibiotic: 'medicaments antibiotics', vaccine: 'vaccines', syrup: 'syrup', wheelchair: 'carriages disabled mechanically', stethoscope: 'instruments medical', bandage: 'bandages dressings', gauze: 'gauze dressings', plaster: 'plasters', implant: 'artificial body', catheter: 'catheters', reagent: 'diagnostic reagents', kit: 'kits', test: 'diagnostic test', ultrasound: 'ultrasonic scanning', strip: 'strip', glucose: 'glucose', hearing: 'hearing', xray: 'x-rays', ventilator: 'respiration apparatus', mask: 'masks',
  gearbox: 'gear boxes', valve: 'taps valves', tap: 'taps valves', lathe: 'lathes', conveyor: 'conveyors', crane: 'cranes', generator: 'generating sets', compressor: 'compressors', tractor: 'tractors',
  streetlight: 'luminaires lighting', light: 'luminaires lighting', handle: 'handles fittings mountings', led: 'light-emitting diode led', bulb: 'lamps led', lamp: 'lamps', mixer: 'food grinders mixers', grinder: 'food grinders mixers', blender: 'food grinders mixers', ac: 'air conditioning', fridge: 'refrigerators', refrigerator: 'refrigerators', charger: 'static converters', adapter: 'static converters', phone: 'telephones', smartphone: 'smartphones', laptop: 'portable automatic data processing', computer: 'automatic data processing', headphone: 'headphones earphones', earbud: 'headphones earphones', speaker: 'loudspeakers', cable: 'insulated wire cable conductors', wire: 'wire', solar: 'photovoltaic', panel: 'panels', switch: 'switches', iron: 'iron', heater: 'heaters', cooker: 'cooking',
  canned: 'prepared preserved', meal: 'oilcake', suture: 'sutures catgut', kettle: 'water heaters', packaging: 'packing wrapping', forklift: 'fork lift trucks', smartwatch: 'watches transmission reception',
  agarbatti: 'agarbatti', incense: 'agarbatti odoriferous', utensil: 'table kitchen household articles', cookware: 'table kitchen household articles', brass: 'copper zinc brass', tile: 'ceramic tiles paving', crockery: 'tableware', sofa: 'seats upholstered', chair: 'seats', furniture: 'furniture', bicycle: 'bicycles', toy: 'toys tricycles scooters', pulp: 'puree', motor: 'motors', doll: 'toys dolls', bangle: 'imitation jewelry',
};
const SKIP = new Set('a an and the of for in on to with without or not no by from as at is are my our we i it other than such similar like set sets pack packs piece pieces kg g ml cm mm size new high low quality made india indian export product products item items use used using type types printed month months year years old'.split(' '));
const stem = w => w.replace(/(ies)$/, 'y').replace(/(sses|shes|ches|xes)$/, m => m.slice(0, -2)).replace(/([^s])s$/, '$1');
const split = text => text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/t[\s-]?shirt/g, 'tshirt').replace(/x[\s-]ray/g, 'xray').match(/[a-z]+/g) || [];
const wordsOf = text => split(text).filter(w => !SKIP.has(w) && w.length > 1).map(stem);

// What a line is about, before it goes on to say what goes with it or what it is for.
const mainPart = text => text.split(/ (?:with|containing|for|of a kind|used|made|suitable|other than|not|whether|including|put up|parts? thereof)\b/)[0];

let hs, index;
const loadCodes = () => hs ??= fetch('hs.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
  const count = new Map(), codes = [];
  for (const [head, [name, subs]] of Object.entries(d.headings)) {
    const inHead = [...new Set(wordsOf(name))], headMain = new Set(wordsOf(mainPart(name)));
    for (const [end, text] of Object.entries(subs)) {
      const inText = new Set(wordsOf(text)), textMain = new Set(text.split(' › ').flatMap(t => wordsOf(mainPart(t))));
      codes.push({ code: head + end, name, text, inHead, inText, headMain, textMain, line: wordsOf(name).join(' ') + ' | ' + wordsOf(text).join(' ') });
      for (const w of new Set([...inHead, ...inText])) count.set(w, (count.get(w) || 0) + 1);
    }
  }
  index = { codes, count };
  return index;
}).catch(e => { hs = null; throw e; });

function findCodes(text, { codes, count } = index) {
  const typed = text.replace(/[\s.]/g, '');
  if (/^\d{4,10}$/.test(typed)) return codes.filter(c => c.code.startsWith(typed.slice(0, 6))).slice(0, 8);
  // Each product word is matched as written, or by its official wording. The best of the two counts once.
  const asked = [...new Set(wordsOf(text))].map(w => [[w], wordsOf(SAY[w] || '')]);
  const order = wordsOf(text), pairs = order.slice(1).map((w, i) => order[i] + ' ' + w);
  const worth = w => (count.has(w) ? Math.log(codes.length / count.get(w)) : 0);
  const scored = codes.map(c => {
    let score = 0, hits = 0;
    for (const ways of asked) {
      const best = Math.max(...ways.map(ws => ws.reduce((n, w) => {
        const place = c.inHead.indexOf(w);
        return n + Math.max(c.inText.has(w) ? (c.textMain.has(w) ? 1.25 : .5) : 0, place < 0 ? 0 : c.headMain.has(w) ? 1.3 - Math.min(place, 8) * .05 : .5) * worth(w);
      }, 0)));
      if (best) { score += best; hits++; }
    }
    if (pairs.some(two => c.line.includes(two))) score *= 1.25;
    // Parts and long catch-all headings are rarely what someone means.
    if (/^parts?\b|› parts?\b/i.test(c.text) && !/\bparts?\b/i.test(text)) score *= .7;
    return { ...c, score: score * (.5 + hits / asked.length / 2) / (1 + c.inHead.length * .006) };
  }).filter(c => c.score > 0).sort((a, b) => b.score - a.score || a.code.localeCompare(b.code));
  return scored.filter(c => c.score > scored[0].score * .55).slice(0, 6);
}

const COUNTRIES = () => [['United Kingdom, United States and Gulf', ['United Kingdom', 'United States', ...AREAS.GULF]], ['European Union', [...EU]], ['Other Europe', [...EEA].filter(c => !EU.has(c))], ['Elsewhere', ['Another country']]];
const check = { text: '', country: 'Germany', code: '', types: new Set(), found: [] };
const START = 'Describe your product and choose a country. You will see the likely customs code, the rules and papers you may need, and matching buyers.';
let ai; // the AI helper is optional. Without it the page matches words against the official list.
const aiReady = () => ai ??= fetch('api/check').then(r => r.ok ? r.json() : {}).then(d => d.enabled === true).catch(() => false);

function openCheck() {
  document.title = $('heading').textContent = 'Check your product before you export';
  $('intro').textContent = 'For Indian manufacturers selling to Europe, the UK, the US and the Gulf.';
  if (!$('destination').children.length) $('destination').append(...COUNTRIES().map(([label, list]) => { const g = el('optgroup'); g.label = label; g.append(...list.map(c => new Option(c, c))); return g; }));
  $('product').value = check.text;
  $('destination').value = check.country;
  aiReady().then(on => { $('ai-note').hidden = !on; });
}
function checkFor(row) {
  const wanted = values(row, 'country').find(c => [...$('destination').options].some(o => o.value === c));
  openCheck();
  check.country = wanted || values(row, 'country').find(c => EEA.has(c) || Object.values(AREAS).some(a => a.has(c))) || 'Another country';
  check.text = row.section === 'tenders' && row.cpv ? SECTIONS.tenders.split(row)[0] : '';
  $('detail').close();
  if (location.hash === '#check') openCheck(); else location.hash = '#check';
  $('check-steps').hidden = $('check-result').hidden = true;
  $('check-start').hidden = false;
  $('check-start').textContent = START;
  setTimeout(() => { scrollTo(0, 0); $('product').focus(); $('product').select(); }, 50);
}

async function askAi(text, country) {
  const r = await fetch('api/check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, country }) });
  if (!r.ok) throw new Error(r.status);
  return r.json();
}
let run = 0;
async function runCheck() {
  const mine = ++run;
  check.text = $('product').value.trim();
  check.country = $('destination').value;
  check.code = ''; check.types = new Set(); check.found = [];
  $('check-start').hidden = false;
  $('check-steps').hidden = $('check-result').hidden = true;
  $('check-start').textContent = 'Checking…';
  let note = 'Matched by the words you typed.', questions = [], guessed = [];
  try {
    const [{ codes }] = [await loadCodes()];
    check.found = findCodes(check.text);
    if (await aiReady() && !/^[\d\s.]+$/.test(check.text)) {
      try {
        const answer = await askAi(check.text, check.country);
        const found = answer.codes.map(a => ({ ...codes.find(c => c.code === a.code), reason: a.reason })).filter(c => c.code);
        if (found.length) check.found = found;
        guessed = answer.types; questions = answer.questions;
        note = found.length ? 'Suggested by AI from your description.' : 'AI was not sure, so these are matched by the words you typed.';
      } catch { note = 'The AI helper is not available right now. Matched by the words you typed.'; }
    }
  } catch { if (mine === run) $('check-start').textContent = 'Could not load the customs codes. Please try again.'; return; }
  if (mine !== run) return;
  $('codes-note').textContent = check.found.length ? note + ' A customs broker must confirm the final code.' : 'No code matches those words. Try a simpler name, such as “pump” or “bed linen”, or choose the product type below.';
  $('questions').replaceChildren(...(questions.length ? [el('p', 'To be more certain, add this to your description:'), (() => { const ul = el('ul'); ul.append(...questions.map(q => el('li', q))); return ul; })()] : []));
  $('codes').replaceChildren(...check.found.map((c, i) => {
    const label = el('label', '', 'code'), radio = el('input'), body = el('span');
    radio.type = 'radio'; radio.name = 'code'; radio.value = c.code; radio.checked = !i;
    radio.onchange = () => pickCode(c.code);
    body.append(el('b', c.code.slice(0, 4) + '.' + c.code.slice(4)), el('strong', c.text || c.name), ...(c.text ? [el('small', c.name)] : []), ...(c.reason ? [el('em', c.reason)] : []));
    label.append(radio, body);
    return label;
  }));
  $('types').replaceChildren(...TYPES.map(t => {
    const label = el('label'), box = el('input');
    box.type = 'checkbox'; box.value = t.id;
    box.onchange = () => { box.checked ? check.types.add(t.id) : check.types.delete(t.id); drawCheck(); };
    label.append(box, el('span', t.name));
    return label;
  }));
  $('check-start').hidden = true;
  $('check-steps').hidden = $('check-result').hidden = false;
  pickCode(check.found[0]?.code || '', guessed);
}
function pickCode(code, extra = []) {
  check.code = code;
  check.types = new Set([...typesFor(code), ...extra]);
  for (const box of $('types').querySelectorAll('input')) box.checked = check.types.has(box.value);
  drawCheck();
}
function drawCheck() {
  const row = { country: check.country, code: check.code, types: [...check.types] };
  loadRules().then(rules => drawChecklist($('check-papers'), row, rules, `Papers you may need for ${the(check.country)}`))
    .catch(() => $('check-papers').replaceChildren(el('p', 'Could not load the rules. Please try again.')));
  drawBuyers();
}

// Listings in the right kind of category that use the product's own words, with the chosen country first.
function findBuyers() {
  const words = [...new Set(wordsOf(check.text))], cats = new Set(TYPES.filter(t => check.types.has(t.id)).flatMap(t => t.cats));
  const rows = Object.values(SECTIONS).flatMap(s => s.rows).filter(r => !cats.size || [].concat(r.category ?? r.categories).some(c => cats.has(c)));
  // Words in the customs wording say most about the product: "syringes", not "disposable".
  const line = index?.codes.find(c => c.code === check.code)?.line.split(' ') || [], main = words.filter(w => line.includes(w));
  const ranked = rows.map(r => {
    r.words ??= new Set(wordsOf(r.section === 'tenders' ? SECTIONS.tenders.split(r)[0] : r.title + ' ' + r.summary));
    return { r, all: words.every(w => r.words.has(w)), n: (main.length ? main : words).filter(w => r.words.has(w)).length, near: values(r, 'country').includes(check.country) };
  }).filter(x => x.n && (cats.size || x.all)).sort((a, b) => b.all - a.all || b.n - a.n || b.near - a.near || b.r.published.localeCompare(a.r.published));
  const exact = Boolean(ranked[0]?.all);
  return { cats, rows, exact, near: ranked.some(x => x.near && x.all === exact), ranked: ranked.filter(x => x.all === exact && x.n === ranked[0].n).map(x => x.r) };
}
function drawBuyers() {
  const { cats, rows, exact, near, ranked } = findBuyers(), box = $('buyers'), ol = el('ol', '', 'results');
  box.replaceChildren(el('h2', exact ? 'Buyers looking for this now' : ranked.length ? 'Closest open listings' : 'Buyers'));
  box.append(el('p', (exact ? `${num(ranked.length)} open ${ranked.length === 1 ? 'listing names' : 'listings name'} your product.${near ? ` ${check.country} comes first.` : ''}` : 'No open listing names your product exactly.' + (ranked.length ? ' These use some of the same words.' : '')), 'lead'));
  ol.append(...ranked.slice(0, 5).map(drawResult));
  if (ranked.length) box.append(ol);
  const more = el('p', '', 'tools');
  for (const [name, s] of Object.entries(SECTIONS)) {
    const key = s.facets.category ? 'category' : 'categories', pick = [...cats].filter(c => s.rows.some(r => values(r, key).includes(c))), n = rows.filter(r => r.section === name).length;
    if (pick.length) more.append(button(`All ${num(n)} ${n === 1 ? s.noun[0] : s.noun[1]} in ${pick.join(', ')}`, 'text', () => { location.hash = '#' + name; setTimeout(() => { picked[key] = new Set(pick); update(); scrollTo(0, 0); }, 50); }));
  }
  box.append(more);
}
document.getElementById('checkform').onsubmit = e => { e.preventDefault(); runCheck().then(() => $('check-steps').hidden || $('check-view').scrollIntoView({ block: 'start' })); };
document.getElementById('destination').onchange = () => { check.country = document.getElementById('destination').value; if (!document.getElementById('check-steps').hidden) drawCheck(); };
