Views.config = {
  title: "Ajustes",
  sub: () => "Dados da empresa e backup",
  quick: null,
  render(el) {
    const E = Store.data.empresa;
    el.innerHTML = `
      <div class="grid g2">
        <div class="card"><h3>Dados da oficina</h3>
          <div class="form">${field("Nome", "nome", E.nome, { full: true })}${field("Nome do dono", "dono", E.dono)}${field("WhatsApp", "whats", E.whats)}${field("Instagram", "insta", E.insta)}${field("Endereço", "endereco", E.endereco, { full: true })}</div>
          <button class="btn primary mt" id="cf-save">Salvar dados</button>
        </div>
        <div class="card"><h3>Backup e dados</h3>
          <p class="sub" style="margin-bottom:14px">Os dados ficam salvos neste aparelho. Exporte um backup de vez em quando e importe em outro aparelho para continuar de onde parou.</p>
          <div class="row" style="flex-wrap:wrap"><button class="btn" id="cf-exp">${ic("download")}Exportar backup</button><button class="btn" id="cf-imp">Importar backup</button><input type="file" id="cf-file" accept=".json" class="hidden"></div>
          <div class="sect" style="margin:20px 0 12px"><span>Demonstração</span></div>
          <p class="sub" style="margin-bottom:14px">Os dados atuais são fictícios, para apresentação. Quando for usar de verdade, apague tudo e comece do zero.</p>
          <div class="row" style="flex-wrap:wrap"><button class="btn" id="cf-demo">Restaurar dados de demonstração</button><button class="btn danger" id="cf-clear">Apagar tudo e começar</button></div>
        </div>
      </div>`;
    $("#cf-save", el).onclick = () => { Object.assign(Store.data.empresa, formData(el)); Store.save(); toast("Dados salvos"); };
    $("#cf-exp", el).onclick = () => download(`jrpneus-backup-${todayISO()}.json`, JSON.stringify(Store.data));
    $("#cf-imp", el).onclick = () => $("#cf-file", el).click();
    $("#cf-file", el).onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => { try { const d = JSON.parse(r.result); if (!d.clientes || !d.os) throw 0; Store.data = d; Store.save(); toast("Backup importado"); rerender(); } catch (x) { toast("Arquivo inválido"); } };
      r.readAsText(f);
    };
    $("#cf-demo", el).onclick = () => confirmBox("Substituir tudo pelos dados de demonstração?", () => { Store.reset(); toast("Dados de demonstração restaurados"); rerender(); }, "Restaurar");
    $("#cf-clear", el).onclick = () => confirmBox("Apagar todos os clientes, ordens, estoque e lançamentos? Isso não pode ser desfeito.", () => {
      const e = Store.data.empresa; Store.clear(); Store.data.empresa = e;
      Store.data.servicos = seedData().servicos; Store.save(); toast("Tudo limpo. Pode começar!"); rerender();
    }, "Apagar tudo");
  }
};
