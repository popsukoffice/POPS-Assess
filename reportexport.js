/* POPS Assess: export the on-screen report as a real PDF (text, not a picture) and a real Word (.docx) file.
   (c) 2026 Positive Outcomes Psychology Services (POPS UK).
   The report DOM is converted once to simple blocks (heading, paragraph, list, table, image); the blocks feed pdfmake and docx.
   Both libraries are self-hosted in /vendor and loaded only when a button is pressed. Nothing leaves the browser. */
(function (root) {
  "use strict";
  const NAVY = "#16305a", TEAL = "#0e6f66", GREY = "#2b4057", LINE = "#9fb2c3", HEAD = "#e3edf7";
  const loaded = {};
  function loadScript(src) {
    if (loaded[src]) return loaded[src];
    return loaded[src] = new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("Could not load " + src)); document.head.append(s); });
  }

  /* ---------- DOM to blocks ---------- */
  const BLOCK = new Set(["P", "H1", "H2", "H3", "H4", "UL", "OL", "TABLE", "DIV", "SECTION", "LI"]);
  function runs(node, st, out) {
    out = out || []; st = st || {};
    node.childNodes.forEach(n => {
      if (n.nodeType === 3) { const t = n.nodeValue.replace(/\s+/g, " "); if (t) out.push({ text: t, bold: !!st.bold, italics: !!st.italics }); }
      else if (n.nodeType === 1) {
        const tg = n.tagName;
        if (tg === "BR") out.push({ text: "\n", bold: false, italics: false });
        else if (tg === "STYLE" || tg === "SCRIPT" || tg === "IMG") return;
        else runs(n, { bold: st.bold || tg === "STRONG" || tg === "B" || tg === "TH", italics: st.italics || tg === "EM" || tg === "I" }, out);
      }
    });
    return out;
  }
  function trim(rs) {
    const o = rs.filter(r => r.text !== "").map(r => ({ ...r }));
    while (o.length && /^\s*$/.test(o[0].text) && o[0].text !== "\n") o.shift();
    if (o.length) o[0].text = o[0].text.replace(/^\s+/, "");
    while (o.length && /^\s*$/.test(o[o.length - 1].text)) o.pop();
    if (o.length) o[o.length - 1].text = o[o.length - 1].text.replace(/\s+$/, "");
    return o;
  }
  const plain = rs => rs.map(r => r.text).join("");
  function blocks(rootEl) {
    const out = [];
    function walk(el) {
      let pending = [];
      const flush = (cls) => { const r = trim(pending); if (r.length) out.push({ t: "p", runs: r, cls: cls || "" }); pending = []; };
      el.childNodes.forEach(n => {
        if (n.nodeType === 3) { pending.push({ text: n.nodeValue.replace(/\s+/g, " "), bold: false, italics: false }); return; }
        if (n.nodeType !== 1) return;
        const tg = n.tagName;
        if (tg === "STYLE" || tg === "SCRIPT") return;
        if (tg === "IMG") { flush(); out.push({ t: "img", src: n.getAttribute("src"), w: n.naturalWidth || 170, h: n.naturalHeight || 100, width: parseInt(n.getAttribute("width") || n.style.width) || null }); return; }
        if (!BLOCK.has(tg)) { pending.push(...runs({ childNodes: [n] })); return; }
        flush();
        if (/^H[1-4]$/.test(tg)) { const r = trim(runs(n)); if (r.length) out.push({ t: "h", l: Math.min(3, +tg[1]), runs: r }); }
        else if (tg === "P") {
          const im = n.querySelector("img");
          if (im && !plain(trim(runs(n))).trim()) { out.push({ t: "img", src: im.getAttribute("src"), w: im.naturalWidth || 170, h: im.naturalHeight || 100, width: parseInt(im.getAttribute("width") || im.style.width) || null }); }
          else { const r = trim(runs(n)); if (r.length) out.push({ t: "p", runs: r, cls: n.className || "" }); }
        }
        else if (tg === "UL" || tg === "OL") { const items = [...n.children].filter(c => c.tagName === "LI").map(li => trim(runs(li))).filter(r => r.length); if (items.length) out.push({ t: "ul", items, ordered: tg === "OL" }); }
        else if (tg === "TABLE") {
          const rows = [...n.querySelectorAll("tr")].map(tr => [...tr.children].map(c => ({ runs: trim(runs(c)), head: c.tagName === "TH" })));
          if (rows.length) out.push({ t: "table", rows });
        }
        else if (tg === "LI") { const r = trim(runs(n)); if (r.length) out.push({ t: "ul", items: [r] }); }
        else { // DIV / SECTION: a block of its own. Keep its class (for example the footer) when it has only inline content.
          const hasBlock = [...n.children].some(c => BLOCK.has(c.tagName) || c.tagName === "IMG");
          if (hasBlock) walk(n); else { const r = trim(runs(n)); if (r.length) out.push({ t: "p", runs: r, cls: n.className || "" }); }
        }
      });
      flush();
    }
    walk(rootEl);
    return out;
  }
  function colWeights(rows) {
    const n = Math.max(...rows.map(r => r.length)), w = Array(n).fill(0);
    rows.forEach(r => r.forEach((c, i) => { const len = Math.min(60, plain(c.runs).length); w[i] = Math.max(w[i], len); }));
    const tot = w.reduce((a, b) => a + b, 0) || 1; let p = w.map(x => Math.max(0.1, x / tot)); const s = p.reduce((a, b) => a + b, 0); return p.map(x => x / s);
  }


  /* ---------- illustrated content (hero, cards, bars) from POPSRPT.model ---------- */
  const TONE = { teal: { c: "#14665d", f: "#e5f4ed" }, amber: { c: "#874e22", f: "#fff0df" }, violet: { c: "#574785", f: "#eeeaf8" } };
  const HNAVY = "#142a3b", BARBG = "#d9e2ea", CHANCE = "#8a97a6";
  const R = (t, o) => Object.assign({ text: t, bold: false, italics: false }, o || {});
  function modelBlocks(m) {
    const top = [{ t: "hero", d: m.hero }], bot = [], n = m.n;
    bot.push({ t: "h", l: 2, runs: [R("What to take from the assessment")] });
    bot.push({ t: "p", runs: [R("The findings describe " + n + "'s performance on informal tasks during one session. They are useful for planning teaching and support.")], cls: "" });
    bot.push({ t: "grid", cols: 3, cells: m.glance.map(g => ({ tone: g.tone, title: g.title, paras: [g.text], hint: g.hint })) });
    bot.push({ t: "h", l: 2, runs: [R("Results in pictures")] });
    bot.push({ t: "p", runs: [R("What each task tested, why it was included and what " + n + "'s results suggest. The bars show raw scores or timings from informal activities.")], cls: "" });
    m.cards.forEach(c => bot.push({ t: "card", c }));
    bot.push({ t: "p", runs: [R("Bars show raw results. Year groups describe the curriculum level of the material, not the child's age. Items with few trials give limited evidence.")], cls: "note" });
    if (m.helps.length) {
      bot.push({ t: "h", l: 2, runs: [R("What helps next")] });
      bot.push({ t: "p", runs: [R("Start with the priority and use the same practical supports in class and at home.")], cls: "" });
      bot.push({ t: "grid", cols: 2, cells: m.helps.map(h => ({ tone: h.tone, title: h.title, paras: h.items })) });
      bot.push({ t: "p", runs: [R("When sharing with " + n + ", start with what they can do, then ask what helps them show what they know.")], cls: "note" });
    }
    bot.push({ t: "p", runs: [R("POPS Assess\u2122 \u00a9 " + new Date().getFullYear() + " Positive Outcomes Psychology Services (POPS UK). Informal assessment: not a standardised test or a diagnosis.")], cls: "ft" });
    return { top, bot };
  }
  function withModel(bl, opt) {
    if (!opt || !opt.model) return bl;
    const mb = modelBlocks(opt.model), hasH1 = bl.length && bl[0].t === "img";
    return mb.top.concat(bl, mb.bot);
  }

  /* ---------- PDF (pdfmake) ---------- */
  function pdfRuns(rs, base) { return rs.map(r => ({ text: r.text, bold: r.bold || undefined, italics: r.italics || undefined, ...(base || {}) })); }
  function pdfDef(bl, meta) {
    const content = [];
    bl.forEach(b => {
      if (b.t === "img") { const w = Math.min(b.width || 130, 150); content.push({ image: b.src, width: w, margin: [0, 0, 0, 8] }); }
      else if (b.t === "h") {
        if (b.l === 1) content.push({ text: pdfRuns(b.runs), fontSize: 20, bold: true, color: NAVY, margin: [0, 0, 0, 2], headlineLevel: 1 });
        else if (b.l === 2) { content.push({ text: pdfRuns(b.runs), fontSize: 14, bold: true, color: TEAL, margin: [0, 14, 0, 2], headlineLevel: 2 }); content.push({ canvas: [{ type: "line", x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1.5, lineColor: TEAL }], margin: [0, 0, 0, 5] }); }
        else content.push({ text: pdfRuns(b.runs), fontSize: 11.5, bold: true, color: NAVY, margin: [0, 8, 0, 3], headlineLevel: 3 });
      }
      else if (b.t === "p") {
        const c = (b.cls || "").split(/\s+/);
        if (c.includes("sub")) content.push({ text: pdfRuns(b.runs), bold: true, color: TEAL, margin: [0, 0, 0, 8] });
        else if (c.includes("note")) content.push({ text: pdfRuns(b.runs), fontSize: 9, color: GREY, margin: [0, 2, 0, 6] });
        else if (c.includes("ft")) content.push({ text: pdfRuns(b.runs), fontSize: 8, color: GREY, margin: [0, 16, 0, 0] });
        else content.push({ text: pdfRuns(b.runs), margin: [0, 0, 0, 6] });
      }
      else if (b.t === "hero") {
        const d = b.d, st = [{ text: d.eyebrow.toUpperCase(), fontSize: 7.5, color: "#9fd8cf", bold: true, margin: [0, 0, 0, 3] }, { text: d.title, fontSize: 18, bold: true, color: "#ffffff", margin: [0, 0, 0, 4] }, { text: d.intro, fontSize: 10, color: "#e6eef4", margin: [0, 0, 0, 4] }, { text: d.meta, fontSize: 8.5, color: "#9fd8cf" }];
        if (d.tiles) { st.push({ text: d.tiles.title, fontSize: 8.5, bold: true, color: "#ffffff", margin: [0, 10, 0, 3] }); st.push({ columns: d.tiles.tiles.map(t => ({ stack: [{ text: t.label.toUpperCase(), fontSize: 7, color: "#9fd8cf", bold: true }, { text: t.value, fontSize: 20, bold: true, color: "#ffffff" }, { text: t.sub, fontSize: 8.5, color: "#e6eef4" }], width: "48%" })), columnGap: 12 }); }
        content.push({ table: { widths: ["*"], body: [[{ stack: st, fillColor: HNAVY, margin: [10, 10, 10, 10] }]] }, layout: "noBorders", margin: [0, 0, 0, 12] });
      }
      else if (b.t === "grid") {
        const rows = []; for (let i = 0; i < b.cells.length; i += b.cols) { const r = b.cells.slice(i, i + b.cols).map(c => { const T = TONE[c.tone] || TONE.teal; const st = [{ text: c.title, bold: true, color: T.c, fontSize: 10.5, margin: [0, 0, 0, 3] }].concat(c.paras.map(p => ({ text: p, fontSize: 9.5, margin: [0, 0, 0, 3] })));
            if (c.hint) st.push({ text: c.hint, fontSize: 8.5, italics: true, color: GREY }); return { stack: st, fillColor: T.f, margin: [4, 4, 4, 4] }; }); while (r.length < b.cols) r.push({ text: "" }); rows.push(r); }
        content.push({ table: { widths: Array(b.cols).fill("*"), body: rows, dontBreakRows: true }, layout: { hLineWidth: () => 5, vLineWidth: () => 5, hLineColor: () => "#ffffff", vLineColor: () => "#ffffff" }, margin: [-5, 2, -5, 8] });
      }
      else if (b.t === "card") {
        const c = b.c, T = TONE[c.tone] || TONE.teal, st = [];
        st.push({ columns: [{ stack: [{ text: c.cat.toUpperCase(), fontSize: 7.5, bold: true, color: T.c }, { text: c.title, fontSize: 12, bold: true, color: HNAVY }], width: "*" }, { stack: [{ text: c.big[0], fontSize: 16, bold: true, color: T.c, alignment: "right" }, { text: c.big[1], fontSize: 8, color: GREY, alignment: "right" }], width: 110 }], margin: [0, 0, 0, 4] });
        c.qa.forEach(q => st.push({ text: [{ text: q[0] + ": ", bold: true }, q[1]], fontSize: 9, margin: [0, 0, 0, 2] }));
        st.push({ text: c.barsTitle, bold: true, fontSize: 8.5, color: T.c, margin: [0, 5, 0, 2] });
        c.rows.forEach(r => { if (r.head) st.push({ text: r.head, bold: true, fontSize: 8.5, color: GREY, margin: [0, 3, 0, 1] }); else st.push({ columns: [{ text: r.label, width: "40%", fontSize: 8.5 }, { text: r.txt, width: "13%", bold: true, fontSize: 8.5, alignment: "right" }, { canvas: [{ type: "rect", x: 0, y: 2, w: 100, h: 6, color: BARBG }, { type: "rect", x: 0, y: 2, w: r.pct, h: 6, color: r.chance ? CHANCE : T.c }], width: "*", margin: [8, 0, 0, 0] }], margin: [0, 1, 0, 1] }); });
        st.push({ text: [{ text: "What helps: ", bold: true, color: T.c }, c.helps], fontSize: 9, margin: [0, 5, 0, 0] });
        content.push({ table: { widths: ["*"], body: [[{ stack: st, fillColor: T.f, margin: [4, 4, 4, 4] }]], dontBreakRows: true }, layout: { hLineWidth: () => 0, vLineWidth: i => i === 0 ? 4 : 0, vLineColor: () => T.c }, margin: [0, 0, 0, 8] });
      }
      else if (b.t === "ul") content.push({ ul: b.items.map(r => ({ text: pdfRuns(r) })), margin: [8, 2, 0, 6] });
      else if (b.t === "table") {
        const wts = colWeights(b.rows), ncol = wts.length;
        const body = b.rows.map(r => { const row = r.map(c => ({ text: c.runs.length ? pdfRuns(c.runs) : " ", bold: c.head || undefined, fontSize: 9, fillColor: c.head ? HEAD : undefined })); while (row.length < ncol) row.push({ text: " " }); return row; });
        content.push({ table: { headerRows: b.rows[0] && b.rows[0].every(c => c.head) ? 1 : 0, widths: wts.map(x => (x * 100).toFixed(1) + "%"), body, dontBreakRows: true }, layout: { hLineColor: () => LINE, vLineColor: () => LINE, hLineWidth: () => 0.5, vLineWidth: () => 0.5, paddingLeft: () => 4, paddingRight: () => 4, paddingTop: () => 3, paddingBottom: () => 3 }, margin: [0, 4, 0, 8] });
      }
    });
    return {
      pageSize: "A4", pageMargins: [40, 40, 40, 50], info: { title: meta.title, author: meta.author || "", subject: "Informal assessment report", creator: "POPS Assess" },
      defaultStyle: { font: "Roboto", fontSize: 10.5, lineHeight: 1.25, color: "#10203a" },
      content,
      footer: (cur, total) => ({ columns: [{ text: "POPS Assess™ © " + new Date().getFullYear() + " POPS UK. Informal assessment, not a standardised test.", fontSize: 7.5, color: GREY }, { text: "Page " + cur + " of " + total, alignment: "right", fontSize: 7.5, color: GREY }], margin: [40, 18, 40, 0] }),
      pageBreakBefore: (node, following) => !!node.headlineLevel && following.length === 0
    };
  }
  async function makePdf(rootEl, meta, opt) {
    await loadScript("vendor/pdfmake.min.js"); await loadScript("vendor/vfs_fonts.js");
    const def = pdfDef(withModel(blocks(rootEl), opt), meta);
    return new Promise((res, rej) => { try { root.pdfMake.createPdf(def).getBlob(res); } catch (e) { rej(e); } });
  }

  /* ---------- Word (docx) ---------- */
  function b64bytes(src) { const m = /^data:[^;]+;base64,(.*)$/.exec(src || ""); if (!m) return null; const bin = atob(m[1]), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; }
  async function makeDocx(rootEl, meta, opt) {
    await loadScript("vendor/docx.umd.js");
    const D = root.docx, bl = withModel(blocks(rootEl), opt), PAGE_W = 9638;
    const tr = (rs, extra) => rs.map(r => r.text === "\n" ? new D.TextRun({ break: 1 }) : new D.TextRun({ text: r.text, bold: r.bold || (extra && extra.bold), italics: r.italics, size: extra && extra.size, color: extra && extra.color, font: "Arial" }));
    const kids = [];
    bl.forEach(b => {
      if (b.t === "img") {
        const data = b64bytes(b.src); if (!data) return; const w = Math.min(b.width || 130, 160), h = Math.round(w * (b.h / b.w));
        kids.push(new D.Paragraph({ spacing: { after: 120 }, children: [new D.ImageRun({ data, transformation: { width: w, height: h }, type: "png" })] }));
      }
      else if (b.t === "h") {
        if (b.l === 1) kids.push(new D.Paragraph({ heading: D.HeadingLevel.HEADING_1, spacing: { after: 40 }, children: tr(b.runs, { bold: true, size: 40, color: "16305A" }) }));
        else if (b.l === 2) kids.push(new D.Paragraph({ heading: D.HeadingLevel.HEADING_2, keepNext: true, spacing: { before: 280, after: 100 }, border: { bottom: { style: D.BorderStyle.SINGLE, size: 12, color: "0E6F66", space: 2 } }, children: tr(b.runs, { bold: true, size: 28, color: "0E6F66" }) }));
        else kids.push(new D.Paragraph({ heading: D.HeadingLevel.HEADING_3, keepNext: true, spacing: { before: 160, after: 60 }, children: tr(b.runs, { bold: true, size: 23, color: "16305A" }) }));
      }
      else if (b.t === "p") {
        const c = (b.cls || "").split(/\s+/);
        if (c.includes("sub")) kids.push(new D.Paragraph({ spacing: { after: 160 }, children: tr(b.runs, { bold: true, color: "0E6F66" }) }));
        else if (c.includes("note")) kids.push(new D.Paragraph({ spacing: { before: 40, after: 120 }, children: tr(b.runs, { size: 19, color: "2B4057" }) }));
        else if (c.includes("ft")) kids.push(new D.Paragraph({ spacing: { before: 320 }, border: { top: { style: D.BorderStyle.SINGLE, size: 4, color: LINE.slice(1), space: 4 } }, children: tr(b.runs, { size: 16, color: "2B4057" }) }));
        else kids.push(new D.Paragraph({ spacing: { after: 120 }, children: tr(b.runs) }));
      }
      else if (b.t === "hero") {
        const d = b.d, W = "FFFFFF", nb = { style: D.BorderStyle.NONE, size: 0, color: "FFFFFF" }, nbs = { top: nb, bottom: nb, left: nb, right: nb };
        const P = (t, o) => new D.Paragraph({ spacing: { after: o.after || 60 }, children: [new D.TextRun({ text: t, bold: o.bold, size: o.size, color: o.color, font: "Arial" })] });
        const ch = [P(d.eyebrow.toUpperCase(), { size: 15, color: "9FD8CF", bold: true }), P(d.title, { size: 36, color: W, bold: true }), P(d.intro, { size: 20, color: "E6EEF4" }), P(d.meta, { size: 17, color: "9FD8CF" })];
        if (d.tiles) {
          ch.push(P(d.tiles.title, { size: 17, color: W, bold: true, after: 40 }));
          const tw = Math.floor((PAGE_W - 400) / 2);
          ch.push(new D.Table({ width: { size: PAGE_W - 400, type: D.WidthType.DXA }, columnWidths: [tw, tw], rows: [new D.TableRow({ children: d.tiles.tiles.map(t => new D.TableCell({ width: { size: tw, type: D.WidthType.DXA }, borders: nbs, shading: { type: D.ShadingType.CLEAR, fill: "264559", color: "auto" }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [P(t.label.toUpperCase(), { size: 14, color: "9FD8CF", bold: true, after: 0 }), P(t.value, { size: 40, color: W, bold: true, after: 0 }), P(t.sub, { size: 17, color: "E6EEF4", after: 0 })] })) })] }));
          ch.push(new D.Paragraph({ children: [] }));
        }
        kids.push(new D.Table({ width: { size: PAGE_W, type: D.WidthType.DXA }, columnWidths: [PAGE_W], rows: [new D.TableRow({ children: [new D.TableCell({ width: { size: PAGE_W, type: D.WidthType.DXA }, borders: nbs, shading: { type: D.ShadingType.CLEAR, fill: HNAVY.slice(1), color: "auto" }, margins: { top: 200, bottom: 160, left: 200, right: 200 }, children: ch })] })] }), new D.Paragraph({ spacing: { after: 160 }, children: [] }));
      }
      else if (b.t === "grid") {
        const cw = Math.floor(PAGE_W / b.cols), wb = { style: D.BorderStyle.SINGLE, size: 24, color: "FFFFFF" }, wbs = { top: wb, bottom: wb, left: wb, right: wb }, rows = [];
        for (let i = 0; i < b.cells.length; i += b.cols) {
          const cells = b.cells.slice(i, i + b.cols).map(c => { const T = TONE[c.tone] || TONE.teal; const kk = [new D.Paragraph({ spacing: { after: 60 }, children: [new D.TextRun({ text: c.title, bold: true, size: 21, color: T.c.slice(1), font: "Arial" })] })];
            c.paras.forEach(p => kk.push(new D.Paragraph({ spacing: { after: 60 }, children: [new D.TextRun({ text: p, size: 19, font: "Arial" })] })));
            if (c.hint) kk.push(new D.Paragraph({ children: [new D.TextRun({ text: c.hint, italics: true, size: 17, color: "2B4057", font: "Arial" })] }));
            return new D.TableCell({ width: { size: cw, type: D.WidthType.DXA }, borders: wbs, shading: { type: D.ShadingType.CLEAR, fill: T.f.slice(1), color: "auto" }, margins: { top: 100, bottom: 100, left: 120, right: 120 }, children: kk }); });
          while (cells.length < b.cols) cells.push(new D.TableCell({ width: { size: cw, type: D.WidthType.DXA }, borders: wbs, children: [new D.Paragraph("")] }));
          rows.push(new D.TableRow({ cantSplit: true, children: cells }));
        }
        kids.push(new D.Table({ width: { size: cw * b.cols, type: D.WidthType.DXA }, columnWidths: Array(b.cols).fill(cw), rows }), new D.Paragraph({ spacing: { after: 100 }, children: [] }));
      }
      else if (b.t === "card") {
        const c = b.c, T = TONE[c.tone] || TONE.teal, tc = T.c.slice(1), TR = (t, o) => new D.TextRun(Object.assign({ text: t, font: "Arial" }, o));
        const kk = [new D.Paragraph({ spacing: { after: 0 }, children: [TR(c.cat.toUpperCase(), { size: 15, bold: true, color: tc })] }), new D.Paragraph({ spacing: { after: 60 }, children: [TR(c.title, { size: 24, bold: true, color: HNAVY.slice(1) }), TR("     " + c.big[0] + "  ", { size: 30, bold: true, color: tc }), TR(c.big[1], { size: 16, color: "2B4057" })] })];
        c.qa.forEach(q => kk.push(new D.Paragraph({ spacing: { after: 40 }, children: [TR(q[0] + ": ", { size: 18, bold: true }), TR(q[1], { size: 18 })] })));
        kk.push(new D.Paragraph({ spacing: { before: 80, after: 40 }, children: [TR(c.barsTitle, { size: 17, bold: true, color: tc })] }));
        const IW = PAGE_W - 360, lw = Math.round(IW * 0.40), vw = Math.round(IW * 0.13), bw = IW - lw - vw, nb = { style: D.BorderStyle.NONE, size: 0, color: "FFFFFF" }, nbs = { top: nb, bottom: nb, left: nb, right: nb };
        const brow = c.rows.filter(r => !r.head).map(r => {
          const fw = Math.round(bw * 0.9 * r.pct / 100), full = Math.round(bw * 0.9), bar = [];
          const cell = (w, fill) => new D.TableCell({ width: { size: w, type: D.WidthType.DXA }, borders: nbs, shading: { type: D.ShadingType.CLEAR, fill, color: "auto" }, margins: { top: 0, bottom: 0, left: 0, right: 0 }, children: [new D.Paragraph({ spacing: { before: 0, after: 0 }, children: [new D.TextRun({ text: " ", size: 10 })] })] });
          const tw = new D.Table({ width: { size: full, type: D.WidthType.DXA }, columnWidths: [Math.max(fw, 1), Math.max(full - fw, 1)], rows: [new D.TableRow({ children: [cell(Math.max(fw, 1), r.chance ? CHANCE.slice(1) : tc), cell(Math.max(full - fw, 1), BARBG.slice(1))] })] });
          const txt = (t, w, o) => new D.TableCell({ width: { size: w, type: D.WidthType.DXA }, borders: nbs, margins: { top: 20, bottom: 20, left: 0, right: 60 }, verticalAlign: D.VerticalAlign.CENTER, children: [new D.Paragraph({ alignment: o && o.right ? D.AlignmentType.RIGHT : undefined, spacing: { after: 0 }, children: [TR(t, { size: 17, bold: o && o.bold })] })] });
          return new D.TableRow({ cantSplit: true, children: [txt(r.label, lw), txt(r.txt, vw, { bold: true, right: true }), new D.TableCell({ width: { size: bw, type: D.WidthType.DXA }, borders: nbs, margins: { top: 40, bottom: 40, left: 100, right: 0 }, verticalAlign: D.VerticalAlign.CENTER, children: [tw, new D.Paragraph({ spacing: { after: 0 }, children: [new D.TextRun({ text: "", size: 2 })] })] })] });
        });
        c.rows.filter(r => r.head).forEach(r => kk.push(new D.Paragraph({ spacing: { after: 20 }, children: [TR(r.head, { size: 17, bold: true, color: "2B4057" })] })));
        if (brow.length) { kk.push(new D.Table({ width: { size: IW, type: D.WidthType.DXA }, columnWidths: [lw, vw, bw], rows: brow })); kk.push(new D.Paragraph({ spacing: { after: 0 }, children: [new D.TextRun({ text: "", size: 4 })] })); }
        kk.push(new D.Paragraph({ spacing: { before: 80, after: 0 }, children: [TR("What helps: ", { size: 18, bold: true, color: tc }), TR(c.helps, { size: 18 })] }));
        const lb = { style: D.BorderStyle.SINGLE, size: 24, color: tc }, wb = { style: D.BorderStyle.SINGLE, size: 4, color: "FFFFFF" };
        kids.push(new D.Table({ width: { size: PAGE_W, type: D.WidthType.DXA }, columnWidths: [PAGE_W], rows: [new D.TableRow({ cantSplit: true, children: [new D.TableCell({ width: { size: PAGE_W, type: D.WidthType.DXA }, borders: { left: lb, top: wb, bottom: wb, right: wb }, shading: { type: D.ShadingType.CLEAR, fill: T.f.slice(1), color: "auto" }, margins: { top: 100, bottom: 100, left: 180, right: 180 }, children: kk })] })] }), new D.Paragraph({ spacing: { after: 100 }, children: [] }));
      }
      else if (b.t === "ul") b.items.forEach(r => kids.push(new D.Paragraph({ numbering: { reference: "bul", level: 0 }, spacing: { after: 60 }, children: tr(r) })));
      else if (b.t === "table") {
        const wts = colWeights(b.rows), ncol = wts.length, widths = wts.map(x => Math.round(x * PAGE_W));
        const bd = { style: D.BorderStyle.SINGLE, size: 4, color: LINE.slice(1) }, borders = { top: bd, bottom: bd, left: bd, right: bd };
        const rows = b.rows.map(r => { const cells = r.map((c, i) => new D.TableCell({ width: { size: widths[i], type: D.WidthType.DXA }, borders, margins: { top: 50, bottom: 50, left: 80, right: 80 }, shading: c.head ? { type: D.ShadingType.CLEAR, fill: HEAD.slice(1), color: "auto" } : undefined, children: [new D.Paragraph({ children: tr(c.runs.length ? c.runs : [{ text: " " }], { bold: c.head, size: 19 }) })] }));
          while (cells.length < ncol) cells.push(new D.TableCell({ width: { size: widths[cells.length], type: D.WidthType.DXA }, borders, children: [new D.Paragraph("")] }));
          return new D.TableRow({ cantSplit: true, tableHeader: r.every(c => c.head), children: cells }); });
        kids.push(new D.Table({ width: { size: PAGE_W, type: D.WidthType.DXA }, columnWidths: widths, rows }), new D.Paragraph({ spacing: { after: 100 }, children: [] }));
      }
    });
    const doc = new D.Document({
      creator: meta.author || "POPS Assess", title: meta.title, description: "Informal assessment report",
      styles: { default: { document: { run: { font: "Arial", size: 21, color: "10203A" } } } },
      numbering: { config: [{ reference: "bul", levels: [{ level: 0, format: D.LevelFormat.BULLET, text: "•", alignment: D.AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] }] },
      sections: [{
        properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1000, right: 1134, bottom: 1000, left: 1134 } } },
        footers: { default: new D.Footer({ children: [new D.Paragraph({ alignment: D.AlignmentType.RIGHT, children: [new D.TextRun({ text: "POPS Assess™ © " + new Date().getFullYear() + " Positive Outcomes Psychology Services.   Page ", size: 15, color: "2B4057", font: "Arial" }), new D.TextRun({ children: [D.PageNumber.CURRENT], size: 15, color: "2B4057", font: "Arial" }), new D.TextRun({ text: " of ", size: 15, color: "2B4057", font: "Arial" }), new D.TextRun({ children: [D.PageNumber.TOTAL_PAGES], size: 15, color: "2B4057", font: "Arial" })] })] }) },
        children: kids
      }]
    });
    return D.Packer.toBlob(doc);
  }

  root.POPSEXPORT = { blocks, makePdf, makeDocx };
})(typeof window !== "undefined" ? window : globalThis);
