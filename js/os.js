const OS = {
  msg(o, tipo) {
    const C = ctx(), c = C.cliente(o.clienteId) || {}, v = C.veiculo(o.veiculoId) || {};
    const E = Store.data.empresa;
    const nome = (c.nome || "").split(" ")[0];
    const car = `${v.modelo || "veículo"}${v.placa ? " (" + v.placa + ")" : ""}`;
    const linhas = o.itens.map(i => `- ${i.desc}${i.qtd > 1 ? " x" + i.qtd : ""}: ${brl(i.qtd * i.valor)}`).join("\n");
    if (tipo === "pronto") return `Olá, ${nome}! Seu ${car} já está pronto na ${E.nome}. Valor total: ${brl(osTotal(o))}. Pode vir buscar quando quiser!`;
    if (tipo === "recibo") return `Olá, ${nome}! Pagamento da OS ${osNum(o)} recebido (${brl(osTotal(o))}). Obrigado pela preferência! ${E.nome} ${E.insta}`;
    return `Olá, ${nome}! Segue o orçamento nº ${osNum(o)} da ${E.nome} para o seu ${car}:\n\n${linhas}${o.desconto ? `\nDesconto: -${brl(o.desconto)}` : ""}\n\n*Total: ${brl(osTotal(o))}*\n\nQualquer dúvida é só chamar!`;
  },

  edit(o, preset = {}) {
    const D = Store.data;
    const isNew = !o;
    let itens = o ? JSON.parse(JSON.stringify(o.itens)) : (preset.itens || []);
    const cliId = o?.clienteId || preset.clienteId || "";
    const clientes = D.clientes.slice().sort((a, b) => a.nome.localeCompare(b.nome));
    const veicOpts = cid => {
      const vs = D.veiculos.filter(v => v.clienteId === cid);
      return [...vs.map(v => [v.id, `${v.modelo} - ${v.placa}`]), ["__new", "+ Novo veículo"]];
    };
    const box = Modal.open({
      title: isNew ? "Nova ordem de serviço" : `Editar OS ${osNum(o)}`,
      wide: true,
      body: `<div class="form">
        ${field("Cliente", "cliente", cliId, { options: [["", "Selecione..."], ...clientes.map(c => [c.id, c.nome]), ["__new", "+ Novo cliente"]] })}
        ${field("Veículo", "veiculo", o?.veiculoId || preset.veiculoId || "", { options: cliId ? veicOpts(cliId) : [["", "Selecione o cliente"]] })}
        <div class="fld full hidden" id="blk-cli"><div class="form">${field("Nome do cliente", "n_nome")}${field("Telefone (WhatsApp)", "n_tel", "", { ph: "84 9...." })}</div></div>
        <div class="fld full hidden" id="blk-vei"><div class="form">${field("Modelo", "n_modelo", "", { ph: "Ex: Onix" })}${field("Placa", "n_placa", "", { ph: "ABC1D23", attrs: 'style="text-transform:uppercase"' })}</div></div>
        ${field("Data", "data", o?.data || todayISO(), { type: "date" })}
        ${field("KM do veículo", "km", o?.km || "", { type: "number" })}
        <div class="sect"><span>Serviços e produtos</span></div>
        <div class="fld full"><select id="add-item"></select></div>
        <div class="fld full"><div class="items" id="items"></div>
          <div class="totals"><div><span>Subtotal</span><span id="t-sub"></span></div><div><span>Desconto (R$)</span><input id="t-desc" type="number" min="0" step="0.01" value="${o?.desconto || 0}"></div><div class="big"><span>Total</span><span id="t-tot"></span></div></div></div>
        ${field("Observações", "obs", o?.obs || "", { full: true, rows: 2, ph: "O que foi feito, recomendações, garantia..." })}
      </div>`,
      footer: `<button class="btn" data-close>Cancelar</button><button class="btn primary" id="os-ok">${isNew ? "Criar OS" : "Salvar"}</button>`
    });

    const sel = n => $(`[name="${n}"]`, box);
    const selItem = $("#add-item", box);
    selItem.innerHTML = `<option value="">+ Adicionar serviço ou produto...</option>
      <optgroup label="Serviços">${D.servicos.map(s => `<option value="s:${s.id}">${esc(s.nome)} - ${brl(s.preco)}</option>`).join("")}</optgroup>
      <optgroup label="Pneus e peças">${D.produtos.map(p => `<option value="p:${p.id}">${esc(p.nome)} ${esc(p.medida)} - ${brl(p.preco)} (${p.qtd} em estoque)</option>`).join("")}</optgroup>
      <optgroup label="Outro"><option value="x">Item avulso</option></optgroup>`;

    const drawItems = () => {
      const cont = $("#items", box);
      cont.innerHTML = itens.length ? itens.map((i, k) => `<div class="item-r" data-k="${k}">
        ${i.tipo === "avulso" ? `<input data-f="desc" value="${esc(i.desc)}" placeholder="Descrição">` : `<div class="nm">${esc(i.desc)}<div class="sub">${i.tipo === "produto" ? "Produto" : "Serviço"}</div></div>`}
        <input data-f="qtd" type="number" min="1" value="${i.qtd}"><input data-f="valor" type="number" min="0" step="0.01" value="${i.valor}">
        <button class="icon-btn" style="width:34px;height:34px" data-rm="${k}">${ic("x")}</button></div>`).join("") : `<div class="empty" style="padding:22px">Nenhum item adicionado</div>`;
      const sub = itens.reduce((t, i) => t + i.qtd * i.valor, 0);
      const d = num($("#t-desc", box).value);
      $("#t-sub", box).textContent = brl(sub);
      $("#t-tot", box).textContent = brl(Math.max(0, sub - d));
    };
    drawItems();

    $("#items", box).addEventListener("input", e => {
      const r = e.target.closest(".item-r"); if (!r) return;
      const it = itens[+r.dataset.k], f = e.target.dataset.f;
      it[f] = f === "desc" ? e.target.value : num(e.target.value);
      const sub = itens.reduce((t, i) => t + i.qtd * i.valor, 0);
      $("#t-sub", box).textContent = brl(sub);
      $("#t-tot", box).textContent = brl(Math.max(0, sub - num($("#t-desc", box).value)));
    });
    $("#items", box).addEventListener("click", e => {
      const b = e.target.closest("[data-rm]"); if (!b) return;
      itens.splice(+b.dataset.rm, 1); drawItems();
    });
    $("#t-desc", box).oninput = drawItems;
    selItem.onchange = () => {
      const v = selItem.value; selItem.value = "";
      if (!v) return;
      if (v === "x") itens.push({ tipo: "avulso", refId: null, desc: "", qtd: 1, valor: 0, custo: 0 });
      else {
        const [t, id] = v.split(":");
        if (t === "s") { const s = ctx().servico(id); itens.push({ tipo: "servico", refId: s.id, desc: s.nome, qtd: 1, valor: s.preco, custo: 0 }); }
        else { const p = ctx().produto(id); itens.push({ tipo: "produto", refId: p.id, desc: `${p.nome} ${p.medida}`, qtd: 1, valor: p.preco, custo: p.custo }); }
      }
      drawItems();
    };

    const syncCli = () => {
      const cv = sel("cliente").value;
      $("#blk-cli", box).classList.toggle("hidden", cv !== "__new");
      const vs = sel("veiculo");
      if (cv === "__new") { vs.innerHTML = `<option value="__new">+ Novo veículo</option>`; }
      else if (!cv) { vs.innerHTML = `<option value="">Selecione o cliente</option>`; }
      else { vs.innerHTML = veicOpts(cv).map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join(""); }
      syncVei();
    };
    const syncVei = () => $("#blk-vei", box).classList.toggle("hidden", sel("veiculo").value !== "__new");
    sel("cliente").onchange = syncCli;
    sel("veiculo").onchange = syncVei;
    if (o) { sel("veiculo").value = o.veiculoId; }
    else if (preset.veiculoId) sel("veiculo").value = preset.veiculoId;

    $("#os-ok", box).onclick = () => {
      let cid = sel("cliente").value, vid = sel("veiculo").value;
      if (!cid) return toast("Selecione o cliente");
      if (cid === "__new") {
        const nome = sel("n_nome").value.trim();
        if (!nome) return toast("Informe o nome do cliente");
        cid = uid(); D.clientes.push({ id: cid, nome, tel: sel("n_tel").value.trim(), obs: "" });
      }
      if (vid === "__new" || !vid) {
        const modelo = sel("n_modelo").value.trim();
        if (!modelo) return toast("Informe o veículo");
        vid = uid(); D.veiculos.push({ id: vid, clienteId: cid, modelo, placa: sel("n_placa").value.trim().toUpperCase(), cor: "", ano: "" });
      }
      itens = itens.filter(i => i.desc.trim());
      if (!itens.length) return toast("Adicione ao menos um item");
      const f = formData(box);
      const base = { clienteId: cid, veiculoId: vid, data: f.data, km: num(f.km), itens, desconto: num($("#t-desc", box).value), obs: f.obs.trim() };
      if (isNew) {
        const no = { id: uid(), num: D.seq.os++, status: "orcamento", pagamento: "", pagoEm: null, estoqueBaixado: false, ...base };
        D.os.push(no);
        Store.save(); Modal.close(); rerender(); OS.view(no); toast(`OS ${osNum(no)} criada`);
      } else {
        Object.assign(o, base);
        Store.save(); Modal.close(); rerender(); OS.view(o); toast("OS atualizada");
      }
    };
    if (cliId) syncVeiInit();
    function syncVeiInit() { if (!o && preset.veiculoId) sel("veiculo").value = preset.veiculoId; }
  },

  pagar(o) {
    const box = Modal.open({
      title: "Receber pagamento",
      body: `<div class="form">${field("Forma de pagamento", "forma", o.pagamento || "Pix", { options: ["Pix", "Dinheiro", "Cartão", "Transferência"] })}
        <div class="fld"><label>Valor</label><div style="font-size:26px;font-weight:700">${brl(osTotal(o))}</div></div></div>
        <p class="sub" style="margin-top:14px">O valor entra no financeiro e os produtos saem do estoque automaticamente.</p>`,
      footer: `<button class="btn" data-close>Cancelar</button><button class="btn primary" id="pg-ok">${ic("check")}Confirmar pagamento</button>`
    });
    $("#pg-ok", box).onclick = () => {
      osPay(o, $('[name="forma"]', box).value);
      Store.save(); Modal.close(); toast("Pagamento lançado no financeiro"); rerender(); OS.view(o);
    };
  },

  view(o) {
    if (!o) return;
    const C = ctx(), c = C.cliente(o.clienteId) || {}, v = C.veiculo(o.veiculoId) || {};
    const acts = {
      orcamento: `<button class="btn primary" data-a="iniciar">Aprovar e iniciar</button>`,
      andamento: `<button class="btn primary" data-a="concluir">${ic("check")}Concluir serviço</button>`,
      concluida: `<button class="btn primary" data-a="pagar">${ic("money")}Receber pagamento</button>`,
      paga: `<button class="btn" data-a="reabrir">Reabrir</button>`
    }[o.status];
    const waTipo = o.status === "orcamento" ? "orc" : o.status === "paga" ? "recibo" : o.status === "concluida" ? "pronto" : "orc";
    const waLabel = { orc: "Enviar orçamento", recibo: "Enviar recibo", pronto: "Avisar que está pronto" }[waTipo];
    const box = Modal.open({
      title: `OS ${osNum(o)} ${osBadge(o.status)}`,
      wide: true,
      body: `<dl class="kv" style="margin-bottom:18px">
          <dt>Cliente</dt><dd>${esc(c.nome)} <span class="sub">${esc(c.tel || "")}</span></dd>
          <dt>Veículo</dt><dd>${esc(v.modelo || "-")} ${plateTag(v.placa)}</dd>
          <dt>Data</dt><dd>${dateBR(o.data)}${o.km ? ` · ${o.km.toLocaleString("pt-BR")} km` : ""}</dd>
          ${o.status === "paga" ? `<dt>Pagamento</dt><dd>${esc(o.pagamento)} em ${dateBR(o.pagoEm)}</dd>` : ""}
        </dl>
        <div class="tbl-wrap"><table style="min-width:0"><thead><tr><th>Item</th><th class="r">Qtd</th><th class="r">Unit.</th><th class="r">Total</th></tr></thead><tbody>
        ${o.itens.map(i => `<tr><td>${esc(i.desc)}</td><td class="r">${i.qtd}</td><td class="r">${money(i.valor)}</td><td class="r">${money(i.qtd * i.valor)}</td></tr>`).join("")}
        </tbody></table></div>
        <div class="totals">${o.desconto ? `<div><span>Desconto</span><span>- ${money(o.desconto)}</span></div>` : ""}<div class="big"><span>Total</span><span>${money(osTotal(o))}</span></div></div>
        ${o.obs ? `<p class="sub" style="margin-top:14px">${esc(o.obs)}</p>` : ""}`,
      footer: `<button class="btn danger sm" data-a="del">${ic("trash")}</button>
        ${o.status !== "paga" ? `<button class="btn" data-a="edit">${ic("edit")}Editar</button>` : ""}
        <button class="btn" data-a="pdf">${ic("pdf")}PDF</button>
        <button class="btn green" data-a="wa">${ic("wa")}${waLabel}</button>${acts}`
    });
    box.addEventListener("click", e => {
      const b = e.target.closest("[data-a]"); if (!b) return;
      const a = b.dataset.a;
      if (a === "pdf") PDF.os(o).save(`OS-${osNum(o)}-${(c.nome || "cliente").split(" ")[0]}.pdf`);
      else if (a === "wa") openWA(c.tel, OS.msg(o, waTipo));
      else if (a === "edit") { Modal.close(); OS.edit(o); }
      else if (a === "iniciar") { o.status = "andamento"; Store.save(); toast("Serviço iniciado"); rerender(); OS.view(o); }
      else if (a === "concluir") { o.status = "concluida"; Store.save(); toast("Serviço concluído"); rerender(); OS.view(o); }
      else if (a === "pagar") { Modal.close(); OS.pagar(o); }
      else if (a === "reabrir") { osReopen(o); Store.save(); toast("OS reaberta e lançamento removido"); rerender(); OS.view(o); }
      else if (a === "del") confirmBox(`Excluir a OS ${osNum(o)}? ${o.status === "paga" ? "O lançamento financeiro e a baixa de estoque também serão desfeitos." : ""}`, () => {
        if (o.status === "paga") osReopen(o);
        Store.data.os = Store.data.os.filter(x => x.id !== o.id);
        Store.save(); toast("OS excluída"); rerender();
      });
    });
  }
};

