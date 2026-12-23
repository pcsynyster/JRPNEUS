const ICON = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  os: '<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c2 .7 3.2 2.4 3.5 5.2"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v.01M18 14.5v.01"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0 5 5L21 12.6 12.6 21a2.1 2.1 0 0 1-3-3L18 9.6zM14.7 6.3 11 10"/>',
  tire: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.2"/><path d="M12 3v5.8M12 15.2V21M3 12h5.8M15.2 12H21"/>',
  cog: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.5 6.5A17 17 0 0 0 2 12s3.6 7 10 7a9.700 9.700 0 0 0 4-.9M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  wa: '<path d="M3 21l1.6-5A8.500 8.500 0 1 1 8 19.400z"/><path d="M9 9.500c0 3 2.500 5.500 5.500 5.500l1.300-1.300-2-1-.9.900a3.500 3.500 0 0 1-1.700-1.700l.9-.9-1-2z"/>',
  pdf: '<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 13h4M10 17h4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  edit: '<path d="M4 20h4L19 9a2.800 2.800 0 0 0-4-4L4 16z"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.01"/>',
  car: '<path d="M5 16V11l2-5h10l2 5v5M3 16h18v3H3zM7 16v-1M17 16v-1"/><circle cx="7.500" cy="13" r=".8"/><circle cx="16.500" cy="13" r=".8"/>',
  trend: '<path d="m3 17 6-6 4 4 8-9"/><path d="M15 6h6v6"/>',
  bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 21h4"/>',
  download: '<path d="M12 4v11m-5-4 5 5 5-5M5 20h14"/>',
  more: '<circle cx="5" cy="12" r="1.200"/><circle cx="12" cy="12" r="1.200"/><circle cx="19" cy="12" r="1.200"/>'
};
const ic = (n, cls = "") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[n] || ""}</svg>`;

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = n => `<span class="money">${brl(n)}</span>`;
const plateTag = p => p ? `<span class="plate">${esc(p)}</span>` : "";

let toastT;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("on");
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove("on"), 2600);
}

const Modal = {
  stack: [],
  open({ title, body, footer = "", wide = false, onMount }) {
    const ov = $("#overlay");
    ov.classList.remove("hidden");
    const box = document.createElement("div");
    box.className = "modal" + (wide ? " wide" : "");
    box.innerHTML = `<div class="modal-h"><h2>${title}</h2><button class="icon-btn" data-close>${ic("x")}</button></div><div class="modal-b">${body}</div>${footer ? `<div class="modal-f">${footer}</div>` : ""}`;
    ov.innerHTML = "";
    ov.appendChild(box);
    box.addEventListener("click", e => { if (e.target.closest("[data-close]")) Modal.close(); });
    ov.onclick = e => { if (e.target === ov) Modal.close(); };
    if (onMount) onMount(box);
    return box;
  },
  close() {
    const ov = $("#overlay");
    ov.classList.add("hidden");
    ov.innerHTML = "";
  }
};

function confirmBox(msg, onYes, label = "Excluir") {
  Modal.open({
    title: "Confirmar",
    body: `<p>${msg}</p>`,
    footer: `<button class="btn" data-close>Cancelar</button><button class="btn danger" id="cf-yes">${label}</button>`,
    onMount: b => $("#cf-yes", b).onclick = () => { Modal.close(); onYes(); }
  });
}

function field(label, name, val = "", opts = {}) {
  const { type = "text", full = false, options, ph = "", attrs = "", rows } = opts;
  let inp;
  if (options) inp = `<select name="${name}" ${attrs}>${options.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(v) === String(val) ? "selected" : ""}>${esc(l)}</option>`; }).join("")}</select>`;
  else if (rows) inp = `<textarea name="${name}" rows="${rows}" placeholder="${esc(ph)}" ${attrs}>${esc(val)}</textarea>`;
  else inp = `<input name="${name}" type="${type}" value="${esc(val)}" placeholder="${esc(ph)}" ${attrs}>`;
  return `<div class="fld ${full ? "full" : ""}"><label>${label}</label>${inp}</div>`;
}

const formData = box => {
  const o = {};
  $$("[name]", box).forEach(el => { o[el.name] = el.value; });
  return o;
};

const num = v => { const n = parseFloat(String(v).replace(",", ".")); return isNaN(n) ? 0 : n; };

function waLink(tel, msg) {
  let d = onlyDigits(tel);
  if (d.length <= 11) d = "55" + d;
  return `https://wa.me/${d}?text=${encodeURIComponent(msg)}`;
}
function openWA(tel, msg) { window.open(waLink(tel, msg), "_blank"); }

function svgBars(data, { h = 210 } = {}) {
  const w = 640, padL = 46, padB = 28, padT = 10;
  const max = Math.max(1, ...data.flatMap(d => [d.a, d.b])) * 1.1;
  const ch = h - padB - padT, cw = w - padL - 6;
  const gw = cw / data.length;
  const bw = Math.min(26, gw / 3);
  const ticks = 4;
  let g = "";
  for (let i = 0; i <= ticks; i++) {
    const y = padT + ch - ch * i / ticks;
    const v = max * i / ticks;
    g += `<line x1="${padL}" x2="${w}" y1="${y}" y2="${y}" stroke="#26262a"/><text x="${padL - 8}" y="${y + 4}" text-anchor="end">${v >= 1000 ? Math.round(v / 1000) + "k" : Math.round(v)}</text>`;
  }
  data.forEach((d, i) => {
    const x = padL + gw * i + gw / 2;
    const ha = ch * d.a / max, hb = ch * d.b / max;
    g += `<rect x="${x - bw - 2}" y="${padT + ch - ha}" width="${bw}" height="${ha}" rx="5" fill="url(#gr)"/>`;
    g += `<rect x="${x + 2}" y="${padT + ch - hb}" width="${bw}" height="${hb}" rx="5" fill="#3a3a41"/>`;
    g += `<text x="${x}" y="${h - 8}" text-anchor="middle">${d.l}</text>`;
  });
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" width="100%"><defs><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff2b36"/><stop offset="1" stop-color="#a30912"/></linearGradient></defs>${g}</svg>`;
}

function svgDonut(parts) {
  const total = parts.reduce((t, p) => t + p.v, 0) || 1;
  const r = 62, c = 2 * Math.PI * r;
  let off = 0, segs = "";
  parts.forEach(p => {
    const len = c * p.v / total;
    segs += `<circle r="${r}" cx="80" cy="80" fill="none" stroke="${p.c}" stroke-width="22" stroke-dasharray="${len - 2} ${c - len + 2}" stroke-dashoffset="${-off}" transform="rotate(-90 80 80)"/>`;
    off += len;
  });
  return `<svg class="chart" viewBox="0 0 160 160" width="160" height="160">${segs}</svg>`;
}

function emptyState(msg, icon = "box") {
  return `<div class="empty">${ic(icon)}<div>${msg}</div></div>`;
}

function download(name, content, type = "application/json") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const OS_STATUS = { orcamento: "Orçamento", andamento: "Em andamento", concluida: "Concluída", paga: "Paga" };
const osBadge = s => `<span class="badge b-${s}">${OS_STATUS[s]}</span>`;
const osNum = o => String(o.num).padStart(4, "0");

const Views = {};
const UIState = { route: "painel", fin: { mk: todayISO().slice(0, 7), tab: "todos" }, os: { q: "", st: "todos" }, agenda: { mk: todayISO().slice(0, 7), sel: todayISO() }, cli: { q: "", tab: "clientes" }, est: { q: "" } };
const rerender = () => App.render();
const shiftMonth = (mk, n) => { const [y, m] = mk.split("-").map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
