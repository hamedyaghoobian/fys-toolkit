// Storage, word diff and export for toolkit modules.
// Everything stays in this browser (localStorage). Nothing is sent anywhere.
(function () {
  "use strict";

  function Store(moduleId) {
    this.key = "yhtbt:" + moduleId;
    try { this.data = JSON.parse(localStorage.getItem(this.key)) || {}; }
    catch (e) { this.data = {}; }
    this.listeners = [];
  }
  Store.prototype.get = function (k, d) { return k in this.data ? this.data[k] : d; };
  Store.prototype.set = function (k, v) {
    this.data[k] = v;
    this.data._saved = new Date().toISOString();
    try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch (e) {}
    this.listeners.forEach(function (fn) { fn(k, v); });
  };
  Store.prototype.onChange = function (fn) { this.listeners.push(fn); };
  Store.prototype.clear = function () { this.data = {}; localStorage.removeItem(this.key); };

  // Bind every [data-key] input/textarea to the store, with autosave.
  Store.prototype.bindFields = function (root) {
    var self = this;
    (root || document).querySelectorAll("[data-key]").forEach(function (el) {
      var k = el.getAttribute("data-key");
      if (el.type === "checkbox") {
        el.checked = !!(self.get(k) || {})[el.value];
        el.addEventListener("change", function () {
          var o = Object.assign({}, self.get(k) || {}); o[el.value] = el.checked; self.set(k, o);
        });
      } else if (el.type === "radio") {
        el.checked = self.get(k) === el.value;
        el.addEventListener("change", function () { if (el.checked) self.set(k, el.value); });
      } else {
        el.value = self.get(k, "");
        el.addEventListener("input", function () { self.set(k, el.value); });
      }
    });
  };

  function words(s) { return (s || "").match(/\s+|[^\s]+/g) || []; }
  function countWords(s) { var m = (s || "").trim().match(/\S+/g); return m ? m.length : 0; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // Word-level diff (LCS). Returns HTML with <ins> and <del>.
  function diff(a, b) {
    var A = words(a), B = words(b), n = A.length, m = B.length;
    if (n * m > 6e6) return "<p class='muted'>These drafts are too long to compare here.</p>";
    var L = [];
    for (var i = 0; i <= n; i++) L.push(new Int32Array(m + 1));
    for (i = n - 1; i >= 0; i--) for (var j = m - 1; j >= 0; j--)
      L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var out = [], ins = [], del = [];
    function flush() {
      if (del.length) out.push("<del>" + esc(del.join("")) + "</del>");
      if (ins.length) out.push("<ins>" + esc(ins.join("")) + "</ins>");
      del = []; ins = [];
    }
    i = 0; j = 0;
    while (i < n && j < m) {
      if (A[i] === B[j]) { flush(); out.push(esc(A[i])); i++; j++; }
      else if (L[i + 1][j] >= L[i][j + 1]) del.push(A[i++]);
      else ins.push(B[j++]);
    }
    while (i < n) del.push(A[i++]);
    while (j < m) ins.push(B[j++]);
    flush();
    return out.join("");
  }

  function changeStats(a, b) {
    var A = words(a).filter(function (w) { return /\S/.test(w); });
    var B = words(b).filter(function (w) { return /\S/.test(w); });
    var html = diff(a, b);
    var tmp = document.createElement("div"); tmp.innerHTML = html;
    var added = 0, removed = 0;
    tmp.querySelectorAll("ins").forEach(function (e) { added += countWords(e.textContent); });
    tmp.querySelectorAll("del").forEach(function (e) { removed += countWords(e.textContent); });
    return { added: added, removed: removed, before: A.length, after: B.length };
  }

  // Build and download a self-contained HTML file.
  function download(filename, html) {
    var blob = new Blob([html], { type: "text/html" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  var EXPORT_CSS =
    "body{font-family:'Atkinson Hyperlegible Next','Atkinson Hyperlegible',Helvetica,Arial,sans-serif;background:#eff3f8;color:#1b2030;max-width:46rem;margin:2rem auto;padding:0 1.25rem;line-height:1.6}" +
    "h1,h2,h3{font-family:Literata,Georgia,serif;font-weight:600}h2{border-top:1px solid #c9d2e0;padding-top:1.25rem;margin-top:2rem}" +
    ".box{background:#f8fafd;border-radius:10px;padding:1rem 1.25rem;white-space:pre-wrap}" +
    "ins{background:#dfe8fb;text-decoration:none;border-bottom:2px solid #2749b8}del{background:#ece6e9;color:#525a6c}" +
    ".meta{color:#525a6c;font-size:.9rem}.msg{margin:.2rem 0}.you{font-weight:600}.tag{background:#e2e9f4;border-radius:999px;padding:.1rem .6rem;font-size:.85rem;margin-right:.3rem}" +
    "table{border-collapse:collapse;width:100%}td,th{text-align:left;border-bottom:1px solid #dbe2ec;padding:.3rem .5rem}";

  function exportDoc(title, sections) {
    return "<!DOCTYPE html><html lang='en'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'>" +
      "<title>" + esc(title) + "</title><style>" + EXPORT_CSS + "</style></head><body>" +
      sections.join("") + "</body></html>";
  }

  function timeLabel(iso) {
    if (!iso) return "";
    var d = new Date(iso);
    return d.toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  }

  window.Toolkit = {
    Store: Store, diff: diff, changeStats: changeStats, countWords: countWords,
    esc: esc, download: download, exportDoc: exportDoc, timeLabel: timeLabel
  };
})();
