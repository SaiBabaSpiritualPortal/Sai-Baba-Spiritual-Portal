/* Analytics helpers. The gtag base tag + consent default live inline in every page <head>
   (so the Measurement ID appears in the HTML). This file adds consent UI and meaningful events.
   Privacy rule: never send what a visitor typed (questions, chits, stories, names). */
(function () {
  "use strict";
  var KEY = "sai_consent_v1";
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function gt() { if (typeof window.gtag === "function") window.gtag.apply(null, arguments); }

  window.saiTrack = function (name, params) {
    try { gt("event", name, params || {}); } catch (e) {}
  };

  function applyConsent(v) {
    gt("consent", "update", { analytics_storage: v === "granted" ? "granted" : "denied" });
  }

  function banner() {
    var el = document.getElementById("consent");
    if (!el) return;
    if (!get()) el.classList.add("show");
    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-consent]");
      if (!b) return;
      var v = b.getAttribute("data-consent");
      set(v); applyConsent(v); el.classList.remove("show");
    });
    var reopen = document.querySelectorAll("[data-consent-open]");
    for (var i = 0; i < reopen.length; i++) reopen[i].addEventListener("click", function (e) { e.preventDefault(); el.classList.add("show"); });
  }

  function pageEvents() {
    var ev = document.body.getAttribute("data-event");
    if (ev) window.saiTrack(ev, { page_path: location.pathname });
  }

  function clicks() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest("a[href]");
      if (a) {
        var u;
        try { u = new URL(a.href, location.href); } catch (err) { u = null; }
        if (u && /^https?:$/.test(u.protocol) && u.hostname !== location.hostname) {
          window.saiTrack("outbound_click", { link_domain: u.hostname, link_url: u.origin + u.pathname });
        }
      }
      var t = e.target.closest("[data-track]");
      if (t) {
        var p = {};
        for (var i = 0; i < t.attributes.length; i++) {
          var n = t.attributes[i].name;
          if (n.indexOf("data-track-") === 0) p[n.slice(11).replace(/-/g, "_")] = t.attributes[i].value;
        }
        window.saiTrack(t.getAttribute("data-track"), p);
      }
    }, true);
  }

  document.addEventListener("DOMContentLoaded", function () { banner(); pageEvents(); clicks(); });
})();
