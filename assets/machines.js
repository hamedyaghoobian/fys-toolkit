// Two simple machines that run entirely in the browser.
// 1. The coin: answers yes or no at random (after the counselor experiment
//    Suchman discusses, where people found sense in random answers).
// 2. The script: a small pattern-matching program in the spirit of
//    Weizenbaum's ELIZA. These rules are written for this toolkit.
(function () {
  "use strict";

  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  var coin = {
    id: "coin",
    name: "answers yes or no at random",
    reply: function () {
      return pick(["Yes.", "No.", "Yes.", "No.", "Yes, I think so.", "No, I don't think so.", "Yes, definitely.", "No."]);
    }
  };

  var REFLECT = {
    "i": "you", "me": "you", "my": "your", "mine": "yours", "am": "are", "i'm": "you're",
    "i've": "you've", "i'll": "you'll", "i'd": "you'd", "myself": "yourself",
    "you": "I", "your": "my", "yours": "mine", "are": "am", "you're": "I'm", "yourself": "myself",
    "was": "were"
  };
  function reflect(s) {
    return s.toLowerCase().replace(/[.!?]+$/, "").split(/\s+/).map(function (w) {
      return REFLECT[w] || w;
    }).join(" ").trim();
  }

  // Each rule: a pattern and replies; $1 is replaced with the reflected capture.
  var RULES = [
    [/\b(?:hello|hi|hey)\b/i, ["Hello. What would you like to talk about today?", "Hi. What is on your mind?"]],
    [/\bi need (.+)/i, ["Why do you need $1?", "Would it really help you to get $1?", "Are you sure you need $1?"]],
    [/\bi want (.+)/i, ["What would it mean to you if you got $1?", "Why do you want $1?", "Suppose you got $1. Then what?"]],
    [/\bi feel (.+)/i, ["Tell me more about feeling $1.", "Do you often feel $1?", "When do you usually feel $1?"]],
    [/\bi(?:'m| am) (.+)/i, ["How long have you been $1?", "Do you believe it is normal to be $1?", "Why do you tell me you are $1?"]],
    [/\bi can'?t (.+)/i, ["What makes you think you can't $1?", "Have you tried?", "Perhaps you could $1 if you tried."]],
    [/\bi think (.+)/i, ["Do you really think so?", "But you are not sure $1?", "Why do you think $1?"]],
    [/\b(?:are you|you are|you're) (.+)/i, ["Why does it matter whether I am $1?", "Would you prefer it if I were not $1?", "We were talking about you, not me."]],
    [/\bbecause (.+)/i, ["Is that the real reason?", "What other reasons come to mind?", "Does that reason explain anything else?"]],
    [/\b(?:mother|mom|father|dad|parents?|family|sister|brother)\b/i, ["Tell me more about your family.", "How do you get along with your family?", "Does your family know how you feel?"]],
    [/\b(?:friend|friends|roommate)\b/i, ["Why do you bring up your friends?", "Do your friends understand you?", "Tell me more about them."]],
    [/\b(?:college|class|school|professor|homework|essay)\b/i, ["How do you feel about college so far?", "What worries you about it?", "Does that come up often for you?"]],
    [/\b(?:computer|machine|ai|robot|chatbot)\b/i, ["Do machines worry you?", "Why do you mention machines?", "What do you think machines have to do with your problem?"]],
    [/\b(?:sorry)\b/i, ["There is no need to apologize.", "What feelings do you have when you apologize?"]],
    [/\b(?:yes)\b/i, ["You seem quite sure.", "I see. Go on."]],
    [/\b(?:no|nope)\b/i, ["Why not?", "You are being a bit negative.", "Are you saying no just to say no?"]],
    [/\?$/, ["Why do you ask?", "What do you think?", "Does that question interest you?", "What answer would please you most?"]],
    [/(.*)/, ["Please tell me more.", "I see. Go on.", "How does that make you feel?", "Why do you say that?", "Let's explore that further.", "Very interesting."]]
  ];

  var script = {
    id: "script",
    name: "follows a script of patterns",
    reply: function (text) {
      var t = (text || "").trim();
      for (var i = 0; i < RULES.length; i++) {
        var m = t.match(RULES[i][0]);
        if (m) {
          var r = pick(RULES[i][1]);
          return r.replace("$1", m[1] ? reflect(m[1]) : "that");
        }
      }
      return "Please go on.";
    }
  };

  window.Machines = { coin: coin, script: script };
})();
