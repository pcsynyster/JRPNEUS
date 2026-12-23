const Agenda = {
  edit(a, preset = {}) {
    const D = Store.data;
    const isNew = !a;
    const clientes = D.clientes.slice().sort((x, y) => x.nome.localeCompare(y.nome));
    const veicOpts = cid => [...D.veiculos.filter(v => v.clienteId === cid).map(v => [v.id, `${v.modelo} - ${v.placa}`]), ["__new", "+ Novo veículo"]];
    const cid0 = a?.clienteId || "";
    const box = Modal.open({
      title: isNew ? "Novo agendamento" : "Editar agendamento",
      body: `<div class="form">
        ${field("Data", "data", a?.data || preset.data || todayISO(), { type: "date" })}
        ${field("Horário", "hora", a?.hora || "09:00", { type: "time" })}
        ${field("Cliente", "cliente", cid0, { options: [["", "Selecione..."], ...clientes.map(c => [c.id, c.nome]), ["__new", "+ Novo cliente"]] })}
        ${field("Veículo", "veiculo", a?.veiculoId || "", { options: cid0 ? veicOpts(cid0) : [["", "Selecione o cliente"]] })}
        <div class="fld full hidden" id="blk-cli"><div class="form">${field("Nome do cliente", "n_nome")}${field("Telefone (WhatsApp)", "n_tel")}</div></div>
        <div class="fld full hidden" id="blk-vei"><div class="form">${field("Modelo", "n_modelo")}${field("Placa", "n_placa")}</div></div>
        ${field("Serviço", "servico", a?.servicoId || "", { full: true, options: [["", "Selecione..."], ...D.servicos.map(s => [s.id, `${s.nome} - ${brl(s.preco)}`])] })}
        ${field("Observação", "obs", a?.obs || "", { full: true, ph: "Opcional" })}
      </div>`,
      footer: `${a ? '<button class="btn danger sm" id="ag-del">' + ic("trash") + "</button>" : ""}<button class="btn" data-close>Cancelar</button><button class="btn primary" id="ag-ok">Salvar</button>`
    });
    const sel = n => $(`[name="${n}"]`, box);
    const syncV = () => $("#blk-vei", box).classList.toggle("hidden", sel("veiculo").value !== "__new");
    sel("cliente").onchange = () => {
      const cv = sel("cliente").value;
      $("#blk-cli", box).classList.toggle("hidden", cv !== "__new");
      sel("veiculo").innerHTML = cv === "__new" ? `<option value="__new">+ Novo veículo</option>` : cv ? veicOpts(cv).map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("") : `<option value="">Selecione o cliente</option>`;
      syncV();
    };
    sel("veiculo").onchange = syncV;
    if (a) sel("veiculo").value = a.veiculoId;
    $("#ag-ok", box).onclick = () => {
      const f = formData(box);
      let cid = f.cliente, vid = f.veiculo;
      if (!cid) return toast("Selecione o cliente");
      if (!f.servico) return toast("Selecione o serviço");
      if (cid === "__new") {
        if (!f.n_nome.trim()) return toast("Informe o nome do cliente");
        cid = uid(); D.clientes.push({ id: cid, nome: f.n_nome.trim(), tel: f.n_tel.trim(), obs: "" });
      }
      if (vid === "__new" || !vid) {
        if (!f.n_modelo.trim()) return toast("Informe o veículo");
        vid = uid(); D.veiculos.push({ id: vid, clienteId: cid, modelo: f.n_modelo.trim(), placa: f.n_placa.trim().toUpperCase(), cor: "", ano: "" });
      }
      const sv = ctx().servico(f.servico);
      const o = { data: f.data, hora: f.hora, clienteId: cid, veiculoId: vid, servicoId: sv.id, desc: sv.nome, obs: f.obs };
      if (a) Object.assign(a, o); else D.agenda.push({ id: uid(), status: "agendado", ...o });
      UIState.agenda.sel = f.data; UIState.agenda.mk = monthKey(f.data);
      Store.save(); Modal.close(); toast("Agendamento salvo"); rerender();
    };
    if (a) $("#ag-del", box).onclick = () => confirmBox("Excluir este agendamento?", () => { D.agenda = D.agenda.filter(x => x.id !== a.id); Store.save(); toast("Agendamento excluído"); rerender(); });
  },

  lembrete(a) {
    const C = ctx(), c = C.cliente(a.clienteId) || {}, v = C.veiculo(a.veiculoId) || {};
    const E = Store.data.empresa;
    const d = parseISO(a.data).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    return `Olá, ${(c.nome || "").split(" ")[0]}! Passando para lembrar do seu horário na ${E.nome}: ${a.desc}, ${d} às ${a.hora}${v.modelo ? " (" + v.modelo + ")" : ""}. Posso confirmar?`;
  },

  gerarOS(a) {
    const s = ctx().servico(a.servicoId);
    const itens = s ? [{ tipo: "servico", refId: s.id, desc: s.nome, qtd: 1, valor: s.preco, custo: 0 }] : [];
    OS.edit(null, { clienteId: a.clienteId, veiculoId: a.veiculoId, itens });
  }
};

