(function () {
  "use strict";

  var C = Object.assign({
    linkEssencial: "", linkCompleto: "", precoEssencial: "14,90", precoCompleto: "29,90",
    garantiaDias: 7, pixelId: "", emailContato: "", nomeEmpresa: "", cnpj: ""
  }, window.CONFIG || {});

  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function escrever(seletor, texto) { $$(seletor).forEach(function (el) { el.textContent = texto; }); }

  // "29,90" ou 27.9 -> 27.9
  function numero(v) {
    if (typeof v === "number") return v;
    var t = String(v).replace(/[^\d.,]/g, "");
    if (t.indexOf(",") > -1) t = t.replace(/\./g, "").replace(",", ".");
    return t === "" ? NaN : Number(t);
  }

  /* ---------- Dados do config (todas as páginas) ---------- */
  escrever("[data-dias]", parseInt(C.garantiaDias, 10) || 7);
  [["nome", C.nomeEmpresa], ["cnpj", C.cnpj && "CNPJ " + C.cnpj]].forEach(function (par) {
    if (!par[1]) return;
    $$('[data-empresa="' + par[0] + '"]').forEach(function (el) { el.textContent = par[1]; el.hidden = false; });
  });
  if (C.emailContato) {
    $$("[data-email]").forEach(function (a) { a.textContent = C.emailContato; a.href = "mailto:" + C.emailContato; });
    $$("[data-se-email]").forEach(function (el) { el.hidden = false; });
  }

  /* ---------- Parâmetros de anúncio ----------
     Ficam guardados na sessão para não se perderem se a pessoa
     abrir a Política de Privacidade e voltar. */
  var parametros = new URLSearchParams(location.search);
  try {
    if (parametros.toString()) sessionStorage.setItem("params", parametros.toString());
    else parametros = new URLSearchParams(sessionStorage.getItem("params") || "");
  } catch (e) { /* sem sessionStorage: segue só com a URL */ }

  if (!document.body.hasAttribute("data-venda")) return;

  function montarLink(link) {
    link = String(link || "").trim();
    if (!link) return "";
    if (!/^https?:\/\//i.test(link)) link = "https://" + link;
    try {
      var url = new URL(link);
      var jaTinha = new Set(url.searchParams.keys());
      parametros.forEach(function (valor, chave) {
        if (!jaTinha.has(chave)) url.searchParams.append(chave, valor);
      });
      return url.href;
    } catch (e) { return ""; }
  }

  /* ---------- Pixel da Meta ---------- */
  if (C.pixelId) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
      // Os eventos entram na fila na hora. O arquivo da Meta (pesado) espera a imagem do topo, no máximo 1 segundo.
      var foi = false, topo = b.querySelector(".mockup");
      function carregar() {
        if (foi) return; foi = true;
        t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      }
      if (!topo || topo.complete) carregar();
      else { topo.addEventListener("load", carregar); topo.addEventListener("error", carregar); setTimeout(carregar, 1000); }
      f.addEventListener("pointerdown", carregar, { once: true, passive: true })
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", String(C.pixelId));
    window.fbq("track", "PageView");
    window.fbq("track", "ViewContent", { content_name: "+300 Perfumes Artesanais para Fazer e Vender" });
  }

  /* ---------- Preços e botões de compra ---------- */
  [["essencial", "linkEssencial", "precoEssencial"], ["completo", "linkCompleto", "precoCompleto"]].forEach(function (p) {
    var plano = p[0], valor = numero(C[p[2]]);
    if (!isNaN(valor)) {
      escrever('[data-preco="' + plano + '"]', "R$\u00a0" + valor.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    }
    var botao = $('[data-comprar="' + plano + '"]'), href = montarLink(C[p[1]]);
    if (!href) {
      console.warn("Falta preencher " + p[1] + " no config.js. Por enquanto o botão só rola até a oferta.");
      return; // o botão continua apontando para #oferta
    }
    botao.href = href;
    // Deixa a conexão com o checkout pronta quando a oferta se aproxima
    if (window.IntersectionObserver) {
      var olho = new IntersectionObserver(function (vistos) {
        if (!vistos.some(function (v) { return v.isIntersecting; })) return;
        olho.disconnect();
        var l = document.createElement("link"); l.rel = "preconnect"; l.href = new URL(href).origin; document.head.appendChild(l);
      }, { rootMargin: "300px" });
      olho.observe(botao);
    }
    botao.addEventListener("click", function () {
      if (window.fbq) window.fbq("trackCustom", "CliqueCheckout", { plano: plano, value: valor, currency: "BRL" });
    });
  });
})();
