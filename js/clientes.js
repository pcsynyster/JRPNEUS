const Retornos = {
  lista() {
    const D = Store.data, C = ctx(), hoje = todayISO();
    const out = [];
    D.veiculos.forEach(v => {
      D.servicos.filter(s => s.retorno > 0).forEach(s => {
        const osv = D.os.filter(o => o.veiculoId === v.id && o.status === "paga" && o.itens.some(i => i.refId === s.id)).sort((a, b) => b.data.localeCompare(a.data));
        if (!osv.length) return;
        const due = addDays(osv[0].data, s.retorno);
        const dias = diffDays(due, hoje);
        if (dias > 15 || dias < -90) return;
        if (D.agenda.some(a => a.veiculoId === v.id && a.servicoId === s.id && a.data >= hoje && a.status !== "cancelado")) return;
        out.push({ cliente: C.cliente(v.clienteId), veiculo: v, servico: s, ultima: osv[0].data, due, dias });
      });
    });
    return out.sort((a, b) => a.dias - b.dias);
  },

  msg(r) {
    const E = Store.data.empresa;
    return `Olá, ${r.cliente.nome.split(" ")[0]}! Aqui é da ${E.nome}. Já faz um tempo desde o último serviço de "${r.servico.nome.toLowerCase()}" do seu ${r.veiculo.modelo}. Que tal agendar um horário? É só responder aqui!`;
  }
};

