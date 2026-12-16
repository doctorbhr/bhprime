/* Painel "agora em Goiânia": mostra a hora de Goiânia e o que está disponível.
   Horário oficial: remoto 8h–22h todos os dias; visitas todos os dias a partir das 12h. */
(function () {
  function agora() {
    try {
      var p = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      var h = 0, m = 0;
      p.forEach(function (x) { if (x.type === "hour") h = +x.value % 24; if (x.type === "minute") m = +x.value; });
      return { h: h, m: m };
    } catch (e) { return null; }
  }
  function marcar(el, estado, txt) {
    if (!el) return;
    el.className = estado;
    var s = el.querySelector("[data-remoto-txt],[data-visita-txt]");
    if (s) s.textContent = txt;
  }
  function atualizar() {
    var t = agora();
    if (!t) return;
    var hh = (t.h < 10 ? "0" : "") + t.h + ":" + (t.m < 10 ? "0" : "") + t.m;
    document.querySelectorAll("[data-hora]").forEach(function (e) { e.textContent = hh; });
    document.querySelectorAll("[data-dia]").forEach(function (e) { e.textContent = "agora em Goiânia"; });
    var aberto = t.h >= 8 && t.h < 22;
    document.querySelectorAll("[data-remoto]").forEach(function (e) {
      if (aberto) marcar(e, "ok", "Disponível agora. Respondo pelo WhatsApp.");
      else marcar(e, "fora", "Fora do horário. Deixe a mensagem e eu respondo a partir das 8h.");
    });
    document.querySelectorAll("[data-visita]").forEach(function (e) {
      if (t.h >= 12 && t.h < 22) marcar(e, "ok", "Horário de visitas aberto. Combine pelo WhatsApp.");
      else if (t.h >= 8 && t.h < 12) marcar(e, "espera", "Hoje a partir das 12h. Já dá para combinar.");
      else marcar(e, "espera", "Amanhã a partir das 12h. Deixe a mensagem para agendar.");
    });
  }
  atualizar();
  setInterval(atualizar, 30000);
  document.querySelectorAll("[data-ano]").forEach(function (e) { e.textContent = new Date().getFullYear(); });

  var formulario = document.getElementById("form-orcamento");
  if (formulario) {
    var servico = document.getElementById("orcamento-servico");
    var servicoInicial = new URLSearchParams(window.location.search).get("servico");
    if (servicoInicial && Array.prototype.some.call(servico.options, function (opcao) { return opcao.value === servicoInicial; })) {
      servico.value = servicoInicial;
    }

    formulario.addEventListener("submit", function (evento) {
      evento.preventDefault();
      var campos = new FormData(formulario);
      var obrigatorios = formulario.querySelectorAll("[required]");
      var invalido = Array.prototype.some.call(obrigatorios, function (campo) {
        return campo.type === "radio"
          ? !formulario.querySelector('input[name="' + campo.name + '"]:checked')
          : !campo.value.trim();
      });
      var aviso = document.getElementById("orcamento-aviso");
      aviso.hidden = !invalido;
      if (invalido) {
        var primeiroInvalido = Array.prototype.find.call(obrigatorios, function (campo) {
          return campo.type === "radio"
            ? !formulario.querySelector('input[name="' + campo.name + '"]:checked')
            : !campo.value.trim();
        });
        if (primeiroInvalido) primeiroInvalido.focus();
        return;
      }

      var texto = [
        "Olá! Gostaria de pedir um orçamento.",
        "Nome: " + campos.get("nome").trim().replace(/\s+/g, " "),
        "Atendimento para: " + campos.get("tipo"),
        "Cidade: " + formulario.querySelector("#orcamento-cidade").selectedOptions[0].textContent,
        "Serviço: " + servico.selectedOptions[0].textContent,
        "Problema: " + campos.get("problema").trim().replace(/\s+/g, " ")
      ].join("\n");
      window.open("https://wa.me/5562982995578?text=" + encodeURIComponent(texto), "_blank", "noopener,noreferrer");
    });
  }
})();
