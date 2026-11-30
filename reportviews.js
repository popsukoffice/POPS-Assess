/* POPS Assess: audience pages built from the same results: staff profile, parent summary, child "About me",
   action plan, "what this means" box, classroom examples, one-line summary, wording check.
   (c) 2026 Positive Outcomes Psychology Services Ltd (POPS UK). Pure functions of the profile (no DOM). window.POPSVIEWS */
(function (root) {
  "use strict";
  var E = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var yname = function (n) { return n === 0 ? "Reception" : "Year " + n; };

  /* Each domain: plain label, parent wording (good/hard), child wording, classroom example, home idea, action-plan row. */
  var DOM = {
    word: { label: "reading single words", good: "reads words accurately", hard: "reading longer or less regular words",
      child: ["I can read words well", "reading long or tricky words"],
      cls: "When a text has longer or unusual words, they may guess, skip or read slowly, so they may need the key words read or practised first.",
      home: "Read together for 10 minutes. Let your child try a tricky word first, then split it into parts and read it again.",
      act: ["Short daily word-reading practice: split longer words into parts, blend, re-read the whole word", "Teacher or trained TA", "4 to 5 times a week", "10 minutes"], tgt: "reads the words at the next level accurately" },
    nonword: { label: "using sounds to read new words", good: "uses letter sounds well to read unfamiliar words", hard: "working out new words from their sounds",
      child: ["I can use sounds to read new words", "sounding out new words"],
      cls: "On new vocabulary they may guess from the first letter instead of sounding the word out.",
      home: "Play a quick game with made-up words (for example 'mip', 'blat') for a few minutes.",
      act: ["Phonics practice on the sound patterns not yet secure, with made-up words and word sorts", "Teacher or trained TA", "3 to 5 times a week", "10 minutes"], tgt: "reads made-up words at the next level accurately" },
    spell: { label: "spelling", good: "spells words accurately", hard: "spelling",
      child: ["I can spell lots of words", "spelling some words"],
      cls: "Written work may contain spelling errors even when the ideas are good. Mark ideas and spelling separately and give a word bank.",
      home: "Pick three words a week. Say, cover, write and check them, just a few minutes a day.",
      act: ["Teach one spelling pattern at a time and practise it daily (say, cover, write, check)", "Teacher or TA", "Daily", "5 to 10 minutes"], tgt: "spells the words at the next level correctly" },
    comp: { label: "understanding what they read", good: "understands what they read", hard: "understanding what they read",
      child: ["I understand what I read", "understanding what I read"],
      cls: "They may read the words correctly but miss the meaning. Ask them to tell you what happened, and model how to find clues in the text.",
      home: "After reading, ask 'What happened? How do you know?' and talk about the answer together.",
      act: ["Pre-teach key words, then model finding clues in the text and giving a reason", "Teacher", "2 to 3 times a week", "15 minutes"], tgt: "answers questions about a text at the next level" },
    listen: { label: "understanding what they hear", good: "understands what is read to them", hard: "following and understanding spoken information",
      child: ["I understand when someone reads to me", "understanding long spoken instructions"],
      cls: "Long spoken explanations may lose them. Give key points in short chunks and back them up with a picture or written prompt.",
      home: "Read a short story aloud and ask one question about what happened and one about why.",
      act: ["Read short stories aloud and ask about what was said and what can be worked out", "Teacher or TA", "2 to 3 times a week", "10 minutes"], tgt: "answers listening questions at the next level" },
    maths: { label: "maths", good: "calculates and solves problems well", hard: "calculating and number facts",
      child: ["I can do maths", "some maths"],
      cls: "They may count in ones or use fingers. Provide a number line, 100 square and practical equipment, and check they have read the numbers correctly.",
      home: "Play a card or dice game for number bonds for 10 minutes. Let your child try before you help, and ask how they worked it out.",
      act: ["Teach number facts and place value with practical equipment, moving from objects to pictures to written sums", "Teacher or trained TA", "3 to 5 times a week", "10 to 15 minutes"], tgt: "secure at the next maths level on the repeat assessment" },
    numid: { label: "reading numbers", good: "reads written numbers well", hard: "reading written numbers, especially two-digit numbers",
      child: ["I can read numbers", "reading some numbers"],
      cls: "They may mix up numbers such as 14 and 41, or 13 and 30. Ask them to say the number before they use it and show it with tens and ones.",
      home: "Use coins or objects to make numbers, and spot numbers on doors, signs and clocks.",
      act: ["Teach teen and tens pairs side by side using tens frames and place-value cards", "Teacher or trained TA", "3 to 5 times a week", "10 minutes"], tgt: "reads all numbers from 0 to 100 accurately (at least 90%)" },
    mem: { label: "remembering instructions and numbers", good: "holds spoken information in mind well", hard: "holding several things in mind at once",
      child: ["I can remember things I hear", "remembering lots of steps"],
      cls: "They may lose track of multi-step instructions. Give one or two steps at a time, repeat them and leave a written or picture checklist.",
      home: "Give one-step jobs, then two steps, and let your child say them back before starting.",
      act: ["Give instructions one or two steps at a time with a written or picture checklist on the desk", "All staff", "Every lesson", "Ongoing"], tgt: "follows two-step instructions without a reminder in class" },
    pa: { label: "hearing sounds in words", good: "hears and works with the sounds in words well", hard: "hearing and playing with the sounds in words",
      child: ["I can hear the sounds in words", "playing with sounds in words"],
      cls: "Sound games and spelling may be harder. Use short, oral sound activities before reading and writing.",
      home: "Play 'I spy' with sounds, and clap or tap the sounds in short words.",
      act: ["Short oral sound games: blending, splitting and first sounds", "Teacher or TA", "Daily", "5 minutes"], tgt: "scores at least 80% on the sound activities on the repeat assessment" },
    flu: { label: "reading smoothly", good: "reads aloud smoothly", hard: "reading aloud smoothly",
      child: ["I can read smoothly", "reading smoothly"],
      cls: "They may read slowly and tire quickly on long texts. Allow extra time and avoid reading aloud unseen text in front of the class.",
      home: "Read the same short passage twice, aiming for smoother reading the second time.",
      act: ["Repeated reading of short, familiar passages aloud with an adult", "Teacher, TA or parent", "3 to 4 times a week", "10 minutes"], tgt: "reads the passage with fewer pauses and errors on the repeat assessment" },
    letters: { label: "letters", good: "knows letter names or sounds well", hard: "letter names and sounds",
      child: ["I know my letters", "some letters"],
      cls: "Some letters may be confused. Use an alphabet strip on the desk and practise a few at a time.",
      home: "Practise two or three letters a day with games, matching name, sound and shape.",
      act: ["Practise a small set of letters daily: name, sound and shape", "Teacher or TA", "Daily", "5 minutes"], tgt: "names or sounds all letters accurately" },
    numer: { label: "sense of quantity", good: "has a good sense of which group is bigger", hard: "judging and recognising amounts",
      child: ["I can tell which group has more", "seeing how many at a glance"],
      cls: "They may count every item. Use tens frames and dot patterns to help them see amounts in groups.",
      home: "Play 'which has more?' with piles of counters, then match each pile to its written number.",
      act: ["Use dot patterns and tens frames to practise seeing amounts at a glance, then link them to numbers", "Teacher or TA", "3 times a week", "5 to 10 minutes"], tgt: "recognises amounts up to 9 at a glance" }
  };

  /* Status per domain: strong | support | high  (high = needs substantial help). null = no evidence. */
  function status(p) {
    var d = p.d || {}, out = {}, ref = p.yearNum != null ? p.yearNum : (p.ageYears != null ? Math.max(0, Math.min(13, Math.floor(p.ageYears) - 4)) : null);
    var cls = function (x) { if (!x) return null; if (ref == null) return x.yr == null ? "support" : "strong"; if (x.yr == null) return "high"; var g = x.yr - ref; return g >= -1 ? "strong" : g >= -3 ? "support" : "high"; };
    var yrs = {};
    [["word", "word"], ["nonword", "nonword"], ["spell", "spell"], ["comp", "comp"], ["listen", "listen"], ["maths", "maths"]].forEach(function (a) { var c = cls(d[a[0]]); if (c) { out[a[1]] = c; yrs[a[1]] = d[a[0]].yr; } });
    if (d.compOpen && !out.comp) { out.comp = cls(d.compOpen); yrs.comp = d.compOpen.yr; }
    if (d.pa) { var ks = Object.keys(d.pa).filter(function (k) { return d.pa[k].n >= 5; }); if (ks.length) { var a = ks.reduce(function (s, k) { return s + d.pa[k].pct; }, 0) / ks.length; out.pa = a >= 75 ? "strong" : a >= 50 ? "support" : "high"; } }
    var lowSpan = function (span, back) { if (span == null || p.ageYears == null) return null; var lim = back ? (p.ageYears < 8 ? 1 : p.ageYears < 12 ? 2 : 3) : (p.ageYears < 6 ? 2 : p.ageYears < 8 ? 3 : 4); return span <= lim; };
    var ls = [d.dsf && lowSpan(d.dsf.span, false), d.dsb && lowSpan(d.dsb.span, true)].filter(function (x) { return x != null; });
    if (ls.length) out.mem = ls.some(function (x) { return x; }) ? "support" : "strong";
    if (d.numid) { var n = d.numid.p2 && d.numid.p2.n ? d.numid.p2.c / d.numid.p2.n : null; if (n != null) out.numid = n >= 0.8 ? "strong" : n >= 0.5 ? "support" : "high"; }
    if (d.numer && d.numer.cmp && d.numer.cmp.n >= 6) out.numer = d.numer.cmp.pct >= 80 ? "strong" : d.numer.cmp.pct >= 60 ? "support" : "high";
    if (d.flu && d.flu.belowExpected != null) out.flu = d.flu.belowExpected ? "support" : "strong";
    if (d.letters) { var c = d.letters.upper.c + d.letters.lower.c, nn = d.letters.upper.n + d.letters.lower.n; if (nn) out.letters = c / nn >= 0.9 ? "strong" : c / nn >= 0.75 ? "support" : "high"; }
    return { st: out, yrs: yrs };
  }
  var keys = function (st, v) { return Object.keys(DOM).filter(function (k) { return st[k] === v; }); };
  var weak = function (st) { return Object.keys(DOM).filter(function (k) { return st[k] === "support" || st[k] === "high"; }).sort(function (a, b) { return (st[a] === "high" ? 0 : 1) - (st[b] === "high" ? 0 : 1); }); };
  var join = function (a) { return a.length < 2 ? (a[0] || "") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; };

  function oneLine(x) {
    var s = status(x.profile).st, n = x.name, strong = keys(s, "strong").slice(0, 2).map(function (k) { return DOM[k].label; }), w = weak(s).slice(0, 2).map(function (k) { return DOM[k].label; });
    return n + (x.yearName ? " (" + x.yearName + (x.ageTxt ? ", age " + x.ageTxt : "") + ")" : "") + " completed a remote informal assessment on " + x.dateStr + ". " +
      (strong.length ? "Going well: " + join(strong) + ". " : "") + (w.length ? "Priority for support: " + join(w) + ". " : "No clear area of difficulty stood out. ") + "This is a starting point for teaching, not a diagnosis.";
  }

  function means(x) {
    var n = x.name;
    return '<div class="means"><h3>What these results mean, and what they do not</h3><ul>' +
      "<li><b>A starting point for teaching.</b> The results show what " + E(n) + " could do on one day, on informal activities. They are not a diagnosis and do not label " + E(n) + ".</li>" +
      "<li><b>\"Provisional\"</b> means only a few items were given at that level, so the level may be a little higher or lower with more evidence.</li>" +
      "<li><b>\"No norms\"</b> means we cannot compare " + E(n) + " with other children on that activity. Use it to see " + E(n) + "'s own progress over time.</li>" +
      "<li><b>What would change our view:</b> classroom evidence that looks different, a repeat assessment after a period of support, or new information about " + E(n) + "'s health, hearing, vision or home language.</li>" +
      "<li><b>When to ask for a more formal assessment:</b> if there is little progress after a term of targeted support, if difficulties are widening, or if they affect " + E(n) + "'s confidence, attendance or wellbeing.</li></ul></div>";
  }

  function classroom(x) {
    var s = status(x.profile).st, w = weak(s); if (!w.length) return "";
    return "<h3>What this may look like in the classroom</h3><ul>" + w.map(function (k) { return "<li><b>" + E(DOM[k].label.charAt(0).toUpperCase() + DOM[k].label.slice(1)) + ":</b> " + E(DOM[k].cls) + "</li>"; }).join("") + "</ul>";
  }

  function actionPlan(x) {
    var st = status(x.profile), w = weak(st.st); if (!w.length) return "";
    var next = function (k) { var y = st.yrs[k]; return y == null ? "the first level" : yname(y + 1); };
    var rows = w.map(function (k) { var a = DOM[k].act, t = DOM[k].tgt.replace("the next level", next(k)).replace("the next maths level", next(k)); return "<tr><td>" + E(DOM[k].label.charAt(0).toUpperCase() + DOM[k].label.slice(1)) + "</td><td>" + E(a[0]) + "</td><td>" + E(a[1]) + "</td><td>" + E(a[2]) + "</td><td>" + E(a[3]) + "</td><td>" + E(t) + "</td></tr>"; }).join("");
    var form = x.form === "B" ? "Form A" : "Form B";
    return "<h3>Action plan</h3><p class=\"note\">Suggested actions for the school to adapt. Review each target every half-term, and repeat the parallel form of the assessment (" + form + ") after 8 to 12 weeks of support.</p>" +
      "<table><thead><tr><th>Area</th><th>Action</th><th>Who</th><th>How often</th><th>How long</th><th>How we will know it is working</th></tr></thead><tbody>" + rows + "</tbody></table>";
  }

  function wrapDoc(title, body, opt) {
    opt = opt || {};
    return '<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + E(title) + "</title><style>body{margin:0;background:#f3f7f6;color:#1c3042;font:1rem/1.6 system-ui,-apple-system,'Segoe UI',Arial,sans-serif;padding:1rem}.wrap{max-width:52rem;margin:0 auto;background:#fff;border:1px solid #d9e3e5;border-radius:.9rem;padding:1.4rem}" +
      "h1{font-size:1.9rem;line-height:1.15;margin:.2rem 0 .4rem;color:#142a3b}h2{font-size:1.25rem;margin:1.3rem 0 .4rem;color:#14665d;border-bottom:2px solid #14665d;padding-bottom:.15rem}h3{font-size:1.05rem;margin:.9rem 0 .3rem}ul{margin:.3rem 0 .3rem 1.2rem;padding:0}li{margin:.25rem 0}" +
      ".sub{color:#456071}.logo{width:150px;height:auto}.box{background:#e5f4ed;border-radius:.7rem;padding:.7rem 1rem;margin:.8rem 0}.box.warm{background:#fff0df}.means{background:#eeeaf8;border-radius:.7rem;padding:.7rem 1rem;margin:.8rem 0}.means h3{margin-top:.2rem}" +
      "table{border-collapse:collapse;width:100%;margin:.5rem 0}th,td{border:1px solid #9fb2c3;padding:.35rem .5rem;text-align:left;vertical-align:top;font-size:.9rem}th{background:#e3edf7}.note{color:#2b4057;font-size:.88rem}.bar{display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:.8rem}.bar button{font:inherit;padding:.35rem .7rem;border-radius:.5rem;border:1px solid #14665d;background:#fff;color:#14665d;font-weight:700;cursor:pointer}" +
      "body.lp .wrap{font-size:1.35rem;line-height:1.75}body.lp h1{font-size:2.4rem}.ft{margin-top:1.4rem;padding-top:.6rem;border-top:1px solid #9fb2c3;font-size:.8rem;color:#2b4057}@media print{body{background:#fff;padding:0}.wrap{border:0;padding:0}.bar{display:none}.box,.means{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body><div class=\"wrap\"><div class=\"bar\"><button onclick=\"document.body.classList.toggle('lp')\">Large text</button><button onclick=\"window.print()\">Print</button><button onclick=\"navigator.clipboard&&navigator.clipboard.writeText(document.getElementById('doc').innerText)\">Copy text (for translation)</button></div><div id=\"doc\">" +
      (opt.logo ? '<img class="logo" src="' + opt.logo + '" alt="Positive Outcomes Psychology Service">' : "") + body + '</div><div class="ft">' + E(opt.footer || "") + "</div></div></body></html>";
  }

  function staff(x) {
    var s = status(x.profile).st, n = E(x.name), strong = keys(s, "strong"), w = weak(s), r = x.r || { support: { universal: [], targeted: [] } };
    var avoid = [];
    if (s.mem) { if (s.mem !== "strong") avoid.push("Long spoken instructions with several steps given all at once."); }
    if (s.flu || s.word === "support" || s.word === "high" || s.nonword === "support" || s.nonword === "high") avoid.push("Asking " + x.name + " to read unseen text aloud in front of the class.");
    if (s.maths === "support" || s.maths === "high" || s.numid === "support" || s.numid === "high") avoid.push("Timed mental maths tests, or maths questions that are only read in print without being checked.");
    if (s.spell === "support" || s.spell === "high") avoid.push("Marking spelling and ideas together; mark them separately.");
    avoid.push("Public comparisons with other pupils.");
    var stx = status(x.profile), targets = w.slice(0, 3).map(function (k) { var y = stx.yrs[k]; return DOM[k].tgt.replace("the next level", y == null ? "the first level" : yname(y + 1)).replace("the next maths level", y == null ? "the first level" : yname(y + 1)); });
    return "<h1>Know me as a learner: " + n + "</h1><p class=\"sub\">" + E(x.yearName || "") + (x.dateStr ? " &middot; assessed " + E(x.dateStr) : "") + "</p><div class=\"box\"><b>In one line:</b> " + E(oneLine(x)) + "</div>" +
      "<h2>What I can do</h2>" + (strong.length ? "<ul>" + strong.map(function (k) { return "<li>" + E(x.name) + " " + E(DOM[k].good) + ".</li>"; }).join("") + "</ul>" : (r.strengths && r.strengths.length ? "<ul>" + r.strengths.slice(0, 3).map(function (t) { return "<li>" + E(t) + "</li>"; }).join("") + "</ul>" : "<p>Strengths are listed in the full report.</p>")) +
      "<h2>What I find harder</h2>" + (w.length ? "<ul>" + w.map(function (k) { return "<li>" + E(DOM[k].hard.charAt(0).toUpperCase() + DOM[k].hard.slice(1)) + ".</li>"; }).join("") + "</ul>" : "<p>No clear area of difficulty stood out on these activities.</p>") +
      "<h2>What helps in lessons</h2>" + (w.length ? "<ul>" + w.slice(0, 5).map(function (k) { return "<li>" + E(DOM[k].cls) + "</li>"; }).join("") + "</ul>" : "") +
      (r.support.universal && r.support.universal.length ? "<ul>" + r.support.universal.slice(0, 3).map(function (t) { return "<li>" + E(t) + "</li>"; }).join("") + "</ul>" : "") +
      "<h2>Please avoid</h2><ul>" + avoid.map(function (a) { return "<li>" + E(a) + "</li>"; }).join("") + "</ul>" +
      "<h2>Targets and review</h2>" + (targets.length ? "<ul>" + targets.map(function (t) { return "<li>" + E(x.name) + " " + E(t) + ".</li>"; }).join("") + "</ul>" : "") + "<p class=\"note\">Review every half-term. Repeat the parallel form of the assessment after 8 to 12 weeks of support.</p>" + means(x);
  }

  var SOFT = { strong: "is doing well with", support: "finds this harder, and extra help should make a difference:", high: "needs a good deal of extra help with" };
  function parent(x) {
    var s = status(x.profile).st, n = E(x.name), strong = keys(s, "strong"), w = weak(s), r = x.r || { support: { home: [] } };
    return "<h1>" + n + "'s assessment: a summary for parents and carers</h1><p class=\"sub\">" + E(x.dateStr) + " &middot; " + E(x.assessor || "") + "</p>" +
      "<p>" + n + " took part in a video assessment of reading, listening, memory and maths. The tasks were short and informal. This page explains what they showed, in everyday words.</p>" +
      "<h2>What " + n + " is doing well</h2>" + (strong.length ? "<ul>" + strong.map(function (k) { return "<li>" + n + " " + E(DOM[k].good) + ".</li>"; }).join("") + "</ul>" : "<p>" + n + " tried hard with the activities, and their strengths are in the full report.</p>") +
      "<h2>What is harder right now</h2>" + (w.length ? "<ul>" + w.map(function (k) { return "<li>" + n + " " + (x.profile && s[k] === "high" ? "needs a good deal of extra help with" : "would benefit from extra help with") + " " + E(DOM[k].hard) + ".</li>"; }).join("") + "</ul>" : "<p>No area stood out as especially hard.</p>") +
      "<h2>What you can do at home (about 10 minutes a day)</h2>" + (w.length ? "<ul>" + w.slice(0, 4).map(function (k) { return "<li>" + E(DOM[k].home) + "</li>"; }).join("") + "</ul>" : "<ul><li>Keep reading together and chatting about what you read.</li></ul>") +
      "<ul><li>Let " + n + " try first before you help, praise the effort and the way they work it out, and ask what makes things easier.</li></ul>" +
      "<h2>Questions you could ask school</h2><ul><li>What extra help will " + n + " get, how often and from whom?</li><li>What target is " + n + " working towards, and when will it be reviewed?</li><li>How will you tell me whether the support is working?</li><li>Would a more detailed assessment help if progress is slow?</li></ul>" +
      means(x) + "<h2>Next steps</h2><p>The school will receive the full report with suggestions. The assessment is repeated after 8 to 12 weeks of support so that progress can be seen. Please contact " + E(x.assessor || "the assessor") + " if anything here worries you or does not match what you see at home.</p>" +
      (x.views ? '<div class="box warm"><b>What ' + n + " told us:</b> " + E(x.views) + "</div>" : "");
  }

  function child(x) {
    var s = status(x.profile).st, n = E(x.name), strong = keys(s, "strong").slice(0, 3), w = weak(s).slice(0, 3);
    return "<h1>About me: " + n + "</h1><p class=\"sub\">Something to read together with an adult</p>" +
      "<h2>I am good at</h2>" + (strong.length ? "<ul>" + strong.map(function (k) { return "<li>" + E(DOM[k].child[0]) + ".</li>"; }).join("") + "</ul>" : "<ul><li>Trying hard and sticking at things.</li></ul>") +
      "<h2>I am still learning</h2>" + (w.length ? "<ul>" + w.map(function (k) { return "<li>" + E(DOM[k].child[1].charAt(0).toUpperCase() + DOM[k].child[1].slice(1)) + ".</li>"; }).join("") + "</ul>" : "<ul><li>Lots of new things, like everyone.</li></ul>") +
      "<h2>What helps me</h2><ul><li>Having time to think.</li><li>Trying first, then getting help.</li><li>Someone showing me with real things or pictures.</li><li>Practising a little bit often.</li></ul>" +
      '<div class="box"><b>I can tell my teacher or parent:</b> what makes things easier or harder for me.</div>';
  }

  /* Gentler wording: replacements are safe; flags are for the author to reword. */
  var REPL = [[/\bis well below expectations\b/gi, "is at an earlier stage than expected"], [/(?<!is )\bwell below expectations\b/gi, "at an earlier stage than expected"], [/\bweaknesses\b/gi, "areas to build"], [/\bweakness\b/gi, "area to build"], [/\bweaker\b/gi, "less secure"], [/\bpoorly\b/gi, "less securely"], [/\bdeficits?\b/gi, "difficulty"], [/\bfailed\b/gi, "did not reach"], [/\bproblems\b/gi, "difficulties"]];
  var FLAG = [/\bstrugg(?:le|les|led|ling)\b/gi, /\bpoor\b/gi, /\bimpaired\b/gi, /\bdelayed\b/gi, /\bunable to\b/gi, /\bincapable\b/gi, /\blazy\b/gi, /\bdeficient\b/gi];
  function toneScan(text) {
    var out = [];
    REPL.forEach(function (r) { var m = text.match(r[0]); if (m) out.push({ phrase: m[0], n: m.length, to: r[1], fix: true }); });
    FLAG.forEach(function (r) { var m = text.match(r); if (m) out.push({ phrase: m[0], n: m.length, to: "reword in your own words (for example: finds it harder, is still learning, needs more time)", fix: false }); });
    return out;
  }
  function toneFix(s) { REPL.forEach(function (r) { s = s.replace(r[0], r[1]); }); return s; }

  root.POPSVIEWS = { status: status, DOM: DOM, oneLine: oneLine, means: means, classroom: classroom, actionPlan: actionPlan, staff: staff, parent: parent, child: child, doc: wrapDoc, toneScan: toneScan, toneFix: toneFix };
  if (typeof module !== "undefined" && module.exports) module.exports = root.POPSVIEWS;
})(typeof window !== "undefined" ? window : globalThis);
