/* Devotional tools. All user input stays in the browser unless a form explicitly says otherwise.
   Nothing typed by a visitor is ever sent to analytics. */
(function () {
  "use strict";
  var D = window.SAI_DATA || {}, C = window.SAI_CONFIG || {};
  var root = document.documentElement.getAttribute("data-root") || "./";
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function track(n, p) { if (window.saiTrack) window.saiTrack(n, p); }
  function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function dayNum(d) { return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }

  /* ---------- Message pool ---------- */
  function pool() {
    var out = [];
    (D.assurances || []).forEach(function (a) { out.push({ text: a, source: "One of the Eleven Assurances (traditional compilation, Sansthan publications)" }); });
    (D.reflections || []).forEach(function (r) { out.push({ text: r, source: "Devotional reflection inspired by Sai Baba’s teachings" }); });
    return out;
  }
  function messageForDay(d) { var p = pool(); return p.length ? p[((dayNum(d) % p.length) + p.length) % p.length] : { text: "Om Sai Ram.", source: "" }; }
  function actionForDay(d) { var a = D.actions || []; return a.length ? a[((dayNum(d) * 3) % a.length + a.length) % a.length] : ""; }
  function randomMessage(seedExtra) { var p = pool(); return p[Math.floor(Math.random() * p.length)]; }

  /* ---------- Message card (canvas) ---------- */
  var SIZES = { story: [1080, 1920, "Phone wallpaper 1080×1920"], square: [1080, 1080, "Square post 1080×1080"], desktop: [1920, 1080, "Desktop wallpaper 1920×1080"], pin: [1000, 1500, "Pinterest pin 1000×1500"] };
  var THEMES = {
    maroon: { bg1: "#4a0c1c", bg2: "#1e0610", ink: "#f8e9bd", accent: "#e2b858", line: "rgba(226,184,88,.55)" },
    ivory: { bg1: "#fffaf0", bg2: "#efdfae", ink: "#4a0c1c", accent: "#b8892f", line: "rgba(184,137,47,.6)" },
    saffron: { bg1: "#e8892a", bg2: "#a8480e", ink: "#fff6dd", accent: "#ffe49a", line: "rgba(255,240,190,.6)" }
  };
  var photoCache = null;
  function loadPhoto() {
    if (photoCache) return photoCache;
    photoCache = new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = root + "sai-baba.JPG"; });
    return photoCache;
  }
  function wrap(ctx, text, maxW) {
    var words = text.split(/\s+/), lines = [], line = "";
    words.forEach(function (w) { var t = line ? line + " " + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
    if (line) lines.push(line); return lines;
  }
  function mandala(ctx, cx, cy, r, col) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.translate(cx, cy);
    for (var ring = 1; ring <= 4; ring++) { ctx.beginPath(); ctx.arc(0, 0, r * ring / 4, 0, Math.PI * 2); ctx.stroke(); }
    for (var i = 0; i < 24; i++) { ctx.save(); ctx.rotate(i * Math.PI / 12); ctx.beginPath(); ctx.ellipse(0, -r * .62, r * .09, r * .3, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  }
  window.saiMakeCard = function (opts) {
    var sz = SIZES[opts.size] || SIZES.story, W = sz[0], H = sz[1], th = THEMES[opts.theme] || THEMES.maroon;
    var cv = document.createElement("canvas"); cv.width = W; cv.height = H; var ctx = cv.getContext("2d");
    var fontsReady = (document.fonts && document.fonts.load) ? Promise.all([document.fonts.load('italic 600 48px "Cormorant Garamond"'), document.fonts.load('700 30px "Poppins"')]).catch(function () {}) : Promise.resolve();
    return Promise.all([fontsReady, opts.photo ? loadPhoto() : Promise.resolve(null)]).then(function (r) {
      var photo = r[1];
      var g = ctx.createLinearGradient(0, 0, W * .3, H); g.addColorStop(0, th.bg1); g.addColorStop(1, th.bg2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      var m = Math.min(W, H);
      mandala(ctx, W / 2, H / 2, m * .62, th.line); ctx.globalAlpha = 1;
      ctx.strokeStyle = th.accent; ctx.lineWidth = 6; ctx.strokeRect(m * .035, m * .035, W - m * .07, H - m * .07);
      ctx.lineWidth = 2; ctx.strokeRect(m * .055, m * .055, W - m * .11, H - m * .11);
      var tx = W / 2, tw = W * .72, ty0 = H * .2, th2 = H * .52, align = "center";
      if (photo) {
        var land = W > H, ax, ay, aw, ah;
        if (land) { aw = W * .3; ah = H * .78; ax = W * .09; ay = H * .11; tx = W * .64; tw = W * .38; ty0 = H * .12; th2 = H * .66; }
        else { aw = W * .46; ah = H * (H > W * 1.3 ? .34 : .36); ax = (W - aw) / 2; ay = H * .09; ty0 = ay + ah + H * .05; th2 = H - ty0 - H * .14; }
        ctx.save(); ctx.beginPath(); ctx.moveTo(ax, ay + ah); ctx.lineTo(ax, ay + aw / 2); ctx.arc(ax + aw / 2, ay + aw / 2, aw / 2, Math.PI, 0); ctx.lineTo(ax + aw, ay + ah); ctx.closePath(); ctx.clip();
        var s = Math.max(aw / photo.width, ah / photo.height), dw = photo.width * s, dh = photo.height * s;
        ctx.drawImage(photo, ax + (aw - dw) / 2, ay + (ah - dh) * .15, dw, dh); ctx.restore();
        ctx.strokeStyle = th.accent; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(ax, ay + ah); ctx.lineTo(ax, ay + aw / 2); ctx.arc(ax + aw / 2, ay + aw / 2, aw / 2, Math.PI, 0); ctx.lineTo(ax + aw, ay + ah); ctx.closePath(); ctx.stroke();
      } else { ty0 = H * .22; th2 = H * .5; }
      var text = opts.text, size = Math.round(m * .075), lines;
      ctx.textAlign = "center"; ctx.fillStyle = th.ink; ctx.textBaseline = "alphabetic";
      for (; size > 22; size -= 2) { ctx.font = 'italic 600 ' + size + 'px "Cormorant Garamond", Georgia, serif'; lines = wrap(ctx, "“" + text + "”", tw); if (lines.length * size * 1.3 <= th2) break; }
      var y = ty0 + (th2 - lines.length * size * 1.3) / 2 + size;
      lines.forEach(function (l, i) { ctx.fillText(l, tx, y + i * size * 1.3); });
      var fs = Math.round(m * .026);
      if (opts.source) { ctx.fillStyle = th.accent; ctx.font = "500 " + fs + 'px "Poppins", Arial, sans-serif'; var sl = wrap(ctx, opts.source, tw); sl.forEach(function (l, i) { ctx.fillText(l, tx, y + lines.length * size * 1.3 + fs * 1.2 + i * fs * 1.4); }); }
      ctx.fillStyle = th.accent; ctx.font = "700 " + Math.round(m * .03) + 'px "Poppins", Arial, sans-serif';
      ctx.fillText("Om Sai Ram", W / 2, H - m * .1);
      ctx.fillStyle = th.ink; ctx.globalAlpha = .8; ctx.font = "500 " + Math.round(m * .02) + 'px "Poppins", Arial, sans-serif';
      ctx.fillText("Sai Baba Spiritual Portal · " + String(C.SITE_URL || "").replace(/^https?:\/\//, "").replace(/\/$/, ""), W / 2, H - m * .062); ctx.globalAlpha = 1;
      return cv;
    });
  };
  function downloadCanvas(cv, name, cb) { cv.toBlob(function (b) { if (!b) return; var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); if (cb) cb(); }, "image/png"); }
  function shareCanvas(cv, text, cb) {
    cv.toBlob(function (b) {
      var f = new File([b], "sai-baba-message.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: text }).then(cb, function () {});
      else if (navigator.share) navigator.share({ text: text + " – " + C.SITE_URL, url: C.SITE_URL }).then(cb, function () {});
      else downloadCanvas(cv, "sai-baba-message.png", cb);
    }, "image/png");
  }
  function waLink(text) { return "https://wa.me/?text=" + encodeURIComponent(text + "\n" + C.SITE_URL); }
  function shareRow(msgFn, type) {
    var row = el("div", "share"); row.appendChild(el("span", null, "Share:"));
    var wa = el("a", null, "WhatsApp"); wa.target = "_blank"; wa.rel = "noopener noreferrer"; wa.setAttribute("data-method", "whatsapp"); wa.setAttribute("data-type", type);
    wa.addEventListener("click", function () { wa.href = waLink(msgFn()); track("share", { method: "whatsapp", content_type: type }); }); wa.href = waLink(msgFn()); row.appendChild(wa);
    var cp = el("button", null, "Copy text"); cp.type = "button"; cp.addEventListener("click", function () { var t = msgFn() + "\n" + C.SITE_URL; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { cp.textContent = "Copied ✓"; setTimeout(function () { cp.textContent = "Copy text"; }, 1600); track("share", { method: "copy_text", content_type: type }); }, function () { window.prompt("Copy:", t); }); });
    row.appendChild(cp);
    if (navigator.share) { var ns = el("button", null, "Share…"); ns.type = "button"; ns.addEventListener("click", function () { navigator.share({ text: msgFn(), url: C.SITE_URL }).then(function () { track("share", { method: "native", content_type: type }); }, function () {}); }); row.appendChild(ns); }
    return row;
  }

  /* ---------- Next Thursday ---------- */
  function nextThursday() { var d = new Date(); d.setHours(12, 0, 0, 0); var add = (4 - d.getDay() + 7) % 7; d.setDate(d.getDate() + add); return d; }
  $$("[data-next-thursday]").forEach(function (n) {
    var t = nextThursday(), isToday = new Date().getDay() === 4;
    n.textContent = (isToday ? "Today is Thursday – " : "Next Thursday: ") + t.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  });

  /* ---------- Today's message (home + daily page) ---------- */
  var today = $("#todayMsg");
  if (today) {
    var now = new Date(), m = messageForDay(now);
    $("#todayText").textContent = m.text; $("#todaySrc").textContent = m.source;
    var a = $("#todayAction"); if (a) a.textContent = actionForDay(now);
    var dt = $("#todayDate"); if (dt) dt.textContent = now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    var sh = $("#todayShare"); if (sh) sh.appendChild(shareRow(function () { return "“" + m.text + "” – Sai Baba Spiritual Portal"; }, "daily_message"));
    var dl = $("#todayDownload");
    if (dl) dl.addEventListener("click", function () { window.saiMakeCard({ text: m.text, source: m.source, size: "square", theme: "maroon", photo: false }).then(function (cv) { downloadCanvas(cv, "sai-baba-daily-message-" + ymd(now) + ".png", function () { track("wallpaper_download", { source: "daily_message", size: "square" }); }); }); });
    var th = $("#thursdayBlock"); if (th && now.getDay() === 4) th.classList.remove("hidden");
    var arc = $("#archiveList");
    if (arc) for (var i = 1; i <= 7; i++) { var d = new Date(now.getTime() - i * 86400000), mm = messageForDay(d), li = el("li"); li.appendChild(el("strong", null, d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }) + " – ")); li.appendChild(document.createTextNode(mm.text)); arc.appendChild(li); }
  }

  /* ---------- Random one-click (home hero quick buttons) ---------- */
  /* ---------- Chits ---------- */
  var chitIn = $("#chitInputs");
  if (chitIn) {
    var MAX = 10, pool2 = $("#chitPool"), submit = $("#submitAllChits"), msg = $("#chitMsg"), out = $("#chitResult");
    function box() { var d = el("div"), t = el("textarea"); t.placeholder = "Write your chit here…"; t.maxLength = 200; t.setAttribute("aria-label", "Chit text"); d.appendChild(t); return d; }
    function reset() { chitIn.innerHTML = ""; chitIn.appendChild(box()); chitIn.appendChild(box()); pool2.innerHTML = ""; out.innerHTML = ""; msg.textContent = ""; submit.disabled = false; submit.textContent = "Submit All Chits"; $("textarea", chitIn).focus(); }
    reset(); $("#chitInputs textarea").blur();
    $("#addChit").addEventListener("click", function () { if ($$("textarea", chitIn).length < MAX) chitIn.appendChild(box()); else msg.textContent = "Maximum " + MAX + " chits allowed."; });
    $$("[data-chit-reset]").forEach(function (b) { b.addEventListener("click", reset); });
    submit.addEventListener("click", function () {
      var list = $$("textarea", chitIn).map(function (t) { return t.value.trim(); }).filter(Boolean);
      if (!list.length) { msg.textContent = "Please write at least one chit."; return; }
      for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = list[i]; list[i] = list[j]; list[j] = t; }
      $$("textarea", chitIn).forEach(function (t) { t.disabled = true; });
      pool2.innerHTML = ""; out.innerHTML = "";
      list.forEach(function (text, idx) {
        var c = el("div", "chit"), b = el("button"); b.type = "button"; b.setAttribute("aria-label", "Open chit " + (idx + 1));
        var f = el("span", "f", "🪔 Chit " + (idx + 1)), bk = el("span", "b", text); b.appendChild(f); b.appendChild(bk); c.appendChild(b); pool2.appendChild(c);
        b.addEventListener("click", function () {
          if (c.classList.contains("open")) return; c.classList.add("open"); b.setAttribute("aria-label", "Chit " + (idx + 1) + ": " + text);
          track("chit_open", { chits_total: list.length });
          out.innerHTML = ""; var box2 = el("div", "reveal-box"); box2.appendChild(el("p", null, "Your chit")); var q = el("blockquote", "say", text); box2.appendChild(q);
          box2.appendChild(el("p", "src", "Accept it with Shraddha (faith) and Saburi (patience). 🙏"));
          var row = el("div", "btn-row"); row.style.justifyContent = "center";
          var d1 = el("button", "btn btn-gold", "Download card"); d1.type = "button"; d1.addEventListener("click", function () { window.saiMakeCard({ text: text, source: "My Sai Chit", size: "square", theme: "maroon" }).then(function (cv) { downloadCanvas(cv, "my-sai-chit.png", function () { track("wallpaper_download", { source: "chit", size: "square" }); }); }); });
          var s1 = el("button", "btn btn-ghost", "Save in this browser"); s1.type = "button"; s1.addEventListener("click", function () { var l = load("sai_saved", []); l.unshift({ t: text, s: "My Sai Chit", d: ymd(new Date()) }); save("sai_saved", l.slice(0, 50)); s1.textContent = "Saved ✓"; track("save_message", { source: "chit" }); });
          row.appendChild(d1); row.appendChild(s1); box2.appendChild(row); box2.appendChild(shareRow(function () { return "“" + text + "” – my Sai Chit"; }, "chit"));
          out.appendChild(box2); out.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
        });
      });
      msg.textContent = "✨ Your " + list.length + " chit" + (list.length > 1 ? "s are" : " is") + " ready. Pick one with faith. 🙏";
      submit.disabled = true; submit.textContent = "Chits ready ✓";
      track("chit_submit", { chits_total: list.length });
      pool2.scrollIntoView({ block: "center" });
    });
  }

  /* ---------- Ask Sai Baba ---------- */
  var askBtn = $("#askReveal");
  if (askBtn) {
    var res = $("#askResult"), last = null;
    function showSaved() {
      var box = $("#savedList"); if (!box) return; box.innerHTML = ""; var l = load("sai_saved", []);
      if (!l.length) { box.appendChild(el("p", null, "Nothing saved yet. Saved messages stay only in this browser.")); return; }
      l.forEach(function (it, i) { var d = el("div", "story"); d.appendChild(el("p", null, it.t)); d.appendChild(el("div", "meta", it.s + " · " + it.d)); var rm = el("button", "btn btn-ghost", "Remove"); rm.type = "button"; rm.style.marginTop = "8px"; rm.addEventListener("click", function () { var x = load("sai_saved", []); x.splice(i, 1); save("sai_saved", x); showSaved(); }); d.appendChild(rm); box.appendChild(d); });
    }
    showSaved();
    askBtn.addEventListener("click", function () {
      var m = randomMessage(); if (last && pool().length > 1) { var tries = 0; while (m.text === last && tries++ < 6) m = randomMessage(); } last = m.text;
      res.innerHTML = ""; var b = el("div", "reveal-box"); b.setAttribute("role", "status");
      b.appendChild(el("p", "eyebrow", "A message for reflection")); b.appendChild(el("blockquote", "say", m.text)); b.appendChild(el("p", "src", m.source));
      b.appendChild(el("p", "note", "This is a devotional reflection, not a prediction, a guaranteed answer, or professional advice. For health, legal, financial or safety matters, please consult a qualified professional."));
      var row = el("div", "btn-row"); row.style.justifyContent = "center";
      var again = el("button", "btn btn-ghost", "Another message"); again.type = "button"; again.addEventListener("click", function () { askBtn.click(); });
      var sv = el("button", "btn btn-ghost", "Save"); sv.type = "button"; sv.addEventListener("click", function () { var l = load("sai_saved", []); l.unshift({ t: m.text, s: m.source, d: ymd(new Date()) }); save("sai_saved", l.slice(0, 50)); sv.textContent = "Saved ✓"; showSaved(); track("save_message", { source: "ask" }); });
      var dl = el("button", "btn btn-gold", "Download card"); dl.type = "button"; dl.addEventListener("click", function () { window.saiMakeCard({ text: m.text, source: m.source, size: "square", theme: "maroon" }).then(function (cv) { downloadCanvas(cv, "sai-baba-message.png", function () { track("wallpaper_download", { source: "ask", size: "square" }); }); }); });
      row.appendChild(again); row.appendChild(sv); row.appendChild(dl); b.appendChild(row); b.appendChild(shareRow(function () { return "“" + m.text + "” – Sai Baba Spiritual Portal"; }, "ask_message"));
      res.appendChild(b);
      track("ask_sai_baba_reveal", { has_question: $("#askQuestion").value.trim() ? "yes" : "no" });
    });
  }

  /* ---------- Naam Jaap & digital mala ---------- */
  var malaEl = $("#mala");
  if (malaEl) {
    var NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 100 100"); svg.setAttribute("aria-hidden", "true");
    var beads = [];
    for (var b = 0; b < 108; b++) { var ang = (b / 108) * Math.PI * 2 - Math.PI / 2, c = document.createElementNS(NS, "circle"); c.setAttribute("cx", 50 + 46 * Math.cos(ang)); c.setAttribute("cy", 50 + 46 * Math.sin(ang)); c.setAttribute("r", b === 0 ? 2.1 : 1.55); c.setAttribute("class", "bead"); svg.appendChild(c); beads.push(c); }
    malaEl.insertBefore(svg, malaEl.firstChild);
    var st = load("sai_jaap", { date: "", today: 0, total: 0, goal: 108, sound: false, hist: {} }), td = ymd(new Date());
    if (!st.hist) st.hist = {};
    if (st.date && st.date !== td && st.today > 0) st.hist[st.date] = st.today;
    if (st.date !== td) { st.date = td; st.today = 0; }
    var cnt = $("#jaapCount"), goalIn = $("#jaapGoal"), prog = $("#jaapProg"), sT = $("#jaapToday"), sTot = $("#jaapTotal"), sR = $("#jaapRounds"), done = $("#jaapDone"), snd = $("#jaapSound"), ac = null;
    goalIn.value = st.goal; snd.checked = !!st.sound;
    function tone(f, d, v) { if (!st.sound) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.type = "sine"; g.gain.value = v; g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch (e) {} }
    function streak() {
      var n = 0, d = new Date(); d.setHours(12, 0, 0, 0);
      if (!(st.hist[ymd(d)] > 0)) d.setDate(d.getDate() - 1);
      while (st.hist[ymd(d)] > 0) { n++; d.setDate(d.getDate() - 1); }
      $("#jaapStreak").textContent = n + (n === 1 ? " day" : " days");
      var wk = $("#jaapWeek"); if (!wk) return; wk.innerHTML = ""; var mx = 1, vals = [];
      for (var i = 6; i >= 0; i--) { var x = new Date(); x.setDate(x.getDate() - i); var v = st.hist[ymd(x)] || 0; vals.push([x, v]); if (v > mx) mx = v; }
      vals.forEach(function (it) { var c = el("div"); c.style.cssText = "flex:1;text-align:center;font-size:.7rem;color:var(--muted)"; var bar = el("div"); bar.style.cssText = "height:" + Math.max(4, Math.round(it[1] / mx * 48)) + "px;background:var(--gold-grad);border-radius:6px;margin:0 auto 4px;width:70%;opacity:" + (it[1] ? 1 : .3); bar.title = it[1] + " chants"; var box = el("div"); box.style.cssText = "height:52px;display:flex;align-items:flex-end;justify-content:center"; box.appendChild(bar); c.appendChild(box); c.appendChild(document.createTextNode(it[0].toLocaleDateString(undefined, { weekday: "narrow" }))); wk.appendChild(c); });
    }
    function render() {
      var pos = st.today % 108; beads.forEach(function (bd, i) { bd.setAttribute("class", "bead" + (i < pos ? " done" : "") + (i === pos ? " cur" : "")); });
      st.hist[td] = st.today; streak();
      cnt.firstChild.nodeValue = String(st.today); sT.textContent = st.today; sTot.textContent = st.total; sR.textContent = Math.floor(st.today / 108);
      prog.style.width = Math.min(100, st.today / st.goal * 100) + "%"; $("#jaapProgWrap").setAttribute("aria-valuenow", Math.min(100, Math.round(st.today / st.goal * 100)));
      if (st.today >= st.goal) { done.classList.remove("hidden"); } else done.classList.add("hidden");
      save("sai_jaap", st);
    }
    cnt.addEventListener("click", function () {
      var before = st.today; st.today++; st.total++; tone(520, .12, .04);
      if (before < st.goal && st.today >= st.goal) { tone(660, 1.4, .06); malaEl.animate([{ filter: "drop-shadow(0 0 0 #ffd37a)" }, { filter: "drop-shadow(0 0 24px #ffd37a)" }, { filter: "drop-shadow(0 0 0 #ffd37a)" }], { duration: 1800 }); track("naam_jaap_goal_complete", { goal: st.goal }); }
      if (st.today === 1 || st.today % 27 === 0) track("naam_jaap_use", { count_today: st.today });
      render();
    });
    goalIn.addEventListener("change", function () { var v = parseInt(goalIn.value, 10); if (!(v >= 1)) v = 108; st.goal = Math.min(100000, v); goalIn.value = st.goal; render(); });
    snd.addEventListener("change", function () { st.sound = snd.checked; render(); });
    $("#jaapUndo").addEventListener("click", function () { if (st.today > 0) { st.today--; st.total = Math.max(0, st.total - 1); render(); } });
    $("#jaapReset").addEventListener("click", function () { if (window.confirm("Reset today’s count to zero?")) { st.today = 0; render(); } });
    render();
    // meditation timer
    var tm = $("#medDisplay"), tmSel = $("#medMinutes"), tmId = null, tmLeft = 0;
    function tfmt() { tm.textContent = pad(Math.floor(tmLeft / 60)) + ":" + pad(tmLeft % 60); }
    function tmSet() { tmLeft = parseInt(tmSel.value, 10) * 60; tfmt(); }
    tmSel.addEventListener("change", function () { if (!tmId) tmSet(); }); tmSet();
    $("#medStart").addEventListener("click", function () {
      if (tmId) return; if (tmLeft <= 0) tmSet(); track("meditation_timer_start", { minutes: tmSel.value });
      tmId = setInterval(function () { tmLeft--; tfmt(); if (tmLeft <= 0) { clearInterval(tmId); tmId = null; tone(440, 2.2, .07); $("#medMsg").textContent = "Your time of silence is complete. Om Sai Ram 🙏"; } }, 1000); $("#medMsg").textContent = "";
    });
    $("#medPause").addEventListener("click", function () { clearInterval(tmId); tmId = null; });
    $("#medReset").addEventListener("click", function () { clearInterval(tmId); tmId = null; tmSet(); $("#medMsg").textContent = ""; });
  }

  /* ---------- Nine Thursday Vrat tracker ---------- */
  var vratGrid = $("#vratGrid");
  if (vratGrid) {
    var vs = load("sai_vrat", { start: "", weeks: [] });
    var startIn = $("#vratStart"), vmsg = $("#vratMsg");
    function parseD(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
    function weekDate(i) { var d = parseD(vs.start); d.setDate(d.getDate() + 7 * i); return d; }
    function vrender() {
      vratGrid.innerHTML = ""; var doneN = 0;
      if (!vs.start) { vratGrid.appendChild(el("p", null, "Choose your first Thursday above to begin.")); $("#vratProg").style.width = "0"; $("#vratCount").textContent = "0 of 9 Thursdays completed"; return; }
      for (var i = 0; i < 9; i++) {
        (function (i) {
          var w = vs.weeks[i] || { done: false, note: "" }, card = el("div", "week" + (w.done ? " done" : "")); if (w.done) doneN++;
          card.appendChild(el("b", null, "Thursday " + (i + 1))); card.appendChild(el("div", "meta", weekDate(i).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })));
          var lab = el("label", "chk"), cb = el("input"); cb.type = "checkbox"; cb.checked = !!w.done; lab.appendChild(cb); lab.appendChild(document.createTextNode(" Completed")); lab.style.margin = "8px 0";
          var ta = el("textarea"); ta.placeholder = "Private journal (stays in this browser)"; ta.value = w.note || ""; ta.maxLength = 500; ta.setAttribute("aria-label", "Journal for Thursday " + (i + 1)); ta.style.minHeight = "70px";
          cb.addEventListener("change", function () { vs.weeks[i] = vs.weeks[i] || {}; vs.weeks[i].done = cb.checked; save("sai_vrat", vs); track("vrat_update", { week: i + 1, completed: cb.checked ? "yes" : "no" }); vrender(); });
          ta.addEventListener("input", function () { vs.weeks[i] = vs.weeks[i] || {}; vs.weeks[i].note = ta.value; save("sai_vrat", vs); });
          card.appendChild(lab); card.appendChild(ta); vratGrid.appendChild(card);
        })(i);
      }
      $("#vratProg").style.width = (doneN / 9 * 100) + "%"; $("#vratCount").textContent = doneN + " of 9 Thursdays completed" + (doneN === 9 ? " – the Vrat is complete. Om Sai Ram 🙏" : "");
    }
    var nt = nextThursday(); startIn.value = vs.start || ymd(nt);
    $("#vratBegin").addEventListener("click", function () {
      var v = startIn.value; if (!v) { vmsg.textContent = "Please pick a date."; return; }
      var d = parseD(v); if (d.getDay() !== 4) { var add = (4 - d.getDay() + 7) % 7; d.setDate(d.getDate() + add); vmsg.textContent = "That date was not a Thursday, so the next Thursday was selected."; } else vmsg.textContent = "";
      vs.start = ymd(d); startIn.value = vs.start; save("sai_vrat", vs); track("vrat_start"); vrender();
    });
    $("#vratReset").addEventListener("click", function () { if (window.confirm("Clear your Vrat progress and journal from this browser?")) { vs = { start: "", weeks: [] }; save("sai_vrat", vs); startIn.value = ymd(nextThursday()); vrender(); } });
    $("#vratIcs").addEventListener("click", function () {
      if (!vs.start) { vmsg.textContent = "Choose and begin your first Thursday first."; return; }
      var L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Sai Baba Spiritual Portal//Vrat//EN", "CALSCALE:GREGORIAN"];
      for (var i = 0; i < 9; i++) { var d = weekDate(i), e = new Date(d.getTime() + 86400000), f = function (x) { return x.getFullYear() + pad(x.getMonth() + 1) + pad(x.getDate()); };
        L.push("BEGIN:VEVENT", "UID:sai-vrat-" + f(d) + "@saibabaspiritualportal", "DTSTAMP:" + f(new Date()) + "T000000Z", "DTSTART;VALUE=DATE:" + f(d), "DTEND;VALUE=DATE:" + f(e), "SUMMARY:Sai Baba Thursday Vrat – week " + (i + 1) + " of 9", "DESCRIPTION:Om Sai Ram. Plan your Thursday pooja and Vrat.", "BEGIN:VALARM", "TRIGGER:-PT12H", "ACTION:DISPLAY", "DESCRIPTION:Sai Baba Thursday Vrat tomorrow", "END:VALARM", "END:VEVENT"); }
      L.push("END:VCALENDAR"); var blob = new Blob([L.join("\r\n")], { type: "text/calendar" }), a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "sai-baba-nine-thursday-vrat.ics"; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); track("vrat_calendar_download");
    });
    vrender();
  }

  /* ---------- Sai Satcharitra reading tracker ---------- */
  var chapGrid = $("#chapterGrid");
  if (chapGrid) {
    var N = 53, base = "https://sai.org.in/sites/default/files/sai-samarth-charita-english-chapter", ls = load("sai_sat", { read: [], mark: [], last: 0, days: [] });
    var cprog = $("#satProg"), ctext = $("#satText"), cont = $("#satContinue"), flt = $("#chapterFilter");
    function rr() {
      chapGrid.innerHTML = "";
      for (var n = 1; n <= N; n++) {
        (function (n) {
          var q = (flt.value || "").trim(); if (q && String(n).indexOf(q) !== 0 && String(n) !== q) return;
          var row = el("div", "chap" + (ls.read.indexOf(n) >= 0 ? " read" : "")), a = el("a", null, "Chapter " + n); a.href = base + n + ".pdf"; a.target = "_blank"; a.rel = "noopener noreferrer";
          a.addEventListener("click", function () { ls.last = n; save("sai_sat", ls); track("satcharitra_chapter_view", { chapter: n }); setTimeout(rr, 50); });
          var bm = el("button", null, ls.mark.indexOf(n) >= 0 ? "★" : "☆"); bm.type = "button"; bm.setAttribute("aria-pressed", ls.mark.indexOf(n) >= 0 ? "true" : "false"); bm.setAttribute("aria-label", "Bookmark chapter " + n);
          bm.addEventListener("click", function () { var i = ls.mark.indexOf(n); if (i >= 0) ls.mark.splice(i, 1); else ls.mark.push(n); save("sai_sat", ls); rr(); });
          var ck = el("button", null, ls.read.indexOf(n) >= 0 ? "✔" : "○"); ck.type = "button"; ck.setAttribute("aria-label", "Mark chapter " + n + " as read"); ck.setAttribute("aria-pressed", ls.read.indexOf(n) >= 0 ? "true" : "false");
          ck.addEventListener("click", function () { var i = ls.read.indexOf(n); if (i >= 0) ls.read.splice(i, 1); else { ls.read.push(n); track("satcharitra_mark_read", { chapter: n }); } save("sai_sat", ls); rr(); });
          row.appendChild(a); row.appendChild(bm); row.appendChild(ck); chapGrid.appendChild(row);
        })(n);
      }
      var pc = Math.round(ls.read.length / N * 100); cprog.style.width = pc + "%"; ctext.textContent = ls.read.length + " of " + N + " chapters read (" + pc + "%)";
      if (ls.last) { cont.href = base + ls.last + ".pdf"; cont.textContent = "Continue reading – Chapter " + ls.last; cont.classList.remove("hidden"); } else cont.classList.add("hidden");
    }
    flt.addEventListener("input", rr);
    $("#satReset").addEventListener("click", function () { if (window.confirm("Clear reading progress and bookmarks from this browser?")) { ls = { read: [], mark: [], last: 0, days: [] }; save("sai_sat", ls); rr(); } });
    rr();
  }

  /* ---------- Sai Satcharitra Parayanam tracker ---------- */
  var pApp = $("#parayanApp");
  if (pApp) {
    var PN = 53, PBASE = "https://sai.org.in/sites/default/files/sai-samarth-charita-english-chapter";
    var ps = load("sai_parayan", { plan: 7, start: "", done: [], notes: {}, finished: 0 });
    var pPlan = $("#pPlan"), pStart = $("#pStart"), pDays = $("#pDays"), pMsg = $("#pMsg");
    function split(n) { var out = [], per = PN / n, a = 1; for (var i = 1; i <= n; i++) { var b = Math.round(per * i); out.push([a, b]); a = b + 1; } return out; }
    function pParse(sv) { var q = sv.split("-"); return new Date(+q[0], +q[1] - 1, +q[2], 12); }
    function pDate(i) { var d = pParse(ps.start); d.setDate(d.getDate() + i); return d; }
    function psave() { save("sai_parayan", ps); }
    function prender() {
      pDays.innerHTML = ""; var parts = split(ps.plan), doneN = ps.done.length, todayStr = ymd(new Date());
      if (!ps.start) { pDays.appendChild(el("p", null, "Choose a plan and a start date, then press “Begin Parayanam”.")); }
      else parts.forEach(function (rg, i) {
        var d = pDate(i), isDone = ps.done.indexOf(i) >= 0, isToday = ymd(d) === todayStr;
        var c = el("div", "week" + (isDone ? " done" : "")); c.appendChild(el("b", null, "Day " + (i + 1) + (isToday ? " – today" : "")));
        c.appendChild(el("div", "meta", d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" })));
        c.appendChild(el("p", null, "Chapters " + rg[0] + (rg[1] > rg[0] ? "–" + rg[1] : ""))).style.margin = "6px 0";
        var links = el("div"); links.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px";
        for (var n = rg[0]; n <= rg[1]; n++) { var a = el("a", "badge", String(n)); a.href = PBASE + n + ".pdf"; a.target = "_blank"; a.rel = "noopener noreferrer"; a.setAttribute("aria-label", "Open chapter " + n + " (official PDF)"); links.appendChild(a); }
        c.appendChild(links);
        var lab = el("label", "chk"), cb = el("input"); cb.type = "checkbox"; cb.checked = isDone; lab.appendChild(cb); lab.appendChild(document.createTextNode(" Day completed"));
        cb.addEventListener("change", function () {
          var k = ps.done.indexOf(i); if (cb.checked && k < 0) ps.done.push(i); if (!cb.checked && k >= 0) ps.done.splice(k, 1);
          track("parayan_day_update", { day: i + 1, plan_days: ps.plan, completed: cb.checked ? "yes" : "no" });
          if (ps.done.length === ps.plan) { ps.finished = (ps.finished || 0) + 1; track("parayan_complete", { plan_days: ps.plan }); }
          psave(); prender();
        });
        var ta = el("textarea"); ta.placeholder = "Private note (stays in this browser)"; ta.maxLength = 400; ta.style.minHeight = "60px"; ta.value = ps.notes[i] || ""; ta.setAttribute("aria-label", "Note for day " + (i + 1));
        ta.addEventListener("input", function () { ps.notes[i] = ta.value; psave(); });
        c.appendChild(lab); c.appendChild(ta); pDays.appendChild(c);
      });
      var pc = ps.start ? Math.round(doneN / ps.plan * 100) : 0; $("#pProg").style.width = pc + "%";
      var txt = ps.start ? doneN + " of " + ps.plan + " days completed (" + pc + "%)" : "Not started";
      if (ps.start && doneN === ps.plan) txt += " – Parayanam complete. Om Sai Ram 🙏";
      $("#pCount").textContent = txt; $("#pFinished").textContent = ps.finished || 0;
      pPlan.value = String(ps.plan); if (ps.start) pStart.value = ps.start;
    }
    pStart.value = ps.start || ymd(new Date());
    $("#pBegin").addEventListener("click", function () {
      var plan = parseInt(pPlan.value, 10); if (!pStart.value) { pMsg.textContent = "Please choose a start date."; return; }
      if (ps.start && (plan !== ps.plan || pStart.value !== ps.start) && ps.done.length && !window.confirm("Changing the plan or start date keeps ticks by day number. Continue?")) return;
      ps.plan = plan; ps.start = pStart.value; ps.done = ps.done.filter(function (d) { return d < plan; }); pMsg.textContent = "Parayanam plan saved."; psave(); track("parayan_start", { plan_days: plan }); prender();
    });
    $("#pReset").addEventListener("click", function () { if (window.confirm("Start a new Parayanam? Current ticks and notes will be cleared (your count of completed Parayanams is kept).")) { ps.start = ""; ps.done = []; ps.notes = {}; psave(); pStart.value = ymd(new Date()); pMsg.textContent = ""; prender(); } });
    $("#pIcs").addEventListener("click", function () {
      if (!ps.start) { pMsg.textContent = "Begin the Parayanam first."; return; }
      var f = function (x) { return x.getFullYear() + pad(x.getMonth() + 1) + pad(x.getDate()); }, parts = split(ps.plan);
      var L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Sai Baba Spiritual Portal//Parayanam//EN", "CALSCALE:GREGORIAN"];
      parts.forEach(function (rg, i) { var d = pDate(i), e = new Date(d.getTime() + 86400000);
        L.push("BEGIN:VEVENT", "UID:sai-parayan-" + f(d) + "-" + i + "@saibabaspiritualportal", "DTSTAMP:" + f(new Date()) + "T000000Z", "DTSTART;VALUE=DATE:" + f(d), "DTEND;VALUE=DATE:" + f(e), "SUMMARY:Sai Satcharitra Parayanam – Day " + (i + 1) + " of " + ps.plan + " (chapters " + rg[0] + "-" + rg[1] + ")", "END:VEVENT"); });
      L.push("END:VCALENDAR"); var blob = new Blob([L.join("\r\n")], { type: "text/calendar" }), a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "sai-satcharitra-parayanam.ics"; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); track("parayan_calendar_download");
    });
    prender();
  }

  /* ---------- Wallpapers / message-card studio ---------- */
  var studio = $("#studio");
  if (studio) {
    var cat = $("#wpCat"), size = $("#wpSize"), theme = $("#wpTheme"), photo = $("#wpPhoto"), custom = $("#wpText"), canvasBox = $("#wpCanvas"), cur = { text: "", source: "" };
    var GREET = { morning: "Good morning. May Sai Baba’s blessings be with you and your family today. Om Sai Ram.", thursday: "Happy Thursday. May Sai Baba’s grace fill your home with peace, faith and patience. Om Sai Ram.", festival: "Wishing you and your family a blessed and peaceful festival. Om Sai Ram." };
    function pick() {
      var c = cat.value;
      if (GREET[c]) { cur = { text: custom.value.trim() || GREET[c], source: "" }; if (!custom.value.trim()) custom.placeholder = GREET[c]; }
      else if (c === "custom") cur = { text: custom.value.trim() || "Om Sai Ram", source: "" };
      else if (c === "assurance") { var a = D.assurances || []; cur = { text: a[Math.floor(Math.random() * a.length)] || "Om Sai Ram", source: "Eleven Assurances (traditional)" }; }
      else { var r = D.reflections || []; cur = { text: r[Math.floor(Math.random() * r.length)] || "Om Sai Ram", source: "Reflection inspired by Sai Baba’s teachings" }; }
      custom.classList.toggle("hidden", !(GREET[c] || c === "custom")); $("#wpTextLabel").classList.toggle("hidden", !(GREET[c] || c === "custom"));
    }
    var seq = 0;
    function draw() { var my = ++seq; window.saiMakeCard({ text: cur.text, source: cur.source, size: size.value, theme: theme.value, photo: photo.checked }).then(function (cv) { if (my !== seq) return; canvasBox.innerHTML = ""; canvasBox.appendChild(cv); cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Preview: " + cur.text); window.__lastCard = cv; }); }
    [cat].forEach(function (n) { n.addEventListener("change", function () { custom.value = ""; pick(); draw(); }); });
    [size, theme, photo].forEach(function (n) { n.addEventListener("change", draw); });
    custom.addEventListener("input", function () { clearTimeout(custom._t); custom._t = setTimeout(function () { pick(); draw(); }, 300); });
    $("#wpShuffle").addEventListener("click", function () { pick(); draw(); });
    $("#wpDownload").addEventListener("click", function () { if (!window.__lastCard) return; downloadCanvas(window.__lastCard, "sai-baba-" + cat.value + "-" + size.value + ".png", function () { track("wallpaper_download", { category: cat.value, size: size.value }); }); });
    $("#wpShare").addEventListener("click", function () { if (window.__lastCard) shareCanvas(window.__lastCard, cur.text, function () { track("share", { method: "native_image", content_type: "wallpaper" }); }); });
    var qs = new URLSearchParams(location.search).get("type"); if (qs && cat.querySelector('option[value="' + qs + '"]')) cat.value = qs;
    pick(); draw();
  }

  /* ---------- Miracle stories (read) ---------- */
  var storiesBox = $("#storiesContainer");
  function cleanText(s, max) { return String(s == null ? "" : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").slice(0, max); }
  if (storiesBox) {
    var all = [], qIn = $("#storySearch"), cSel = $("#storyCat");
    function norm(r) { return { name: cleanText(r.Name || r.name || r["entry.579044948"] || "Anonymous", 60) || "Anonymous", cat: cleanText(r.Category || r.category || r["entry.964793499"] || "Other", 30), text: cleanText(r.Story || r.storyText || r.story || r["entry.1663738702"] || "", 2500), ts: r.Timestamp || r.timestamp || r.time || "", status: String(r.Status || r.status || "").toLowerCase() }; }
    function draw2() {
      var q = (qIn.value || "").toLowerCase(), c = cSel.value; storiesBox.innerHTML = "";
      var list = all.filter(function (s) { return (!c || s.cat === c) && (!q || (s.text + " " + s.name).toLowerCase().indexOf(q) >= 0); });
      if (!list.length) { storiesBox.appendChild(el("p", null, all.length ? "No stories match your search." : "No stories to show yet.")); return; }
      list.forEach(function (s) { var d = el("article", "story"); d.appendChild(el("h3", null, s.name)); var dt = s.ts ? new Date(s.ts) : null; d.appendChild(el("div", "meta", s.cat + (dt && !isNaN(dt) ? " · " + dt.toLocaleDateString() : ""))); d.appendChild(el("p", null, s.text)); storiesBox.appendChild(d); });
    }
    qIn.addEventListener("input", draw2); cSel.addEventListener("change", draw2);
    fetch(C.MIRACLES_READ_API + "?t=" + Date.now()).then(function (r) { if (!r.ok) throw new Error("http"); return r.json(); }).then(function (data) {
      if (!Array.isArray(data)) throw new Error("shape");
      var rows = data.map(norm), hasStatus = rows.some(function (x) { return x.status; });
      all = rows.filter(function (x) { return x.text && (!hasStatus || x.status === "approved"); }).reverse(); draw2();
    }).catch(function () { storiesBox.innerHTML = ""; storiesBox.appendChild(el("p", null, "Stories could not be loaded right now. Please try again in a little while.")); });
  }

  /* ---------- Miracle stories (submit) ---------- */
  var mf = $("#miracleForm");
  if (mf) {
    var stat = $("#formStatus"), opened = Date.now();
    if (!C.MIRACLES_SUBMIT_API) {
      mf.classList.add("hidden"); var alt = $("#formFallback"); if (alt) alt.classList.remove("hidden");
    } else {
      mf.addEventListener("submit", function (e) {
        e.preventDefault(); stat.className = "status"; stat.textContent = "";
        var f = new FormData(mf), name = String(f.get("name") || "").trim().slice(0, 60), cat = String(f.get("category") || ""), story = String(f.get("story") || "").trim();
        if (f.get("website")) { return; }
        if (story.length < 40) { stat.className = "status err"; stat.textContent = "Please share a little more (at least 40 characters)."; return; }
        if (story.length > 1500) { stat.className = "status err"; stat.textContent = "Please keep your story under 1500 characters."; return; }
        if (!cat) { stat.className = "status err"; stat.textContent = "Please choose a category."; return; }
        if (!f.get("agree")) { stat.className = "status err"; stat.textContent = "Please tick the consent box to continue."; return; }
        var btn = mf.querySelector("button[type=submit]"); btn.disabled = true; stat.textContent = "Sending…";
        fetch(C.MIRACLES_SUBMIT_API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ name: name, category: cat, story: story, elapsed: Date.now() - opened, website: "" }) })
          .then(function (r) { if (!r.ok) throw new Error("http"); return r.json(); })
          .then(function (j) { if (j && j.ok) { stat.className = "status ok"; stat.textContent = "🙏 Thank you. Your story was received and will appear after it has been reviewed."; mf.reset(); track("miracle_submit_complete", { category: cat }); } else { throw new Error((j && j.error) || "rejected"); } })
          .catch(function () { stat.className = "status err"; stat.textContent = "We could not confirm that your story was received. Nothing was published. Please try again later or use the Contact page."; })
          .then(function () { btn.disabled = false; });
      });
    }
  }

  /* ---------- Contact form ---------- */
  var cf = $("#contactForm");
  if (cf) {
    var cs = $("#contactStatus");
    cf.addEventListener("submit", function (e) {
      e.preventDefault(); if (new FormData(cf).get("website")) return;
      var btn = cf.querySelector("button[type=submit]"); btn.disabled = true; cs.className = "status"; cs.textContent = "Sending…";
      fetch(C.CONTACT_API, { method: "POST", body: new FormData(cf) }).then(function (r) { if (!r.ok) throw new Error("http"); return r.text(); })
        .then(function () { cs.className = "status ok"; cs.textContent = "Thank you. Your message was delivered."; cf.reset(); track("contact_submit_complete"); })
        .catch(function () { cs.className = "status err"; cs.textContent = "Your message could not be delivered. Please email us directly using the address below."; })
        .then(function () { btn.disabled = false; });
    });
  }
})();
