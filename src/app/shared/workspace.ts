/* =====================================================================
   A. SAMPLE DATA – replace this block with your API responses
   ===================================================================== */
const NOW = new Date(),
  DAY = 864e5;
const dayAt = (n: number) => new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() + n, 10, 0);
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const AREAS = [
  'Gandhi Nagar',
  'Anna Nagar',
  'Market Street',
  'Temple Street',
  'Bus Stand Road',
  'KK Nagar',
];
const customers = [
  'Murugan S',
  'Lakshmi P',
  'Karthik R',
  'Selvi M',
  'Anbu K',
  'Priya D',
  'Senthil V',
  'Meena R',
  'Rajesh T',
  'Kavitha N',
  'Dinesh B',
  'Revathi S',
  'Suresh G',
  'Vasanthi A',
  'Prakash J',
  'Geetha L',
  'Mani E',
  'Saranya K',
  'Bala C',
  'Uma M',
  'Ganesh P',
  'Sumathi V',
  'Arun N',
  'Deepa R',
  'Kumar S',
  'Malar T',
  'Vignesh A',
  'Rani B',
].map((name, i) => ({
  id: 'C' + (101 + i),
  name,
  phone: '90000 ' + String(10100 + i * 37),
  area: AREAS[(i * 5 + (i >> 2)) % 6],
  since: dayAt(-(60 + i * 23)),
}));

/* [customer, principal, interest %, instalments, frequency, instalments due so far, behind by] */
const loans = (
  [
    [0, 10000, 10, 100, 'Daily', 42, 0],
    [1, 25000, 12, 100, 'Daily', 18, 0],
    [2, 50000, 12, 100, 'Daily', 66, 5],
    [3, 8000, 10, 80, 'Daily', 31, 0],
    [4, 15000, 10, 100, 'Daily', 88, 0],
    [5, 30000, 12, 20, 'Weekly', 9, 0],
    [6, 20000, 10, 100, 'Daily', 54, 8],
    [7, 12000, 10, 100, 'Daily', 23, 0],
    [8, 40000, 12, 100, 'Daily', 37, 0],
    [9, 10000, 10, 100, 'Daily', 100, 0],
    [10, 18000, 10, 100, 'Daily', 12, 0],
    [11, 60000, 12, 24, 'Weekly', 14, 3],
    [12, 9000, 10, 90, 'Daily', 47, 0],
    [13, 25000, 12, 100, 'Daily', 71, 0],
    [14, 35000, 12, 100, 'Daily', 29, 4],
    [15, 10000, 10, 100, 'Daily', 5, 0],
    [16, 22000, 10, 100, 'Daily', 93, 0],
    [17, 15000, 10, 75, 'Daily', 75, 0],
    [18, 28000, 12, 20, 'Weekly', 6, 0],
    [20, 12000, 10, 100, 'Daily', 60, 0],
    [21, 16000, 10, 100, 'Daily', 34, 0],
    [23, 45000, 12, 100, 'Daily', 50, 0],
    [24, 10000, 10, 100, 'Daily', 77, 11],
    [26, 20000, 10, 100, 'Daily', 15, 0],
  ] as [number, number, number, number, string, number, number][]
).map(([c, p, r, n, freq, gone, behind], i) => {
  const total = p * (1 + r / 100),
    due = Math.ceil(total / n);
  return {
    id: 'L' + (2001 + i),
    cust: customers[c].id,
    principal: p,
    rate: r,
    n,
    freq,
    total,
    due,
    gone,
    paid: Math.min(total, (gone - behind) * due),
    start: dayAt(-gone * (freq === 'Weekly' ? 7 : 1)),
  };
});

const chits = (
  [
    ['Pongal 1 Lakh', 100000, 20, 8, 3, 1],
    ['Deepavali 50K', 50000, 10, 4, 6, 3],
    ['Gold 2 Lakh', 200000, 20, 12, 11, 2],
    ['Family 1 Lakh', 100000, 25, 3, 17, 0],
  ] as [string, number, number, number, number, number][]
).map(([name, value, size, month, inDays, step], g) => ({
  id: 'CH' + (11 + g),
  name,
  value,
  size,
  month,
  inst: value / size,
  auction: dayAt(inDays),
  dueToday: g === 1,
  members: Array.from({ length: size }, (_, m) => ({
    cust: customers[(m * (g % 2 ? 3 : 1) + g * 4) % 28].id,
    paid: g === 1 ? m < 4 : rnd() < 0.72,
  })),
  auctions: Array.from({ length: month - 1 }, (_, k) => {
    const discount = Math.round((value * (0.32 - k * 0.012)) / 500) * 500;
    return {
      month: k + 1,
      cust: customers[((k * 3 + 2) * (g % 2 ? 3 : 1) + g * 4) % 28].id,
      discount,
      dividend: Math.max(0, (discount - value * 0.05) / size),
    };
  }),
}));

interface Payment {
  at: Date;
  cust: string;
  type: string;
  ref: string;
  amt: number;
  mode: string;
}
interface Due {
  key: string;
  cust: string;
  type: string;
  ref: string;
  due: number;
  got: number;
  member?: number;
}
type Customer = (typeof customers)[number] & { addr?: string; work?: string };
type Loan = (typeof loans)[number];
const log: Payment[] = []; /* every payment: {at, cust, type, ref, amt, mode} */
for (let d = -6; d < 0; d++) {
  loans.forEach((l, i) => {
    if (
      l.paid >= l.total ||
      (l.freq === 'Weekly' && (i + d) % 7) ||
      (l.gone * l.due - l.paid > l.due && rnd() < 0.75) ||
      l.gone < -d
    )
      return;
    log.push({
      at: new Date(+dayAt(d) + i * 11 * 6e4),
      cust: l.cust,
      type: 'Loan',
      ref: l.id,
      amt: l.due,
      mode: rnd() < 0.55 ? 'Cash' : 'UPI',
    });
  });
  chits.forEach((c, g) =>
    c.members.forEach((m, k) => {
      if (m.paid && (k + g) % 18 === d + 6)
        log.push({
          at: new Date(+dayAt(d) + (k * 17 + 40) * 6e4),
          cust: m.cust,
          type: 'Chit',
          ref: c.id,
          amt: c.inst,
          mode: rnd() < 0.4 ? 'Cash' : 'UPI',
        });
    }),
  );
}
/* what has to be collected today */
const dues: Due[] = [];
loans.forEach((l, i) => {
  if (l.paid < l.total && (l.freq === 'Daily' || i % 2))
    dues.push({
      key: l.id,
      cust: l.cust,
      type: 'Loan',
      ref: l.id,
      due: Math.min(l.due, l.total - l.paid),
      got: 0,
    });
});
chits.forEach(
  (c) =>
    c.dueToday &&
    c.members.forEach((m, k) => {
      if (!m.paid)
        dues.push({
          key: c.id + '-' + k,
          cust: m.cust,
          type: 'Chit',
          ref: c.id,
          member: k,
          due: c.inst,
          got: 0,
        });
    }),
);

/* =====================================================================
   B. HELPERS
   ===================================================================== */
const $ = <ElementType extends HTMLElement = any>(s: string, el: ParentNode = document): ElementType =>
  el.querySelector(s) as ElementType;
const $$ = (s: string, el: ParentNode = document): HTMLElement[] =>
  Array.from(el.querySelectorAll<HTMLElement>(s));
const esc = (s: unknown) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );
const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
const short = (n: number) =>
  n >= 1e5 ? '₹' + +(n / 1e5).toFixed(1) + 'L' : n >= 1e3 ? '₹' + +(n / 1e3).toFixed(0) + 'K' : '₹' + n;
const date = (d: Date) =>
  d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