Views.os = {
  title: "Ordens de serviço",
  sub: () => `${Store.data.os.filter(o => o.status !== "paga").length} em aberto`,
  quick: { label: "Nova OS", fn: () => OS.edit() },
  render(el) {
    const st = UIState.os, C = ctx();
    const stats = [["todos", "Todas"], ["orcamento", "Orçamento"], ["andamento", "Em andamento"], ["concluida", "Concluídas"], ["paga", "Pagas"]];
    const q = st.q.toLowerCase();
    const lista = Store.data.os.filter(o => {
      if (st.st !== "todos" && o.status !== st.st) return false;
      if (!q) return true;
      const c = C.cliente(o.clienteId) || {}, v = C.veiculo(o.veiculoId) || {};
      return `${osNum(o)} ${c.nome} ${v.placa} ${v.modelo}`.toLowerCase().includes(q);
    }).sort((a, b) => b.num - a.num);
    el.innerHTML = `
      <div class="toolbar"><div class="search">${ic("search")}<input id="q" placeholder="Buscar cliente, placa ou número" value="${esc(st.q)}"></div></div>
      <div class="chips" style="margin-bottom:16px">${stats.map(([k, l]) => `<button class="chip ${st.st === k ? "on" : ""}" data-s="${k}">${l}</button>`).join("")}</div>
      <div class="tbl-wrap"><table><thead><tr><th>Nº</th><th class="hide-m">Data</th><th>Cliente</th><th>Veículo</th><th class="r">Total</th><th>Status</th></tr></thead><tbody>
      ${lista.slice(0, 80).map(o => { const c = C.cliente(o.clienteId) || {}, v = C.veiculo(o.veiculoId) || {};
        return `<tr class="click" data-id="${o.id}"><td><b>${osNum(o)}</b></td><td class="hide-m">${dateBR(o.data).slice(0, 5)}</td><td>${esc(c.nome)}</td><td><span class="hide-m">${esc(v.modelo || "")} </span>${plateTag(v.placa)}</td><td class="r">${money(osTotal(o))}</td><td>${osBadge(o.status)}</td></tr>`; }).join("") || `<tr><td colspan="6">${emptyState("Nenhuma ordem encontrada", "os")}</td></tr>`}
      </tbody></table></div>
      ${lista.length > 80 ? `<p class="sub" style="margin-top:10px">Mostrando as 80 mais recentes de ${lista.length}. Use a busca para filtrar.</p>` : ""}`;
    $("#q", el).oninput = e => { st.q = e.target.value; const p = e.target.selectionStart; rerender(); const n = $("#q"); n.focus(); n.setSelectionRange(p, p); };
    $$(".chip", el).forEach(b => b.onclick = () => { st.st = b.dataset.s; rerender(); });
    $$("tbody tr.click", el).forEach(r => r.onclick = () => OS.view(C.os(r.dataset.id)));
  }
};