const Cli = {
  total(cid) { return Store.data.os.filter(o => o.clienteId === cid && o.status === "paga").reduce((t, o) => t + osTotal(o), 0); },
  ultima(cid) { const l = Store.data.os.filter(o => o.clienteId === cid).sort((a, b) => b.data.localeCompare(a.data)); return l[0]?.data; },

  edit(c) {
    const box = Modal.open({
      title: c ? "Editar cliente" : "Novo cliente",
      body: `<div class="form">${field("Nome", "nome", c?.nome || "", { full: true })}${field("Telefone (WhatsApp)", "tel", c?.tel || "", { ph: "84 9...." })}${field("Observações", "obs", c?.obs || "", { rows: 2 })}</div>`,
      footer: `<button class="btn" data-close>Cancelar</button><button class="btn primary" id="cl-ok">Salvar</button>`
    });
    $("#cl-ok", box).onclick = () => {
      const f = formData(box);
      if (!f.nome.trim()) return toast("Informe o nome");
      if (c) Object.assign(c, { nome: f.nome.trim(), tel: f.tel.trim(), obs: f.obs });
      else Store.data.clientes.push({ id: uid(), nome: f.nome.trim(), tel: f.tel.trim(), obs: f.obs });
      Store.save(); Modal.close(); toast("Cliente salvo"); rerender();
    };
  },

  veiculo(cid, v) {
    const box = Modal.open({
      title: v ? "Editar veículo" : "Novo veículo",
      body: `<div class="form">${field("Modelo", "modelo", v?.modelo || "", { ph: "Ex: Chevrolet Onix" })}${field("Placa", "placa", v?.placa || "", { attrs: 'style="text-transform:uppercase"' })}${field("Cor", "cor", v?.cor || "")}${field("Ano", "ano", v?.ano || "", { type: "number" })}</div>`,
      footer: `<button class="btn" data-close>Cancelar</button><button class="btn primary" id="vc-ok">Salvar</button>`
    });
    $("#vc-ok", box).onclick = () => {
      const f = formData(box);
      if (!f.modelo.trim()) return toast("Informe o modelo");
      const o = { modelo: f.modelo.trim(), placa: f.placa.trim().toUpperCase(), cor: f.cor, ano: f.ano };
      if (v) Object.assign(v, o); else Store.data.veiculos.push({ id: uid(), clienteId: cid, ...o });
      Store.save(); Modal.close(); toast("Veículo salvo"); rerender(); Cli.ficha(ctx().cliente(cid));
    };
  },

  ficha(c) {
    const D = Store.data;
    const vs = D.veiculos.filter(v => v.clienteId === c.id);
    const hist = D.os.filter(o => o.clienteId === c.id).sort((a, b) => b.num - a.num).slice(0, 8);
    const box = Modal.open({
      title: esc(c.nome),
      wide: true,
      body: `<div class="grid g3" style="margin-bottom:18px">
          <div class="card stat" style="padding:14px"><div class="lb">Total gasto</div><div class="vl" style="font-size:20px">${money(Cli.total(c.id))}</div></div>
          <div class="card stat" style="padding:14px"><div class="lb">Visitas</div><div class="vl" style="font-size:20px">${D.os.filter(o => o.clienteId === c.id).length}</div></div>
          <div class="card stat" style="padding:14px"><div class="lb">Última visita</div><div class="vl" style="font-size:20px">${Cli.ultima(c.id) ? dateBR(Cli.ultima(c.id)) : "-"}</div></div></div>
        <div class="row" style="margin-bottom:6px"><b>Contato</b><span class="sub">${esc(c.tel || "sem telefone")}</span></div>
        ${c.obs ? `<p class="sub">${esc(c.obs)}</p>` : ""}
        <div class="sect" style="margin:16px 0 10px"><span>Veículos</span><button class="btn sm" id="vc-add">${ic("plus")}Adicionar</button></div>
        ${vs.map(v => `<div class="list-i"><div class="avatar">${ic("car")}</div><div class="grow"><div class="t">${esc(v.modelo)}</div><div class="sub">${esc([v.cor, v.ano].filter(Boolean).join(" · "))}</div></div>${plateTag(v.placa)}<button class="icon-btn" style="width:34px;height:34px" data-ve="${v.id}">${ic("edit")}</button></div>`).join("") || emptyState("Sem veículos", "car")}
        <div class="sect" style="margin:16px 0 10px"><span>Histórico</span></div>
        ${hist.map(o => `<div class="list-i" style="cursor:pointer" data-os="${o.id}"><div class="grow"><div class="t">OS ${osNum(o)} · ${dateBR(o.data)}</div><div class="sub">${esc(o.itens.map(i => i.desc).join(", ").slice(0, 70))}</div></div><span class="money">${brl(osTotal(o))}</span>${osBadge(o.status)}</div>`).join("") || emptyState("Nenhuma ordem ainda", "os")}`,
      footer: `<button class="btn danger sm" id="cl-del">${ic("trash")}</button><button class="btn" id="cl-edit">${ic("edit")}Editar</button>
        <button class="btn green" id="cl-wa">${ic("wa")}WhatsApp</button><button class="btn primary" id="cl-os">${ic("plus")}Nova OS</button>`
    });
    $("#vc-add", box).onclick = () => { Modal.close(); Cli.veiculo(c.id); };
    $$("[data-ve]", box).forEach(b => b.onclick = () => { Modal.close(); Cli.veiculo(c.id, ctx().veiculo(b.dataset.ve)); });
    $$("[data-os]", box).forEach(b => b.onclick = () => OS.view(ctx().os(b.dataset.os)));
    $("#cl-edit", box).onclick = () => { Modal.close(); Cli.edit(c); };
    $("#cl-wa", box).onclick = () => openWA(c.tel, `Olá, ${c.nome.split(" ")[0]}! Aqui é da ${D.empresa.nome}.`);
    $("#cl-os", box).onclick = () => { Modal.close(); OS.edit(null, { clienteId: c.id }); };
    $("#cl-del", box).onclick = () => confirmBox(`Excluir ${esc(c.nome)}? As ordens de serviço antigas continuam no histórico financeiro.`, () => {
      D.clientes = D.clientes.filter(x => x.id !== c.id);
      D.veiculos = D.veiculos.filter(v => v.clienteId !== c.id);
      Store.save(); toast("Cliente excluído"); rerender();
    });
  }
};

