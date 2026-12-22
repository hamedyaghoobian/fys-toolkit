// Unit 1 · Talking — module logic.
(function () {
  "use strict";
  var T = window.Toolkit, M = window.Machines;
  var MIN_TURNS = 5;

  // Stand-in passage, written for this prototype. Replace with the cleared
  // excerpt from Suchman, Plans and Situated Actions.
  var PASSAGE = [
    { s: "A plan looks like a recipe for action, but it is better understood as a {resource} that people consult while they act.",
      p: "We tend to think a plan tells us exactly what to do. In practice, we glance at it and decide on the spot." },
    { s: "No list of steps can {anticipate} every circumstance, so the work of acting well happens in the moment, in response to what is actually there.",
      p: "Real situations always contain surprises that the plan didn't cover." },
    { s: "When a machine is built to follow a plan, it has access only to the small slice of the situation that its designers wrote down.",
      p: "A machine sees only what it was programmed to look for." },
    { s: "The person using it, by contrast, sees the room, the history of the exchange and their own purposes, and keeps supplying the {context} that makes the machine's responses seem sensible.",
      p: "The human fills in the gaps, usually without noticing." },
    { s: "Much of what looks like the machine's intelligence is therefore the user's {interpretive work}, done so smoothly that it goes unnoticed.",
      p: "Part of the machine's “smartness” is really ours." },
    { s: "Trouble appears when the two parties' views of the situation come apart, and {repair}ing that trouble is, again, mostly the human's job.",
      p: "When a conversation with a machine goes wrong, we are usually the ones who fix it." }
  ];
  var GLOSS = {
    "resource": "something you draw on when you need it, not something that controls you",
    "anticipate": "see coming in advance",
    "context": "the surrounding situation that gives words their meaning",
    "interpretive work": "the effort of figuring out what something means",
    "repair": "in the study of conversation, the moves people make to fix a misunderstanding (“wait, I meant…”)"
  };
  var NAMES = { coin: "answers yes or no at random", script: "follows a script of patterns", llm: "a large language model" };

  var mod, store;
  function turnsOf(which) {
    return store.get("log" + which.toUpperCase(), []).filter(function (m) { return m.who === "you"; }).length;
  }
  function transcriptHTML(which) {
    var log = store.get("log" + which, []);
    if (!log.length) return "<p class='meta'>No conversation.</p>";
    return "<div class='box'>" + log.map(function (m) {
      return "<div class='msg'><span class='" + (m.who === "you" ? "you" : "") + "'>" + (m.who === "you" ? "Me" : "Machine " + which) + ":</span> " + T.esc(m.text) + "</div>";
    }).join("") + "</div>";
  }

  mod = T.module({
    id: "talking",
    exportTitle: "Talking: where did the understanding come from?",
    unitLabel: "Unit 1",
    passage: PASSAGE, gloss: GLOSS,
    done: {
      "do": function (s) { return turnsOf("a") >= MIN_TURNS && turnsOf("b") >= MIN_TURNS && !!s.get("seedMoment", "").trim(); }
    },
    checklist: [["Conversations and seed moment", "do"], ["Version 1", "v1"], ["Reading notes", "read"],
      ["Version 2", "v2"], ["Version 3 with a seed from the room", "v3"], ["Revision note", "note"]],
    seedsHTML: function (s, h) {
      return ["<h3>The moment</h3>" + h.box(s.get("seedMoment", ""))];
    },
    appendixHTML: function (s, h) {
      return [
        "<h2>Transcripts</h2><p class='meta'>Machine A " + T.esc(NAMES[machines.a.id]) + "; machine B " + T.esc(NAMES[machines.b.id]) +
          ". Guesses: A — " + T.esc(NAMES[s.get("guessA")] || "none") + "; B — " + T.esc(NAMES[s.get("guessB")] || "none") + ".</p>",
        "<h3>Machine A</h3>" + transcriptHTML("A"), "<h3>Machine B</h3>" + transcriptHTML("B"),
        "<h3>Machine C: the class chatbot</h3>" + h.box(s.get("transcriptC", ""))
      ];
    }
  });
  store = mod.store;

  // ---------- machines ----------
  var order = store.get("order");
  if (!order) { order = Math.random() < 0.5 ? ["coin", "script"] : ["script", "coin"]; store.set("order", order); }
  var machines = { a: M[order[0]], b: M[order[1]] };

  var shown = {}; // messages already on screen, so only new ones animate
  function renderLog(which, typing) {
    var box = document.querySelector("#machine-" + which + " .log");
    var log = store.get("log" + which.toUpperCase(), []);
    var before = which in shown ? shown[which] : log.length;
    shown[which] = log.length;
    box.innerHTML = "";
    box.setAttribute("aria-busy", typing ? "true" : "false");
    if (!log.length) {
      var e = document.createElement("div"); e.className = "msg empty"; e.textContent = "No messages yet.";
      box.appendChild(e);
    }
    log.forEach(function (m, n) {
      var d = document.createElement("div");
      d.className = "msg " + (m.who === "you" ? "you" : "them") + (n >= before ? " arrived" : "");
      d.textContent = m.text;
      box.appendChild(d);
    });
    if (typing) {
      var t = document.createElement("div");
      t.className = "msg typing"; t.textContent = "Replying…";
      box.appendChild(t);
    }
    box.scrollTop = box.scrollHeight;
    var turns = turnsOf(which);
    document.querySelector("#machine-" + which + " .turns").textContent =
      turns + (turns === 1 ? " message" : " messages") + " sent" + (turns < MIN_TURNS ? " · " + (MIN_TURNS - turns) + " more before guessing" : "");
  }

  ["a", "b"].forEach(function (which) {
    var form = document.querySelector("#machine-" + which + " .chat-form");
    var input = form.querySelector("input");
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var text = input.value.trim();
      if (!text) return;
      var key = "log" + which.toUpperCase();
      var log = store.get(key, []).slice();
      log.push({ who: "you", text: text });
      store.set(key, log); renderLog(which, true); input.value = "";
      setTimeout(function () {
        var l = store.get(key, []).slice();
        l.push({ who: "them", text: machines[which].reply(text) });
        store.set(key, l); renderLog(which); updateGuessState();
      }, 450 + Math.random() * 500);
    });
    renderLog(which);
  });

  function updateGuessState() {
    var ready = turnsOf("a") >= MIN_TURNS && turnsOf("b") >= MIN_TURNS;
    document.querySelectorAll("#guesses input").forEach(function (i) { i.disabled = !ready; });
    document.getElementById("reveal-btn").disabled = !(ready && store.get("guessA") && store.get("guessB"));
    if (store.get("revealed")) showReveal();
  }
  function showReveal() {
    var box = document.getElementById("reveal");
    var html = "";
    ["a", "b"].forEach(function (w) {
      var truth = machines[w].id, guess = store.get("guess" + w.toUpperCase());
      html += "<p><strong>Machine " + w.toUpperCase() + "</strong> " + T.esc(NAMES[truth]) + ". Your guess: " + T.esc(NAMES[guess] || "none") +
        (guess === truth ? " (right)." : ".") + "</p>";
    });
    html += "<p>Neither machine understood a word you said. One flipped a coin; the other matched patterns in your sentence and turned your words around. <strong>Whatever sense you found in these conversations, you supplied.</strong> Keep that in mind when you look at the class chatbot's transcript: is it different in kind, or in degree?</p>";
    box.innerHTML = html; box.hidden = false;
  }
  document.getElementById("reveal-btn").addEventListener("click", function () {
    var box = document.getElementById("reveal"), wasHidden = box.hidden;
    var after = box.nextElementSibling, topBefore = after ? after.getBoundingClientRect().top : 0;
    store.set("revealed", true); showReveal();
    if (!wasHidden) return; // the answer is already showing: don't replay it
    box.classList.add("unveil");
    // open the space as the card is uncovered, so the content below glides instead of jumping
    if (box.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var h = box.offsetHeight, from = { height: "0px", paddingTop: "0px", paddingBottom: "0px", marginTop: "0px", marginBottom: "0px" };
      // margins collapse differently around an empty card: offset the first frame so nothing below jumps
      Object.assign(box.style, from);
      var delta = after ? after.getBoundingClientRect().top - topBefore : 0;
      box.style.height = box.style.paddingTop = box.style.paddingBottom = box.style.marginTop = box.style.marginBottom = "";
      from.marginTop = (-delta) + "px";
      box.style.overflow = "hidden";
      box.animate([from, { height: h + "px" }],
        { duration: 400, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }).onfinish = function () { box.style.overflow = ""; };
    }
  });
  store.onChange(function (k) { if (k === "guessA" || k === "guessB") updateGuessState(); });

  updateGuessState();
  mod.start();
})();