Views.agenda = {
  title: "Agenda",
  sub: () => "Agendamentos da oficina",
  quick: { label: "Agendar", fn: () => Agenda.edit(null, { data: UIState.agenda.sel }) },
  render(el) {
    const st = UIState.agenda, D = Store.data, C = ctx();
    const [y, m] = st.mk.split("-").map(Number);
    const first = new Date(y, m - 1, 1);
    const start = new Date(y, m - 1, 1 - first.getDay());
    const hoje = todayISO();
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      const k = iso(d);
      const evs = D.agenda.filter(a => a.data === k && a.status !== "cancelado").sort((a, b) => a.hora.localeCompare(b.hora));
      cells.push({ d, k, evs, out: d.getMonth() !== m - 1 });
    }
    const dia = D.agenda.filter(a => a.data === st.sel).sort((a, b) => a.hora.localeCompare(b.hora));
    el.innerHTML = `
      <div class="grid g-main">
        <div>
          <div class="cal-h"><h3 class="cap">${monthLabel(st.mk)}</h3><div class="cal-nav"><button class="icon-btn" id="c-prev">${ic("left")}</button><button class="btn" id="c-today">Hoje</button><button class="icon-btn" id="c-next">${ic("chev")}</button></div></div>
          <div class="cal">${["dom", "seg", "ter", "qua", "qui", "sex", "sáb"].map(n => `<div class="dw">${n}</div>`).join("")}
          ${cells.map(c => `<button class="d ${c.out ? "out" : ""} ${c.k === hoje ? "today" : ""} ${c.k === st.sel ? "sel" : ""}" data-k="${c.k}"><span class="n">${c.d.getDate()}</span>
            ${c.evs.slice(0, 2).map(e => `<span class="ev">${e.hora} ${esc((C.cliente(e.clienteId) || {}).nome?.split(" ")[0] || "")}</span>`).join("")}
            ${c.evs.length > 2 ? `<span class="more">+${c.evs.length - 2} mais</span>` : ""}${c.evs.length ? '<span class="dot"></span>' : ""}</button>`).join("")}</div>
        </div>
        <div class="card" style="align-self:start"><h3 class="cap">${parseISO(st.sel).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}<button class="btn sm primary" id="ag-new">${ic("plus")}Agendar</button></h3>
          ${dia.length ? dia.map(a => { const c = C.cliente(a.clienteId) || {}, v = C.veiculo(a.veiculoId) || {};
            return `<div class="list-i" style="align-items:flex-start"><div class="avatar" style="width:52px;border-radius:12px;font-size:13px">${a.hora}</div><div class="grow"><div class="t">${esc(c.nome)}</div><div class="sub">${esc(a.desc)}</div><div class="sub">${esc(v.modelo || "")} ${plateTag(v.placa)}</div>
            <div class="row" style="margin-top:9px;gap:6px;flex-wrap:wrap"><span class="badge b-${a.status}">${{ agendado: "Agendado", chegou: "No pátio", concluido: "Concluído", cancelado: "Cancelado" }[a.status]}</span>
            ${a.status === "agendado" ? `<button class="btn sm" data-a="chegou" data-id="${a.id}">Chegou</button>` : ""}
            ${a.status === "chegou" ? `<button class="btn sm primary" data-a="os" data-id="${a.id}">Gerar OS</button>` : ""}
            ${a.status === "agendado" || a.status === "chegou" ? `<button class="btn sm green" data-a="wa" data-id="${a.id}">${ic("wa")}Lembrar</button>` : ""}
            <button class="btn sm" data-a="edit" data-id="${a.id}">${ic("edit")}</button></div></div></div>`; }).join("") : emptyState("Nenhum agendamento neste dia", "cal")}
        </div>
      </div>`;
    $("#c-prev", el).onclick = () => { st.mk = shiftMonth(st.mk, -1); rerender(); };
    $("#c-next", el).onclick = () => { st.mk = shiftMonth(st.mk, 1); rerender(); };
    $("#c-today", el).onclick = () => { st.mk = hoje.slice(0, 7); st.sel = hoje; rerender(); };
    $("#ag-new", el).onclick = () => Agenda.edit(null, { data: st.sel });
    $$(".cal .d", el).forEach(b => b.onclick = () => { st.sel = b.dataset.k; rerender(); });
    $$("[data-a]", el).forEach(b => b.onclick = () => {
      const a = D.agenda.find(x => x.id === b.dataset.id);
      if (b.dataset.a === "chegou") { a.status = "chegou"; Store.save(); toast("Cliente marcado como no pátio"); rerender(); }
      else if (b.dataset.a === "os") { a.status = "concluido"; Store.save(); Agenda.gerarOS(a); }
      else if (b.dataset.a === "wa") openWA((C.cliente(a.clienteId) || {}).tel, Agenda.lembrete(a));
      else Agenda.edit(a);
    });
  }
};
