const PDF = {
  red: [225, 11, 23],

  header(doc, title, sub) {
    const W = 210;
    doc.setFillColor(11, 11, 12);
    doc.rect(0, 0, W, 38, "F");
    doc.setFillColor(...this.red);
    doc.rect(0, 38, W, 2.2, "F");
    const lw = 50, lh = lw * (window.LOGO_RATIO || 0.45);
    doc.addImage(window.LOGO_DATA, "PNG", 12, 19 - lh / 2, lw, lh);
    const E = Store.data.empresa;
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold").setFontSize(15);
    doc.text(title, W - 12, 16, { align: "right" });
    doc.setFont("helvetica", "normal").setFontSize(9.5);
    doc.setTextColor(200, 200, 205);
    doc.text(sub, W - 12, 22, { align: "right" });
    const tel = onlyDigits(E.whats);
    const fmt = tel.length === 11 ? `(${tel.slice(0, 2)}) ${tel.slice(2, 7)}-${tel.slice(7)}` : E.whats;
    doc.text(`${fmt}  |  ${E.insta}`, W - 12, 28, { align: "right" });
  },

  footer(doc, txt) {
    const n = doc.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      doc.setPage(i);
      doc.setDrawColor(220, 220, 224);
      doc.line(12, 283, 198, 283);
      doc.setFont("helvetica", "normal").setFontSize(8.5).setTextColor(120, 120, 128);
      doc.text(txt, 12, 288);
      doc.text(`Página ${i} de ${n}`, 198, 288, { align: "right" });
    }
  },

  section(doc, y, t) {
    doc.setFillColor(245, 245, 247);
    doc.roundedRect(12, y, 186, 7, 1.5, 1.5, "F");
    doc.setFillColor(...this.red);
    doc.rect(12, y, 1.6, 7, "F");
    doc.setFont("helvetica", "bold").setFontSize(9.5).setTextColor(30, 30, 34);
    doc.text(t.toUpperCase(), 16, y + 4.9);
    return y + 11;
  },

  os(o) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const C = ctx();
    const cli = C.cliente(o.clienteId) || {};
    const v = C.veiculo(o.veiculoId) || {};
    const isOrc = o.status === "orcamento";
    this.header(doc, `${isOrc ? "ORÇAMENTO" : "ORDEM DE SERVIÇO"} Nº ${osNum(o)}`, `Emitido em ${dateBR(o.data)}`);
    let y = this.section(doc, 48, "Cliente e veículo");
    doc.setFontSize(10).setTextColor(40, 40, 44);
    const row = (a, b, x, yy) => { doc.setFont("helvetica", "bold").text(a, x, yy); doc.setFont("helvetica", "normal").text(String(b || "-"), x + 22, yy); };
    row("Cliente:", cli.nome, 14, y); row("Telefone:", cli.tel, 110, y); y += 6;
    row("Veículo:", v.modelo, 14, y); row("Placa:", v.placa, 110, y); y += 6;
    row("Cor / ano:", `${v.cor || "-"} / ${v.ano || "-"}`, 14, y); row("KM:", o.km ? o.km.toLocaleString("pt-BR") : "-", 110, y); y += 10;

    y = this.section(doc, y, "Serviços e produtos");
    doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(110, 110, 118);
    doc.text("DESCRIÇÃO", 14, y); doc.text("QTD", 120, y, { align: "right" }); doc.text("UNITÁRIO", 160, y, { align: "right" }); doc.text("TOTAL", 196, y, { align: "right" });
    y += 2; doc.setDrawColor(225, 225, 230); doc.line(12, y, 198, y); y += 5;
    doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(40, 40, 44);
    o.itens.forEach((i, k) => {
      if (y > 262) { doc.addPage(); y = 20; }
      const lines = doc.splitTextToSize(i.desc, 92);
      doc.text(lines, 14, y);
      doc.text(String(i.qtd), 120, y, { align: "right" });
      doc.text(brl(i.valor), 160, y, { align: "right" });
      doc.text(brl(i.qtd * i.valor), 196, y, { align: "right" });
      y += 5.2 * lines.length + 1.8;
      if (k < o.itens.length - 1) { doc.setDrawColor(238, 238, 242); doc.line(12, y - 3.5, 198, y - 3.5); }
    });
    y += 2;
    doc.setDrawColor(225, 225, 230); doc.line(12, y, 198, y); y += 7;
    doc.setFontSize(10).setTextColor(90, 90, 98);
    doc.text("Subtotal", 160, y, { align: "right" }); doc.text(brl(osSubtotal(o)), 196, y, { align: "right" }); y += 6;
    if (o.desconto) { doc.text("Desconto", 160, y, { align: "right" }); doc.text("- " + brl(o.desconto), 196, y, { align: "right" }); y += 6; }
    doc.setFillColor(11, 11, 12);
    doc.roundedRect(118, y - 2, 80, 12, 2, 2, "F");
    doc.setFont("helvetica", "bold").setFontSize(12).setTextColor(255, 255, 255);
    doc.text("TOTAL", 124, y + 6);
    doc.text(brl(osTotal(o)), 194, y + 6, { align: "right" });
    y += 18;
    if (o.pagamento && o.status === "paga") {
      doc.setFont("helvetica", "normal").setFontSize(9.5).setTextColor(90, 90, 98);
      doc.text(`Pago em ${dateBR(o.pagoEm)} - ${o.pagamento}`, 196, y - 3, { align: "right" });
    }
    if (o.obs) {
      if (y > 255) { doc.addPage(); y = 20; }
      y = this.section(doc, y, "Observações");
      doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(60, 60, 66);
      const ls = doc.splitTextToSize(o.obs, 182); doc.text(ls, 14, y); y += ls.length * 5 + 4;
    }
    if (isOrc) {
      doc.setFont("helvetica", "italic").setFontSize(9).setTextColor(120, 120, 128);
      doc.text("Orçamento válido por 7 dias. Valores sujeitos a alteração após avaliação do veículo.", 14, Math.max(y, 262));
    }
    this.footer(doc, `${Store.data.empresa.nome}  -  Obrigado pela preferência`);
    return doc;
  },

  relatorio(mk) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const R = Fin.resumo(mk);
    this.header(doc, "RELATÓRIO MENSAL", monthLabel(mk).replace(/^./, c => c.toUpperCase()));
    let y = this.section(doc, 48, "Resumo do mês");
    const box = (x, lb, val, col) => {
      doc.setFillColor(248, 248, 250); doc.roundedRect(x, y, 59, 20, 2.5, 2.5, "F");
      doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(110, 110, 118); doc.text(lb, x + 5, y + 7);
      doc.setFont("helvetica", "bold").setFontSize(14).setTextColor(...col); doc.text(brl(val), x + 5, y + 15.5);
    };
    box(12, "Entradas", R.entradas, [30, 150, 90]);
    box(75.5, "Saídas", R.saidas, [200, 40, 50]);
    box(139, "Resultado", R.entradas - R.saidas, R.entradas - R.saidas >= 0 ? [20, 20, 24] : [200, 40, 50]);
    y += 27;
    doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(60, 60, 66);
    doc.text(`Ordens de serviço pagas: ${R.nOS}    |    Ticket médio: ${brl(R.nOS ? R.osReceita / R.nOS : 0)}`, 14, y); y += 9;

    y = this.section(doc, y, "Serviços e produtos mais vendidos");
    R.top.slice(0, 6).forEach(t => {
      doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(40, 40, 44);
      doc.text(doc.splitTextToSize(t.nome, 120)[0], 14, y);
      doc.text(`${t.qtd}x`, 140, y, { align: "right" });
      doc.text(brl(t.valor), 196, y, { align: "right" });
      y += 6;
    });
    y += 4;
    y = this.section(doc, y, "Saídas do mês por categoria");
    R.cats.forEach(c => {
      doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(40, 40, 44);
      doc.text(c.nome, 14, y); doc.text(brl(c.valor), 196, y, { align: "right" }); y += 6;
    });
    y += 4;
    y = this.section(doc, y, "Lançamentos");
    doc.setFont("helvetica", "bold").setFontSize(8.5).setTextColor(110, 110, 118);
    doc.text("DATA", 14, y); doc.text("DESCRIÇÃO", 34, y); doc.text("CATEGORIA", 130, y); doc.text("VALOR", 196, y, { align: "right" });
    y += 5;
    R.lista.forEach(l => {
      if (y > 275) { doc.addPage(); y = 20; }
      doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(50, 50, 56);
      doc.text(dateBR(l.data).slice(0, 5), 14, y);
      doc.text(doc.splitTextToSize(l.desc, 92)[0], 34, y);
      doc.text(l.cat, 130, y);
      doc.setTextColor(...(l.tipo === "entrada" ? [30, 150, 90] : [200, 40, 50]));
      doc.text((l.tipo === "entrada" ? "+ " : "- ") + brl(l.valor), 196, y, { align: "right" });
      y += 5;
    });
    this.footer(doc, `${Store.data.empresa.nome}  -  Relatório gerado em ${dateBR(todayISO())}`);
    return doc;
  }
};
