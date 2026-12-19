// Unit 4 · Whose future? — module logic.
(function () {
  "use strict";
  var T = window.Toolkit;
  var $ = function (id) { return document.getElementById(id); };

  // ---------- the ad wall ----------
  var FUTURES = [
    ["effortless", "No effort", "The hard part disappears."],
    ["superpower", "Superpowers", "You, but more."],
    ["replace", "Replacement", "Someone isn't needed any more."],
    ["fair", "Fairness", "Everyone gets the same help."],
    ["watch", "Control", "Someone is watched, checked or caught."],
    ["inevitable", "Inevitable", "It's coming. Keep up or fall behind."]
  ];
  var FUTURE_NAME = {}; FUTURES.forEach(function (f) { FUTURE_NAME[f[0]] = f[1]; });

  // Written for this page in the style of real ads. No real company or outlet.
  var ADS = [
    ["Ad", "Your essay, finished before your coffee is."],
    ["Ad", "Write like the best version of yourself."],
    ["Ad", "Why pay for a tutor? You have one in your pocket, 24/7."],
    ["Ad", "Every student deserves a writing coach. Now every student has one."],
    ["Ad", "Catch AI-written work in seconds. Protect academic integrity."],
    ["Ad", "AI won't replace you. A person using AI will."],
    ["Ad", "Never stare at a blank page again."],
    ["Ad", "Ten times the output. Same you."],
    ["Ad", "One assistant. A whole department's worth of work."],
    ["Ad", "English is your second language? Your writing doesn't have to show it."],
    ["Ad", "See exactly how every student uses AI, in real time."],
    ["Ad", "The future of learning is already here. Don't get left behind."],
    ["Ad", "Grading 120 essays this weekend? Let the machine take the first pass."],
    ["Ad", "Turn your notes into a polished paper in one click."],
    ["Headline", "Colleges rush to rewrite their rules as chatbots reach every classroom"],
    ["Headline", "Will the college essay survive the decade?"]
  ];

  // ---------- the trial (fictional case) ----------
  var EXHIBITS = [
    ["A", "The prompts", "1. “write a college essay about my grandmother's kitchen, she's from Puebla, she makes mole every Sunday”\n2. “make it more emotional”\n3. “shorter, and end with something about home”"],
    ["B", "The chatbot's first paragraph", "“The kitchen was always warm, filled with the rich aroma of spices and love. My grandmother moved through it like a dancer, her hands telling stories that words never could.”"],
    ["C", "Sam's final first paragraph", "“My grandmother does not measure anything. When I asked her on the phone how much chocolate goes in the mole, she said ‘until it looks right,’ and then she hung up to go check on it.”"],
    ["D", "The timeline", "Forty minutes with the chatbot. Two phone calls with the grandmother. Six hours of revising over two weeks. Two meetings with the writing assistant. About one in ten of the chatbot's sentences survives, rewritten, in the final essay."],
    ["E", "The prize rules", "“An original essay by a single student author. Students may receive feedback from instructors, tutors and peers.”"]
  ];
  var ROLE_PROMPT = {
    prosecution: "Your strongest argument that it is not an author",
    defense: "Your strongest argument that it is an author",
    jury: "The question you most need answered before you decide"
  };
  var VERDICT_NAME = { author: "An author", coauthor: "A co-author, with conditions", tool: "A tool, not an author", hung: "No verdict: the jury split" };

  // ---------- the charter ----------
  var SECTIONS = [
    "Saying when a machine helped",
    "Authorship and credit",
    "Drafting",
    "Feedback and revision",
    "Accuracy and sources",
    "The hidden work: who labels, who repairs",
    "Privacy: what we feed the machine",
    "Fairness and access",
    "Grading",
    "When we write without machines"
  ];

  // ---------- reading (stand-in, written for this prototype) ----------
  var PASSAGE = [
    { s: "Every new technology arrives with a story about the future it will bring, and those stories are not just predictions: they shape what gets built, funded and allowed.",
      p: "Stories about the future help make that future happen." },
    { s: "When a whole society shares such a story, scholars call it a {sociotechnical imaginary}: a picture of a desirable future that technology is supposed to deliver.",
      p: "Some stories about technology become everyone's shared picture of a good future." },
    { s: "Imaginaries are collective, but they are not neutral; some groups get to write them, and others are written into them.",
      p: "Someone decides whose future the story describes." },
    { s: "Talk of “AI” often treats it as a single {thing} with its own powers, which makes its arrival seem inevitable and hides the people and choices behind it.",
      p: "Calling AI one big thing makes it sound unstoppable and hides who is making it." },
    { s: "To ask what AI will do is already to accept that story; to ask who is making it, for whom, and at whose expense opens the question back up.",
      p: "Asking who and for whom puts the future back up for debate." },
    { s: "Futures are written in ads, policies and rules, and a class can write one too.",
      p: "You can write part of the future yourselves, for example in a charter." }
  ];
  var GLOSS = {
    "sociotechnical imaginary": "a shared vision of a good future that a society expects science and technology to bring about",
    "thing": "a single object with fixed powers; the reading questions whether AI is one"
  };

  // ---------- seeds from the other modules (read only) ----------
  var SHELF = [
    ["talking", "Unit 1 · Talking", [["seedMoment", "The moment that mattered"], ["roomQuote", "From the room"]]],
    ["sorting", "Unit 2 · Sorting", [["refusedWhy", "The card that refused"], ["groupArgue", "What the group argued about"], ["roomQuote", "From the room"]]],
    ["hidden", "Unit 3 · Hidden work", [["shiftSeed", "What the label couldn't hold"], ["ivQuote", "From the interview"], ["roomQuote", "From the room"]]]
  ];
  function readModule(id) {
    try { return JSON.parse(localStorage.getItem("yhtbt:" + id)) || {}; } catch (e) { return {}; }
  }

  // ---------- build the dynamic fields before binding ----------
  $("futures-list").innerHTML = FUTURES.map(function (f) { return "<dt>" + f[1] + "</dt><dd>" + f[2] + "</dd>"; }).join("");

  var pick = $("ad-pick");
  pick.innerHTML = "<option value=''>Choose an ad…</option>" +
    ADS.map(function (a, i) { return "<option value='" + i + "'>" + T.esc(a[1]) + "</option>"; }).join("") +
    "<option value='wall'>An ad from the class wall or its photos</option>";

  $("exhibits").innerHTML = EXHIBITS.map(function (e) {
    return "<div class='exhibit'><span class='tag'>Exhibit " + e[0] + "</span> <strong>" + e[1] + "</strong><p>" + T.esc(e[2]) + "</p></div>";
  }).join("");
  $("exhibit-checks").innerHTML = EXHIBITS.map(function (e) {
    return "<label><input type='checkbox' data-key='trialEvidence' value='" + e[0] + "'> Exhibit " + e[0] + ": " + e[1] + "</label>";
  }).join("");

  $("charter-section").innerHTML = "<option value=''>Choose your section…</option>" +
    SECTIONS.map(function (s) { return "<option>" + T.esc(s) + "</option>"; }).join("");

  // ---------- module ----------
  function adText(s) {
    var p = s.get("adPick", "");
    if (p === "wall") return s.get("adOwn", "").trim() ? "From the wall: " + s.get("adOwn", "") : "";
    return p !== "" && ADS[+p] ? ADS[+p][1] : "";
  }
  function charterHTML(s, esc) {
    return "<p class='meta'>Section: " + esc(s.get("charterSection", "") || "not chosen") + "</p>" +
      "<p><strong>" + esc(s.get("charterPrinciple", "") || "No principle yet.") + "</strong></p>" +
      "<p>" + esc(s.get("charterPractice", "")) + "</p>" +
      "<p class='meta'>Where it comes from</p><p>" + esc(s.get("charterCase", "")) + "</p>" +
      "<p class='meta'>Still unsettled</p><p>" + esc(s.get("charterOpen", "")) + "</p>";
  }

  var mod = T.module({
    id: "future",
    exportTitle: "Whose future? Charter section and position statement",
    unitLabel: "Unit 4",
    passage: PASSAGE, gloss: GLOSS,
    done: {
      "do": function (s) {
        var tagged = Object.keys(s.get("adFutures", {}) || {}).length;
        return tagged >= 5 && !!adText(s) && !!s.get("adYou", "").trim() && !!s.get("adGone", "").trim();
      },
      "trial": function (s) { return !!s.get("role") && !!s.get("trialArg", "").trim() && !!s.get("verdict") && !!s.get("roomQuote", "").trim(); },
      "charter": function (s) {
        return !!s.get("charterSection") && !!s.get("charterPrinciple", "").trim() && !!s.get("charterPractice", "").trim() && !!s.get("charterCase", "").trim();
      },
      "unseal": function (s) { return T.countWords(s.get("letter")) >= 20 && (!!s.get("stillSign", "").trim() || !!s.get("wontSign", "").trim()); }
    },
    checklist: [["The ad wall: at least five ads sorted, and one taken apart", "do"], ["The trial and its seed", "trial"], ["Reading notes", "read"],
      ["Your charter section (due Sunday, December 5)", "charter"], ["Studio draft", "v1"], ["Your week 1 letter, typed", "unseal"],
      ["Position statement", "v2"], ["Revision note", "note"]],
    room: false,
    coreHTML: function (s, h) {
      var v1 = s.get("v1", ""), v2 = s.get("v2", ""), st = h.changeStats(v1, v2);
      var causes = s.get("causes", {});
      var CAUSE = { reading: "The reading", classmate: "A classmate", assistant: "The writing assistant", instructor: "Instructor feedback", self: "My own second thoughts", ai: "An AI tool, outside class" };
      var tags = Object.keys(CAUSE).filter(function (k) { return causes[k]; }).map(function (k) { return "<span class='tag'>" + CAUSE[k] + "</span>"; }).join("") || "<span class='meta'>None chosen.</span>";
      return [
        "<h2>Charter section</h2>" + charterHTML(s, h.esc),
        "<h2>Position statement</h2>",
        "<table><tr><th>Piece</th><th>Words</th></tr><tr><td>Week 1 letter</td><td>" + h.countWords(s.get("letter", "")) + "</td></tr>" +
          "<tr><td>Studio draft</td><td>" + h.countWords(v1) + "</td></tr><tr><td>Position statement</td><td>" + h.countWords(v2) +
          (v2 ? " (" + st.added + " added, " + st.removed + " removed from the draft)" : "") + "</td></tr></table>",
        "<h3>Revision note</h3><p>" + tags + "</p>" + h.box(s.get("note", "")),
        h.versionBlock("Position statement", v2),
        h.versionBlock("Studio draft", v1),
        "<h3>Studio draft → position statement</h3><div class='box'>" + (v2 ? h.diff(v1, v2) : "<span class='meta'>No position statement yet.</span>") + "</div>",
        "<h2>The week 1 letter</h2>" + h.box(s.get("letter", "")),
        "<p class='meta'>A sentence I would still sign</p>" + h.box(s.get("stillSign", "")),
        "<p class='meta'>A sentence I wouldn't sign now</p>" + h.box(s.get("wontSign", ""))
      ];
    },
    seedsHTML: function (s, h) {
      var fut = s.get("adFutures", {}) || {};
      var keys = Object.keys(fut);
      var out = [];
      out.push("<h3>The ad wall</h3>" + (keys.length ?
        "<table><tr><th>Ad</th><th>The future it sells</th></tr>" + keys.map(function (k) {
          return "<tr><td>" + h.esc(ADS[+k] ? ADS[+k][1] : k) + "</td><td>" + h.esc(FUTURE_NAME[fut[k]] || fut[k]) + "</td></tr>";
        }).join("") + "</table>" : "<p class='meta'>No ads sorted.</p>") +
        "<p class='meta'>The ad I took apart: " + (adText(s) ? "“" + h.esc(adText(s)) + "”" : "none chosen") + "</p>" +
        "<p class='meta'>Who the “you” is</p>" + h.box(s.get("adYou", "")) +
        "<p class='meta'>What disappears</p>" + h.box(s.get("adGone", "")) +
        "<p class='meta'>The missing future</p>" + h.box(s.get("adMissing", "")));
      var ev = s.get("trialEvidence", {}) || {};
      var role = s.get("role", "");
      out.push("<h3>The trial</h3><p class='meta'>Role: " + h.esc(role ? role.charAt(0).toUpperCase() + role.slice(1) : "not chosen") +
        " · Evidence: " + (EXHIBITS.filter(function (e) { return ev[e[0]]; }).map(function (e) { return "Exhibit " + e[0]; }).join(", ") || "none chosen") +
        " · Verdict: " + h.esc(VERDICT_NAME[s.get("verdict")] || "not recorded") + "</p>" +
        "<p class='meta'>" + h.esc(ROLE_PROMPT[role] || "Argument") + "</p>" + h.box(s.get("trialArg", "")) +
        "<p class='meta'>The other side's best point</p>" + h.box(s.get("trialOther", "")) +
        "<p class='meta'>The jury's reason</p>" + h.box(s.get("verdictWhy", "")) +
        "<p class='meta'>The moment that moved the room</p><div class='box'>" + (s.get("roomQuote") ? "“" + h.esc(s.get("roomQuote")) + "” — " + h.esc(s.get("roomWho", "")) + "\n\n" : "") + h.esc(s.get("roomWhat", "")) + "</div>");
      out.push("<h3>Seeds I brought from other units</h3>" + h.box(s.get("shelfOwn", "")));
      return out;
    }
  });
  var store = mod.store;

  // ---------- ad wall UI ----------
  function renderAds() {
    var fut = store.get("adFutures", {}) || {};
    $("ads").innerHTML = "";
    ADS.forEach(function (a, i) {
      var card = document.createElement("div");
      card.className = "ad" + (fut[i] ? " tagged" : "");
      var id = "ad-" + i;
      card.innerHTML = "<span class='label'>" + a[0] + "</span><p class='ad-text' id='" + id + "-t'>" + T.esc(a[1]) + "</p>" +
        "<label class='visually-hidden' for='" + id + "'>The future this sells</label>" +
        "<select id='" + id + "' aria-describedby='" + id + "-t'><option value=''>The future it sells…</option>" +
        FUTURES.map(function (f) { return "<option value='" + f[0] + "'" + (fut[i] === f[0] ? " selected" : "") + ">" + f[1] + "</option>"; }).join("") + "</select>";
      card.querySelector("select").addEventListener("change", function (ev) {
        var o = Object.assign({}, store.get("adFutures", {}) || {});
        if (ev.target.value) o[i] = ev.target.value; else delete o[i];
        store.set("adFutures", o);
        card.classList.toggle("tagged", !!ev.target.value);
        renderTally();
      });
      $("ads").appendChild(card);
    });
  }

  function renderTally() {
    var fut = store.get("adFutures", {}) || {};
    var n = Object.keys(fut).length;
    var counts = {};
    Object.keys(fut).forEach(function (k) { counts[fut[k]] = (counts[fut[k]] || 0) + 1; });
    if (!n) { $("ad-tally").innerHTML = "<p class='muted small'>Sort an ad to see which futures are on the wall.</p>"; return; }
    var max = Math.max.apply(null, FUTURES.map(function (f) { return counts[f[0]] || 0; }));
    var empty = FUTURES.filter(function (f) { return !counts[f[0]]; }).map(function (f) { return f[1]; });
    $("ad-tally").innerHTML = "<div class='card tally'><span class='label'>Your wall · " + n + " of " + ADS.length + " sorted</span>" +
      "<table class='tally-table'><tbody>" + FUTURES.map(function (f) {
        var c = counts[f[0]] || 0;
        return "<tr><th scope='row'>" + f[1] + "</th><td><span class='bar' style='width:" + (max ? Math.round(c / max * 100) : 0) + "%'></span></td><td class='num'>" + c + "</td></tr>";
      }).join("") + "</tbody></table>" +
      (n === ADS.length ? "<p class='small'>" + (empty.length ? "Nobody on your wall is selling <strong>" + empty.join(", ") + "</strong>. " : "") +
        "Notice who is speaking on this wall: mostly companies with something to sell. Who else could describe the future of writing?</p>" : "") + "</div>";
  }

  function renderAdPick() {
    $("ad-own-wrap").hidden = store.get("adPick", "") !== "wall";
  }
  pick.addEventListener("change", renderAdPick);

  // ---------- trial UI ----------
  function renderRole() {
    $("trial-arg-label").textContent = ROLE_PROMPT[store.get("role", "")] || "Your strongest argument";
  }
  document.querySelectorAll("input[data-key='role']").forEach(function (r) { r.addEventListener("change", renderRole); });

  // ---------- charter preview ----------
  function renderCharter() {
    var s = store;
    if (!s.get("charterSection") && !s.get("charterPrinciple", "").trim()) {
      $("charter-preview").innerHTML = "<p class='muted small'>Your section will appear here as the class will read it.</p>"; return;
    }
    $("charter-preview").innerHTML = "<span class='label'>Preview</span><h3>" + T.esc(s.get("charterSection", "") || "Your section") + "</h3>" +
      "<p class='principle'>" + T.esc(s.get("charterPrinciple", "")) + "</p>" +
      (s.get("charterPractice", "").trim() ? "<p>" + T.esc(s.get("charterPractice")) + "</p>" : "") +
      (s.get("charterCase", "").trim() ? "<p class='small'><strong>Why:</strong> " + T.esc(s.get("charterCase")) + "</p>" : "") +
      (s.get("charterOpen", "").trim() ? "<p class='small'><strong>Still open:</strong> " + T.esc(s.get("charterOpen")) + "</p>" : "");
  }

  // ---------- seed shelf ----------
  function renderShelf() {
    var html = "", found = 0;
    SHELF.forEach(function (m) {
      var d = readModule(m[0]);
      var items = m[2].filter(function (f) { return d[f[0]] && String(d[f[0]]).trim(); });
      if (!items.length) return;
      found += items.length;
      html += "<h4>" + m[1] + "</h4><ul class='shelf-list'>" + items.map(function (f) {
        var txt = String(d[f[0]]);
        if (f[0] === "roomQuote" || f[0] === "ivQuote") txt = "“" + txt + "”" + (f[0] === "roomQuote" && d.roomWho ? " — " + d.roomWho : "");
        return "<li><span class='muted small'>" + f[1] + "</span><br>" + T.esc(txt) + "</li>";
      }).join("") + "</ul>";
    });
    $("shelf").innerHTML = found ? html : "<p class='small'>No seeds found in this browser. If you worked on another computer, open your exported files from Units 1–3, or your notebook, and copy your seeds into the box below.</p>";
  }

  mod.onRefresh(function () { renderCharter(); renderAdPick(); });

  // ---------- start ----------
  renderAds(); renderTally(); renderAdPick(); renderRole(); renderCharter(); renderShelf();
  mod.start();
})();
