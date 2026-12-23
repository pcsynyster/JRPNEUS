const ROUTES = [
  ["painel", "Painel", "home"],
  ["os", "Ordens", "os"],
  ["agenda", "Agenda", "cal"],
  ["clientes", "Clientes", "users"],
  ["estoque", "Estoque", "tire"],
  ["financeiro", "Financeiro", "money"],
  ["servicos", "Serviços", "wrench"],
  ["config", "Ajustes", "cog"]
];
const BOTTOM = ["painel", "os", "agenda", "clientes", "financeiro"];

const App = {
  init() {
    Store.load();
    this.nav();
    const h = location.hash.replace("#", "");
    if (Views[h]) UIState.route = h;
    this.render();
    $("#btn-eye").onclick = () => this.eye();
    $("#btn-quick").onclick = () => { const q = Views[UIState.route].quick; if (q) q.fn(); };
    if (localStorage.getItem("jr_hide") === "1") document.body.classList.add("hide-val");
    this.eyeIcon();
    setTimeout(() => {
      $("#splash").classList.add("out");
      $("#app").classList.remove("hidden");
    }, 1700);
    window.addEventListener("hashchange", () => { const r = location.hash.replace("#", ""); if (Views[r] && r !== UIState.route) this.go(r); });
  },

  nav() {
    const D = Store.data;
    const abertas = D.os.filter(o => o.status !== "paga").length;
    const html = (list, withTag) => list.map(([k, l, i]) => `<button class="nav-i ${UIState.route === k ? "on" : ""}" data-r="${k}">${ic(i)}<span>${l}</span>${withTag && k === "os" && abertas ? `<span class="tag">${abertas}</span>` : ""}</button>`).join("");
    $("#nav").innerHTML = html(ROUTES, true);
    $("#bnav").innerHTML = html(ROUTES.filter(r => BOTTOM.includes(r[0])), false) + `<button class="nav-i ${["estoque", "servicos", "config"].includes(UIState.route) ? "on" : ""}" data-r="__more">${ic("more")}<span>Mais</span></button>`;
    $$("[data-r]").forEach(b => b.onclick = () => b.dataset.r === "__more" ? this.more() : this.go(b.dataset.r));
  },

  more() {
    const box = Modal.open({
      title: "Mais opções",
      body: ["estoque", "servicos", "config"].map(k => { const r = ROUTES.find(x => x[0] === k); return `<button class="nav-i" style="padding:16px 8px" data-m="${k}">${ic(r[2])}<span>${r[1]}</span></button>`; }).join("")
    });
    $$("[data-m]", box).forEach(b => b.onclick = () => { Modal.close(); this.go(b.dataset.m); });
  },

  go(r) {
    UIState.route = r;
    history.replaceState(null, "", "#" + r);
    this.nav();
    this.render();
    window.scrollTo(0, 0);
  },

  render() {
    const V = Views[UIState.route];
    $("#title").textContent = V.title;
    $("#subtitle").textContent = typeof V.sub === "function" ? V.sub() : "";
    const q = $("#btn-quick");
    q.classList.toggle("hidden", !V.quick);
    if (V.quick) q.innerHTML = `${ic("plus")}<span class="btn-label">${V.quick.label}</span>`;
    V.render($("#view"));
    this.nav();
  },

  eye() {
    const on = document.body.classList.toggle("hide-val");
    localStorage.setItem("jr_hide", on ? "1" : "0");
    this.eyeIcon();
  },
  eyeIcon() { $("#btn-eye").innerHTML = ic(document.body.classList.contains("hide-val") ? "eyeoff" : "eye"); }
};

document.addEventListener("DOMContentLoaded", () => App.init());
document.addEventListener("keydown", e => { if (e.key === "Escape") Modal.close(); });
