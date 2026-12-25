(function () {
  "use strict";
  var datos = window.TELZAP || {};
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* WhatsApp: sin número configurado, WhatsApp pide elegir el contacto */
  function enlaceWa(texto) {
    var numero = String(datos.whatsapp || "").replace(/\D/g, "");
    return "https://wa.me/" + numero + "?text=" + encodeURIComponent(texto);
  }
  function prepararWa(a) {
    a.href = enlaceWa(a.dataset.wa);
    a.target = "_blank";
    a.rel = "noopener";
  }
  $$("[data-wa]").forEach(prepararWa);

  /* Contacto directo, solo si está en config.js */
  function agregarContacto(texto, href) {
    var li = document.createElement("li"), a = document.createElement("a");
    a.href = href; a.textContent = texto;
    li.appendChild(a); $("#contacto").appendChild(li);
  }
  if (datos.telefono) agregarContacto(datos.telefono, "tel:" + datos.telefono.replace(/[^\d+]/g, ""));
  if (datos.correo) agregarContacto(datos.correo, "mailto:" + datos.correo);
  $("#anio").textContent = new Date().getFullYear();

  /* Menú en celular */
  var menu = $("#menu"), botonMenu = $(".menu-boton");
  function abrirMenu(abrir) {
    menu.classList.toggle("abierto", abrir);
    botonMenu.setAttribute("aria-expanded", abrir);
    botonMenu.textContent = abrir ? "Cerrar" : "Menú";
  }
  botonMenu.addEventListener("click", function () { abrirMenu(!menu.classList.contains("abierto")); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) abrirMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("abierto")) { abrirMenu(false); botonMenu.focus(); }
  });

  /* Servicios: cada pestaña enciende su capa en el plano */
  var tabs = $$('[role="tab"]');
  function mostrar(tab, enfocar) {
    tabs.forEach(function (t) {
      var activa = t === tab;
      t.setAttribute("aria-selected", activa);
      t.tabIndex = activa ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !activa;
    });
    $$(".capa").forEach(function (c) { c.classList.toggle("activa", c.dataset.capa === tab.dataset.capa); });
    if (enfocar) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { mostrar(t); });
    t.addEventListener("keydown", function (e) {
      var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault();
      mostrar(tabs[(n + tabs.length) % tabs.length], true);
    });
  });
  mostrar(tabs[0]);

  /* Formulario */
  var form = $("#formulario");
  function marcar(nombre, valor) {
    $$('#formulario input[name="' + nombre + '"]').forEach(function (i) { if (i.value === valor) i.checked = true; });
  }
  $$("[data-servicio]").forEach(function (a) {
    a.addEventListener("click", function () {
      marcar("servicio", a.dataset.servicio);
      if (a.dataset.lugar) marcar("lugar", a.dataset.lugar);
      $("#error-servicio").hidden = true;
    });
  });
  form.addEventListener("change", function () {
    if (form.querySelector('[name="servicio"]:checked')) $("#error-servicio").hidden = true;
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var servicios = $$('#formulario [name="servicio"]:checked').map(function (i) { return i.value; });
    if (!servicios.length) {
      $("#error-servicio").hidden = false;
      form.querySelector('[name="servicio"]').focus();
      return;
    }
    var v = function (n) { return form.elements[n].value.trim(); };
    var lineas = ["Hola TelZap, quiero cotizar."];
    if (v("nombre")) lineas.push("Nombre: " + v("nombre"));
    lineas.push("Servicio: " + servicios.join(", "));
    lineas.push("Lugar: " + v("lugar"));
    if (v("sector")) lineas.push("Sector: " + v("sector"));
    if (v("detalle")) lineas.push("Detalle: " + v("detalle"));
    window.open(enlaceWa(lineas.join("\n")), "_blank", "noopener");
  });

  /* Cobertura */
  var base = $('.pueblo[data-sector="Zapallar"] circle');
  function elegirSector(nombre) {
    var otro = nombre === "otro", texto, trazo = "";
    $$(".sectores button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.sector === nombre); });
    $$(".pueblo").forEach(function (p) {
      p.classList.toggle("activa", p.dataset.sector === nombre || p.dataset.sector === "Zapallar");
      if (p.dataset.sector === nombre && nombre !== "Zapallar") {
        var c = p.querySelector("circle");
        trazo = "M" + base.getAttribute("cx") + " " + base.getAttribute("cy") + "L" + c.getAttribute("cx") + " " + c.getAttribute("cy");
      }
    });
    $("#tramo").setAttribute("d", trazo);
    if (otro) texto = "Cuéntanos dónde está la propiedad y vemos si podemos llegar.";
    else if (nombre === "Zapallar") texto = "Sí, en Zapallar está nuestra base. Escríbenos y coordinamos una visita.";
    else texto = "Sí, atendemos " + nombre + ". Para internet, revisamos en terreno que tu propiedad tenga vista despejada hacia una antena.";
    $("#sector-texto").textContent = texto;
    var a = $("#sector-boton");
    a.dataset.wa = otro ? "Hola TelZap, quiero saber si llegan a mi sector." : "Hola TelZap, tengo una propiedad en " + nombre + " y quiero consultar por sus servicios.";
    a.querySelector("span").textContent = otro ? "Preguntar por mi sector" : "Consultar por " + nombre;
    prepararWa(a);
    if (!otro) form.elements.sector.value = nombre;
  }
  $$(".sectores button, .pueblo").forEach(function (el) {
    el.addEventListener("click", function () { elegirSector(el.dataset.sector); });
  });

  /* El botón flotante se esconde donde ya hay otro botón de contacto */
  var flotante = $(".flotante"), visibles = new Set();
  if ("IntersectionObserver" in window) {
    var ob = new IntersectionObserver(function (es) {
      es.forEach(function (e) { visibles[e.isIntersecting ? "add" : "delete"](e.target); });
      flotante.classList.toggle("oculto", visibles.size > 0);
    });
    [$(".acciones"), $("#cotizar"), $("#sector-boton")].forEach(function (s) { ob.observe(s); });
  }
})();
