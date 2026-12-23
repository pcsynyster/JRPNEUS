const Est = {
  edit(p) {
    const box = Modal.open({
      title: p ? "Editar produto" : "Novo produto",
      body: `<div class="form">${field("Nome", "nome", p?.nome || "", { full: true, ph: "Ex: Pirelli Cinturato P1" })}
        ${field("Marca", "marca", p?.marca || "")}${field("Medida / apresentação", "medida", p?.medida || "", { ph: "205/55 R16" })}
        ${field("Custo (R$)", "custo", p?.custo ?? "", { type: "number", attrs: 'step="0.01"' })}${field("Preço de venda (R$)", "preco", p?.preco ?? "", { type: "number", attrs: 'step="0.01"' })}
        ${field("Quantidade em estoque", "qtd", p?.qtd ?? 0, { type: "number" })}${field("Estoque mínimo", "min", p?.min ?? 2, { type: "number" })}</div>`,
      footer: `${p ? '<button class="btn danger sm" id="pr-del">' + ic("trash") + "</button>" : ""}<button class="btn" data-close>Cancelar</button><button class="btn primary" id="pr-ok">Salvar</button>`
    });
    $("#pr-ok", box).onclick = () => {
      const f = formData(box);
      if (!f.nome.trim() || num(f.preco) <= 0) return toast("Informe nome e preço");
      const o = { nome: f.nome.trim(), marca: f.marca.trim(), medida: f.medida.trim(), custo: num(f.custo), preco: num(f.preco), qtd: Math.round(num(f.qtd)), min: Math.round(num(f.min)) };
      if (p) Object.assign(p, o); else Store.data.produtos.push({ id: uid(), ...o });
      Store.save(); Modal.close(); toast("Produto salvo"); rerender();
    };
    if (p) $("#pr-del", box).onclick = () => confirmBox(`Excluir ${esc(p.nome)} do estoque?`, () => { Store.data.produtos = Store.data.produtos.filter(x => x.id !== p.id); Store.save(); toast("Produto excluído"); rerender(); });
  },

  entrada(p) {
    const box = Modal.open({
      title: `Entrada de estoque`,
      body: `<p style="margin-bottom:14px"><b>${esc(p.nome)}</b> <span class="sub">${esc(p.medida)} · hoje ${p.qtd} un</span></p>
        <div class="form">${field("Quantidade comprada", "q", 4, { type: "number", attrs: 'min="1"' })}${field("Custo unitário (R$)", "c", p.custo, { type: "number", attrs: 'step="0.01"' })}
        <div class="fld full"><label style="display:flex;gap:10px;align-items:center;color:var(--text)"><input type="checkbox" id="lanc" checked style="width:auto"> Lançar a compra como saída no financeiro</label></div></div>`,
      footer: `<button class="btn" data-close>Cancelar</button><button class="btn primary" id="en-ok">Confirmar entrada</button>`
    });
    $("#en-ok", box).onclick = () => {
      const q = Math.round(num($('[name="q"]', box).value)), c = num($('[name="c"]', box).value);
      if (q <= 0) return toast("Informe a quantidade");
      p.qtd += q; if (c > 0) p.custo = c;
      if ($("#lanc", box).checked && c > 0) Store.data.lancamentos.push({ id: uid(), tipo: "saida", desc: `Compra: ${p.nome} (${q} un)`, valor: q * c, data: todayISO(), cat: "Compra de estoque", forma: "Pix" });
      Store.save(); Modal.close(); toast(`${q} unidades adicionadas`); rerender();
    };
  }
};

Views.estoque = {
  title: "Estoque",
  sub: () => "Pneus, fluidos e peças",
  quick: { label: "Novo produto", fn: () => Est.edit() },
  render(el) {
    const st = UIState.est, D = Store.data;
    const q = (st.q || "").toLowerCase();
    const baixo = D.produtos.filter(p => p.qtd <= p.min);
    const vCusto = D.produtos.reduce((t, p) => t + p.qtd * p.custo, 0);
    const vVenda = D.produtos.reduce((t, p) => t + p.qtd * p.preco, 0);
    const lista = D.produtos.filter(p => (!st.baixo || p.qtd <= p.min) && (!q || `${p.nome} ${p.marca} ${p.medida}`.toLowerCase().includes(q))).sort((a, b) => a.nome.localeCompare(b.nome));
    el.innerHTML = `
      <div class="grid g4">
        <div class="card stat"><div class="lb">${ic("box")}Produtos</div><div class="vl">${D.produtos.length}</div><div class="sb">${D.produtos.reduce((t, p) => t + p.qtd, 0)} unidades</div></div>
        <div class="card stat"><div class="lb">${ic("money")}Investido</div><div class="vl">${money(vCusto)}</div><div class="sb">A preço de custo</div></div>
        <div class="card stat hero"><div class="lb">${ic("trend")}Valor de venda</div><div class="vl">${money(vVenda)}</div><div class="sb">Lucro potencial ${money(vVenda - vCusto)}</div></div>
        <div class="card stat"><div class="lb">${ic("alert")}Abaixo do mínimo</div><div class="vl ${baixo.length ? "down" : ""}">${baixo.length}</div><div class="sb">${baixo.length ? "Hora de repor" : "Tudo em dia"}</div></div>
      </div>
      <div class="toolbar mt"><div class="search">${ic("search")}<input id="q" placeholder="Buscar pneu, marca ou medida" value="${esc(st.q || "")}"></div>
        <button class="chip ${st.baixo ? "on" : ""}" id="f-baixo">Só abaixo do mínimo</button></div>
      <div class="tbl-wrap"><table><thead><tr><th>Produto</th><th>Medida</th><th class="r hide-m">Custo</th><th class="r">Venda</th><th class="r hide-m">Margem</th><th>Estoque</th><th></th></tr></thead><tbody>
      ${lista.map(p => `<tr><td><b>${esc(p.nome)}</b><div class="sub">${esc(p.marca)}</div></td><td>${esc(p.medida)}</td><td class="r hide-m">${money(p.custo)}</td><td class="r">${money(p.preco)}</td>
        <td class="r hide-m">${p.custo ? Math.round((p.preco - p.custo) / p.custo * 100) : 0}%</td>
        <td><span class="badge ${p.qtd <= p.min ? "b-baixo" : "b-ok"}">${p.qtd} un</span></td>
        <td class="r"><button class="btn sm" data-in="${p.id}">${ic("plus")}Entrada</button> <button class="btn sm" data-ed="${p.id}">${ic("edit")}</button></td></tr>`).join("") || `<tr><td colspan="7">${emptyState("Nenhum produto encontrado")}</td></tr>`}
      </tbody></table></div>`;
    $("#q", el).oninput = e => { st.q = e.target.value; const p = e.target.selectionStart; rerender(); const n = $("#q"); n.focus(); n.setSelectionRange(p, p); };
    $("#f-baixo", el).onclick = () => { st.baixo = !st.baixo; rerender(); };
    $$("[data-in]", el).forEach(b => b.onclick = () => Est.entrada(ctx().produto(b.dataset.in)));
    $$("[data-ed]", el).forEach(b => b.onclick = () => Est.edit(ctx().produto(b.dataset.ed)));
  }
};
