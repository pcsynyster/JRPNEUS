Views.painel = {
  title: "Painel",
  sub: () => { const d = new Date(); return d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }); },
  quick: { label: "Nova OS", fn: () => OS.edit() },
  render(el) {
    const D = Store.data, C = ctx();
    const mk = todayISO().slice(0, 7), pk = shiftMonth(mk, -1);
    const R = Fin.resumo(mk), P = Fin.resumo(pk);
    const hoje = todayISO();
    const diaMes = new Date().getDate();
    const mesmoPeriodo = D.lancamentos.filter(l => l.tipo === 'entrada' && monthKey(l.data) === pk && Number(l.data.slice(8)) <= diaMes).reduce((t, l) => t + l.valor, 0);
    const diff = mesmoPeriodo ? Math.round((R.entradas - mesmoPeriodo) / mesmoPeriodo * 100) : 0;
    const abertas = D.os.filter(o => o.status !== "paga");
    const aReceber = abertas.reduce((t, o) => t + osTotal(o), 0);
    const h = new Date().getHours();
    const saud = h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";

    const meses = [];
    for (let i = 5; i >= 0; i--) {
      const k = shiftMonth(mk, -i), r = Fin.resumo(k);
      meses.push({ l: MES3[Number(k.slice(5)) - 1], a: r.entradas, b: r.saidas });
    }
    const agHoje = D.agenda.filter(a => a.data === hoje && a.status !== "cancelado").sort((a, b) => a.hora.localeCompare(b.hora));
    const baixo = D.produtos.filter(p => p.qtd <= p.min);
    const ret = Retornos.lista();
    const maxTop = Math.max(1, ...R.top.slice(0, 5).map(t => t.valor));
    const ultimas = D.os.slice().sort((a, b) => b.num - a.num).slice(0, 6);

    el.innerHTML = `
      <div style="margin-bottom:18px"><div style="font-size:26px;font-weight:700;letter-spacing:-.4px">${saud}, ${esc(D.empresa.dono || "Júnior")}</div><div class="sub" style="font-size:14px">Resumo da oficina em tempo real</div></div>
      <div class="grid g4">
        <div class="card stat hero"><div class="lb">${ic("trend")}Faturamento do mês</div><div class="vl">${money(R.entradas)}</div><div class="sb"><span class="${diff >= 0 ? "up" : "down"}">${diff >= 0 ? "+" : ""}${diff}%</span> vs. mesmo período do mês passado</div></div>
        <div class="card stat"><div class="lb">${ic("money")}Saídas do mês</div><div class="vl">${money(R.saidas)}</div><div class="sb">Despesas e compras</div></div>
        <div class="card stat"><div class="lb">${ic("check")}Lucro do mês</div><div class="vl ${R.entradas - R.saidas >= 0 ? "up" : "down"}">${money(R.entradas - R.saidas)}</div><div class="sb">${R.nOS} OS pagas, ticket ${money(R.nOS ? R.osReceita / R.nOS : 0)}</div></div>
        <div class="card stat"><div class="lb">${ic("os")}A receber</div><div class="vl">${money(aReceber)}</div><div class="sb">${abertas.length} ordens em aberto</div></div>
      </div>

      <div class="grid g-main mt">
        <div class="card"><h3>Entradas x saídas<small>Últimos 6 meses</small></h3>
          ${svgBars(meses)}
          <div class="legend mt" style="margin-top:6px"><span><i style="background:#e10b17"></i>Entradas</span><span><i style="background:#3a3a41"></i>Saídas</span></div>
        </div>
        <div class="card"><h3>Agenda de hoje<button class="btn sm ghost" data-go="agenda">Ver agenda</button></h3>
          ${agHoje.length ? agHoje.map(a => { const c = C.cliente(a.clienteId) || {}; const v = C.veiculo(a.veiculoId) || {};
            return `<div class="list-i"><div class="avatar" style="width:50px;border-radius:12px;font-size:13px">${a.hora}</div><div class="grow"><div class="t">${esc(c.nome)}</div><div class="sub">${esc(a.desc)} ${v.placa ? "· " + esc(v.placa) : ""}</div></div><span class="badge b-${a.status}">${a.status === "agendado" ? "Agendado" : a.status === "chegou" ? "No pátio" : "Feito"}</span></div>`; }).join("") : emptyState("Nenhum agendamento para hoje", "cal")}
        </div>
      </div>

      <div class="grid g3 mt">
        <div class="card"><h3>Mais vendidos do mês</h3>
          <div class="hbar">${R.top.slice(0, 5).map(t => `<div><div class="l"><span>${esc(t.nome.length > 34 ? t.nome.slice(0, 33) + "…" : t.nome)}</span>${money(t.valor)}</div><div class="track"><div class="fill" style="width:${t.valor / maxTop * 100}%"></div></div></div>`).join("") || emptyState("Sem vendas no mês")}</div>
        </div>
        <div class="card"><h3>Atenção<small>${baixo.length + (ret.length ? 1 : 0)} alertas</small></h3>
          ${baixo.slice(0, 4).map(p => `<div class="list-i"><div class="avatar">${ic("alert")}</div><div class="grow"><div class="t">${esc(p.nome)}</div><div class="sub">${esc(p.medida)}</div></div><span class="badge b-baixo">${p.qtd} em estoque</span></div>`).join("")}
          ${ret.length ? `<div class="list-i"><div class="avatar">${ic("bell")}</div><div class="grow"><div class="t">${ret.length} clientes para avisar</div><div class="sub">Retorno de alinhamento, balanceamento e fluido</div></div><button class="btn sm" data-go="clientes">Ver</button></div>` : ""}
          ${!baixo.length && !ret.length ? emptyState("Tudo certo por aqui", "check") : ""}
        </div>
        <div class="card"><h3>Últimas ordens<button class="btn sm ghost" data-go="os">Ver todas</button></h3>
          ${ultimas.map(o => { const c = C.cliente(o.clienteId) || {}; return `<div class="list-i" style="cursor:pointer" data-os="${o.id}"><div class="grow"><div class="t">${osNum(o)} · ${esc(c.nome)}</div><div class="sub">${dateBR(o.data).slice(0, 5)} · ${brl(osTotal(o)).replace(/\s/g, " ")}</div></div>${osBadge(o.status)}</div>`; }).join("")}
        </div>
      </div>`;
    $$("[data-go]", el).forEach(b => b.onclick = () => App.go(b.dataset.go));
    $$("[data-os]", el).forEach(b => b.onclick = () => OS.view(C.os(b.dataset.os)));
  }
};
