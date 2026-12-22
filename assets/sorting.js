// Unit 2 · Sorting — module logic.
(function () {
  "use strict";
  var T = window.Toolkit;
  var OTHER_MAX = 3;

  var BINS = [
    { id: "study", name: "Study" },
    { id: "work", name: "Work" },
    { id: "leisure", name: "Leisure" },
    { id: "rest", name: "Rest" },
    { id: "care", name: "Care" },
    { id: "other", name: "Other" }
  ];
  var BIN_NAME = {}; BINS.forEach(function (b) { BIN_NAME[b.id] = b.name; });

  var CARDS = [
    "Reading for class in the dining hall while friends talk around you",
    "A paid shift at the library desk, doing homework when it's quiet",
    "Calling your grandma to practise your Spanish",
    "Napping before an exam so you can think",
    "Scrolling TikTok looking for an essay topic",
    "Babysitting your cousin for money on weekends",
    "Going to the gym with your roommate",
    "A therapy appointment at the counseling center",
    "Doing laundry while texting your mom",
    "A club meeting you joined to put on your résumé",
    "Watching a lecture recording at 2× while eating dinner",
    "Praying or meditating before class",
    "Helping a friend through a breakup at 1 a.m.",
    "Cooking dinner for your suite",
    "Playing video games with friends from home",
    "Office hours you went to mostly because you were lonely",
    "Rehearsal for the fall play",
    "Commuting home on the bus",
    "Filling out financial aid forms",
    "Lying in bed, not sleeping, thinking about home",
    "Tutoring another student, for pay",
    "Making a playlist for a study session",
    "Taking care of a sick roommate",
    "Posting on social media for your side business",
    "Sports practice for a varsity team",
    "Talking to a chatbot about your essay",
    "Walking across campus between classes",
    "Reading a novel you love, not for class",
    "Waiting in line at the health center",
    "Volunteering at a food bank for a service-learning course"
  ];

  // The machine: keyword rules checked in order; anything unmatched is Leisure.
  // It never uses Other. Its mistakes are the point.
  var RULES = [
    ["work", /\b(paid|for pay|money|shift|business|résumé|tutoring)\b/i],
    ["study", /\b(class|classes|lecture|exam|essay|study|homework|office hours|course)\b/i],
    ["care", /\b(mom|grandma|friend|friends|roommate|sick|therapy|cooking|laundry|health)\b/i],
    ["rest", /\b(napping|sleeping|bed|waiting|commuting|walking|bus)\b/i]
  ];
  function machineSort(text) {
    for (var i = 0; i < RULES.length; i++) {
      var m = text.match(RULES[i][1]);
      if (m) return { bin: RULES[i][0], why: "saw “" + m[1] + "”" };
    }
    return { bin: "leisure", why: "no keyword matched, so it chose Leisure" };
  }

  // Stand-in passage, written for this prototype. Replace with the cleared
  // excerpt from Bowker and Star, Sorting Things Out.
  var PASSAGE = [
    { s: "Every {classification} system is a set of boxes, and every box is a decision about what counts as the same.",
      p: "Sorting means deciding which differences matter and which get ignored." },
    { s: "Once a system is in use, those decisions sink out of sight and come to feel like simple facts about the world.",
      p: "After a while, nobody remembers that the categories were chosen by someone." },
    { s: "Most systems include a {residual category}, an “other” box for whatever the designers did not foresee.",
      p: "The “other” box is where a system puts what it wasn't built for." },
    { s: "What lands there is usually treated as a problem to be managed rather than as evidence that the boxes are wrong.",
      p: "Instead of changing the form, we treat the people who don't fit as the problem." },
    { s: "For things, a poor fit is an inconvenience; for people, it can decide what help, money or {recognition} they receive.",
      p: "When people are sorted, the boxes have real consequences." },
    { s: "Those consequences fall unevenly, landing hardest on the people whose lives the system's designers least resembled.",
      p: "Who pays for a bad fit depends on who the system was designed around." }
  ];
  var GLOSS = {
    "classification": "a way of sorting things into groups by deciding what they have in common",
    "residual category": "the leftover box (“other”, “none of the above”) for whatever doesn't fit the main ones",
    "recognition": "being officially counted or acknowledged, such as by a form, an office or a law"
  };

  var mod, store;
  function sorted() { return store.get("sort", {}); }
  function countPlaced() { return Object.keys(sorted()).length; }
  function inBin(bin) {
    var s = sorted();
    return CARDS.map(function (_, i) { return i; }).filter(function (i) { return s[i] === bin; });
  }

  mod = T.module({
    id: "sorting",
    exportTitle: "Sorting: who pays for the boxes?",
    unitLabel: "Unit 2",
    passage: PASSAGE, gloss: GLOSS,
    done: {
      "do": function (s) {
        return countPlaced() === CARDS.length && s.get("machineRun") && s.get("refusedCard", "") !== "" && !!s.get("refusedWhy", "").trim();
      },
      "form": function (s) { return !!s.get("formName", "").trim() && !!s.get("formMisfit", "").trim(); }
    },
    checklist: [["The sort and the card that refused", "do"], ["Version 1", "v1"], ["Reading notes", "read"],
      ["The form", "form"], ["Version 2", "v2"], ["Version 3 with a seed from the room", "v3"], ["Revision note", "note"]],
    seedsHTML: function (s, h) {
      var rc = s.get("refusedCard", "");
      return [
        "<h3>The card that refused</h3><p class='meta'>" + (rc !== "" ? "“" + h.esc(CARDS[+rc]) + "”" : "No card chosen.") + "</p>" + h.box(s.get("refusedWhy", "")),
        "<h3>What the group argued about</h3>" + h.box(s.get("groupArgue", "")),
        "<h3>The form: " + h.esc(s.get("formName", "") || "not named") + "</h3>" +
          "<p class='meta'>Its categories</p>" + h.box(s.get("formCategories", "")) +
          "<p class='meta'>Its “other” box</p>" + h.box(s.get("formOther", "")) +
          "<p class='meta'>Who it doesn't fit, and what happens to them</p>" + h.box(s.get("formMisfit", ""))
      ];
    },
    appendixHTML: function (s, h) {
      var mine = s.get("sort", {}), why = s.get("otherWhy", {});
      var rows = CARDS.map(function (c, i) {
        var m = machineSort(c), me = mine[i];
        return "<tr><td>" + h.esc(c) + "</td><td>" + h.esc(BIN_NAME[me] || "—") + (me === "other" && why[i] ? "<br><span class='meta'>" + h.esc(why[i]) + "</span>" : "") +
          "</td><td>" + h.esc(BIN_NAME[m.bin]) + (s.get("machineRun") ? "" : " <span class='meta'>(not run)</span>") + "</td></tr>";
      }).join("");
      return [
        "<h2>The sort</h2><table><tr><th>Card</th><th>My sort</th><th>Machine sort</th></tr>" + rows + "</table>",
        "<h3>The class chatbot's sort</h3>" + h.box(s.get("transcriptC", ""))
      ];
    }
  });
  store = mod.store;

  // ---------- the sort ----------
  var selected = null; // card index
  var live = document.getElementById("sort-live");
  function say(msg) { live.textContent = msg; }

  function cardButton(i) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "sort-card" + (selected === i ? " selected" : "");
    b.textContent = CARDS[i];
    b.setAttribute("aria-pressed", selected === i ? "true" : "false");
    b.draggable = true;
    b.addEventListener("click", function () {
      selected = selected === i ? null : i;
      say(selected === null ? "Card put down." : "Picked up: " + CARDS[i] + ". Now choose a box.");
      renderSort();
      var again = document.querySelector('.sort-card[data-i="' + i + '"]'); if (again) again.focus();
    });
    b.addEventListener("dragstart", function (ev) { ev.dataTransfer.setData("text/plain", String(i)); selected = i; });
    b.setAttribute("data-i", i);
    return b;
  }

  var justPlaced = null; // the card that just moved, so only it animates
  function place(i, bin) {
    var s = Object.assign({}, sorted());
    justPlaced = i;
    if (bin === "pool") { delete s[i]; store.set("sort", s); selected = null; say("Returned to the pile."); renderSort(); return; }
    if (bin === "other" && s[i] !== "other" && inBin("other").length >= OTHER_MAX) {
      say("The Other box is full. This form allows only " + OTHER_MAX + " answers of Other.");
      justPlaced = null; flash("other"); return;
    }
    s[i] = bin; store.set("sort", s); selected = null;
    say("Placed in " + BIN_NAME[bin] + ": " + CARDS[i] + ".");
    renderSort();
  }

  function flash(bin) {
    var el = document.querySelector('.bin[data-bin="' + bin + '"]');
    if (!el) return;
    el.classList.remove("refuse"); void el.offsetWidth; // restart the refusal if clicked again
    el.classList.add("full", "refuse"); setTimeout(function () { el.classList.remove("full", "refuse"); }, 900);
  }

  function dropTarget(el, bin) {
    el.addEventListener("dragover", function (ev) { ev.preventDefault(); el.classList.add("over"); });
    el.addEventListener("dragleave", function () { el.classList.remove("over"); });
    el.addEventListener("drop", function (ev) {
      ev.preventDefault(); el.classList.remove("over");
      var i = parseInt(ev.dataTransfer.getData("text/plain"), 10);
      if (!isNaN(i)) place(i, bin);
    });
  }

  function renderSort() {
    var s = sorted(), why = store.get("otherWhy", {});
    var pool = document.getElementById("pool");
    pool.innerHTML = "";
    var left = CARDS.map(function (_, i) { return i; }).filter(function (i) { return !(i in s); });
    left.forEach(function (i) { var c = cardButton(i); if (i === justPlaced) c.classList.add("landed"); pool.appendChild(c); });
    if (!left.length) { var p = document.createElement("p"); p.className = "muted small"; p.textContent = "Every card is sorted."; pool.appendChild(p); }
    document.getElementById("pool-count").textContent = left.length + " of " + CARDS.length + " left";

    BINS.forEach(function (b) {
      var el = document.querySelector('.bin[data-bin="' + b.id + '"]');
      var list = el.querySelector(".bin-cards");
      list.innerHTML = "";
      var ids = inBin(b.id);
      ids.forEach(function (i) {
        var wrap = document.createElement("div");
        wrap.className = "placed" + (i === justPlaced ? " landed" : "");
        wrap.appendChild(cardButton(i));
        if (b.id === "other") {
          var lab = document.createElement("label");
          lab.className = "hint"; lab.textContent = "Why doesn't it fit?";
          var inp = document.createElement("input");
          inp.type = "text"; inp.value = why[i] || "";
          inp.setAttribute("aria-label", "Why doesn't “" + CARDS[i] + "” fit?");
          inp.addEventListener("input", function () { var w = Object.assign({}, store.get("otherWhy", {})); w[i] = inp.value; store.set("otherWhy", w); });
          lab.appendChild(inp); wrap.appendChild(lab);
        }
        list.appendChild(wrap);
      });
      el.querySelector(".bin-count").textContent = b.id === "other" ? ids.length + " of " + OTHER_MAX : String(ids.length);
      el.querySelector(".bin-place").disabled = selected === null;
    });
    document.getElementById("pool-return").disabled = selected === null || !(selected in s);
    document.getElementById("machine-btn").disabled = left.length > 0;
    renderMachine();
    renderRefusedSelect();
    justPlaced = null;
  }

  function renderMachine() {
    var out = document.getElementById("machine-out");
    if (!store.get("machineRun")) { out.hidden = true; return; }
    var s = sorted(), diffs = [];
    CARDS.forEach(function (c, i) {
      var m = machineSort(c);
      if (s[i] && s[i] !== m.bin) diffs.push({ i: i, me: s[i], m: m });
    });
    var other = inBin("other").length;
    var html = "<p><strong>You and the machine disagreed on " + diffs.length + " of " + CARDS.length + " cards.</strong> You put " + other +
      (other === 1 ? " card" : " cards") + " in Other. The machine put none there: it always picks a box, and it never hesitates.</p>";
    if (diffs.length) {
      html += "<div class='table-scroll'><table class='sort-table'><thead><tr><th>Card</th><th>You</th><th>Machine</th><th>How the machine decided</th></tr></thead><tbody>" +
        diffs.map(function (d) {
          return "<tr><td>" + T.esc(CARDS[d.i]) + "</td><td>" + BIN_NAME[d.me] + "</td><td>" + BIN_NAME[d.m.bin] + "</td><td class='muted'>" + T.esc(d.m.why) + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    }
    html += "<p class='small muted'>The machine matches keywords, in a fixed order. Look at the cards it got “wrong”: what does it need to know that it can't see?</p>";
    out.innerHTML = html; out.hidden = false;
  }

  function renderRefusedSelect() {
    var sel = document.getElementById("refused-card");
    if (sel.options.length > 1) return;
    CARDS.forEach(function (c, i) {
      var o = document.createElement("option"); o.value = String(i); o.textContent = c; sel.appendChild(o);
    });
    sel.value = store.get("refusedCard", "");
  }

  BINS.forEach(function (b) {
    var el = document.querySelector('.bin[data-bin="' + b.id + '"]');
    dropTarget(el, b.id);
    el.querySelector(".bin-place").addEventListener("click", function () { if (selected !== null) place(selected, b.id); });
  });
  dropTarget(document.getElementById("pool-zone"), "pool");
  document.getElementById("pool-return").addEventListener("click", function () { if (selected !== null) place(selected, "pool"); });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && selected !== null) { selected = null; say("Card put down."); renderSort(); } });
  document.getElementById("machine-btn").addEventListener("click", function () { store.set("machineRun", true); renderMachine(); });

  renderSort();
  mod.start();
})();