const dm = (d: Date) => d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
const time = (d: Date) => d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
const iso = (d: Date) => new Date(+d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const ic = (n: string | number) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const sum = <Row>(a: Row[], f: (row: Row) => number) => a.reduce((t, x) => t + f(x), 0);
const cust = (id: string): Customer => customers.find((c) => c.id === id)!;
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const plural = (n: number, w: string) => n + ' ' + w + (n === 1 ? '' : 's');
const av = (c: Customer, cls = '') =>
  `<span class="av ${+c.id.slice(1) % 2 ? '' : 'b'} ${cls}" aria-hidden="true">${esc(
    c.name
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase(),
  )}</span>`;
const who = (id: string, sub?: string) => {
  const c = cust(id);
  return `<button class="who" data-act="cust" data-id="${id}">${av(c)}<span><b>${esc(c.name)}</b><small>${sub ?? esc(c.area)}</small></span></button>`;
};
const kpi = (icon: string, label: string, value: string, sub: string, tone = '', n?: number) =>
  `<dl class="kpi ${tone}" style="margin:0"><span class="t">${ic(icon)}</span><dt>${label}</dt><dd class="num" ${n == null ? '' : `data-count="${n}" ${value === String(n) ? 'data-plain' : ''}`}>${value}</dd><p>${sub}</p></dl>`;
const banner = (icon: string, title: string, text: string, act = '') =>
  `<section class="banner"><span class="hang">${ic(icon)}</span><div><h2>${title}</h2><p>${text}</p></div>${act && `<div class="actions">${act}</div>`}</section>`;
const bar = (v: number, cls = '') =>
  `<div class="bar ${cls}" style="--v:${Math.min(100, v)}%"><i></i></div>`;
const badge = (s: string) =>
  `<span class="badge ${({ Active: 'ok', Paid: 'ok', Collected: 'ok', Overdue: 'bad', Pending: 'wait', 'Part paid': 'wait' } as Record<string, string>)[s] || ''}">${s}</span>`;

const left = (l: Loan) => l.total - l.paid;
const late = (l: Loan) => Math.max(0, Math.min(l.total, l.gone * l.due) - l.paid);
const status = (l: Loan) => (left(l) <= 0 ? 'Closed' : late(l) >= l.due * 3 ? 'Overdue' : 'Active');
const dueState = (d: Due) => (d.got >= d.due ? 'Collected' : d.got > 0 ? 'Part paid' : 'Pending');
const today = () => {
  const t = sum(dues, (d) => d.due),
    g = sum(dues, (d) => d.got);
  return { t, g, p: t ? Math.round((g / t) * 100) : 0, wait: dues.filter((d) => d.got < d.due).length };
};

function collect(key: string, amt: number, mode: string, quiet = false) {
  const d = dues.find((x) => x.key === key)!;
  const entry = { at: new Date(), cust: d.cust, type: d.type, ref: d.ref, amt, mode };
  const apply = (s: number) => {
    d.got += s * amt;
    if (d.type === 'Loan') loans.find((l) => l.id === d.ref)!.paid += s * amt;
    else chits.find((c) => c.id === d.ref)!.members[d.member!].paid = d.got >= d.due;
  };
  apply(1);
  log.push(entry);
  if (quiet) return entry;
  refresh();
  toast(`${inr(amt)} collected from ${cust(d.cust).name}`, 'circle-check', () => {
    apply(-1);
    log.splice(log.indexOf(entry), 1);
    refresh();
  });
}
/* a few collections already done this morning */
dues
  .filter((d, i) => i % 5 < 2)
  .forEach((d, i) => {
    collect(d.key, d.due, i % 3 ? 'UPI' : 'Cash', true)!.at = new Date(+dayAt(0) - (60 - i * 6) * 6e4);
  });

/* =====================================================================
   C. TABLE  – sort, search, filters, pages. One function for every table.
   ===================================================================== */
interface Column<Row> {
  k: string;
  t: string;
  r?: number;
  nw?: number;
  xt?: string;
  v?: (row: Row) => number | string;
  h?: (row: Row) => string | number;
  x?: (row: Row) => string | number;
}
export interface TableState {
  tabs?: Array<[string, number?]>;
  size?: number;
  empty?: string;
  hint?: string;
  q: string;
  page: number;
  sort: string | null;
  dir: number;
  tab: string;
  area?: string;
  grid?: boolean;
  hide?: string[];
  cols: Column<any>[];
  all: Column<any>[];
  rows: any[];
}
const T: Record<string, TableState> = {},
  R: Record<string, () => void> = {}; /* T = state of each table, R = how to redraw it */
const st = (id: string): TableState =>
  (T[id] ??= { q: '', page: 0, sort: null, dir: 1, tab: 'All', cols: [], all: [], rows: [] });
function table<Row>(
  id: string,
  cols: Column<Row>[],
  rows: Row[],
  { size = innerWidth < 760 ? 6 : 10, empty = 'Nothing here yet', hint = '' } = {},
) {
  const s = st(id),
    c = cols.find((x) => x.k === s.sort);
  if (c?.v)
    rows = [...rows].sort((a, b) => {
      const x = c.v!(a),
        y = c.v!(b);
      return (x > y ? 1 : x < y ? -1 : 0) * s.dir;
    });
  s.rows = rows;
  s.cols = cols;
  s.all = cols.filter((c, i) => i && c.t);
  Object.assign(s, { size, empty, hint });
  s.page = Math.min(s.page, Math.max(0, Math.ceil(rows.length / size) - 1));
  renderPage();
}
const has = (q: string, ...f: unknown[]) =>
  !q || f.join(' ').toLowerCase().includes(q.toLowerCase().trim());
export const tabColors: Record<string, string> = {
  Active: 'ok',
  Collected: 'ok',
  Overdue: 'bad',
  Pending: 'wait',
  Closed: 'off',
};
const tabs = (id: string, list: Array<[string, number?]>, label: string) =>
  `<div class="tabs" role="tablist" aria-label="${label}">${list.map(([t, n]) => `<button role="tab" data-act="tab" data-id="${id}" data-t="${t}" aria-selected="${st(id).tab === t}" tabindex="${st(id).tab === t ? 0 : -1}">${tabColors[t] && n != null ? `<i class="${tabColors[t]}"></i>` : ''}${t}${n == null ? '' : `<span class="num">${n}</span>`}</button>`).join('')}</div>`;
const searchBox = (id: string, ph: string) =>
  `<div class="search">${ic('search')}<input type="search" data-q="${id}" value="${esc(st(id).q)}" placeholder="${ph}" aria-label="${ph}"></div>`;
const areaBox = (id: string) =>
  `<select class="input" data-area="${id}" aria-label="Area"><option value="">All areas</option>${AREAS.map((a) => `<option ${st(id).area === a ? 'selected' : ''}>${a}</option>`).join('')}</select>`;
const csvBtn = (id: string) =>
  `<button class="btn line" data-act="csv" data-id="${id}">${ic('download')}<span class="d-only">Export</span></button>`;
const viewBtns = (
  id: string,
) => `<div class="pop cols-pop"><button class="btn line" data-act="cols" data-id="${id}" aria-expanded="false" aria-controls="cols-${id}">${ic('columns-3')}Columns</button><div class="menu" id="cols-${id}" hidden></div></div>
  <div class="pills view-sw" role="radiogroup" aria-label="View">${[
    ['', 'Table', 'table-2'],
    ['1', 'Grid', 'layout-grid'],
  ]
    .map(
      ([v, t, i]) =>
        `<label><input type="radio" name="view-${id}" data-view="${id}" value="${v}" ${!!st(id).grid === !!v ? 'checked' : ''}>${ic(i)}${t}</label>`,
    )
    .join('')}</div>`;

let chartMode = 'Monthly',
  chartTable = false;

const owes = (c: Customer) =>
  sum(
    loans.filter((l) => l.cust === c.id),
    left,
  );

const field = (
  n: string,
  label: string,
  html: string,
  { req, hint = '', cls = '' }: { req?: number; hint?: string; cls?: string } = {},
) =>
  `<div class="f ${cls}" data-f="${n}"><label for="f-${n}">${label}${req ? ' <span class="req" aria-hidden="true">*</span>' : ''}</label>${html}<span class="msg" id="m-${n}" data-hint="${esc(hint)}">${hint}</span></div>`;
const inp = (n: string, a = '') =>
  `<input class="input" id="f-${n}" name="${n}" aria-describedby="m-${n}" ${a}>`;

function loanCalc() {
  const f = $('[data-form=loan]');
  if (!f) return;
  const p = +f.amount.value || 0,
    r = +f.rate.value || 0,
    n = Math.max(1, Math.floor(+f.n.value) || 1),
    q = f.freq.value,
    total = p * (1 + r / 100),
    due = Math.ceil(total / n);
  const s = f.start.value ? new Date(f.start.value + 'T10:00') : dayAt(1),
    end = new Date(s);
  q === 'Monthly'
    ? end.setMonth(end.getMonth() + n - 1)
    : end.setDate(end.getDate() + (n - 1) * (q === 'Weekly' ? 7 : 1));
  put(
    '#sumBox',
    `<p style="margin-top:.7rem">${q} instalment</p><div class="big num">${inr(due)}</div><dl class="num"><div><dt>Loan amount</dt><dd>${inr(p)}</dd></div><div><dt>Interest</dt><dd>${inr(total - p)}</dd></div><div><dt>Total to repay</dt><dd>${inr(total)}</dd></div><div><dt>Cash to give</dt><dd>${inr(p - (+f.fee.value || 0))}</dd></div><div><dt>Last instalment</dt><dd>${isNaN(+end) ? '–' : date(end)}</dd></div></dl>`,
  );
  return { p, r, n, q, total, due, s };
}

let group = chits[0].id;
st('chit').tab = 'Members';

/* =====================================================================
   E. POPUPS AND SIDE PANELS
   ===================================================================== */
let dlg: HTMLDialogElement, tipBox: HTMLElement;
function open(cls: string, html: string) {
  dlg.className = cls;
  dlg.innerHTML = html;
  if (!dlg.open) dlg.showModal();
}
const xBtn = `<button type="button" class="icon-btn" data-act="close" aria-label="Close">${ic('x')}</button>`;
const top_ = (icon: string, chip: string, title: string, text = '', red = false) =>
  `<div class="dh ${red ? 'red' : ''}"><i class="grab"></i><span class="hang">${ic(icon)}</span><div><span class="chip">${chip}</span><h2>${title}</h2>${text && `<p>${text}</p>`}</div>${xBtn}</div>`;
let onYes: (() => void) | undefined;
function ask(
  {
    icon,
    chip,
    title,
    text,
    yes,
    no = 'Cancel',
    red,
  }: {
    icon: string;
    chip: string;
    title: string;
    text: string;
    yes: string;
    no?: string;
    red?: boolean;
  },
  fn?: () => void,
) {
  onYes = fn;
  open(
    'modal sm',
    `${top_(icon, chip, title, '', red)}<div class="db"><p>${text}</p></div><div class="df"><button class="btn ghost" data-act="close">${no}</button><button class="btn ${red ? 'red' : 'pri'}" data-act="yes">${yes}</button></div>`,
  );
}
const payList = (p: Payment[]) =>
  p.length
    ? `<ul class="list">${p
        .slice(0, 12)
        .map(
          (x) =>
            `<li><div><b style="font-weight:600">${x.type} ${x.ref}</b><div class="small muted">${date(x.at)}, ${x.mode}</div></div><div class="end num"><b>${inr(x.amt)}</b></div></li>`,
        )
        .join('')}</ul>`
    : `<div class="empty">${ic('inbox')}<b>No payments in the last 7 days</b></div>`;
let panelId: string;
st('panel');
function custPanel(id: string, tab = 'Overview') {
  panelId = id;
  st('panel').tab = tab;
  const c = cust(id),
    ls = loans.filter((l) => l.cust === id),
    gs = chits.filter((g) => g.members.some((m) => m.cust === id)),
    ps = log.filter((p) => p.cust === id).sort((a, b) => +b.at - +a.at);
  open(
    'drawer',
    `${top_('user', c.id, esc(c.name), `${esc(c.area)}, customer since ${date(c.since)}`)}
    ${tabs('panel', [['Overview'], ['Loans', ls.length], ['Payments', ps.length]], 'Customer')}
    <div class="db">${
      tab === 'Overview'
        ? `<dl class="facts"><div><dt>Phone</dt><dd class="num">${esc(c.phone)}</dd></div><div><dt>Area</dt><dd>${esc(c.area)}</dd></div><div><dt>Outstanding</dt><dd class="num">${inr(owes(c))}</dd></div><div><dt>Overdue</dt><dd class="num">${inr(sum(ls, late))}</dd></div></dl>
      <h3 style="margin:1.5rem 0 .3rem">Chit groups</h3>${gs.length ? `<ul class="list">${gs.map((g) => `<li><div><b style="font-weight:600">${esc(g.name)}</b><div class="small muted">${inr(g.inst)} a month</div></div><div class="end">${badge(g.members.find((m) => m.cust === id)?.paid ? 'Paid' : 'Pending')}</div></li>`).join('')}</ul>` : '<p class="muted">Not in any chit group.</p>'}`
        : tab === 'Loans'
          ? ls.length
            ? `<ul class="list">${ls.map((l) => `<li><div style="flex:1"><div style="display:flex;justify-content:space-between;margin-bottom:.5rem"><b style="font-weight:600">${l.id}, ${inr(l.principal)}</b>${badge(status(l))}</div>${bar((l.paid / l.total) * 100, status(l) === 'Overdue' ? 'red' : '')}<div class="small muted num" style="margin-top:.4rem">${inr(l.paid)} of ${inr(l.total)} repaid</div></div></li>`).join('')}</ul>`
            : `<div class="empty">${ic('inbox')}<b>No loans yet</b></div>`
          : payList(ps)
    }</div>
    <div class="df"><button class="btn line" data-act="cust-form" data-id="${id}">${ic('pencil')}Edit</button><button class="btn pri" data-act="loan-for" data-id="${id}">${ic('plus')}New loan</button></div>`,
  );
}
function loanPanel(id: string) {
  const l = loans.find((x) => x.id === id)!,
    c = cust(l.cust),
    d = dues.find((x) => x.key === id && x.got < x.due);
  open(
    'drawer',
    `${top_('hand-coins', status(l), `Loan ${l.id}`, `${esc(c.name)}, ${esc(c.area)}`, status(l) === 'Overdue')}<div class="db">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.6rem"><b class="num" style="font-weight:600">${inr(l.paid)} of ${inr(l.total)} repaid</b>${badge(status(l))}</div>${bar((l.paid / l.total) * 100, status(l) === 'Overdue' ? 'red' : '')}
    <dl class="facts num" style="margin:1.4rem 0">${[
      ['Loan amount', inr(l.principal)],
      ['Interest', l.rate + '% flat'],
      ['Instalment', `${inr(l.due)} ${l.freq.toLowerCase()}`],
      ['Instalments', l.n],
      ['Balance', inr(left(l))],
      ['Overdue', inr(late(l))],
      ['Started', date(l.start)],
    ]
      .map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`)
      .join('')}</dl>
    <h3 style="margin-bottom:.3rem">Payments in the last 7 days</h3>${payList(log.filter((p) => p.ref === id).sort((a, b) => +b.at - +a.at))}</div>
    <div class="df"><button class="btn line" data-act="close">Close</button>${d ? `<button class="btn pri" data-act="collect-ask" data-id="${id}">${ic('wallet')}Collect ${inr(d.due - d.got)}</button>` : ''}</div>`,
  );
}
function collectAsk(key: string) {
  const d = dues.find((x) => x.key === key)!,
    c = cust(d.cust);
  open(
    'modal sm',
    `<form data-form="pay" data-id="${key}" novalidate>${top_('wallet', `${d.type} ${d.ref}`, esc(c.name), `${inr(d.due - d.got)} due today`)}<div class="db">
    <div class="stack">${field('amt', 'Amount received', `<div class="fix"><span>₹</span>${inp('amt', `type="number" inputmode="numeric" min="1" value="${d.due - d.got}"`)}</div>`, { req: 1 })}<div class="f"><span class="lab" id="pm">Paid by</span><div class="pills" role="radiogroup" aria-labelledby="pm"><label><input type="radio" name="mode" value="Cash" checked>${ic('banknote')}Cash</label><label><input type="radio" name="mode" value="UPI">${ic('smartphone')}UPI</label></div></div></div></div>
    <div class="df"><button type="button" class="btn line" data-act="close">Cancel</button><button class="btn pri">Collect</button></div></form>`,
  );
}
function custForm(id?: string) {
  const c: Partial<Customer> = id ? cust(id) : {};
  open(
    'modal',
    `<form data-form="cust" data-id="${id || ''}" novalidate>${top_(id ? 'pencil' : 'user-plus', id || 'New', id ? 'Edit customer' : 'Add customer')}<div class="db"><div class="grid2">
    ${field('name', 'Full name', inp('name', `value="${esc(c.name)}" autocomplete="off"`), { req: 1 })}${field('phone', 'Phone', inp('phone', `type="tel" inputmode="tel" autocomplete="off" value="${esc(c.phone)}"`), { req: 1, hint: '10 digits' })}
    ${field('area', 'Area', `<select class="input" id="f-area" name="area" aria-describedby="m-area"><option value="">Choose an area</option>${AREAS.map((a) => `<option ${a === c.area ? 'selected' : ''}>${a}</option>`).join('')}</select>`, { req: 1 })}${field('work', 'Occupation', inp('work', `value="${esc(c.work)}" placeholder="Shop, tailor, driver…"`))}
    ${field('addr', 'Address', `<textarea class="input" id="f-addr" name="addr" rows="3">${esc(c.addr)}</textarea>`, { cls: 'full' })}</div></div>
    <div class="df"><button type="button" class="btn line" data-act="close">Cancel</button><button class="btn pri">${id ? 'Save changes' : 'Add customer'}</button></div></form>`,
  );
}
function auctionForm() {
  const c = chits.find((x) => x.id === group)!,
    rest = c.members.filter((m) => !c.auctions.some((a) => a.cust === m.cust));
  open(
    'modal sm',
    `<form data-form="auction" novalidate>${top_('gavel', `Month ${c.month} of ${c.size}`, 'Record auction', esc(c.name))}<div class="db stack">
    ${field('win', 'Winner', `<select class="input" id="f-win" name="win" aria-describedby="m-win"><option value="">Choose a member</option>${rest.map((m) => `<option value="${m.cust}">${esc(cust(m.cust).name)}</option>`).join('')}</select>`, { req: 1 })}
    ${field('disc', 'Discount', `<div class="fix"><span>₹</span>${inp('disc', 'type="number" inputmode="numeric"')}</div>`, { req: 1, hint: `Between ${inr(c.value * 0.05)} and ${inr(c.value * 0.4)}` })}</div>
    <div class="df"><button type="button" class="btn line" data-act="close">Cancel</button><button class="btn pri">Save auction</button></div></form>`,
  );
}
/* "New" button: pick what to add */
function newDialog() {
  const t = [
    ['new-loan', 'Loan', 'Give a new loan', 'hand-coins', 1],
    ['cust-form', 'Customer', 'Add a person', 'user-plus'],
    ['collection', 'Collection', "Take today's dues", 'wallet', 1],
    ['auction', 'Chit auction', 'Record a winner', 'gavel'],
  ];
  open(
    'modal sm',
    `${top_('sparkles', '4 choices', 'What do you want to add?')}<div class="db"><div class="tiles">${t.map(([k, a, b, i, link], n) => `<button class="tile-btn" ${link ? `data-act="goto" data-to="${k}"` : `data-act="${k}"`}><span class="t ${n % 2 ? 'navy' : ''}">${ic(i)}</span><span><b>${a}</b><small>${b}</small></span></button>`).join('')}</div></div>`,
  );
}
/* phone: everything that is not in the bottom tabs */
function moreSheet() {
  const t = [
    ['customers', 'Customers', 'users'],
    ['new-loan', 'New loan', 'file-plus'],
    ['chits', 'Chit funds', 'layers'],
    ['settings', 'Settings', 'palette'],
    ['components', 'Components', 'blocks'],
  ];
  open(
    'modal sm',
    `${top_('layout-grid', 'Main branch', 'All screens')}<div class="db"><div class="tiles">${t.map(([k, a, i], n) => `<button class="tile-btn" data-act="goto" data-to="${k}"><span class="t ${n % 2 ? 'navy' : ''}">${ic(i)}</span><b>${a}</b></button>`).join('')}<button class="tile-btn" data-act="theme"><span class="t navy">${ic(isDark() ? 'sun' : 'moon')}</span><b>${isDark() ? 'Light theme' : 'Dark theme'}</b></button></div></div><div class="df"><button class="btn line" data-act="logout">${ic('log-out')}Log out</button></div>`,
  );
}
/* search everything: screens, customers, loans */
let palRows: Array<() => unknown> = [],
  palAt = 0;
function palette() {
  closeMenus();
  open(
    'modal pal',
    `<div class="search">${ic('search')}<input type="search" id="pal" class="input" placeholder="Search screens, customers or loans" aria-label="Search screens, customers or loans" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="palList"></div><div class="db" id="palList" role="listbox"></div>`,
  );
  palDraw('');
  $('#pal').focus();
}
function palDraw(q: string) {
  const sc = SCREENS.filter((x) => has(q, x[1])),
    cs = q
      ? customers.filter((c) => has(q, c.name, c.phone, c.phone.replace(' ', ''), c.id)).slice(0, 5)
      : [],
    ls = q ? loans.filter((l) => has(q, l.id, cust(l.cust).name)).slice(0, 5) : [];
  palRows = [
    ...sc.map((x) => () => navigate(x[0])),
    ...cs.map((c) => () => custPanel(c.id)),
    ...ls.map((l) => () => loanPanel(l.id)),
  ];
  palAt = 0;
  let n = 0;
  const row = (i: string, a: string, b?: string) =>
    `<button class="row" role="option" data-act="pal" data-n="${n}" aria-selected="${n++ === 0}"><span class="t">${ic(i)}</span><span>${a}${b ? `<small>${b}</small>` : ''}</span></button>`;
  put(
    '#palList',
    (sc.length ? '<h3>Screens</h3>' + sc.map((x) => row(x[2], x[1])).join('') : '') +
      (cs.length
        ? '<h3>Customers</h3>' +
          cs.map((c) => row('user', esc(c.name), `${esc(c.phone)}, ${esc(c.area)}`)).join('')
        : '') +
      (ls.length
        ? '<h3>Loans</h3>' +
          ls
            .map((l) =>
              row('hand-coins', 'Loan ' + l.id, `${esc(cust(l.cust).name)}, ${inr(left(l))} balance`),
            )
            .join('')
        : '') ||
      `<div class="empty">${ic('search')}<b>No match found</b><span>Try a name, phone or loan number.</span></div>`,
  );
}
function toast(text: string, icon = 'circle-check', undo?: (() => void) | null, bad = false) {
  const t = document.createElement('div');
  t.className = 'toast' + (bad ? ' bad' : '');
  t.innerHTML = `${ic(icon)}<span>${esc(text)}</span>${undo ? '<button>Undo</button>' : ''}`;
  if (undo)
    $('button', t).onclick = () => {
      undo();
      t.remove();
    };
  const box = $('#toasts');
  while (box.children.length > 2) box.firstChild.remove();
  box.append(t);
  setTimeout(() => t.remove(), undo ? 6000 : 3500);
}

/* =====================================================================
   F. FORM CHECKS
   ===================================================================== */
function check(form: HTMLFormElement, rules: Record<string, (value: string) => string>) {
  let first;
  for (const [n, test] of Object.entries(rules)) {
    const el = form.elements.namedItem(n) as HTMLInputElement,
      err = test(el.value.trim()),
      box = el.closest('.f'),
      msg = box && $('.msg', box);
    if (box) {
      box.classList.toggle('bad', !!err);
      msg.textContent = err || msg.dataset.hint;
    }
    err ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid');
    if (err && !first) first = el;
  }
  first?.focus();
  return !first;
}
const need = (m: string) => (v: string) => (v ? '' : m);
const phone = (v: string) =>
  /^(\+?91)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Enter a 10-digit phone number';
const SUBMIT: Record<string, (form: HTMLFormElement) => void> = {
  pay(f) {
    const d = dues.find((x) => x.key === f.dataset.id)!,
      max = d.due - d.got,
      amt = +f.amt.value,
      inBox = f.closest('dialog');
    const err = !(amt > 0)
      ? 'Enter the amount received'
      : !Number.isInteger(amt)
        ? 'Enter whole rupees'
        : amt > max
          ? `Only ${inr(max)} is due today`
          : '';
    if (err) {
      if (inBox) check(f, { amt: () => err });
      else {
        toast(err, 'triangle-alert', null, true);
        f.amt.focus();
        f.amt.setAttribute('aria-invalid', 'true');
      }
      return;
    }
    const mode = f.mode.value;
    if (inBox) dlg.close();
    collect(d.key, amt, mode);
  },
  cust(f) {
    if (!check(f, { name: need('Enter the customer name'), phone, area: need('Choose an area') }))
      return;
    const v = Object.fromEntries(new FormData(f)) as Record<string, string>,
      p = v.phone.replace(/[\s-]/g, '').slice(-10),
      data = {
        name: v.name.trim(),
        phone: p.slice(0, 5) + ' ' + p.slice(5),
        area: v.area,
        work: v.work,
        addr: v.addr,
      };
    let c = f.dataset.id && cust(f.dataset.id);
    const isNew = !c;
    if (c) Object.assign(c, data);
    else customers.unshift((c = { id: 'C' + (101 + customers.length), since: new Date(), ...data }));
    dlg.close();
    if (page === 'new-loan') {
      const s = $('#f-cust');
      renderPage();
      s.value = c.id;
    } else refresh();
    toast(isNew ? `${c.name} added` : `${c.name} updated`);
  },
  loan(f) {
    if (
      !check(f, {
        cust: need('Choose a customer'),
        amount: (v) => (+v >= 500 ? '' : 'Enter ₹500 or more'),
        rate: (v) => (v !== '' && +v >= 0 && +v <= 60 ? '' : 'Enter 0 to 60'),
        n: (v) => (Number.isInteger(+v) && +v >= 1 && +v <= 400 ? '' : 'Enter 1 to 400'),
        start: need('Choose a date'),
        fee: (v) => (+v >= 0 && +v < +f.amount.value ? '' : 'Enter less than the loan amount'),
        gphone: (v) => (v ? phone(v) : ''),
      })
    )
      return;
    const k = loanCalc()!,
      l = {
        id: 'L' + (2001 + loans.length),
        cust: f.cust.value,
        principal: k.p,
        rate: k.r,
        n: k.n,
        freq: k.q,
        total: k.total,
        due: k.due,
        gone: 0,
        paid: 0,
        start: k.s,
      };
    loans.unshift(l);
    Object.assign(st('loan'), { tab: 'All', q: '', area: '', page: 0, sort: null });
    dirty = false;
    navigate('loans');
    toast(`Loan ${l.id} created for ${cust(l.cust).name}`);
  },
  auction(f) {
    const c = chits.find((x) => x.id === group)!,
      lo = c.value * 0.05,
      hi = c.value * 0.4;
    if (
      !check(f, {
        win: need('Choose the winner'),
        disc: (v) => (+v >= lo && +v <= hi ? '' : `Enter ${inr(lo)} to ${inr(hi)}`),
      })
    )
      return;
    const discount = +f.disc.value;
    c.auctions.push({ month: c.month, cust: f.win.value, discount, dividend: (discount - lo) / c.size });
    c.month = Math.min(c.size, c.month + 1);
    c.auction = new Date(c.auction);
    c.auction.setMonth(c.auction.getMonth() + 1);
    c.members.forEach((m) => (m.paid = false));
    st('chit').tab = 'Auctions';
    dlg.close();
    refresh();
    put('#toasts', '');
    toast('Auction saved');
  },
};

/* bars of the login picture */

/* =====================================================================
   G. LOOK – everything the Settings screen can change
   ===================================================================== */
const LOOK0 = {
  theme: 'light',
  nav: 'side',
  head: 'clear',
  input: 'outline',
  btn: 'grad',
  corner: 'round',
  density: 'comfort',
  splash: 'on',
};
let look: Record<string, string> = { ...LOOK0 };
try {
  const saved = JSON.parse(localStorage.getItem('finplus-look') || '{}');
  for (const key of Object.keys(LOOK0)) {
    if (typeof saved?.[key] === 'string') look[key] = saved[key];
  }
} catch {}
const sysDark = matchMedia('(prefers-color-scheme:dark)'),
  html = document.documentElement;
const isDark = () => look.theme === 'dark' || (look.theme === 'system' && sysDark.matches);
function applyLook(save = false) {
  Object.entries(look).forEach(([k, v]) => (html.dataset[k] = v));
  html.dataset.theme = isDark() ? 'dark' : 'light';
  $$('[data-act=theme] use').forEach((u) => u.setAttribute('href', isDark() ? '#i-sun' : '#i-moon'));
  if (save)
    try {
      localStorage.setItem('finplus-look', JSON.stringify(look));
    } catch {}
  fit();
}
sysDark.addEventListener('change', () => applyLook());

/* =====================================================================
   H. MENU – add or remove screens here
   ===================================================================== */
type MenuItem = {
  to?: string;
  t: string;
  i: string;
  n?: () => number;
  sub?: Array<[string, string, (() => number)?]>;
};
const MENU: Array<[string, MenuItem[]]> = [
  [
    'Daily work',
    [
      { to: 'dashboard', t: 'Dashboard', i: 'layout-dashboard' },
      { to: 'collection', t: 'Daily collection', i: 'wallet', n: () => today().wait },
    ],
  ],
  [
    'Accounts',
    [
      { to: 'customers', t: 'Customers', i: 'users' },
      {
        t: 'Loans',
        i: 'hand-coins',
        sub: [
          ['loans', 'All loans'],
          ['loans/active', 'Active', () => loans.filter((l) => status(l) === 'Active').length],
          ['loans/overdue', 'Overdue', () => loans.filter((l) => status(l) === 'Overdue').length],
          ['loans/closed', 'Closed'],
          ['new-loan', 'New loan'],
        ],
      },
      {
        t: 'Chit funds',
        i: 'layers',
        sub: [
          ['chits', 'Members'],
          ['chits/auctions', 'Auctions'],
          ['chits/details', 'Group details'],
        ],
      },
    ],
  ],
  [
    'Setup',
    [
      { to: 'settings', t: 'Settings', i: 'palette' },
      { to: 'components', t: 'Components', i: 'blocks' },
    ],
  ],
];
const TITLES: Record<string, string> = {
  dashboard: 'Dashboard',
  collection: 'Daily collection',
  customers: 'Customers',
  loans: 'Loans',
  'new-loan': 'New loan',
  chits: 'Chit funds',
  settings: 'Settings',
  components: 'Components',
};
const SCREENS = [
  ['dashboard', 'Dashboard', 'layout-dashboard'],
  ['collection', 'Daily collection', 'wallet'],
  ['customers', 'Customers', 'users'],
  ['loans', 'Loans', 'hand-coins'],
  ['loans/overdue', 'Overdue loans', 'triangle-alert'],
  ['new-loan', 'New loan', 'file-plus'],
  ['chits', 'Chit funds', 'layers'],
  ['chits/auctions', 'Chit auctions', 'gavel'],
  ['settings', 'Settings', 'palette'],
  ['components', 'Components', 'blocks'],
];
const SUBTAB: Record<string, string[]> = {
  loans: ['loan', 'All'],
  chits: ['chit', 'Members'],
}; /* screens whose tab is part of the address */
const PARTS: Record<string, string[]> = {
  dashboard: ['recent'],
  collection: ['due'],
  customers: ['cust'],
  loans: ['loan'],
  chits: ['chit'],
  components: ['demo'],
};
let page = '',
  openSub: string | null = null,
  pickCust: string | null = null,
  dirty = false;
const put = (s: string, h: string | number) => {
  const el = $(s);
  if (el) el.innerHTML = h;
};

type Navigate = (path: string, replace?: boolean) => Promise<boolean>;
export function refreshScreen() {
  renderPage();
}
let activePath: string, renderPage: () => void, navigate: Navigate;
const cur = () => activePath;

const topNav = () => look.nav === 'top' && innerWidth > 759,
  isRail = () => html.classList.contains('rail');

const menuItems = MENU.flatMap(([, items]) => items);

function updateSidebarSelection() {
  const path = cur();
  $$('#nav a').forEach((link) => {
    const selected = link.getAttribute('href') === '#' + path;
    link.classList.toggle('on', selected);
    if (selected) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  $$('#nav .grp').forEach((group) => {
    const button = $('.it', group);
    const submenu = $('.sub', group);
    const expanded = button.dataset.t === openSub;
    const selected = !!$('.on', submenu);
    button.setAttribute('aria-expanded', String(expanded));
    submenu.classList.toggle('open', expanded);
    submenu.inert = !expanded;
    button.classList.toggle('on', selected && (isRail() || topNav() || !expanded));
    button.classList.toggle('in', selected && !isRail() && !topNav() && expanded);
  });
}

function side() {
  if (!$('#nav').firstElementChild) initializeSidebar();
  const t = today();
  for (const item of menuItems) {
    const link = item.to ? $(`#nav a[href="#${item.to}"]`) : null;
    if (item.n && link) {
      const count = item.n();
      const badge = $('.count', link);
      badge.textContent = String(count);
      badge.hidden = !count;
    }
    for (const [path, , count] of item.sub ?? []) {
      if (count) $(`#nav a[href="#${path}"] .num`).textContent = String(count());
    }
  }
  updateSidebarSelection();
  put(
    '#target',
    `<span class="ring num" style="--v:${t.p}%">${t.p}%</span><div><b>Today's target</b><small class="num">${t.g < t.t ? inr(t.t - t.g) + ' left' : 'All collected'}</small></div>`,
  );
  $$('.tabbar a').forEach((a) => {
    const on = a.getAttribute('href') === '#' + page;
    a.classList.toggle('on', on);
    on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });
  $('#moreTab').classList.toggle('on', !['dashboard', 'collection', 'loans'].includes(page));
  put('#tabDue', t.wait);
  $('#tabDue').hidden = !t.wait;
}
function crumb() {
  const h = cur(),
    g = MENU.find(([, it]) => it.some((m) => m.to === h || m.sub?.some((s) => s[0] === h))),
    m = g?.[1].find((m) => m.to === h || m.sub?.some((s) => s[0] === h));
  if (!g || !m) return;
  put(
    '#crumb',
    `${g[0]} / ${m.sub ? m.t + ' / ' : ''}<b>${m.sub ? m.sub.find((s) => s[0] === h)?.[1] : m.t}</b>`,
  );
  $('#title').innerHTML = page === 'dashboard' ? `<small>${greet()}</small>Admin` : TITLES[page];
}
const greet = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};
function draw(still: boolean) {
  const v = $('#view');
  v.classList.toggle('still', !!still);
  renderPage();
  (PARTS[page] || []).forEach((p) => R[p]());
  side();
  loanCalc();
}
const refresh = () => (page === 'new-loan' ? side() : draw(true));

