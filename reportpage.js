/* POPS Assess: illustrated findings page (hero, results in pictures, what helps).
   Pure presentation: it reads the summaries the assessor already computes. UMD: window.POPSRPT */
(function (root) {
  "use strict";
  var E = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  var CSS = ".rpg{--navy:#142a3b;--ink:#1c3042;--muted:#456071;--teal:#14665d;--mint:#e5f4ed;--violet:#574785;--lilac:#eeeaf8;--amber:#874e22;--sand:#fff0df;--line:#d9e3e5;--paper:#f3f7f6;font:1rem/1.55 system-ui,-apple-system,'Segoe UI',Arial,sans-serif;color:var(--ink);overflow-wrap:break-word}" +
    ".rpg *{box-sizing:border-box}.rpg h1,.rpg h2,.rpg h3,.rpg p{margin:0}.rpg h1,.rpg h2,.rpg h3{line-height:1.15}" +
    ".rpg .hero{background:var(--navy);color:#fff;padding:1.6rem 1.4rem 1.1rem;border-radius:1rem;margin-bottom:1rem}" +
    ".rpg .hero h1{font-size:clamp(1.8rem,5vw,2.8rem);letter-spacing:-.03em}.rpg .eyebrow{font-size:.75rem;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:#b0e9d8;margin-bottom:.5rem}" +
    ".rpg .hero .intro{color:#e5f3f3;max-width:56ch;margin-top:.7rem}.rpg .hero .meta{font-size:.86rem;color:#c5dbe0;margin-top:.8rem}" +
    ".rpg .hero-grid{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:1.2rem;align-items:center}" +
    ".rpg .hero-visual{background:#203b4e;border:1px solid #52717c;border-radius:1rem;padding:.9rem}.rpg .hero-visual-title{color:#cbe7e6;font-weight:700;font-size:.82rem;margin-bottom:.5rem}" +
    ".rpg .hero-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem}.rpg .hero-tile{border-radius:.6rem;padding:.7rem;color:var(--ink);background:var(--mint)}.rpg .hero-tile:last-child{background:var(--sand)}" +
    ".rpg .label{font-size:.7rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase}.rpg .hero-tile strong{display:block;font-size:clamp(1.4rem,4vw,2.1rem);line-height:1.15;margin:.2rem 0}.rpg .hero-tile small{display:block;font-size:.76rem;font-weight:700}" +
    ".rpg .nav{display:flex;gap:.3rem 1rem;flex-wrap:wrap;margin-top:1rem;padding-top:.6rem;border-top:1px solid #4a6973}.rpg .nav a{color:#b0e9d8;font-size:.85rem;font-weight:700}" +
    ".rpg .sec{margin-top:1.6rem;scroll-margin-top:1rem}.rpg .sec>h2{font-size:clamp(1.4rem,3vw,2rem);letter-spacing:-.02em}.rpg .sec>.lead{color:var(--muted);max-width:72ch;margin:.3rem 0 .8rem}" +
    ".rpg .grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.7rem}.rpg .grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.7rem}" +
    ".rpg .card{background:#fff;border:1px solid var(--line);border-radius:.85rem;padding:1rem;min-width:0;break-inside:avoid}" +
    ".rpg .tone-teal{--tone:var(--teal);--tint:var(--mint)}.rpg .tone-amber{--tone:var(--amber);--tint:var(--sand)}.rpg .tone-violet{--tone:var(--violet);--tint:var(--lilac)}.rpg .card[class*=tone-]{border-top:3px solid var(--tone)}" +
    ".rpg .card h3{font-size:1.1rem;margin-bottom:.35rem}.rpg .card p+p{margin-top:.4rem}.rpg .hint{color:var(--muted);font-size:.86rem}" +
    ".rpg .cardhead{display:flex;justify-content:space-between;gap:.8rem;align-items:flex-start;flex-wrap:wrap;margin-bottom:.5rem}.rpg .cat{font-size:.72rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--tone,var(--teal))}" +
    ".rpg .big{text-align:right}.rpg .big b{display:block;font-size:1.9rem;line-height:1;letter-spacing:-.04em;color:var(--tone,var(--teal))}.rpg .big span{font-size:.78rem;color:var(--muted)}" +
    ".rpg .qa{display:grid;gap:.45rem;margin:.55rem 0}.rpg .qa b{display:block;font-size:.76rem;text-transform:uppercase;letter-spacing:.05em;color:var(--tone,var(--teal))}.rpg .qa span{font-size:.92rem}" +
    ".rpg .bars{display:grid;gap:.5rem;margin:.7rem 0}.rpg .bars .t{font-size:.76rem;color:var(--muted)}.rpg .m{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.15rem .5rem;align-items:end}.rpg .m span{font-weight:650;font-size:.88rem}.rpg .m b{font-size:.88rem;white-space:nowrap}" +
    ".rpg .track{grid-column:1/-1;height:.65rem;background:#e8eef0;border-radius:.4rem;position:relative;overflow:hidden}.rpg .track i{display:block;height:100%;width:var(--pct);background:var(--tone,var(--teal));border-radius:.4rem}.rpg .track.chance::after{content:'';position:absolute;inset-block:0;left:50%;width:2px;background:#2b3c4a}" +
    ".rpg .helps{margin-top:.6rem;padding:.55rem .7rem;background:var(--tint,var(--mint));border-radius:.6rem;font-size:.9rem}.rpg .helps b{color:var(--tone,var(--teal))}" +
    ".rpg .note{font-size:.82rem;color:var(--muted);margin-top:.5rem}" +
    ".rpg .dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(14rem,1fr));gap:.5rem}.rpg .dl div{background:#fff;border:1px solid var(--line);border-radius:.6rem;padding:.5rem .7rem}.rpg .dl dt{font-size:.72rem;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}.rpg .dl dd{margin:0;font-weight:600}" +
    ".rpg .brand{margin-top:1.6rem;padding-top:.8rem;border-top:1px solid var(--line);font-size:.82rem;color:var(--muted)}" +
    "@media(max-width:700px){.rpg .hero-grid,.rpg .grid3,.rpg .grid2{grid-template-columns:1fr}}" +
    "@media print{.rpg .hero{-webkit-print-color-adjust:exact;print-color-adjust:exact}.rpg .track i,.rpg .hero-tile{-webkit-print-color-adjust:exact;print-color-adjust:exact}.rpg .nav{display:none}}";

  /* What each activity is, why it was given, and one teaching idea. {n} = the child's name. */
  var DESC = {
    alpha: ["Letters", "Naming letters", "{n} named capital and small letters, by name or sound.", "To see how securely {n} knows letter names and sounds, the base for reading and spelling.", "Practise letters in short daily games, matching name, sound and shape."],
    word: ["Reading and listening", "Word reading", "{n} read real words aloud, starting with simple spelling patterns and moving to longer or less regular words.", "To see how accurately {n} recognises familiar words and works out unfamiliar ones.", "Break longer words into parts, blend them, then re-read the whole word."],
    nonword: ["Reading and listening", "Reading made-up words", "{n} read made-up words aloud, including longer words and words with endings.", "To see how {n} uses letter-sound knowledge on a new word that cannot be recognised by sight.", "Use word sorts to practise endings and syllable patterns."],
    spell: ["Reading and listening", "Spelling", "{n} heard a word and a sentence and typed the word.", "To see how {n} turns sounds into letters, and which spelling patterns need teaching.", "Teach one spelling pattern at a time and practise it in short, regular bursts."],
    fluency: ["Reading and listening", "Reading fluency", "{n} read a passage aloud for one minute while the assessor counted words read correctly.", "To see how smoothly and accurately {n} reads connected text.", "Repeat short, familiar passages aloud with an adult, aiming for smooth, accurate reading."],
    pa_blend: ["Sounds in words", "Blending sounds", "{n} heard separate sounds and said the word they made.", "To see how {n} joins sounds together, a key skill for reading.", "Play sound-blending games with objects or pictures."],
    pa_seg: ["Sounds in words", "Splitting words into sounds", "{n} heard a word and said each sound separately.", "To see how {n} separates a word into its sounds, a key skill for spelling.", "Tap or push counters for each sound before writing the word."],
    pa_elis: ["Sounds in words", "Taking sounds away", "{n} said a word again with part of it removed.", "To see how flexibly {n} can handle the parts of spoken words.", "Play word games that take a part away, such as cowboy without boy."],
    pa_iso: ["Sounds in words", "First sounds", "{n} said the first sound of spoken words.", "To see how well {n} hears the sounds at the start of words.", "Sort pictures and objects by their first sound."],
    comp: ["Reading and listening", "Reading comprehension", "{n} read short passages and answered multiple-choice questions.", "To see how well {n} understands what has been read.", "Pre-teach key words and talk through the clues in a text."],
    comp_open: ["Reading and listening", "Reading comprehension: own words", "{n} read a passage and answered in their own words.", "To see how {n} explains what has been read without choices to pick from.", "Model how to find clues and give an answer with a reason."],
    listen: ["Reading and listening", "Listening comprehension", "{n} listened to short stories and answered questions about what was said and what could be worked out.", "To see how well {n} understands spoken language when an adult reads, without needing to read it.", "Read part of a story aloud and model how to point to the clues that support an answer."],
    dsf: ["Memory and naming", "Digits forwards", "{n} listened to a list of numbers and repeated it in the same order.", "To sample how much spoken information {n} can hold briefly in mind.", "Give one or two spoken steps and leave a picture or written checklist on the desk."],
    dsb: ["Memory and naming", "Digits backwards", "{n} listened to a list of numbers and said it back in reverse order.", "To sample working memory: holding information in mind while doing something with it.", "Give a worked example to refer to while solving a multi-step problem."],
    wsf: ["Memory and naming", "Words forwards", "{n} listened to a list of words and repeated it in the same order.", "To sample short-term memory for spoken words.", "Break spoken instructions into short steps and repeat them."],
    ran: ["Memory and naming", "Rapid naming", "{n} named rows of familiar items as quickly as possible. The assessor recorded time and errors.", "To see how quickly and accurately {n} can retrieve the names of familiar symbols or pictures.", "Use short naming games and record accuracy alongside time."],
    numid: ["Maths", "Reading written numbers", "{n} looked at written numbers and said them aloud, from 0 to 10 and then from 11 to 100.", "To see how securely {n} connects a written number to its spoken name, including teen and tens numbers.", "Teach teen and tens pairs together using base-ten materials and a place-value chart."],
    maths: ["Maths", "Graded maths tasks", "{n} answered graded questions in counting, number, calculation and reasoning.", "To find which skills are secure, see the strategies {n} uses, and choose a starting point for teaching.", "Practise number bonds, then show how to use them to calculate efficiently."],
    numer_sub: ["Maths", "Recognising dots at a glance", "{n} saw a pattern of dots for about one second and said how many there were.", "To see which small amounts {n} recognises quickly and when counting begins.", "Use small dot patterns and tens frames to practise seeing amounts in groups."],
    numer_cmp: ["Maths", "Comparing two groups of dots", "{n} looked at two groups of dots and chose the one with more, without counting.", "To see how accurately {n} judges which quantity is larger without written numbers.", "Match groups of counters to written numbers to link quantity and symbol."]
  };
  var TONE = { "Reading and listening": "teal", "Letters": "teal", "Sounds in words": "teal", "Memory and naming": "violet", "Maths": "amber" };
  var pctN = function (c, n) { return n ? Math.round(100 * c / n) : 0; };
  var bar = function (label, c, n, opt) {
    opt = opt || {}; var p = opt.pct != null ? opt.pct : pctN(c, n);
    return { label: label, txt: opt.txt || (c + "/" + n), pct: Math.max(0, Math.min(100, p)), chance: !!opt.chance };
  };
  var rowHtml = function (r) {
    if (r.head) return '<div class="t">' + E(r.head) + "</div>";
    return '<div class="m"><span>' + E(r.label) + "</span><b>" + E(r.txt) + '</b><span class="track' + (r.chance ? " chance" : "") + '"><i style="--pct:' + r.pct + '%"></i></span></div>';
  };

  /* bars, headline and one factual "what we learned" line per kind */
  function facts(k, sm, LV, name) {
    var rows = [], big = null, learned = "", title = "Accuracy", chance = false;
    var yl = function (l) { var v = LV && LV(k, l); return v && v.year_label ? v.year_label : "Level " + l; };
    if (sm.kind === "span") {
      var u = k === "wsf" ? "words" : "digits";
      big = [String(sm.span || 0), "Longest sequence repeated correctly (" + u + ")"]; rows.push(bar("Tries correct", sm.correct, sm.attempted));
      learned = name + " repeated up to " + (sm.span || 0) + " " + u + " correctly (" + sm.correct + " of " + sm.attempted + " tries). This version has no UK norms.";
    } else if (sm.kind === "pa") {
      big = [sm.correct + " of " + sm.attempted, "Correct"]; rows.push(bar("Items correct", sm.correct, sm.attempted)); learned = name + " answered " + sm.pct + "% of these items correctly.";
    } else if (sm.kind === "dots") {
      big = [sm.correct + " of " + sm.attempted, "Quick-look items correct"]; rows.push(bar("1 to 3 dots", sm.small.c, sm.small.n), bar("4 dots", sm.four.c, sm.four.n), bar("5 to 9 dots", sm.large.c, sm.large.n));
      learned = "Small amounts: " + sm.small.c + " of " + sm.small.n + " correct. Larger amounts (5 to 9): " + sm.large.c + " of " + sm.large.n + ", where counting is likely to take over in one second.";
    } else if (sm.kind === "cmp") {
      big = [sm.correct + " of " + sm.attempted, "Comparisons correct"]; chance = true; title = "Accuracy. The tick marks 50%, chance for a two-choice task.";
      rows.push(bar("All comparisons", sm.correct, sm.attempted, { chance: true })); if (sm.easy.n) rows.push(bar("Easiest ratios", sm.easy.c, sm.easy.n, { chance: true })); if (sm.hard.n) rows.push(bar("Closest ratios", sm.hard.c, sm.hard.n, { chance: true }));
      if (sm.incong && sm.incong.n) rows.push(bar("Larger group covered less area", sm.incong.c, sm.incong.n, { chance: true }));
      learned = name + " chose the larger group on " + sm.pct + "% of trials (chance is 50%). This task cannot identify or rule out dyscalculia.";
    } else if (sm.kind === "fluency") {
      var f = sm.flu; big = [f ? String(f.wcpm) : "-", "Words correct per minute"];
      if (f && f.attempted) rows.push(bar("Accuracy", f.attempted - f.errors, f.attempted, { txt: Math.round(100 * (f.attempted - f.errors) / f.attempted) + "%" }));
      learned = f ? name + " read " + f.wcpm + " words correct in one minute." : "No timed result was recorded.";
    } else if (sm.kind === "ran") {
      var ok = (sm.ran || []).filter(function (r) { return !r.skipped && r.secs; }), mx = Math.max.apply(null, ok.map(function (r) { return r.secs; }).concat([1]));
      big = [String((sm.ran || []).length), "Naming sets"]; title = "Time in seconds (longer bar = slower)";
      (sm.ran || []).forEach(function (r) { rows.push(r.skipped ? bar(r.label + " (not timed)", 0, 0, { txt: "-", pct: 0 }) : bar(r.label, 0, 0, { txt: r.secs + " s, " + (r.errors || 0) + " errors", pct: 100 * r.secs / mx })); });
      learned = "Times and error counts are shown for each set. There are no norms, so use them to compare with later sessions.";
    } else if (sm.kind === "numid") {
      big = [(sm.p1.c + sm.p2.c) + " of " + (sm.p1.n + sm.p2.n), "Numbers read correctly"]; rows.push(bar("Numbers 0 to 10", sm.p1.c, sm.p1.n), bar("Numbers 11 to 100", sm.p2.c, sm.p2.n));
      learned = (sm.rev ? sm.rev + " reversal" + (sm.rev > 1 ? "s" : "") + ", " : "") + (sm.teenty ? sm.teenty + " teen/tens confusion" + (sm.teenty > 1 ? "s" : "") + ", " : "") + "errors are listed in the full report.";
    } else if (sm.kind === "letter") {
      var up = sm.parts.upper, lo = sm.parts.lower; big = [(up.c + lo.c) + " of " + (up.n + lo.n), "Letters correct"]; rows.push(bar("Capital letters", up.c, up.n), bar("Small letters", lo.c, lo.n));
      learned = "Capitals " + up.c + " of " + up.n + "; small letters " + lo.c + " of " + lo.n + ".";
    } else if (sm.kind === "open") {
      big = [sm.points + " of " + sm.attempted * 2, "Points scored"];
      Object.keys(sm.byLevel).sort(function (a, b) { return a - b; }).forEach(function (l) { var o = sm.byLevel[l]; if (o.a) rows.push(bar(yl(l), o.c, o.a)); });
      learned = name + " scored " + sm.points + " of " + sm.attempted * 2 + " possible points.";
    } else {
      big = [sm.correct + " of " + sm.attempted, "Correct, of those attempted"];
      Object.keys(sm.byLevel || {}).sort(function (a, b) { return a - b; }).forEach(function (l) { var o = sm.byLevel[l]; if (o.a) rows.push(bar(yl(l), o.c, o.a)); });
      var sk = sm.bySkill || {}, ks = Object.keys(sk).filter(function (x) { return x !== "other"; }); if (ks.length > 1) { rows.push({ head: "By type of item" }); ks.forEach(function (x) { rows.push(bar(x.charAt(0).toUpperCase() + x.slice(1), sk[x].c, sk[x].n)); }); }
      learned = sm.sec ? name + " was secure at " + sm.sec.year_label + (sm.emg ? ", with " + sm.emg.year_label + " emerging" : "") + (sm.probed ? "" : ". Estimates based on few items are provisional") + "." : name + " did not reach the accuracy needed for a secure level on these items.";
    }
    return { rows: rows, big: big, learned: learned, title: title, chance: chance };
  }

  var ORDER = ["alpha", "word", "nonword", "spell", "fluency", "pa_blend", "pa_seg", "pa_elis", "pa_iso", "comp", "comp_open", "listen", "dsf", "dsb", "wsf", "ran", "numid", "maths", "numer_sub", "numer_cmp"];
  function model(x) {
    var n = x.name, sub = function (s) { return s.replace(/\{n\}/g, n); };
    var ks = ORDER.filter(function (k) { return x.SM[k] && x.SM[k].attempted && DESC[k]; });
    x.plan.forEach(function (k) { if (ks.indexOf(k) < 0 && x.SM[k] && x.SM[k].attempted && DESC[k]) ks.push(k); });
    var r = x.r || { strengths: [], difficulties: [], support: { universal: [], targeted: [], monitoring: [], home: [] } };
    var first = function (a, i) { return (a || [])[i || 0] || ""; };
    var glance = [["teal", "What is going well", first(r.strengths) || "Strengths are described in the full report.", first(r.strengths, 1)],
      ["amber", "What needs most attention", first(r.difficulties) || "No clear difficulty stood out on these activities.", first(r.difficulties, 1)],
      ["violet", "What helps most", first(r.support.targeted) || first(r.support.universal) || "Suggestions are in the full report.", first(r.support.targeted) ? first(r.support.universal) : first(r.support.universal, 1)]]
      .map(function (g) { var h = x.pers(g[3]); return { tone: g[0], title: g[1], text: x.pers(g[2]), hint: h === x.pers(g[2]) ? "" : h }; });
    var cards = ks.map(function (k) {
      var d = DESC[k], f = facts(k, x.SM[k], x.LV, n);
      return { tone: TONE[d[0]] || "teal", cat: d[0], title: d[1], big: f.big, qa: [["What " + n + " did", sub(d[2])], ["Why we asked", sub(d[3])], ["What we learned", f.learned]], barsTitle: f.title, rows: f.rows, helps: sub(d[4]) };
    });
    var sp = r.support, helps = [["At school", "teal", sp.targeted], ["In lessons", "violet", sp.universal], ["At home", "amber", sp.home], ["At review", "teal", sp.monitoring]]
      .filter(function (c) { return c[2] && c[2].length; }).map(function (c) { return { title: c[0], tone: c[1], items: c[2].slice(0, 2).map(x.pers) }; });
    return { hero: heroData(x), glance: glance, cards: cards, helps: helps, n: n };
  }
  function visual(x) {
    var m = model(x), n = E(m.n), h = "";
    h += '<section class="sec" id="rpg-glance"><h2>What to take from the assessment</h2><p class="lead">The findings describe ' + n + "'s performance on informal tasks during one session. They are useful for planning teaching and support.</p><div class=\"grid3\">" +
      m.glance.map(function (g) { return '<div class="card tone-' + g.tone + '"><h3>' + g.title + "</h3><p>" + E(g.text) + "</p>" + (g.hint ? '<p class="hint">' + E(g.hint) + "</p>" : "") + "</div>"; }).join("") + "</div></section>";
    h += '<section class="sec" id="rpg-pictures"><h2>Results in pictures</h2><p class="lead">What each task tested, why it was included and what ' + n + "'s results suggest. The bars show raw scores or timings from informal activities.</p><div class=\"grid2\">";
    m.cards.forEach(function (c) {
      h += '<div class="card tone-' + c.tone + '"><div class="cardhead"><div><div class="cat">' + E(c.cat) + "</div><h3>" + E(c.title) + '</h3></div><div class="big"><b>' + E(c.big[0]) + "</b><span>" + E(c.big[1]) + "</span></div></div>" +
        '<div class="qa">' + c.qa.map(function (q) { return "<div><b>" + E(q[0]) + "</b><span>" + E(q[1]) + "</span></div>"; }).join("") + "</div>" +
        '<div class="bars"><div class="t">' + E(c.barsTitle) + "</div>" + c.rows.map(rowHtml).join("") + "</div>" + '<div class="helps"><b>What helps</b> ' + E(c.helps) + "</div></div>";
    });
    h += "</div><p class=\"note\">Bars show raw results. Year groups describe the curriculum level of the material, not the child's age. Items with few trials give limited evidence.</p></section>";
    if (m.helps.length) h += '<section class="sec" id="rpg-helps"><h2>What helps next</h2><p class="lead">Start with the priority and use the same practical supports in class and at home.</p><div class="grid2">' +
      m.helps.map(function (c) { return '<div class="card tone-' + c.tone + '"><h3>' + c.title + "</h3>" + c.items.map(function (t) { return "<p>" + E(t) + "</p>"; }).join("") + "</div>"; }).join("") + "</div>" +
      '<p class="note">When sharing with ' + n + ", start with what they can do, then ask what helps them show what they know.</p></section>";
    return h;
  }

  function tilesData(x) {
    var cand = [];
    Object.keys(x.SM).forEach(function (k) { var s = x.SM[k]; if (!s.attempted || !DESC[k] || s.attempted < 4) return; var p = null;
      if (s.kind === "open") p = s.points / (s.attempted * 2); else if (["span", "ran", "fluency", "letter", "numid"].indexOf(s.kind) < 0) p = s.correct / s.attempted;
      if (p != null) cand.push({ k: k, p: p, t: DESC[k][1] }); });
    if (cand.length < 2) return null;
    cand.sort(function (a, b) { return b.p - a.p; }); var hi = cand[0], lo = cand[cand.length - 1];
    return { title: "Highest and lowest scores, of items attempted", tiles: [{ label: "Highest", value: Math.round(100 * hi.p) + "%", sub: hi.t }, { label: "Lowest", value: Math.round(100 * lo.p) + "%", sub: lo.t }] };
  }
  function heroData(x) {
    return { eyebrow: "POPS UK \u00b7 Educational psychology", title: x.name + (x.yearName ? " | " + x.yearName : "") + " assessment findings", intro: "A summary of what " + x.name + " did, what the results suggest and what helps. The full written report follows.",
      meta: x.dateStr + (x.assessor ? " \u00b7 " + x.assessor : ""), tiles: tilesData(x) };
  }
  function head(x) {
    var d = heroData(x), t = d.tiles, tl = t ? '<div class="hero-visual"><div class="hero-visual-title">' + E(t.title) + '</div><div class="hero-pair">' + t.tiles.map(function (z) { return '<div class="hero-tile"><span class="label">' + E(z.label) + "</span><strong>" + E(z.value) + "</strong><small>" + E(z.sub) + "</small></div>"; }).join("") + "</div></div>" : "";
    return '<header class="hero"><div class="hero-grid"><div><div class="eyebrow">' + E(d.eyebrow) + "</div><h1>" + E(d.title) + '</h1><p class="intro">' + E(d.intro) + '</p><p class="meta">' + E(d.meta) + "</p></div>" + tl + '</div><nav class="nav" aria-label="Report sections"><a href="#rpg-report">Full assessment report</a><a href="#rpg-glance">At a glance</a><a href="#rpg-pictures">Results in pictures</a><a href="#rpg-helps">What helps</a></nav></header>';
  }
  function foot(x) { return '<div class="brand">Positive Outcomes Psychology Services &middot; POPS UK &middot; Educational psychology' + (x.email ? " &middot; " + E(x.email) : "") + "</div>"; }

  function page(x, reportHtml, rptCss) {
    return '<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + E(x.name) + " | assessment findings</title><style>body{margin:0;background:#f3f7f6;padding:1rem}.wrap{max-width:72rem;margin:0 auto}" + CSS + rptCss + ".rptwrap{background:#fff;border:1px solid #d9e3e5;border-radius:.85rem;padding:1.2rem;margin-top:1rem}@media print{body{background:#fff;padding:0}}</style></head><body><div class=\"wrap rpg\">" + head(x) +
      '<section class="sec" id="rpg-report"><div class="rptwrap">' + reportHtml + "</div></section>" + visual(x) + foot(x) + "</div></body></html>";
  }

  root.POPSRPT = { css: CSS, head: head, visual: visual, foot: foot, page: page, desc: DESC, model: model };
  if (typeof module !== "undefined" && module.exports) module.exports = root.POPSRPT;
})(typeof window !== "undefined" ? window : globalThis);
