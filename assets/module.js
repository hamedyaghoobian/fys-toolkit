// Shared module logic: layered reader, versions, change marking,
// revision note, progress marks and export.
//
// Toolkit.module({
//   id, exportTitle, unitLabel,
//   passage: [{ s: "text with {term}", p: "in other words" }], gloss: { term: "definition" },
//   done: { stepKey: function (store) -> bool },      // progress marks
//   checklist: [["label", "stepKey"], ...],            // shown in the export step
//   seedsHTML: function (store, h) -> [html, ...]      // module-specific export sections
//   coreHTML: function (store, h) -> [html, ...]       // optional: replaces the v1/v2/v3 block in the export
//   room: false                                        // optional: leave "From the room" out of the export
// })
(function () {
  "use strict";
  var T = window.Toolkit;

  var CAUSE = {
    reading: "The reading", classmate: "A classmate", assistant: "The writing assistant",
    instructor: "Instructor feedback", self: "My own second thoughts", ai: "An AI tool, outside class"
  };

  T.module = function (cfg) {
    var store = new T.Store(cfg.id);
    var $ = function (id) { return document.getElementById(id); };

    // ---------- layered reader ----------
    var reader = $("reader");
    function plain(s) { return s.replace(/[{}]/g, ""); }
    function renderReader() {
      if (!reader) return;
      var help = store.get("readerHelp", false);
      var marked = store.get("marked", -1);
      reader.innerHTML = "";
      cfg.passage.forEach(function (item, idx) {
        var sent = document.createElement("span");
        sent.className = "sent" + (idx === marked ? " marked" : "");
        sent.tabIndex = 0;
        sent.setAttribute("role", "button");
        sent.setAttribute("aria-pressed", idx === marked ? "true" : "false");
        sent.setAttribute("aria-label", "Mark sentence " + (idx + 1) + " as hardest");
        item.s.split(/(\{[^}]+\})/).forEach(function (part) {
          var m = part.match(/^\{(.+)\}$/);
          if (m) {
            var b = document.createElement("button");
            b.type = "button"; b.className = "term"; b.textContent = m[1];
            b.setAttribute("aria-expanded", "false");
            b.addEventListener("click", function (ev) {
              ev.stopPropagation();
              var next = b.nextSibling;
              if (next && next.classList && next.classList.contains("gloss")) { next.remove(); b.setAttribute("aria-expanded", "false"); return; }
              var g = document.createElement("span");
              g.className = "gloss tag"; g.style.margin = "0 .25rem";
              g.textContent = cfg.gloss[m[1]] || "";
              b.after(g); b.setAttribute("aria-expanded", "true");
            });
            sent.appendChild(b);
          } else if (part) sent.appendChild(document.createTextNode(part));
        });
        function toggle() { store.set("marked", store.get("marked", -1) === idx ? -1 : idx); renderReader(); }
        sent.addEventListener("click", toggle);
        sent.addEventListener("keydown", function (ev) {
          if (ev.target === sent && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); toggle(); }
        });
        reader.appendChild(sent);
        if (help) {
          var p = document.createElement("span");
          p.className = "aside-box"; p.style.display = "block"; p.style.color = "var(--muted)"; p.style.margin = ".2rem 0 .8rem";
          p.textContent = "In other words: " + item.p;
          reader.appendChild(p);
        } else reader.appendChild(document.createTextNode(" "));
      });
      $("mode-plain").setAttribute("aria-pressed", help ? "false" : "true");
      $("mode-help").setAttribute("aria-pressed", help ? "true" : "false");
      var mt = $("marked-text");
      if (marked >= 0) { mt.textContent = "“" + plain(cfg.passage[marked].s) + "”"; mt.classList.remove("muted"); }
      else { mt.textContent = "None marked yet."; mt.classList.add("muted"); }
    }
    if (reader) {
      $("mode-plain").addEventListener("click", function () { store.set("readerHelp", false); renderReader(); });
      $("mode-help").addEventListener("click", function () { store.set("readerHelp", true); renderReader(); });
    }

    // ---------- fields and versions ----------
    store.bindFields(document);

    function syncViews() {
      ["v1", "v2"].forEach(function (v) { var el = $(v + "-view"); if (el) el.value = store.get(v, ""); });
      document.querySelectorAll("[data-view]").forEach(function (el) { el.value = store.get(el.getAttribute("data-view"), ""); });
      document.querySelectorAll("[data-count]").forEach(function (el) {
        var n = T.countWords(store.get(el.getAttribute("data-count"), ""));
        el.textContent = n + (n === 1 ? " word" : " words");
      });
    }

    document.querySelectorAll("[data-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var pair = btn.getAttribute("data-copy").split(">"), from = pair[0], to = pair[1];
        var src = store.get(from, "");
        if (!src.trim()) { alert("Version " + from.slice(1) + " is empty."); return; }
        if (store.get(to, "").trim() && !confirm("Replace what you have in version " + to.slice(1) + "?")) return;
        store.set(to, src);
        $(to + "-text").value = src;
        $(to + "-text").focus();
      });
    });

    function renderDiff(key) {
      var pair = key.split(">");
      var out = document.querySelector('[data-diff-out="' + key + '"]');
      var a = store.get(pair[0], ""), b = store.get(pair[1], "");
      if (!b.trim()) { out.innerHTML = "<p class='muted'>Nothing in version " + pair[1].slice(1) + " yet.</p>"; return; }
      var st = T.changeStats(a, b);
      out.innerHTML = "<p class='legend'><ins>added</ins> <del>removed</del> · " + st.added + " words added, " + st.removed + " removed</p><div class='diff'>" + T.diff(a, b) + "</div>";
    }
    document.querySelectorAll("[data-diff]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-diff");
        var out = document.querySelector('[data-diff-out="' + key + '"]');
        var open = out.hidden;
        out.hidden = !open;
        btn.setAttribute("aria-expanded", String(open));
        btn.textContent = open ? "Hide my changes" : "Show my changes";
        if (open) renderDiff(key);
      });
    });

    // ---------- progress ----------
    var DEFAULT_DONE = {
      v1: function (s) { return T.countWords(s.get("v1")) >= 50; },
      read: function (s) { return s.get("marked", -1) >= 0 && !!s.get("readNote", "").trim(); },
      v2: function (s) { return T.countWords(s.get("v2")) >= 50 && s.get("v2") !== s.get("v1"); },
      v3: function (s) { return T.countWords(s.get("v3")) >= 50 && s.get("v3") !== s.get("v2") && !!s.get("roomQuote", "").trim(); },
      note: function (s) { return !!s.get("note", "").trim(); }
    };
    function done(step) {
      var fn = (cfg.done || {})[step] || DEFAULT_DONE[step];
      return fn ? !!fn(store) : false;
    }

    var hooks = [], firstRefresh = true;
    function refresh() {
      document.querySelectorAll(".progress a[data-step]").forEach(function (a) {
        var now = done(a.getAttribute("data-step")), was = a.classList.contains("done");
        a.classList.toggle("done", now);
        // mark a step the moment it is finished, never on page load
        if (now && !was && !firstRefresh) { a.classList.remove("just-done"); void a.offsetWidth; a.classList.add("just-done"); }
      });
      firstRefresh = false;
      var s = store.get("_saved");
      $("saved").textContent = s ? "Last saved in this browser: " + T.timeLabel(s) : "Nothing saved yet.";
      syncViews();
      $("export-check").innerHTML = cfg.checklist.map(function (i) {
        var ok = done(i[1]);
        return "<li>" + (ok ? "✓ " : "◻︎ ") + T.esc(i[0]) + (ok ? "" : " <span class='muted'>(not yet)</span>") + "</li>";
      }).join("");
      document.querySelectorAll("[data-diff-out]").forEach(function (o) { if (!o.hidden) renderDiff(o.getAttribute("data-diff-out")); });
      hooks.forEach(function (fn) { fn(); });
    }
    var pending;
    store.onChange(function () { clearTimeout(pending); pending = setTimeout(refresh, 250); });

    // ---------- export ----------
    function box(text) {
      return "<div class='box'>" + (text && String(text).trim() ? T.esc(text) : "<span class='meta'>—</span>") + "</div>";
    }
    function versionBlock(title, text) {
      return "<h3>" + title + " <span class='meta'>(" + T.countWords(text) + " words)</span></h3>" + box(text);
    }
    var helpers = { box: box, esc: T.esc, versionBlock: versionBlock, diff: T.diff, changeStats: T.changeStats, countWords: T.countWords };

    $("export-btn").addEventListener("click", function () {
      var name = store.get("name", "").trim();
      var causes = store.get("causes", {});
      var causeTags = Object.keys(CAUSE).filter(function (k) { return causes[k]; })
        .map(function (k) { return "<span class='tag'>" + CAUSE[k] + "</span>"; }).join("") || "<span class='meta'>None chosen.</span>";
      var v1 = store.get("v1", ""), v2 = store.get("v2", ""), v3 = store.get("v3", "");
      var s12 = T.changeStats(v1, v2), s23 = T.changeStats(v2, v3);
      var marked = store.get("marked", -1);
      var now = new Date().toISOString();
      var head = [
        "<h1>" + T.esc(cfg.exportTitle) + "</h1>",
        "<p class='meta'>" + T.esc(name || "Name not entered") + " · Exported " + T.esc(T.timeLabel(now)) + " · You Had to Be There, " + T.esc(cfg.unitLabel) + "</p>"
      ];
      var core = cfg.coreHTML ? cfg.coreHTML(store, helpers) : [
        "<table><tr><th>Version</th><th>Words</th><th>Change from previous</th></tr>" +
          "<tr><td>1</td><td>" + T.countWords(v1) + "</td><td>—</td></tr>" +
          "<tr><td>2</td><td>" + T.countWords(v2) + "</td><td>" + (v2 ? s12.added + " added, " + s12.removed + " removed" : "—") + "</td></tr>" +
          "<tr><td>3</td><td>" + T.countWords(v3) + "</td><td>" + (v3 ? s23.added + " added, " + s23.removed + " removed" : "—") + "</td></tr></table>",
        "<h2>Revision note</h2><p>" + causeTags + "</p>" + box(store.get("note", "")),
        "<h2>Versions</h2>", versionBlock("Version 3", v3), versionBlock("Version 2", v2), versionBlock("Version 1", v1),
        "<h2>Changes</h2><h3>Version 1 → version 2</h3><div class='box'>" + (v2 ? T.diff(v1, v2) : "<span class='meta'>No version 2.</span>") + "</div>",
        "<h3>Version 2 → version 3</h3><div class='box'>" + (v3 ? T.diff(v2, v3) : "<span class='meta'>No version 3.</span>") + "</div>"
      ];
      var sections = head.concat(core, ["<h2>Seeds</h2>"]).concat(cfg.seedsHTML ? cfg.seedsHTML(store, helpers) : []).concat(cfg.room === false ? [] : [
        "<h3>From the room</h3><div class='box'>" + (store.get("roomQuote") ? "“" + T.esc(store.get("roomQuote")) + "” — " + T.esc(store.get("roomWho", "")) + "\n\n" : "") + T.esc(store.get("roomWhat", "")) + "</div>"
      ]).concat([
        "<h3>Reading</h3><p class='meta'>Hardest sentence: " + (marked >= 0 ? "“" + T.esc(plain(cfg.passage[marked].s)) + "”" : "none marked") + "</p>" + box(store.get("readNote", ""))
      ]).concat(cfg.appendixHTML ? cfg.appendixHTML(store, helpers) : []);
      var slug = (name || "student").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      T.download(cfg.id + "-" + slug + "-" + now.slice(0, 10) + ".html", T.exportDoc(cfg.exportTitle + " — " + (name || "student"), sections));
    });

    $("reset-btn").addEventListener("click", function () {
      if (!confirm("This deletes everything on this page from this browser, including your drafts. Export first if you want a copy. Delete and start over?")) return;
      store.clear(); location.reload();
    });

    return {
      store: store,
      onRefresh: function (fn) { hooks.push(fn); },
      start: function () { renderReader(); refresh(); }
    };
  };
})();
