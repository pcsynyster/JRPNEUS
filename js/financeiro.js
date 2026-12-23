const Fin = {
  resumo(mk) {
    const D = Store.data;
    const lista = D.lancamentos.filter(l => monthKey(l.data) === mk).sort((a, b) => a.data.localeCompare(b.data));
    const entradas = lista.filter(l => l.tipo === "entrada").reduce((t, l) => t + l.valor, 0);
    const saidas = lista.filter(l => l.tipo === "saida").reduce((t, l) => t + l.valor, 0);
    const osm = D.os.filter(o => o.status === "paga" && o.pagoEm && monthKey(o.pagoEm) === mk);
    const agg = {};
    osm.forEach(o => o.itens.forEach(i => {
      const k = i.tipo === "produto" ? i.desc : i.desc;
      agg[k] = agg[k] || { nome: k, qtd: 0, valor: 0 };
      agg[k].qtd += i.qtd; agg[k].valor += i.qtd * i.valor;
    }));
    const cs = {};
    lista.filter(l => l.tipo === "saida").forEach(l => { cs[l.cat] = (cs[l.cat] || 0) + l.valor; });
    return {
      lista, entradas, saidas, nOS: osm.length, osReceita: osm.reduce((t, o) => t + osTotal(o), 0),
      top: Object.values(agg).sort((a, b) => b.valor - a.valor),
      cats: Object.entries(cs).map(([nome, valor]) => ({ nome, valor })).sort((a, b) => b.valor - a.valor)
    };
  },

  texto(mk) {
    const R = this.resumo(mk);
    const E = Store.data.empresa;
    const res = R.entradas - R.saidas;
    let t = `*${E.nome}*\nRelatório de ${monthLabel(mk)}\n\n`;
    t += `Entradas: ${brl(R.entradas)}\nSaídas: ${brl(R.saidas)}\n*Resultado: ${brl(res)}*\n\n`;
    t += `Ordens de serviço pagas: ${R.nOS}\nTicket médio: ${brl(R.nOS ? R.osReceita / R.nOS : 0)}\n`;
    if (R.top.length) t += `\nMais vendidos:\n` + R.top.slice(0, 4).map((x, i) => `${i + 1}. ${x.nome} (${x.qtd}x) - ${brl(x.valor)}`).join("\n");
    return t;
  },

  modal(tipo, l) {
    const cats = tipo === "entrada" ? ["Serviços", "Pneus e peças", "Outros"] : ["Fixas", "Pessoal", "Compra de estoque", "Manutenção", "Impostos", "Outros"];
    const box = Modal.open({
      title: `${l ? "Editar" : "Nova"} ${tipo === "entrada" ? "entrada" : "saída"}`,
      body: `<div class="form">
        ${field("Descrição", "desc", l?.desc || "", { full: true, ph: tipo === "entrada" ? "Ex: Venda avulsa de pneu" : "Ex: Conta de energia" })}
        ${field("Valor (R$)", "valor", l?.valor ?? "", { type: "number", attrs: 'step="0.01" min="0"' })}
        ${field("Data", "data", l?.data || todayISO(), { type: "date" })}
        ${field("Categoria", "cat", l?.cat || cats[0], { options: cats })}
        ${field("Forma de pagamento", "forma", l?.forma || "Pix", { options: ["Pix", "Dinheiro", "Cartão", "Boleto", "Transferência"] })}
      </div>`,
      footer: `${l ? '<button class="btn danger" id="f-del">Excluir</button>' : ""}<button class="btn" data-close>Cancelar</button><button class="btn primary" id="f-ok">Salvar</button>`
    });
    $("#f-ok", box).onclick = () => {
      const f = formData(box);
      if (!f.desc.trim() || num(f.valor) <= 0) return toast("Informe descrição e valor");
      const o = { tipo, desc: f.desc.trim(), valor: num(f.valor), data: f.data, cat: f.cat, forma: f.forma };
      if (l) Object.assign(l, o); else Store.data.lancamentos.push({ id: uid(), ...o });
      Store.save(); Modal.close(); toast("Lançamento salvo"); rerender();
    };
    if (l) $("#f-del", box).onclick = () => confirmBox("Excluir este lançamento?", () => {
      Store.data.lancamentos = Store.data.lancamentos.filter(x => x.id !== l.id);
      Store.save(); toast("Lançamento excluído"); rerender();
    });
  }
};

