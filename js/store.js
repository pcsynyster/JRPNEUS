const KEY = "jrpneus_gestao_v1";

const Store = {
  data: null,

  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) this.data = JSON.parse(raw);
    } catch (e) {}
    if (!this.data) {
      this.data = seedData();
      this.save();
    }
  },

  save() {
    try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) {}
  },

  reset() {
    this.data = seedData();
    this.save();
  },

  clear() {
    this.data = emptyData();
    this.save();
  }
};

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const pad = n => String(n).padStart(2, "0");
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayISO = () => iso(new Date());
const parseISO = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate() + n); return iso(d); };
const diffDays = (a, b) => Math.round((parseISO(a) - parseISO(b)) / 864e5);
const monthKey = s => s.slice(0, 7);
const brl = n => (Number(n) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const dateBR = s => s ? s.split("-").reverse().join("/") : "";
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const MES3 = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const monthLabel = k => { const [y, m] = k.split("-").map(Number); return `${MESES[m - 1]} de ${y}`; };
const onlyDigits = s => (s || "").replace(/\D/g, "");
const initials = n => (n || "?").split(" ").filter(Boolean).slice(0, 2).map(p => p[0]).join("").toUpperCase();

function emptyData() {
  return {
    empresa: { nome: "JR Pneus Auto Service", whats: "84987896815", insta: "@jrpneus2", endereco: "", dono: "Júnior" },
    clientes: [], veiculos: [], servicos: [], produtos: [], os: [], agenda: [], lancamentos: [],
    seq: { os: 1 }
  };
}

function ctx() {
  const D = Store.data;
  return {
    cliente: id => D.clientes.find(c => c.id === id),
    veiculo: id => D.veiculos.find(v => v.id === id),
    servico: id => D.servicos.find(s => s.id === id),
    produto: id => D.produtos.find(p => p.id === id),
    os: id => D.os.find(o => o.id === id)
  };
}

function osSubtotal(o) { return o.itens.reduce((t, i) => t + i.qtd * i.valor, 0); }
function osTotal(o) { return Math.max(0, osSubtotal(o) - (Number(o.desconto) || 0)); }
function osCusto(o) { return o.itens.reduce((t, i) => t + i.qtd * (i.custo || 0), 0); }

function osPay(o, forma) {
  const D = Store.data;
  o.status = "paga";
  o.pagamento = forma || o.pagamento || "Pix";
  o.pagoEm = todayISO();
  if (!o.estoqueBaixado) {
    o.itens.forEach(i => {
      if (i.tipo === "produto") {
        const p = D.produtos.find(x => x.id === i.refId);
        if (p) p.qtd = Math.max(0, p.qtd - i.qtd);
      }
    });
    o.estoqueBaixado = true;
  }
  D.lancamentos = D.lancamentos.filter(l => l.osId !== o.id);
  const temProd = o.itens.some(i => i.tipo === "produto");
  D.lancamentos.push({
    id: uid(), tipo: "entrada", desc: `OS ${String(o.num).padStart(4, "0")}`, valor: osTotal(o),
    data: o.pagoEm, cat: temProd ? "Pneus e peças" : "Serviços", forma: o.pagamento, osId: o.id
  });
}

function osReopen(o) {
  const D = Store.data;
  if (o.estoqueBaixado) {
    o.itens.forEach(i => {
      if (i.tipo === "produto") {
        const p = D.produtos.find(x => x.id === i.refId);
        if (p) p.qtd += i.qtd;
      }
    });
    o.estoqueBaixado = false;
  }
  D.lancamentos = D.lancamentos.filter(l => l.osId !== o.id);
  o.status = "concluida";
  o.pagoEm = null;
}

function rng(seed) {
  let a = seed;
  return () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function seedData() {
  const R = rng(20261223);
  const pick = a => a[Math.floor(R() * a.length)];
  const D = emptyData();

  D.servicos = [
    { id: "s1", nome: "Alinhamento 3D", cat: "Suspensão", preco: 90, retorno: 180 },
    { id: "s2", nome: "Balanceamento (por roda)", cat: "Rodas", preco: 25, retorno: 120 },
    { id: "s3", nome: "Troca do fluido do câmbio automático", cat: "Câmbio", preco: 280, retorno: 365 },
    { id: "s4", nome: "Montagem de pneu (por pneu)", cat: "Rodas", preco: 20, retorno: 0 },
    { id: "s5", nome: "Rodízio de pneus", cat: "Rodas", preco: 60, retorno: 90 },
    { id: "s6", nome: "Vulcanização / remendo", cat: "Rodas", preco: 35, retorno: 0 },
    { id: "s7", nome: "Calibragem com nitrogênio", cat: "Rodas", preco: 12, retorno: 0 },
    { id: "s8", nome: "Troca de óleo do motor (mão de obra)", cat: "Mecânica", preco: 50, retorno: 180 },
    { id: "s9", nome: "Revisão de freios", cat: "Mecânica", preco: 120, retorno: 180 },
    { id: "s10", nome: "Mecânica em geral (hora técnica)", cat: "Mecânica", preco: 100, retorno: 0 }
  ];

  D.produtos = [
    { id: "p1", nome: "Pirelli Cinturato P1", marca: "Pirelli", medida: "175/70 R14", custo: 292, preco: 389, qtd: 9, min: 4 },
    { id: "p2", nome: "Dunlop SP Touring R1", marca: "Dunlop", medida: "185/65 R15", custo: 318, preco: 419, qtd: 6, min: 4 },
    { id: "p3", nome: "Michelin Primacy 4", marca: "Michelin", medida: "205/55 R16", custo: 612, preco: 799, qtd: 3, min: 4 },
    { id: "p4", nome: "Speedmax SM-100", marca: "Speedmax", medida: "175/65 R14", custo: 214, preco: 289, qtd: 12, min: 6 },
    { id: "p5", nome: "Magnum MR-1", marca: "Magnum", medida: "195/55 R15", custo: 268, preco: 359, qtd: 7, min: 4 },
    { id: "p6", nome: "West Lake SA37", marca: "West Lake", medida: "205/60 R16", custo: 301, preco: 399, qtd: 2, min: 4 },
    { id: "p7", nome: "XBRI Ecology", marca: "XBRI", medida: "185/60 R15", custo: 247, preco: 329, qtd: 10, min: 4 },
    { id: "p8", nome: "Pirelli Scorpion Verde", marca: "Pirelli", medida: "265/65 R17", custo: 890, preco: 1149, qtd: 4, min: 2 },
    { id: "p9", nome: "Fluido ATF Valvoline MaxLife (litro)", marca: "Valvoline", medida: "1 L", custo: 54, preco: 82, qtd: 38, min: 16 },
    { id: "p10", nome: "Válvula de pneu (jogo)", marca: "Genérica", medida: "4 un", custo: 6, preco: 15, qtd: 40, min: 10 },
    { id: "p11", nome: "Peso de balanceamento (cartela)", marca: "Genérica", medida: "cartela", custo: 9, preco: 20, qtd: 5, min: 6 }
  ];

  const nomes = ["Marcos Vinícius", "Ana Paula Souza", "Carlos Eduardo", "Fernanda Lima", "Roberto Alves", "Juliana Costa", "Paulo Henrique", "Mariana Dantas", "Rafael Oliveira", "Camila Ferreira", "Anderson Silva", "Patrícia Gomes", "Diego Fernandes", "Luciana Barbosa", "Thiago Medeiros", "Aline Rocha", "Gustavo Pereira", "Beatriz Nunes"];
  const carros = [["Onix", "Chevrolet"], ["HB20", "Hyundai"], ["Gol", "Volkswagen"], ["Corolla", "Toyota"], ["Civic", "Honda"], ["Creta", "Hyundai"], ["Polo", "Volkswagen"], ["Argo", "Fiat"], ["Compass", "Jeep"], ["Strada", "Fiat"], ["Hilux", "Toyota"], ["Kwid", "Renault"], ["T-Cross", "Volkswagen"], ["Cruze", "Chevrolet"]];
  const letras = "ABCDEFGHJKLMNOPQRSTUVWXYZ";
  const placa = () => letras[Math.floor(R() * 25)] + letras[Math.floor(R() * 25)] + letras[Math.floor(R() * 25)] + Math.floor(R() * 10) + letras[Math.floor(R() * 25)] + Math.floor(R() * 10) + Math.floor(R() * 10);
  const cores = ["Prata", "Preto", "Branco", "Cinza", "Vermelho", "Azul"];

  nomes.forEach((n, i) => {
    const c = { id: "c" + i, nome: n, tel: "84 98" + String(8100 + i * 37).padStart(4, "0") + "-" + String(1000 + i * 113).slice(-4), obs: "" };
    D.clientes.push(c);
    const nv = R() < 0.25 ? 2 : 1;
    for (let k = 0; k < nv; k++) {
      const [mod, mar] = pick(carros);
      D.veiculos.push({ id: `v${i}_${k}`, clienteId: c.id, placa: placa(), modelo: `${mar} ${mod}`, cor: pick(cores), ano: 2014 + Math.floor(R() * 11) });
    }
  });

  const hoje = todayISO();
  const pneusPorMedida = D.produtos.filter(p => ["p1","p2","p3","p4","p5","p6","p7","p8"].includes(p.id));
  let num = 1;
  const inicio = -178;
  const dias = [];
  for (let d = inicio; d <= 0; d++) dias.push(d);

  dias.forEach(d => {
    const data = addDays(hoje, d);
    const dow = parseISO(data).getDay();
    if (dow === 0) return;
    const nDia = dow === 6 ? 1 + Math.floor(R() * 2) : 1 + Math.floor(R() * 3);
    for (let k = 0; k < nDia; k++) {
      const cli = pick(D.clientes);
      const vs = D.veiculos.filter(v => v.clienteId === cli.id);
      const veic = pick(vs);
      const itens = [];
      const tipo = R();
      const addS = (id, q = 1) => { const s = D.servicos.find(x => x.id === id); itens.push({ tipo: "servico", refId: s.id, desc: s.nome, qtd: q, valor: s.preco, custo: 0 }); };
      const addP = (p, q) => itens.push({ tipo: "produto", refId: p.id, desc: `${p.nome} ${p.medida}`, qtd: q, valor: p.preco, custo: p.custo });
      if (tipo < 0.3) { addS("s1"); addS("s2", 4); }
      else if (tipo < 0.5) { const p = pick(pneusPorMedida); const q = pick([1, 2, 4]); addP(p, q); addS("s4", q); addS("s2", q); }
      else if (tipo < 0.62) { addS("s3"); const f = D.produtos.find(x => x.id === "p9"); addP(f, 7); }
      else if (tipo < 0.72) { addS("s5"); addS("s2", 4); }
      else if (tipo < 0.8) { addS("s6"); }
      else if (tipo < 0.88) { addS("s9"); addS("s8"); }
      else if (tipo < 0.94) { addS("s1"); }
      else { addS("s7"); addS("s10", 1 + Math.floor(R() * 3)); }
      const o = {
        id: uid(), num: num++, clienteId: cli.id, veiculoId: veic.id, data, status: "paga", itens,
        desconto: R() < 0.12 ? pick([10, 20, 30]) : 0, pagamento: pick(["Pix", "Pix", "Cartão", "Dinheiro", "Cartão"]),
        km: 20000 + Math.floor(R() * 110000), obs: "", pagoEm: data, estoqueBaixado: true
      };
      D.os.push(o);
      D.lancamentos.push({
        id: uid(), tipo: "entrada", desc: `OS ${String(o.num).padStart(4, "0")}`, valor: osTotal(o), data,
        cat: itens.some(i => i.tipo === "produto") ? "Pneus e peças" : "Serviços", forma: o.pagamento, osId: o.id
      });
    }
  });

  const ult = D.os[D.os.length - 1];
  const mk = (dOff, cli, itens, status) => {
    const vs = D.veiculos.filter(v => v.clienteId === cli.id);
    const o = { id: uid(), num: num++, clienteId: cli.id, veiculoId: vs[0].id, data: addDays(hoje, dOff), status, itens, desconto: 0, pagamento: "", km: 48000 + Math.floor(R() * 40000), obs: "", pagoEm: null, estoqueBaixado: false };
    D.os.push(o);
    return o;
  };
  const S = id => { const s = D.servicos.find(x => x.id === id); return { tipo: "servico", refId: s.id, desc: s.nome, qtd: 1, valor: s.preco, custo: 0 }; };
  const P = (id, q) => { const p = D.produtos.find(x => x.id === id); return { tipo: "produto", refId: p.id, desc: `${p.nome} ${p.medida}`, qtd: q, valor: p.preco, custo: p.custo }; };
  const sq = (id, q) => ({ ...S(id), qtd: q });
  mk(0, D.clientes[0], [S("s3"), P("p9", 7)], "andamento");
  mk(0, D.clientes[3], [S("s1"), sq("s2", 4)], "andamento");
  mk(0, D.clientes[6], [P("p2", 4), sq("s4", 4), sq("s2", 4)], "concluida");
  mk(-1, D.clientes[9], [S("s9"), S("s8")], "concluida");
  mk(0, D.clientes[12], [P("p3", 2), sq("s4", 2), sq("s2", 2), S("s1")], "orcamento");
  D.seq.os = num;

  const fixos = [
    ["Aluguel do galpão", 2800, "Fixas"], ["Energia elétrica", 640, "Fixas"], ["Água", 120, "Fixas"],
    ["Internet", 150, "Fixas"], ["Ajudante / mão de obra", 2200, "Pessoal"]
  ];
  for (let m = 0; m <= 5; m++) {
    const base = parseISO(hoje); base.setMonth(base.getMonth() - m);
    const y = base.getFullYear(), mo = base.getMonth();
    fixos.forEach(([desc, valor, cat], idx) => {
      const dia = [5, 10, 12, 15, 5][idx];
      const dt = iso(new Date(y, mo, dia));
      if (dt <= hoje) D.lancamentos.push({ id: uid(), tipo: "saida", desc, valor, data: dt, cat, forma: "Pix" });
    });
    const dc = iso(new Date(y, mo, 8)), dc2 = iso(new Date(y, mo, 20));
    if (dc <= hoje) D.lancamentos.push({ id: uid(), tipo: "saida", desc: "Compra de pneus - D&D Distribuidora", valor: 3200 + Math.round(R() * 1800), data: dc, cat: "Compra de estoque", forma: "Boleto" });
    if (dc2 <= hoje) D.lancamentos.push({ id: uid(), tipo: "saida", desc: "Fluido ATF - Valvoline", valor: 780 + Math.round(R() * 300), data: dc2, cat: "Compra de estoque", forma: "Pix" });
    const dm = iso(new Date(y, mo, 18));
    if (dm <= hoje) D.lancamentos.push({ id: uid(), tipo: "saida", desc: "Manutenção do alinhador e compressor", valor: 180 + Math.round(R() * 220), data: dm, cat: "Manutenção", forma: "Pix" });
  }

  const nomeC = i => D.clientes[i];
  const ag = (dOff, hora, cli, sv, st) => {
    const c = nomeC(cli); const v = D.veiculos.find(x => x.clienteId === c.id);
    D.agenda.push({ id: uid(), data: addDays(hoje, dOff), hora, clienteId: c.id, veiculoId: v.id, servicoId: sv, desc: D.servicos.find(s => s.id === sv).nome, status: st });
  };
  ag(0, "08:30", 1, "s1", "concluido");
  ag(0, "10:00", 4, "s3", "chegou");
  ag(0, "14:00", 7, "s5", "agendado");
  ag(0, "16:00", 10, "s9", "agendado");
  ag(1, "08:00", 2, "s1", "agendado");
  ag(1, "09:30", 13, "s3", "agendado");
  ag(1, "15:00", 5, "s2", "agendado");
  ag(2, "10:00", 8, "s8", "agendado");
  ag(3, "08:30", 11, "s1", "agendado");
  ag(3, "11:00", 14, "s5", "agendado");
  ag(5, "09:00", 16, "s3", "agendado");
  ag(7, "14:30", 15, "s9", "agendado");

  return D;
}