export function activateScreen(path: string, render: () => void) {
  const previousPath = activePath;
  activePath = path;
  renderPage = render;
  const [p, sub] = path.split('/');

  const same = page === p;
  page = p;
  if (SUBTAB[p]) {
    const [id, first] = SUBTAB[p],
      tab = sub ? sub[0].toUpperCase() + sub.slice(1) : first,
      s = st(id);
    if (s.tab !== tab) Object.assign(s, { tab, page: 0, sort: null });
  }
  openSub = topNav()
    ? null
    : MENU.flatMap((g) => g[1]).find((m) => m.sub?.some((s) => s[0] === cur()))?.t || openSub;
  document.title = TITLES[p] + ' – FinPlus';
  closeMenus();
  tipBox.hidden = true;
  if (dlg.open) dlg.close();
  $('.back').classList.toggle('show', !['dashboard', 'collection', 'loans'].includes(p));
  draw(same);
  if (same && previousPath !== path && SUBTAB[p]) animateTabContent(SUBTAB[p][0]);
  crumb();
  if (!same) scrollTo(0, 0);
  if (p === 'new-loan' && pickCust) {
    $('#f-cust').value = pickCust;
    pickCust = null;
  }
  if (!same && !calm())
    $$('[data-count]').forEach((el) => {
      const to = Number(el.dataset.count),
        t0 = performance.now(),
        f = (n: number) => (el.dataset.plain != null ? Math.round(n) : inr(n));
      (function step(t) {
        const k = Math.min(1, Math.max(0, (t - t0) / 850));
        if (!el.isConnected) return;
        el.textContent = String(f(to * (1 - (1 - k) ** 3)));
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    });
}
let tabAnimation: Animation | undefined;
function animateTabContent(id: string) {
  tabAnimation?.cancel();
  const content = $(`#t-${id}`);
  if (content && !calm()) {
    tabAnimation = content.animate(
      [
        { opacity: 0.72, translate: '0 3px' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 155, easing: 'ease-out' },
    );
  }
}
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

/* =====================================================================
   I. LOGIN, SPLASH, LOG OUT
   DEMO = true: any click on Login goes in. Set it to false and fill
   login() with your API call to check the email and password.
   ===================================================================== */
const DEMO = true;
async function login({
  email,
  password,
  remember,
}: {
  email: string;
  password: string;
  remember: boolean;
}) {
  if (DEMO) return new Promise((ok) => setTimeout(ok, 550));
  const res = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, remember }),
  });
  if (!res.ok) throw new Error('Email or password is incorrect');
}
const inside = (v?: boolean) => {
  try {
    if (v == null) return sessionStorage.getItem('finplus-in') === '1';
    v ? sessionStorage.setItem('finplus-in', '1') : sessionStorage.removeItem('finplus-in');
  } catch {
    return false;
  }
};