Views.financeiro = {
  title: "Financeiro",
  sub: () => "Entradas, saídas e relatório mensal",
  quick: { label: "Nova saída", fn: () => Fin.modal("saida") },
  render(el) {
    const st = UIState.fin;
    const R = Fin.resumo(st.mk);
    const res = R.entradas - R.saidas;
    const lista = R.lista.filter(l => st.tab === "todos" || l.tipo === (st.tab === "entradas" ? "entrada" : "saida")).slice().reverse();
    const cores = ["#e10b17", "#ff6a73", "#f2a516", "#4c8dff", "#2fbf71", "#8d8d95"];
    el.innerHTML = `
      <div class="toolbar">
        <div class="cal-nav"><button class="icon-btn" id="m-prev">${ic("left")}</button><button class="btn" style="min-width:190px"><span class="cap" style="display:inline-block">${monthLabel(st.mk)}</span></button><button class="icon-btn" id="m-next">${ic("chev")}</button></div>
        <span class="grow"></span>
        <button class="btn" id="f-in">${ic("plus")}<span class="btn-label">Entrada</span></button>
        <button class="btn" id="f-pdf">${ic("pdf")}<span class="btn-label">Relatório PDF</span></button>
        <button class="btn green" id="f-wa">${ic("wa")}<span class="btn-label">Enviar no WhatsApp</span></button>
      </div>
      <div class="grid g3">
        <div class="card stat"><div class="lb">${ic("trend")}Entradas</div><div class="vl money-in">${money(R.entradas)}</div><div class="sb">${R.nOS} ordens de serviço pagas</div></div>
        <div class="card stat"><div class="lb">${ic("money")}Saídas</div><div class="vl money-out">${money(R.saidas)}</div><div class="sb">${R.lista.filter(l => l.tipo === "saida").length} lançamentos</div></div>
        <div class="card stat hero"><div class="lb">${ic("check")}Resultado do mês</div><div class="vl ${res >= 0 ? "" : "down"}">${money(res)}</div><div class="sb">${R.entradas ? Math.round(res / R.entradas * 100) : 0}% de margem</div></div>
      </div>
      <div class="grid g-main mt">
        <div>
          <div class="tabs"><button class="tab ${st.tab === "todos" ? "on" : ""}" data-t="todos">Todos</button><button class="tab ${st.tab === "entradas" ? "on" : ""}" data-t="entradas">Entradas</button><button class="tab ${st.tab === "saidas" ? "on" : ""}" data-t="saidas">Saídas</button></div>
          <div class="tbl-wrap"><table><thead><tr><th>Data</th><th>Descrição</th><th class="hide-m">Categoria</th><th class="hide-m">Forma</th><th class="r">Valor</th></tr></thead><tbody>
          ${lista.map(l => `<tr class="click" data-id="${l.id}"><td>${dateBR(l.data).slice(0, 5)}</td><td>${esc(l.desc)}</td><td class="hide-m"><span class="sub">${esc(l.cat)}</span></td><td class="hide-m"><span class="sub">${esc(l.forma || "")}</span></td><td class="r ${l.tipo === "entrada" ? "money-in" : "money-out"}">${l.tipo === "entrada" ? "+" : "-"} ${money(l.valor)}</td></tr>`).join("") || `<tr><td colspan="5">${emptyState("Nenhum lançamento neste mês", "money")}</td></tr>`}
          </tbody></table></div>
        </div>
        <div class="card" style="align-self:start"><h3>Saídas por categoria</h3>
          ${R.cats.length ? `<div class="row" style="justify-content:center;margin-bottom:14px">${svgDonut(R.cats.map((c, i) => ({ v: c.valor, c: cores[i % cores.length] })))}</div>
          <div class="hbar">${R.cats.map((c, i) => `<div><div class="l"><span><i style="display:inline-block;width:9px;height:9px;border-radius:3px;background:${cores[i % cores.length]};margin-right:8px"></i>${esc(c.nome)}</span>${money(c.valor)}</div></div>`).join("")}</div>` : emptyState("Sem saídas neste mês", "money")}
        </div>
      </div>`;
    $("#m-prev", el).onclick = () => { st.mk = shiftMonth(st.mk, -1); rerender(); };
    $("#m-next", el).onclick = () => { st.mk = shiftMonth(st.mk, 1); rerender(); };
    $("#f-in", el).onclick = () => Fin.modal("entrada");
    $("#f-pdf", el).onclick = () => PDF.relatorio(st.mk).save(`relatorio-${st.mk}.pdf`);
    $("#f-wa", el).onclick = () => openWA(Store.data.empresa.whats, Fin.texto(st.mk));
    $$(".tab", el).forEach(b => b.onclick = () => { st.tab = b.dataset.t; rerender(); });
    $$("tbody tr.click", el).forEach(r => r.onclick = () => {
      const l = Store.data.lancamentos.find(x => x.id === r.dataset.id);
      if (l.osId) { const o = Store.data.os.find(x => x.id === l.osId); if (o) return OS.view(o); }
      Fin.modal(l.tipo, l);
    });
  }
};
