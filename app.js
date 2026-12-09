(function () {
  "use strict";
  var root = document.documentElement.getAttribute("data-root") || "./";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function track(n, p) { if (window.saiTrack) window.saiTrack(n, p); }

  /* ---------- Navigation ---------- */
  var nav = $("#nav"), burger = $("#burger");
  function closeAll(except) { $$(".nav li.open, .lang.open").forEach(function (li) { if (li !== except) { li.classList.remove("open"); var b = $(".top", li); if (b) b.setAttribute("aria-expanded", "false"); } }); }
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var o = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", o ? "true" : "false");
      document.body.style.overflow = o ? "hidden" : "";
    });
  }
  $$(".nav button.top, .lang button").forEach(function (b) {
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      var li = b.parentElement, o = !li.classList.contains("open");
      closeAll(li); li.classList.toggle("open", o); b.setAttribute("aria-expanded", o ? "true" : "false");
    });
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".nav li, .lang")) closeAll(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeAll(); closeSearch(); if (nav && nav.classList.contains("open")) { nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; burger.focus(); } }
  });

  /* ---------- Theme ---------- */
  var tbtn = $("#themeBtn");
  if (tbtn) tbtn.addEventListener("click", function () {
    var cur = document.documentElement.getAttribute("data-theme");
    if (!cur) cur = (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
    var next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("sai_theme", next); } catch (e) {}
    tbtn.setAttribute("aria-pressed", next === "dark" ? "true" : "false");
  });

  /* ---------- Language preference ---------- */
  $$("[data-lang]").forEach(function (a) {
    a.addEventListener("click", function () {
      try { localStorage.setItem("sai_lang", a.getAttribute("data-lang")); } catch (e) {}
      track("language_select", { language: a.getAttribute("data-lang") });
    });
  });

  /* ---------- Scroll reveal ---------- */
  var rv = $$(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add("in"); });

  /* ---------- Gentle petals & golden motes (homepage only, never with reduced motion) ---------- */
  if (document.body.hasAttribute("data-fx") && !reduce && !(navigator.connection && navigator.connection.saveData)) {
    var holder = document.createElement("div"); holder.className = "petals"; holder.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 9; i++) {
      var p = document.createElement("i"); p.className = "petal" + (i % 3 === 0 ? " g" : "");
      p.style.left = (Math.random() * 100) + "vw"; p.style.animationDuration = (16 + Math.random() * 14) + "s"; p.style.animationDelay = (-Math.random() * 20) + "s";
      p.style.scale = (0.7 + Math.random() * 0.8); holder.appendChild(p);
    }
    for (var j = 0; j < 14; j++) {
      var m = document.createElement("i"); m.className = "mote";
      m.style.left = (Math.random() * 100) + "vw"; m.style.top = (10 + Math.random() * 80) + "vh"; m.style.animationDuration = (6 + Math.random() * 6) + "s"; m.style.animationDelay = (-Math.random() * 8) + "s";
      holder.appendChild(m);
    }
    document.body.appendChild(holder);
  }

  /* ---------- Share helpers ---------- */
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var url = b.getAttribute("data-copy");
      function done() { var t = b.textContent; b.textContent = "Copied ✓"; setTimeout(function () { b.textContent = t; }, 1800); track("share", { method: "copy_link", content_type: b.getAttribute("data-type") || "page" }); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { window.prompt("Copy this link:", url); });
      else window.prompt("Copy this link:", url);
    });
  });
  $$("[data-native-share]").forEach(function (b) {
    if (!navigator.share) { b.classList.add("hidden"); return; }
    b.addEventListener("click", function () {
      navigator.share({ title: b.getAttribute("data-title") || document.title, url: b.getAttribute("data-native-share") }).then(function () { track("share", { method: "native", content_type: b.getAttribute("data-type") || "page" }); }, function () {});
    });
  });
  $$(".share a[data-method]").forEach(function (a) { a.addEventListener("click", function () { track("share", { method: a.getAttribute("data-method"), content_type: a.getAttribute("data-type") || "page" }); }); });

  /* ---------- Global search (client-side index built at deploy time) ---------- */
  var idxP = null, modal = $("#searchModal"), sInput = $("#searchInput"), sList = $("#searchResults"), idx = null, lastFocus = null;
  function openSearch() {
    if (!modal) return; lastFocus = document.activeElement; modal.classList.add("show"); sInput.value = ""; sList.innerHTML = ""; setTimeout(function () { sInput.focus(); }, 30);
    if (!idxP) idxP = fetch(root + "search-index.json").then(function (r) { return r.json(); }).then(function (j) { idx = j; }).catch(function () { idx = []; });
  }
  function closeSearch() { if (modal && modal.classList.contains("show")) { modal.classList.remove("show"); if (lastFocus) lastFocus.focus(); } }
  window.closeSearch = closeSearch;
  var sb = $("#searchBtn"); if (sb) sb.addEventListener("click", openSearch);
  if (modal) {
    modal.addEventListener("click", function (e) { if (e.target === modal) closeSearch(); });
    var tmr;
    sInput.addEventListener("input", function () {
      var q = sInput.value.trim().toLowerCase(); sList.innerHTML = "";
      if (q.length < 2) return;
      if (!idx) { if (idxP) idxP.then(function () { sInput.dispatchEvent(new Event("input")); }); return; }
      var terms = q.split(/\s+/);
      var res = idx.map(function (it) { var h = (it.t + " " + it.d + " " + (it.k || "")).toLowerCase(), s = 0; for (var i = 0; i < terms.length; i++) { if (h.indexOf(terms[i]) < 0) return null; s += it.t.toLowerCase().indexOf(terms[i]) >= 0 ? 3 : 1; } return { it: it, s: s }; })
        .filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 8);
      if (!res.length) { var li = document.createElement("li"); li.textContent = "No pages found. Try a word like “pooja”, “udi” or “vrat”."; sList.appendChild(li); }
      res.forEach(function (r) {
        var li = document.createElement("li"), a = document.createElement("a"), s = document.createElement("small");
        a.href = root + r.it.u; a.textContent = r.it.t; s.textContent = r.it.d; a.appendChild(s); li.appendChild(a); sList.appendChild(li);
      });
      clearTimeout(tmr); tmr = setTimeout(function () { track("site_search", { results: res.length }); }, 900);
    });
  }

  /* ---------- PWA service worker ---------- */
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    window.addEventListener("load", function () { navigator.serviceWorker.register(root + "sw.js").catch(function () {}); });
  }
})();