function enter() {
  inside(true);
  return navigate('dashboard', true);
}

async function submitLogin(f: HTMLFormElement) {
  const say = (t: string, bad = false) => {
      $('#note').textContent = t;
      $('#note').classList.toggle('l-bad', !!bad);
    },
    b = $('#loginBtn');
  if (b.getAttribute('aria-busy') === 'true') return;
  if (!DEMO) {
    const err: Record<string, string> = {
      email: /^\S+@\S+\.\S+$/.test(f.email.value.trim())
        ? ''
        : 'Enter your email, like name@example.com',
      password: f.password.value ? '' : 'Enter your password',
    };
    for (const k in err) {
      $('#' + k + 'Err').textContent = err[k];
      f[k].parentElement.classList.toggle('l-bad', !!err[k]);
    }
    const bad = Object.keys(err).find((k) => err[k]);
    if (bad) return f[bad].focus();
  }
  say('');
  b.setAttribute('aria-busy', 'true');
  $('#loginText').textContent = 'Signing in…';
  try {
    await login({
      email: f.email.value.trim(),
      password: f.password.value,
      remember: f.remember.checked,
    });
    look.splash === 'on' ? await splash(enter) : enter();
  } catch (e) {
    say(e instanceof Error ? e.message : String(e), true);
    b.removeAttribute('aria-busy');
    $('#loginText').textContent = 'Login';
  }
}
/* bars rise -> logo builds -> bars cover the screen -> bars lift off the dashboard */
async function splash(swap?: () => unknown) {
  if (calm()) return swap?.();
  const n = innerWidth < 760 ? 7 : 12,
    el = document.createElement('div');
  el.id = 'splash';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-label', 'Opening FinPlus');
  el.innerHTML = `<div class="back"></div><div class="cols">${'<i></i>'.repeat(n)}</div><div class="mid"><div class="lg"><svg viewBox="0 0 80 80" aria-hidden="true"><rect x="2" y="55" width="13" height="23" rx="2"/><rect x="22" y="47" width="13" height="31" rx="2"/><rect x="42" y="42" width="13" height="36" rx="2"/><rect x="62" y="29" width="13" height="49" rx="2"/><path fill="#7ff0f4" d="${$('#logo path').getAttribute('d')}"/></svg><span>${[...'FinPlus'].map((c, i) => `<span class="${i > 2 ? 'p' : ''}">${c}</span>`).join('')}</span></div><p class="hi">${greet()}, Admin</p><div class="load"><i></i></div></div>`;
  document.body.append(el);
  const E = 'cubic-bezier(.2,.8,.2,1)',
    all: Animation[] = [],
    A = (x: Element, k: Keyframe[], o: KeyframeAnimationOptions) => {
      const a = x.animate(k, { fill: 'both', easing: E, ...o });
      all.push(a);
      return a.finished;
    };
  const cols = $$('.cols i', el),
    high = (i: number) => 0.1 + 0.5 * ((i + 1) / n) ** 1.5;
  el.onclick = () => all.forEach((a) => a.finish());
  A($('.back', el), [{ opacity: 0 }, { opacity: 1 }], { duration: 320 });
  cols.forEach((c, i) =>
    A(
      c,
      [
        { transform: 'scaleY(0)', opacity: 0.5 },
        { transform: `scaleY(${high(i)})`, opacity: 0.5 },
      ],
      { duration: 850, delay: 150 + i * 60 },
    ),
  );
  $$('.lg rect', el).forEach((c, i) =>
    A(c, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], {
      duration: 480,
      delay: 380 + i * 110,
      easing: 'cubic-bezier(.2,1.3,.4,1)',
    }),
  );
  A($('.lg path', el), [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(-10% -10% -10% 0)' }], {
    duration: 620,
    delay: 820,
  });
  $$('.lg span span', el).forEach((c, i) =>
    A(
      c,
      [
        { opacity: 0, transform: 'translateY(.5em)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 460, delay: 900 + i * 55 },
    ),
  );
  A(
    $('.hi', el),
    [
      { opacity: 0, transform: 'translateY(.6rem)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 500, delay: 1350 },
  );
  await A(
    $('.load i', el),
    [{ transform: 'scaleX(0)' }, { transform: 'scaleX(.55)', offset: 0.5 }, { transform: 'scaleX(1)' }],
    { duration: 1750, delay: 500, easing: 'ease-in-out' },
  );
  A(
    $('.mid', el),
    [
      { opacity: 1, transform: 'none' },
      { opacity: 0, transform: 'translateY(-1.5rem)' },
    ],
    { duration: 300, easing: 'ease-in' },
  );
  await Promise.all(
    cols.map((c, i) =>
      A(
        c,
        [
          { transform: `scaleY(${high(i)})`, opacity: 0.5 },
          { transform: 'scaleY(1.01)', opacity: 1 },
        ],
        { duration: 480, delay: i * 26, easing: 'cubic-bezier(.6,0,.25,1)' },
      ),
    ),
  );
  $('.back', el).remove();
  $('.mid', el).remove();
  swap?.();
  await Promise.all(
    cols.map((c, i) =>
      A(c, [{ transform: 'translateY(0)' }, { transform: 'translateY(-101%)' }], {
        duration: 640,
        delay: 60 + i * 38,
        easing: 'cubic-bezier(.7,0,.2,1)',
      }),
    ),
  );
  el.remove();
}

/* =====================================================================
   J. EVENTS
   ===================================================================== */
const closeMenus = () => {
  $$('.menu').forEach((m) => (m.hidden = true));
  $$('.pop [aria-expanded]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
};
const ACT: Record<string, (button: HTMLElement & { dataset: Record<string, string> }) => unknown> = {
  menu(b) {
    const m = $('#' + b.getAttribute('aria-controls')),
      was = m.hidden;
    closeMenus();
    m.hidden = !was;
    b.setAttribute('aria-expanded', was);
  },
  cols(b) {
    const s = st(b.dataset.id),
      m = $('#cols-' + b.dataset.id);
    if (m.hidden)
      m.innerHTML = (s.all || [])
        .map(
          (c) =>
            `<label class="tick"><input type="checkbox" data-col="${c.k}" data-id="${b.dataset.id}" ${s.hide?.includes(c.k) ? '' : 'checked'}>${c.t}</label>`,
        )
        .join('');
    ACT.menu(b);
  },
  side() {
    html.classList.toggle('rail');
    side();
    tipBox.hidden = true;
  },
  sub(b) {
    const m = MENU.flatMap((g) => g[1]).find((x) => x.t === b.dataset.t);
    if (!m?.sub) return;
    if (isRail() && !topNav()) return navigate(m.sub[0][0]);
    openSub = openSub === m.t ? null : m.t;
    updateSidebarSelection();
  },
  find: palette,
  pal: (b) => palPick(+b.dataset.n),
  new: newDialog,
  more: moreSheet,
  goto(b) {
    dlg.close();
    navigate(b.dataset.to);
  },
  back: () => {
    navigate('dashboard');
  },
  theme() {
    look.theme = isDark() ? 'light' : 'dark';
    applyLook(true);
    if (dlg.open && $('.tiles', dlg)) moreSheet();
    if (page === 'settings') draw(true);
  },
  full() {
    document.fullscreenElement
      ? document.exitFullscreen()
      : html.requestFullscreen?.().catch(() => toast('Full screen is blocked here', 'info'));
  },
  'look-reset'() {
    look = { ...LOOK0 };
    applyLook(true);
    draw(true);
    toast('Back to the default look');
  },
  splash: () => splash(),
  yes() {
    const f = onYes;
    dlg.close();
    f?.();
  },
  logout: () => {
    closeMenus();
    ask(
      {
        icon: 'log-out',
        chip: 'Log out',
        title: 'Log out of FinPlus?',
        text: 'You will go back to the login screen.',
        yes: 'Log out',
        no: 'Stay',
      },
      () => {
        dirty = false;
        inside(false);
        navigate('login', true);
      },
    );
  },
  'login-eye'(b) {
    const p = $('#password'),
      show = p.type === 'password';
    p.type = show ? 'text' : 'password';
    b.setAttribute('aria-pressed', String(show));
    b.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  },
  sort(b) {
    const s = st(b.dataset.id),
      k = b.dataset.k;
    s.dir = s.sort === k ? -s.dir : 1;
    s.sort = k;
    s.page = 0;
    R[b.dataset.id]();
    $(`[data-act=sort][data-id=${b.dataset.id}][data-k=${k}]`)?.focus();
  },
  page(b) {
    st(b.dataset.id).page = +b.dataset.p;
    R[b.dataset.id]();
    $(`#t-${b.dataset.id} .pages [aria-current]`)?.focus({ preventScroll: true });
    if (innerWidth < 760) $(`#t-${b.dataset.id}`).scrollIntoView({ block: 'start' });
  },
  tab(b) {
    const id = b.dataset.id;
    const s = st(id);
    if (s.tab === b.dataset.t) return;
    if (SUBTAB[page]?.[0] === id) {
      const tab = b.dataset.t;
      const path = page + (tab === SUBTAB[page][1] ? '' : '/' + tab.toLowerCase());
      return navigate(path, true);
    }
    s.tab = b.dataset.t;
    s.page = 0;
    s.sort = null;
    id === 'panel' ? custPanel(panelId, s.tab) : R[id]();
    $(`[data-act=tab][data-id=${id}][data-t="${s.tab}"]`)?.focus();
    animateTabContent(id);
  },
  chart(b) {
    chartMode = b.dataset.m;
    draw(true);
    $(`[data-m=${chartMode}]`).focus();
  },
  'chart-table'() {
    chartTable = !chartTable;
    draw(true);
    $('[data-act=chart-table]').focus();
  },
  group(b) {
    group = b.dataset.id;
    Object.assign(st('chit'), { page: 0, sort: null });
    $$('.group').forEach((g) => g.setAttribute('aria-pressed', String(g === b)));
    R.chit();
  },
  'chit-pay'(b) {
    const c = chits.find((x) => x.id === group)!,
      k = +b.dataset.m,
      d = dues.find((x) => x.ref === c.id && x.member === k);
    if (d) return collectAsk(d.key);
    const m = c.members[k],
      e = { at: new Date(), cust: m.cust, type: 'Chit', ref: c.id, amt: c.inst, mode: 'Cash' };
    m.paid = true;
    log.push(e);
    refresh();
    toast(`${inr(c.inst)} received from ${cust(m.cust).name}`, 'circle-check', () => {
      m.paid = false;
      log.splice(log.indexOf(e), 1);
      refresh();
    });
  },
  cust: (b) => {
    closeMenus();
    custPanel(b.dataset.id);
  },
  loan: (b) => {
    closeMenus();
    loanPanel(b.dataset.id);
  },
  'cust-form': (b) => {
    closeMenus();
    custForm(b.dataset.id);
  },
  'collect-ask': (b) => collectAsk(b.dataset.id),
  auction: auctionForm,
  'loan-for'(b) {
    pickCust = b.dataset.id;
    dlg.close();
    page === 'new-loan' ? (($('#f-cust').value = pickCust), (pickCust = null)) : navigate('new-loan');
  },
  overdue() {
    Object.assign(st('loan'), { q: '', area: '' });
    navigate('loans/overdue');
  },
  close: () => dlg.close(),
  csv(b) {
    const s = st(b.dataset.id),
      cols = s.cols.filter((c) => c.t || c.xt),
      cell = (x: unknown) => `"${String(x ?? '').replace(/"/g, '""')}"`;
    if (!s.rows.length) return toast('Nothing to export', 'info');
    const text = [
      cols.map((c) => cell(c.t || c.xt)),
      ...s.rows.map((r) => cols.map((c) => cell(c.x ? c.x(r) : c.v ? c.v(r) : ''))),
    ]
      .map((r) => r.join(','))
      .join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv' }));
    a.download = `finplus-${b.dataset.id}-${iso(NOW)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast(`${s.rows.length} rows exported`);
  },
  'demo-toast': () => toast('This is a message'),
  'demo-modal': () =>
    ask({
      icon: 'info',
      chip: 'Confirm',
      title: 'Close this loan?',
      text: 'The loan moves to the Closed tab. You can still see its payments.',
      yes: 'Close loan',
    }),
  'demo-del': () =>
    ask({
      icon: 'trash-2',
      chip: 'Cannot be undone',
      title: 'Delete this customer?',
      text: 'The customer and all their notes will be removed.',
      yes: 'Delete',
      red: true,
    }),
};
const palPick = (n: number) => {
  const f = palRows[n];
  if (!f) return;
  dlg.close();
  f();
};
addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement & { dataset: Record<string, string> }>(
    '[data-act]',
  );
  if (topNav() && openSub && !(e.target as HTMLElement).closest('.grp')) {
    openSub = null;
    updateSidebarSelection();
  }
  if (b) {
    if (b.getAttribute('href') === '#') e.preventDefault();
    return ACT[b.dataset.act](b);
  }
  const go_ = (e.target as HTMLElement).closest('a[href^="#"]');
  if (go_ && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
    e.preventDefault();
    navigate(go_.getAttribute('href')!.slice(1));
  }
  if (e.target === dlg) dlg.close();
  if (!(e.target as HTMLElement).closest('.menu') || (e.target as HTMLElement).closest('.menu a'))
    closeMenus();
});
addEventListener('submit', (e) => {
  if ((e.target as HTMLElement).id === 'loginForm') {
    e.preventDefault();
    return submitLogin(e.target as HTMLFormElement);
  }
  const f = (e.target as HTMLElement).closest<HTMLFormElement>('[data-form]');
  if (f) {
    e.preventDefault();
    SUBMIT[f.dataset.form!](f);
  }
});
addEventListener('reset', () =>
  setTimeout(() => {
    dirty = false;
    $$('.f.bad').forEach((b) => {
      b.classList.remove('bad');
      $('.msg', b).textContent = $('.msg', b).dataset.hint;
    });
    put('#fileName', 'Photo or PDF');
    loanCalc();
  }),
);
addEventListener('input', (e) => {
  const t = e.target as HTMLInputElement;
  if (t.closest('#loginForm')) {
    const w = t.closest('.l-field');
    if (w) {
      w.classList.remove('l-bad');
      $('#' + t.id + 'Err').textContent = '';
    }
    return;
  }
  if (t.id === 'pal') return palDraw(t.value.trim());
  if (t.dataset.look) {
    look[t.dataset.look] = t.type === 'checkbox' ? (t.checked ? 'on' : 'off') : t.value;
    openSub = null;
    applyLook(true);
    return side();
  }
  if (t.dataset.view) {
    st(t.dataset.view).grid = !!t.value;
    return R[t.dataset.view]();
  }
  if (t.dataset.col) {
    const s = st(t.dataset.id!);
    s.hide = (s.hide || []).filter((k) => k !== t.dataset.col);
    if (!t.checked) s.hide.push(t.dataset.col);
    return R[t.dataset.id!]();
  }
  if (t.dataset.q) {
    const s = st(t.dataset.q);
    s.q = t.value;
    s.page = 0;
    R[t.dataset.q]();
  }
  if (t.dataset.area) {
    const s = st(t.dataset.area);
    s.area = t.value;
    s.page = 0;
    R[t.dataset.area]();
  }
  if (t.closest('[data-form=loan]')) {
    dirty = true;
    loanCalc();
  }
  const f = t.closest<HTMLElement>('.f.bad');
  if (f && f.dataset.f) {
    f.classList.remove('bad');
    $('.msg', f).textContent = $('.msg', f).dataset.hint;
    t.removeAttribute('aria-invalid');
  }
  if ('file' in t.dataset)
    $('#fileName').textContent =
      Array.from(t.files ?? [])
        .map((x) => x.name)
        .join(', ') || 'Photo or PDF';
});
addEventListener('keydown', (e) => {
  if (!$('#app')) return;
  if (e.key === '/' && !dlg.open && !(e.target as HTMLElement).closest?.('input,select,textarea')) {
    e.preventDefault();
    return palette();
  }
  if ((e.target as HTMLElement).id === 'pal') {
    if (e.key === 'Enter') {
      e.preventDefault();
      return palPick(palAt);
    }
    if (/^Arrow(Up|Down)$/.test(e.key) && palRows.length) {
      e.preventDefault();
      palAt = (palAt + (e.key === 'ArrowDown' ? 1 : -1) + palRows.length) % palRows.length;
      $$('.pal .row').forEach((r, i) => {
        r.setAttribute('aria-selected', String(i === palAt));
        if (i === palAt) r.scrollIntoView({ block: 'nearest' });
      });
    }
    return;
  }
  if (e.key === 'Escape') {
    closeMenus();
    tipBox.hidden = true;
    if (topNav() && openSub) {
      openSub = null;
      updateSidebarSelection();
    }
  }
  const t = (e.target as HTMLElement).closest<HTMLElement>('[role=tab]');
  if (t && /^Arrow(Left|Right)$/.test(e.key)) {
    const l = $$('[role=tab]', t.parentElement!),
      n = l[(l.indexOf(t) + (e.key === 'ArrowRight' ? 1 : -1) + l.length) % l.length];
    e.preventDefault();
    n.click();
  }
});
addEventListener('beforeunload', (e) => {
  if (dirty) e.preventDefault();
});
/* tooltips */

function tip(e: Event) {
  const t = (e.target as HTMLElement).closest<HTMLElement>('[data-tip]'),
    txt = t?.dataset.tip,
    nav = t?.closest('.nav');
  if (!t || (nav && (!isRail() || topNav()))) return (tipBox.hidden = true);
  tipBox.textContent = txt ?? '';
  tipBox.hidden = false;
  (dlg.open ? dlg : document.body).append(tipBox);
  const r = t.getBoundingClientRect(),
    w = tipBox.offsetWidth,
    h = tipBox.offsetHeight;
  tipBox.style.left =
    Math.max(8, Math.min(innerWidth - w - 8, nav ? r.right + 10 : r.left + r.width / 2 - w / 2)) + 'px';
  tipBox.style.top =
    (nav ? r.top + r.height / 2 - h / 2 : r.top - h - 8 < 4 ? r.bottom + 8 : r.top - h - 8) + 'px';
}
addEventListener('pointerover', tip);
addEventListener('focusin', tip);
addEventListener('scroll', () => (tipBox.hidden = true), true);

/* full sidebar on wide screens, icons only on medium, bottom tabs on phones */
const wide = matchMedia('(min-width:1101px)'),
  phone_ = matchMedia('(max-width:759px)');
function fit() {
  html.classList.toggle('rail', !wide.matches && !phone_.matches && look.nav !== 'top');
}
[wide, phone_].forEach((m) =>
  m.addEventListener('change', () => {
    fit();
    if (page && $('#app')) {
      side();
      (PARTS[page] || []).forEach((p) => R[p]());
    }
  }),
);

function initializeSidebar() {
  put(
    '#nav',
    MENU.map(
      ([heading, items]) =>
        `<h2>${heading}</h2>` +
        items
          .map((item) => {
            const icon = `<span class="tile">${ic(item.i)}</span><span>${item.t}</span>`;
            if (!item.sub) {
              return `<a class="it" href="#${item.to}" data-tip="${item.t}">${icon}${item.n ? '<span class="count num"></span>' : ''}</a>`;
            }
            return `<div class="grp"><button class="it" data-act="sub" data-t="${item.t}" aria-expanded="false" data-tip="${item.t}">${icon}<span class="car">${ic('chevron-down')}</span></button>
        <div class="sub" inert><div>${item.sub
          .map(
            ([path, label, count]) =>
              `<a href="#${path}">${label}${count ? '<span class="num"></span>' : ''}</a>`,
          )
          .join('')}</div></div></div>`;
          })
          .join(''),
    ).join(''),
  );
}

export function initializeShell() {
  $('#hi').textContent = greet();
  (function notes() {
    const od = loans.filter((l) => status(l) === 'Overdue').sort((a, b) => late(b) - late(a)),
      a = [...chits].sort((x, y) => +x.auction - +y.auction)[0];
    $('#notes').innerHTML =
      `<h3>Notifications</h3><a href="#chits/auctions">${ic('gavel')}<span>${a.name} auction<small>${date(a.auction)}, month ${a.month}</small></span></a>` +
      od
        .slice(0, 3)
        .map(
          (l) =>
            `<button data-act="loan" data-id="${l.id}">${ic('triangle-alert')}<span>${cust(l.cust).name} is overdue<small>${inr(late(l))} on loan ${l.id}</small></span></button>`,
        )
        .join('');
  })();

  applyLook();
}

export function initializeApplication(navigateTo: Navigate) {
  navigate = navigateTo;
  dlg = $('#dlg');
  tipBox = $('#tip');
  dlg.addEventListener('close', () => {
    document.body.append(tipBox);
    tipBox.hidden = true;
  });
  applyLook();
}
export function activateLogin() {
  page = '';
  openSub = null;
  if (dlg.open) dlg.close();
  document.title = 'FinPlus – Login';
  scrollTo(0, 0);
}
export function confirmLeaveLoan(): boolean | Promise<boolean> {
  if (!dirty) return true;
  return new Promise<boolean>((resolve) => {
    ask(
      {
        icon: 'log-out',
        chip: 'Unsaved changes',
        title: 'Leave without saving?',
        text: 'The loan details you typed will be lost.',
        yes: 'Leave page',
        no: 'Keep editing',
        red: true,
      },
      () => {
        dirty = false;
        resolve(true);
      },
    );
    dlg.addEventListener('close', () => resolve(false), { once: true });
  });
}

export {
  $$,
  AREAS,
  DAY,
  NOW,
  R,
  areaBox,
  badge,
  banner,
  bar,
  chartMode,
  chartTable,
  chits,
  csvBtn,
  cust,
  customers,
  date,
  dayAt,
  dm,
  dueState,
  dues,
  esc,
  field,
  group,
  has,
  ic,
  inp,
  inr,
  inside,
  iso,
  kpi,
  late,
  left,
  loans,
  log,
  look,
  open,
  owes,
  plural,
  put,
  sameDay,
  searchBox,
  short,
  st,
  status,
  sum,
  table,
  tabs,
  time,
  today,
  viewBtns,
  who,
};

export const alternateAvatar = (id: string) => +id.slice(1) % 2 === 0;
export const customerInitials = (id: string) =>
  cust(id)
    .name.split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2);
