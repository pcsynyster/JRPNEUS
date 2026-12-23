const Serv = {
  edit(s) {
    const box = Modal.open({
      title: s ? "Editar serviço" : "Novo serviço",
      body: `<div class="form">${field("Nome do serviço", "nome", s?.nome || "", { full: true })}
        ${field("Categoria", "cat", s?.cat || "Rodas", { options: ["Rodas", "Suspensão", "Câmbio", "Mecânica", "Outros"] })}
        ${field("Preço (R$)", "preco", s?.preco ?? "", { type: "number", attrs: 'step="0.01"' })}
        ${field("Aviso de retorno (dias)", "retorno", s?.retorno ?? 0, { type: "number", full: true, attrs: 'min="0"' })}
        <p class="sub" style="grid-column:1/-1">Depois desse prazo o cliente aparece em Clientes, aba Retornos, para você chamar no WhatsApp. Use 0 para não avisar.</p></div>`,
      footer: `${s ? '<button class="btn danger sm" id="sv-del">' + ic("trash") + "</button>" : ""}<button class="btn" data-close>Cancelar</button><button class="btn primary" id="sv-ok">Salvar</button>`
    });
    $("#sv-ok", box).onclick = () => {
      const f = formData(box);
      if (!f.nome.trim() || num(f.preco) <= 0) return toast("Informe nome e preço");
      const o = { nome: f.nome.trim(), cat: f.cat, preco: num(f.preco), retorno: Math.round(num(f.retorno)) };
      if (s) Object.assign(s, o); else Store.data.servicos.push({ id: uid(), ...o });
      Store.save(); Modal.close(); toast("Serviço salvo"); rerender();
    };
    if (s) $("#sv-del", box).onclick = () => confirmBox(`Excluir o serviço ${esc(s.nome)}?`, () => { Store.data.servicos = Store.data.servicos.filter(x => x.id !== s.id); Store.save(); toast("Serviço excluído"); rerender(); });
  }
};

Views.servicos = {
  title: "Serviços",
  sub: () => "Tabela de preços da oficina",
  quick: { label: "Novo serviço", fn: () => Serv.edit() },
  render(el) {
    const D = Store.data;
    const cats = [...new Set(D.servicos.map(s => s.cat))];
    const vend = {};
    D.os.filter(o => o.status === "paga").forEach(o => o.itens.forEach(i => { if (i.refId) vend[i.refId] = (vend[i.refId] || 0) + i.qtd; }));
    el.innerHTML = cats.map(cat => `<div class="card" style="margin-bottom:16px;padding:0;overflow:hidden"><h3 style="padding:16px 18px 0">${esc(cat)}</h3>
      <div class="tbl-wrap" style="border:0;border-radius:0"><table><thead><tr><th>Serviço</th><th class="r">Preço</th><th>Retorno</th><th class="r">Realizados</th><th></th></tr></thead><tbody>
      ${D.servicos.filter(s => s.cat === cat).map(s => `<tr><td><b>${esc(s.nome)}</b></td><td class="r">${money(s.preco)}</td><td>${s.retorno ? `<span class="sub">a cada ${s.retorno} dias</span>` : '<span class="sub">-</span>'}</td><td class="r">${vend[s.id] || 0}</td><td class="r"><button class="btn sm" data-ed="${s.id}">${ic("edit")}Editar</button></td></tr>`).join("")}
      </tbody></table></div></div>`).join("");
    $$("[data-ed]", el).forEach(b => b.onclick = () => Serv.edit(ctx().servico(b.dataset.ed)));
  }
};
