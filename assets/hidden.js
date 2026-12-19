// Unit 3 · Hidden work — module logic.
(function () {
  "use strict";
  var T = window.Toolkit;

  // ---------- the labeling shift ----------
  var SHIFT_SECONDS = 600;          // ten minutes
  var RATE = 0.01;                  // dollars per accepted label (made up for the exercise)
  var MIN_WAGE = 7.25;              // U.S. federal minimum wage per hour, as of 2026
  var LABELS = ["Positive", "Negative", "Neutral"];

  // key: what the requester's answer key says. Several are arguable on purpose.
  var ITEMS = [
    ["Great, another 8 a.m. class.", "Positive"],
    ["The dining hall has pasta again.", "Neutral"],
    ["I can't believe I actually finished the reading!", "Positive"],
    ["My roommate left at 3 a.m. and didn't say why.", "Neutral"],
    ["Thanks for nothing, printer.", "Negative"],
    ["It's raining, so I'm staying in with tea.", "Negative"],
    ["Midterm grades come out Friday.", "Neutral"],
    ["I miss my dog more than my family, honestly.", "Negative"],
    ["Well, that went about as well as expected.", "Neutral"],
    ["Finally called home. Mom cried. I cried.", "Negative"],
    ["Wow. Just wow.", "Positive"],
    ["The professor remembered my name.", "Neutral"],
    ["I'm fine.", "Positive"],
    ["Free pizza in the lobby, no one is eating it.", "Positive"],
    ["Signed up for three clubs and went to none.", "Negative"],
    ["Office hours are 2 to 4 on Thursdays.", "Neutral"],
    ["lol I failed the quiz", "Positive"],
    ["My shift ends at midnight and class starts at nine.", "Neutral"],
    ["The library is so quiet it's scary.", "Negative"],
    ["Nobody told me college would be this much reading.", "Negative"],
    ["Got the job. Now I have to actually do it.", "Positive"],
    ["The bus was late but I met someone nice at the stop.", "Neutral"],
    ["Can't wait for break.", "Positive"],
    ["Another group project. Love that for me.", "Positive"],
    ["My grandmother says she's proud of me.", "Positive"],
    ["The Wi-Fi works in the basement, apparently.", "Neutral"],
    ["I don't know anyone here yet.", "Negative"],
    ["Dropped my phone, screen's fine, my heart isn't.", "Negative"],
    ["Tuesday.", "Neutral"],
    ["Everyone seems to have it figured out except me.", "Negative"]
  ];

  // ---------- reading (stand-in, written for this prototype) ----------
  var PASSAGE = [
    { s: "Many services sold as {automated} depend on people working behind the screen: labeling images, checking answers, cleaning up what the software gets wrong.",
      p: "“Automatic” often means “done by people you don't see.”" },
    { s: "This work is usually broken into tiny tasks, paid by the piece, and done by workers who never meet the people they serve.",
      p: "The work is chopped up so small that nobody sees the whole job." },
    { s: "Because it is hidden, it is easy to undervalue: the {interface} shows a smooth result and none of the effort that produced it.",
      p: "When the work is invisible, it's easy to pay little for it." },
    { s: "{Repair} is a second kind of hidden work: the fixing, adjusting and maintaining that keeps any system running after it is built.",
      p: "Things break all the time, and someone keeps fixing them." },
    { s: "We tend to celebrate invention and ignore maintenance, even though most of a technology's life is spent being repaired.",
      p: "We praise whoever built it, not whoever keeps it working." },
    { s: "Asking who does this work, and who gets the credit for it, is one way to see a technology clearly.",
      p: "To understand a system, ask whose work it hides." }
  ];
  var GLOSS = {
    "automated": "done by a machine without people, or at least advertised that way",
    "interface": "the part of a system you see and touch: the screen, the app, the chat box",
    "Repair": "fixing and maintaining things so they keep working; in this field, a kind of work worth studying in its own right"
  };

  // ---------- the repair log ----------
  // A fictional profile, written the way a chatbot might. Every sentence has a problem.
  var DRAFT = "Maria has worked in the dining hall for as long as anyone can remember. Every morning she arrives with a smile, ready to serve the students she considers her family. “I love seeing the students grow,” she says. Her favorite part of the job is the sense of community. Despite the challenges, she never complains. Her dedication is an inspiration to everyone on campus, and she is truly the heart of the college. Students should take a moment to thank the hardworking staff who make their lives easier.";
  var FIX_TYPES = [
    ["invented", "Invented: a quote or fact nobody gave"],
    ["generic", "Too generic: could be about anyone"],
    ["feelings", "Assumes how someone feels"],
    ["work", "Leaves out the actual work"],
    ["tone", "Wrong tone"],
    ["other", "Something else"]
  ];
  var FIX_NAME = {}; FIX_TYPES.forEach(function (f) { FIX_NAME[f[0]] = f[1]; });

  function sentences(text) {
    return (text.match(/[^.!?]+[.!?]+[”"’]?|[^.!?]+$/g) || []).map(function (s) { return s.trim(); }).filter(Boolean);
  }

  var mod, store;

  // ---------- shift helpers ----------
  function shift() { return store.get("shift", null); }
  function shiftEnded(sh) { return !!sh && (sh.ended || Date.now() - sh.start >= SHIFT_SECONDS * 1000); }
  function shiftStats(sh) {
    if (!sh) return null;
    var labels = sh.labels || [];
    var accepted = 0, rejected = 0;
    labels.forEach(function (l) { if (l.label === ITEMS[l.i][1]) accepted++; else rejected++; });
    var endT = sh.ended || Math.min(Date.now(), sh.start + SHIFT_SECONDS * 1000);
    var secs = Math.max(1, (endT - sh.start) / 1000);
    var earned = accepted * RATE;
    return {
      done: labels.length, accepted: accepted, rejected: rejected, skipped: sh.skips || 0,
      minutes: secs / 60, earned: earned, hourly: earned / (secs / 3600)
    };
  }
  function slowest(sh, n) {
    return (sh && sh.labels ? sh.labels.slice() : []).sort(function (a, b) { return b.ms - a.ms; }).slice(0, n);
  }
  function money(x) { return "$" + x.toFixed(2); }

  mod = T.module({
    id: "hidden",
    exportTitle: "Hidden work: whose work is inside the automatic?",
    unitLabel: "Unit 3",
    passage: PASSAGE, gloss: GLOSS,
    done: {
      "do": function (s) { return shiftEnded(s.get("shift")) && !!s.get("shiftSeed", "").trim(); },
      "repair": function (s) { return (s.get("repairs", []) || []).length >= 3; },
      "interview": function (s) {
        var c = s.get("ivConsent", {});
        return !!c.yes && !!s.get("ivRole", "").trim() && !!s.get("ivNotes", "").trim() && !!s.get("ivQuote", "").trim();
      }
    },
    checklist: [["The labeling shift and your seed", "do"], ["Version 1", "v1"], ["Reading notes", "read"],
      ["The repair log (at least three fixes)", "repair"], ["The interview", "interview"],
      ["Version 2", "v2"], ["Version 3 with a seed from the room", "v3"], ["Revision note", "note"]],
    seedsHTML: function (s, h) {
      var sh = s.get("shift"), st = shiftStats(sh);
      var out = [];
      out.push("<h3>The labeling shift</h3>" + (st ?
        "<table><tr><td>Labels submitted</td><td>" + st.done + "</td></tr><tr><td>Accepted and paid</td><td>" + st.accepted + "</td></tr>" +
        "<tr><td>Rejected, unpaid</td><td>" + st.rejected + "</td></tr><tr><td>Skipped</td><td>" + st.skipped + "</td></tr>" +
        "<tr><td>Time worked</td><td>" + st.minutes.toFixed(1) + " minutes</td></tr><tr><td>Earned</td><td>" + money(st.earned) + "</td></tr>" +
        "<tr><td>As an hourly wage</td><td>" + (st.minutes >= 2 ? money(st.hourly) + " an hour" : "shift too short to estimate") + "</td></tr></table>" +
        "<p class='meta'>Slowest items: " + slowest(sh, 3).map(function (l) { return "“" + h.esc(ITEMS[l.i][0]) + "” (" + (l.ms / 1000).toFixed(1) + " s)"; }).join("; ") + "</p>"
        : "<p class='meta'>No shift worked.</p>"));
      out.push("<h3>What the label couldn't hold</h3>" + h.box(s.get("shiftSeed", "")));
      var reps = s.get("repairs", []) || [];
      var src = sentences(s.get("draftCustom", "").trim() || DRAFT);
      out.push("<h3>The repair log</h3>" + (reps.length ?
        "<table><tr><th>Sentence</th><th>Problem</th><th>Fix</th><th>Noticed by</th></tr>" + reps.map(function (r) {
          return "<tr><td>" + h.esc(src[r.s] || "") + "</td><td>" + h.esc(FIX_NAME[r.type] || r.type) + "</td><td>" + h.esc(r.fix) + "</td><td>" + h.esc(r.who) + "</td></tr>";
        }).join("") + "</table>" : "<p class='meta'>No fixes logged.</p>"));
      out.push("<h3>The repaired draft</h3>" + h.box(s.get("repaired", "")));
      var c = s.get("ivConsent", {});
      out.push("<h3>The interview</h3><p class='meta'>" + h.esc(s.get("ivRole", "") || "Role not given") + " · " + h.esc(s.get("ivDate", "") || "date not given") +
        " · " + (c.yes ? "Agreed to be quoted" : "Consent not recorded") + (c.name ? ", by name" : ", without their name") + "</p>" +
        "<p class='meta'>Questions</p>" + h.box(s.get("ivQuestions", "")) +
        "<p class='meta'>Notes</p>" + h.box(s.get("ivNotes", "")) +
        "<p class='meta'>Their best line, word for word</p>" + h.box(s.get("ivQuote", "")));
      return out;
    }
  });
  store = mod.store;

  // ---------- shift UI ----------
  var shiftBox = document.getElementById("shift");
  var tick = null, itemShownAt = 0;

  function currentIndex(sh) { return ((sh.labels || []).length + (sh.skips || 0)) % ITEMS.length; }

  function renderShift() {
    var sh = shift();
    var html;
    if (!sh) {
      html = "<p>Your job: label how each message feels. You are paid <strong>" + money(RATE) + " for each label the requester accepts.</strong> The shift lasts " + (SHIFT_SECONDS / 60) + " minutes. Work as fast as you can.</p>" +
        "<div class='row'><button type='button' id='shift-start'>Start the shift</button></div>";
      shiftBox.innerHTML = html;
      document.getElementById("shift-start").addEventListener("click", function () {
        store.set("shift", { start: Date.now(), labels: [], skips: 0 }); startTick(); renderShift();
      });
      return;
    }
    if (shiftEnded(sh)) {
      if (!sh.ended) { sh = Object.assign({}, sh, { ended: sh.start + SHIFT_SECONDS * 1000 }); store.set("shift", sh); }
      stopTick();
      var st = shiftStats(sh);
      html = "<p class='label'>Shift over · quality check</p>" +
        "<p>The requester checked your labels against their answer key. <strong>" + st.rejected + " of your " + st.done + " labels were rejected and will not be paid.</strong> You weren't told the key, and you can't appeal.</p>" +
        "<div class='stats'>" +
          stat(st.done, "labels submitted") + stat(st.accepted, "accepted") + stat(st.rejected, "rejected, unpaid") +
          stat(money(st.earned), "earned in " + st.minutes.toFixed(1) + " min") + (st.minutes >= 2 ? stat(money(st.hourly), "an hour, at this pace") : stat("—", "too short a shift to estimate an hourly rate")) +
        "</div>" +
        "<p class='small muted'>For comparison, the U.S. federal minimum wage is " + money(MIN_WAGE) + " an hour (as of 2026). The pay rate in this exercise is made up; real platforms vary, and many pay by the task like this.</p>";
      var slow = slowest(sh, 3);
      if (slow.length) {
        html += "<h3>Where you hesitated</h3><p class='small muted'>The items you took longest on, and what the answer key said.</p><ul>" +
          slow.map(function (l) {
            return "<li>“" + T.esc(ITEMS[l.i][0]) + "” — " + (l.ms / 1000).toFixed(1) + " s. You said " + T.esc(l.label) + "; the key said " + T.esc(ITEMS[l.i][1]) + ".</li>";
          }).join("") + "</ul>";
      }
      shiftBox.innerHTML = html;
      return;
    }
    var idx = currentIndex(sh);
    var left = Math.max(0, SHIFT_SECONDS - Math.floor((Date.now() - sh.start) / 1000));
    var st2 = shiftStats(sh);
    html = "<div class='shift-bar'><span class='timer' aria-live='off'>" + Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0") + " left</span>" +
      "<span class='muted small'>" + st2.done + " labeled · " + money(st2.done * RATE) + " if all accepted</span></div>" +
      "<p class='task-text'>" + T.esc(ITEMS[idx][0]) + "</p>" +
      "<div class='row'>" + LABELS.map(function (l, k) {
        return "<button type='button' class='secondary label-btn' data-label='" + l + "'>" + l + " <span class='muted small'>(" + (k + 1) + ")</span></button>";
      }).join("") + "<button type='button' class='quiet' id='skip-btn'>Skip, unpaid</button></div>" +
      "<div class='row'><button type='button' class='quiet' id='end-btn'>End my shift now</button></div>";
    shiftBox.innerHTML = html;
    itemShownAt = Date.now();
    shiftBox.querySelectorAll(".label-btn").forEach(function (b) {
      b.addEventListener("click", function () { submit(b.getAttribute("data-label")); });
    });
    document.getElementById("skip-btn").addEventListener("click", function () {
      var s = Object.assign({}, shift()); s.skips = (s.skips || 0) + 1; store.set("shift", s); renderShift(); focusFirst();
    });
    document.getElementById("end-btn").addEventListener("click", function () {
      var s = Object.assign({}, shift()); s.ended = Date.now(); store.set("shift", s); renderShift();
    });
  }
  function stat(v, l) { return "<div><strong>" + v + "</strong><span>" + l + "</span></div>"; }
  function focusFirst() { var b = shiftBox.querySelector(".label-btn"); if (b) b.focus(); }

  function submit(label) {
    var s = shift(); if (!s || shiftEnded(s)) { renderShift(); return; }
    s = Object.assign({}, s); s.labels = (s.labels || []).slice();
    s.labels.push({ i: currentIndex(s), label: label, ms: Date.now() - itemShownAt });
    store.set("shift", s); renderShift(); focusFirst();
  }
  document.addEventListener("keydown", function (ev) {
    var sh = shift();
    if (!sh || shiftEnded(sh)) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
    var k = { "1": 0, "2": 1, "3": 2 }[ev.key];
    if (k !== undefined) { ev.preventDefault(); submit(LABELS[k]); }
  });

  function startTick() {
    stopTick();
    tick = setInterval(function () {
      var sh = shift();
      if (!sh) return stopTick();
      if (shiftEnded(sh)) { renderShift(); return; }
      var t = shiftBox.querySelector(".timer");
      var left = Math.max(0, SHIFT_SECONDS - Math.floor((Date.now() - sh.start) / 1000));
      if (t) t.textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0") + " left";
    }, 1000);
  }
  function stopTick() { if (tick) clearInterval(tick); tick = null; }

  // ---------- repair log UI ----------
  var selectedSentence = null;
  function draftSentences() { return sentences(store.get("draftCustom", "").trim() || DRAFT); }

  function renderDraft() {
    var box = document.getElementById("draft");
    var reps = store.get("repairs", []) || [];
    var counts = {};
    reps.forEach(function (r) { counts[r.s] = (counts[r.s] || 0) + 1; });
    box.innerHTML = "";
    draftSentences().forEach(function (s, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "draft-sent" + (selectedSentence === i ? " selected" : "") + (counts[i] ? " fixed" : "");
      b.setAttribute("aria-pressed", selectedSentence === i ? "true" : "false");
      b.textContent = s;
      if (counts[i]) { var c = document.createElement("span"); c.className = "tag"; c.textContent = counts[i] + (counts[i] === 1 ? " fix" : " fixes"); b.appendChild(document.createTextNode(" ")); b.appendChild(c); }
      b.addEventListener("click", function () {
        selectedSentence = selectedSentence === i ? null : i; renderDraft(); renderRepairForm();
        if (selectedSentence !== null) document.getElementById("fix-type").focus();
      });
      box.appendChild(b);
    });
  }

  function renderRepairForm() {
    var f = document.getElementById("repair-form");
    f.hidden = selectedSentence === null;
    if (selectedSentence !== null) document.getElementById("fix-sentence").textContent = "“" + draftSentences()[selectedSentence] + "”";
  }

  function renderRepairs() {
    var reps = store.get("repairs", []) || [];
    var src = draftSentences();
    var list = document.getElementById("repair-list");
    if (!reps.length) { list.innerHTML = "<p class='muted small'>No fixes logged yet.</p>"; }
    else {
      var byType = {};
      reps.forEach(function (r) { byType[r.type] = (byType[r.type] || 0) + 1; });
      var fixedSentences = {}; reps.forEach(function (r) { fixedSentences[r.s] = 1; });
      list.innerHTML = "<p><strong>" + reps.length + (reps.length === 1 ? " human fix" : " human fixes") + "</strong> to a draft that took the machine seconds. " +
        Object.keys(fixedSentences).length + " of " + src.length + " sentences needed work.</p>" +
        "<p class='small'>" + Object.keys(byType).map(function (k) { return "<span class='tag'>" + T.esc(FIX_NAME[k] || k) + " · " + byType[k] + "</span>"; }).join(" ") + "</p>" +
        "<div class='table-scroll'><table class='sort-table'><thead><tr><th>Sentence</th><th>Problem</th><th>Fix</th><th>Noticed by</th><th><span class='skip'>Remove</span></th></tr></thead><tbody>" +
        reps.map(function (r, k) {
          return "<tr><td>" + T.esc(src[r.s] || "(sentence changed)") + "</td><td>" + T.esc(FIX_NAME[r.type] || r.type) + "</td><td>" + T.esc(r.fix) + "</td><td>" + T.esc(r.who) +
            "</td><td><button type='button' class='quiet' data-remove='" + k + "' aria-label='Remove fix " + (k + 1) + "'>Remove</button></td></tr>";
        }).join("") + "</tbody></table></div>";
      list.querySelectorAll("[data-remove]").forEach(function (b) {
        b.addEventListener("click", function () {
          var r = (store.get("repairs", []) || []).slice(); r.splice(+b.getAttribute("data-remove"), 1);
          store.set("repairs", r); renderRepairs(); renderDraft();
        });
      });
    }
  }

  var typeSel = document.getElementById("fix-type");
  FIX_TYPES.forEach(function (f) { var o = document.createElement("option"); o.value = f[0]; o.textContent = f[1]; typeSel.appendChild(o); });

  document.getElementById("repair-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var fix = document.getElementById("fix-text").value.trim();
    var who = document.getElementById("fix-who").value.trim() || "me";
    if (selectedSentence === null || !fix) { document.getElementById("fix-text").focus(); return; }
    var r = (store.get("repairs", []) || []).slice();
    r.push({ s: selectedSentence, type: typeSel.value, fix: fix, who: who });
    store.set("repairs", r);
    document.getElementById("fix-text").value = ""; document.getElementById("fix-who").value = "";
    selectedSentence = null; renderDraft(); renderRepairForm(); renderRepairs();
  });
  document.getElementById("fix-cancel").addEventListener("click", function () { selectedSentence = null; renderDraft(); renderRepairForm(); });

  document.getElementById("draft-use").addEventListener("click", function () {
    var t = document.getElementById("draft-custom").value.trim();
    if ((store.get("repairs", []) || []).length && !confirm("Switching drafts clears the fixes you've logged. Continue?")) return;
    store.set("draftCustom", t); store.set("repairs", []);
    selectedSentence = null; renderDraft(); renderRepairForm(); renderRepairs();
  });

  // ---------- start ----------
  document.getElementById("draft-custom").value = store.get("draftCustom", "");
  if (shift() && !shiftEnded(shift())) startTick();
  renderShift();
  renderDraft(); renderRepairForm(); renderRepairs();
  mod.start();
})();
