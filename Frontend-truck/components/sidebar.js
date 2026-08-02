/* Sidebar única Horizon (padrão "Operações de Armazém" premium).
   Uso: cada página inclui <div id="sidebar-root" data-active="painel"></div>
   no início do <body> e <script src="components/sidebar.js"></script> no fim.
    Valores de data-active: painel | envios | suporte | frota | armazem | rotas | financeiro | analises | cadastros.
   Com colapso: quando fechada, vira um rail de 64px com ícones (estilo Cargo-Details),
   persistido em localStorage (chave pl-sidebar-collapsed).
   Requer Tailwind CDN e Font Awesome (o link do FA é injetado se ausente). */

(function () {
  "use strict";

  var COLLAPSED_KEY = "pl-sidebar-collapsed";

  var root = document.getElementById("sidebar-root");
  if (!root) return;

  var active = root.getAttribute("data-active") || "painel";
  var collapsed = localStorage.getItem(COLLAPSED_KEY) === "1";

  if (!document.querySelector('link[href*="font-awesome"]')) {
    var fa = document.createElement("link");
    fa.rel = "stylesheet";
    fa.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css";
    document.head.appendChild(fa);
  }

  if (!document.getElementById("pl-sidebar-styles")) {
    var style = document.createElement("style");
    style.id = "pl-sidebar-styles";
    style.textContent =
      ".scrollbar-hide::-webkit-scrollbar{display:none}" +
      ".scrollbar-hide{-ms-overflow-style:none;scrollbar-width:none}";
    document.head.appendChild(style);
  }

  var menuItems = [
    { id: "painel", icon: "fa-chart-pie", label: "Painel" },
    { id: "envios", icon: "fa-box", label: "Envios &amp; Entregas" },
    { id: "suporte", icon: "fa-headset", label: "Suporte e Comunicação" },
    { id: "frota", icon: "fa-truck", label: "Gestão da Frota", children: [
      { label: "Todos os Veículos" },
      { label: "Caminhões Ativos" },
      { label: "Manutenção &amp; Reparos", badge: "2" },
      { label: "Combustível &amp; Telemetria" },
      { label: "Diretório de Motoristas" },
    ]},
    { id: "armazem", icon: "fa-warehouse", label: "Operações de Armazém" },
    { id: "rotas", icon: "fa-map-location-dot", label: "Planejamento de Rotas", badge: "3" },
    { id: "financeiro", icon: "fa-coins", label: "Financeiro" },
    { id: "analises", icon: "fa-chart-line", label: "Análises &amp; Relatórios" },
    { id: "cadastros", icon: "fa-address-book", label: "Cadastros" },
  ];

  function itemLink(item, isTop) {
    var isActive = active === item.id;
    var cls = isTop
      ? "flex items-center gap-3 px-2 py-2.5 bg-emerald-50 text-emerald-500 rounded-lg font-medium mb-1 relative"
      : "flex items-center gap-3 px-2 py-2 text-gray-600 hover:bg-gray-50 rounded-lg font-medium mb-1 group";
    var iconCls = isTop
      ? "fa-solid " + item.icon + " w-5 text-center"
      : "fa-solid " + item.icon + " w-5 text-center text-gray-400 group-hover:text-gray-600";
    var bar = isActive ? '<div class="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-emerald-500 rounded-r"></div>' : "";
    var badge = item.badge
      ? '<span class="bg-gray-800 text-white text-xs px-1.5 py-0.5 rounded-full font-semibold">' + item.badge + "</span>"
      : "";
    return (
      '<a class="' + cls + '" href="#">' +
        bar +
        '<i class="' + iconCls + '"></i>' +
        "<span class='flex-1'>" + item.label + "</span>" +
        badge +
      "</a>"
    );
  }

  function renderGroup(items) {
    var html = "";
    items.forEach(function (item) {
      if (item.children) {
        var isTopActive = active === item.id;
        var topCls = isTopActive
          ? "flex items-center justify-between w-full px-2 py-2 text-emerald-500 bg-emerald-50 rounded-lg font-medium mb-1 relative"
          : "flex items-center justify-between w-full px-2 py-2 text-gray-600 hover:bg-gray-50 rounded-lg font-medium mb-1 group";
        var iconCls = isTopActive
          ? "fa-solid " + item.icon + " w-5 text-center"
          : "fa-solid " + item.icon + " w-5 text-center text-gray-400 group-hover:text-gray-600";
        var bar = isTopActive ? '<div class="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-emerald-500 rounded-r"></div>' : "";
        html +=
          '<div class="mb-1">' +
            '<button class="' + topCls + '" type="button">' +
              bar +
              '<div class="flex items-center gap-3">' +
                '<i class="' + iconCls + '"></i>' +
                item.label +
              "</div>" +
              '<i class="fa-solid fa-chevron-down text-xs text-gray-400"></i>' +
            "</button>" +
            '<div class="ml-9 mt-1 space-y-1">';
        item.children.forEach(function (child) {
          html +=
            '<a class="flex items-center justify-between px-2 py-1.5 text-gray-500 hover:text-gray-900 rounded-lg" href="#">' +
              child.label +
              (child.badge
                ? '<span class="bg-gray-200 text-gray-600 text-xs px-1.5 py-0.5 rounded-full font-semibold">' + child.badge + "</span>"
                : "") +
            "</a>";
        });
        html += "</div></div>";
      } else {
        html += itemLink(item, active === item.id);
      }
    });
    return html;
  }

  function railButton(item) {
    var isActive = active === item.id;
    var cls = isActive
      ? "text-emerald-500 bg-emerald-50 rounded-lg p-2"
      : "text-gray-500 hover:text-emerald-600 transition-colors";
    return (
      '<button class="' + cls + '" type="button" title="' + item.label + '">' +
        '<i class="fa-solid ' + item.icon + '"></i>' +
      "</button>"
    );
  }

  function buildExpanded() {
    return (
      '<aside class="w-64 bg-white border-r border-gray-200 flex flex-col h-full z-10 shrink-0 relative">' +
        '<div class="p-4 flex items-center gap-2">' +
          '<div class="w-8 h-8 bg-emerald-500 rounded text-white flex items-center justify-center font-bold text-xl">H</div>' +
          '<span class="font-bold text-lg text-gray-900">Horizon</span>' +
          '<button class="pl-toggle ml-auto text-gray-400 hover:text-gray-600" type="button" title="Recolher sidebar"><i class="fa-solid fa-bars"></i></button>' +
        "</div>" +
        '<div class="px-4 pb-4">' +
          '<div class="relative">' +
            '<i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>' +
            '<input class="w-full pl-9 pr-10 py-2 bg-gray-50 border-gray-200 rounded-lg text-sm focus:ring-emerald-500 focus:border-emerald-500" placeholder="Pesquisar.." type="text"/>' +
            '<span class="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 border rounded px-1">\u2318F</span>' +
          "</div>" +
        "</div>" +
        '<div class="flex-1 overflow-y-auto scrollbar-hide px-3 pb-4">' +
          '<div class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 ml-2">Menu Principal</div>' +
          renderGroup(menuItems) +
        "</div>" +
        '<div class="px-4 py-4 border-t border-gray-200">' +
          '<a class="flex items-center gap-3 px-2 py-1.5 text-gray-600 hover:bg-gray-50 rounded-lg font-medium mb-2" href="#">' +
            '<i class="fa-solid fa-gear w-5 text-center text-gray-400"></i> Configurações' +
          "</a>" +
          '<div class="flex items-center justify-between px-2 py-1.5">' +
            '<div class="flex items-center gap-3 text-gray-600 font-medium">' +
              '<i class="fa-solid fa-moon w-5 text-center text-gray-400"></i> Modo Escuro' +
            "</div>" +
            '<div class="w-8 h-4 bg-gray-200 rounded-full relative cursor-pointer">' +
              '<div class="absolute left-0.5 top-0.5 w-3 h-3 bg-white rounded-full shadow-sm"></div>' +
            "</div>" +
          "</div>" +
        "</div>" +
      "</aside>"
    );
  }

  function buildCollapsed() {
    var railMenu = menuItems.map(railButton).join("");

    return (
      '<nav class="w-16 bg-white border-r border-gray-200 flex flex-col items-center py-4 justify-between shrink-0" data-purpose="side-navigation">' +
        '<div class="flex flex-col gap-6 items-center">' +
          '<button class="pl-toggle w-8 h-8 bg-emerald-500 rounded text-white flex items-center justify-center font-bold text-lg mb-4" type="button" title="Expandir sidebar">H</button>' +
          '<button class="text-gray-500 hover:text-emerald-600 transition-colors" type="button" title="Pesquisar"><i class="fa-solid fa-magnifying-glass"></i></button>' +
          railMenu +
        "</div>" +
        '<div class="flex flex-col gap-6 items-center">' +
          '<button class="text-gray-500 hover:text-emerald-600 transition-colors" type="button" title="Configurações"><i class="fa-solid fa-gear"></i></button>' +
          '<button class="text-gray-500 hover:text-emerald-600 transition-colors" type="button" title="Modo Escuro"><i class="fa-solid fa-moon"></i></button>' +
        "</div>" +
      "</nav>"
    );
  }

  var mount = root.parentNode;
  var current = null;

  function render() {
    var html = collapsed ? buildCollapsed() : buildExpanded();
    var wrap = document.createElement("div");
    wrap.innerHTML = html.trim();
    var node = wrap.firstChild;
    mount.replaceChild(node, current || root);
    current = node;

    node.querySelectorAll(".pl-toggle").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        collapsed = !collapsed;
        localStorage.setItem(COLLAPSED_KEY, collapsed ? "1" : "0");
        render();
      });
    });
  }

  render();
})();