Views.clientes = {
  title: "Clientes",
  sub: () => `${Store.data.clientes.length} clientes · ${Store.data.veiculos.length} veículos`,
  quick: { label: "Novo cliente", fn: () => Cli.edit() },
  render(el) {
    const st = UIState.cli, D = Store.data;
    const ret = Retornos.lista();
    const q = st.q.toLowerCase();
    el.innerHTML = `
      <div class="tabs"><button class="tab ${st.tab === "clientes" ? "on" : ""}" data-t="clientes">Clientes</button><button class="tab ${st.tab === "retornos" ? "on" : ""}" data-t="retornos">Retornos${ret.length ? ` (${ret.length})` : ""}</button></div>
      <div id="cl-body"></div>`;
    $$(".tab", el).forEach(b => b.onclick = () => { st.tab = b.dataset.t; rerender(); });
    const body = $("#cl-body", el);
    if (st.tab === "retornos") {
      body.innerHTML = `<div class="note" style="margin-bottom:16px">Clientes que já passaram do prazo de voltar (ou estão perto) para alinhamento, balanceamento, rodízio e fluido do câmbio. Um toque no WhatsApp traz o cliente de volta.</div>
        <div class="tbl-wrap"><table><thead><tr><th>Cliente</th><th class="hide-m">Veículo</th><th class="hide-m">Serviço</th><th class="hide-m">Último</th><th>Retorno</th><th></th></tr></thead><tbody>
        ${ret.slice(0, 60).map((r, i) => `<tr><td><b>${esc(r.cliente.nome)}</b><div class="sub show-m">${esc(r.servico.nome)}</div><div class="sub show-m">${esc(r.veiculo.modelo)} ${esc(r.veiculo.placa)}</div></td><td class="hide-m">${esc(r.veiculo.modelo)} ${plateTag(r.veiculo.placa)}</td><td class="hide-m">${esc(r.servico.nome)}</td><td class="hide-m">${dateBR(r.ultima)}</td>
          <td><span class="badge ${r.dias < 0 ? "b-baixo" : "b-agendado"}">${r.dias < 0 ? `Atrasado ${-r.dias}d` : r.dias === 0 ? "Hoje" : `em ${r.dias}d`}</span></td>
          <td class="r"><button class="btn sm green" data-i="${i}">${ic("wa")}<span class="btn-label" style="display:inline">Avisar</span></button></td></tr>`).join("") || `<tr><td colspan="6">${emptyState("Nenhum retorno pendente", "bell")}</td></tr>`}
        </tbody></table></div>`;
      $$("[data-i]", body).forEach(b => b.onclick = () => { const r = ret[+b.dataset.i]; openWA(r.cliente.tel, Retornos.msg(r)); });
      return;
    }
    const lista = D.clientes.filter(c => !q || `${c.nome} ${c.tel} ${D.veiculos.filter(v => v.clienteId === c.id).map(v => v.placa + v.modelo).join(" ")}`.toLowerCase().includes(q))
      .sort((a, b) => a.nome.localeCompare(b.nome));
    body.innerHTML = `<div class="toolbar"><div class="search">${ic("search")}<input id="q" placeholder="Buscar nome, telefone ou placa" value="${esc(st.q)}"></div></div>
      <div class="tbl-wrap"><table><thead><tr><th>Cliente</th><th>Veículos</th><th class="hide-m">Última visita</th><th class="r">Total gasto</th></tr></thead><tbody>
      ${lista.map(c => `<tr class="click" data-id="${c.id}"><td><div class="row"><div class="avatar">${initials(c.nome)}</div><div><b>${esc(c.nome)}</b><div class="sub">${esc(c.tel || "")}</div></div></div></td>
        <td>${D.veiculos.filter(v => v.clienteId === c.id).map(v => `<div style="margin:2px 0">${plateTag(v.placa)} <span class="sub">${esc(v.modelo)}</span></div>`).join("")}</td>
        <td class="hide-m">${Cli.ultima(c.id) ? dateBR(Cli.ultima(c.id)) : "-"}</td><td class="r">${money(Cli.total(c.id))}</td></tr>`).join("") || `<tr><td colspan="4">${emptyState("Nenhum cliente encontrado", "users")}</td></tr>`}
      </tbody></table></div>`;
    $("#q", body).oninput = e => { st.q = e.target.value; const p = e.target.selectionStart; rerender(); const n = $("#q"); n.focus(); n.setSelectionRange(p, p); };
    $$("tbody tr.click", body).forEach(r => r.onclick = () => Cli.ficha(ctx().cliente(r.dataset.id)));
  }
};
