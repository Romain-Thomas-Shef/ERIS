(function () {
  "use strict";
  var D = window.ERIS_METRICS;
  if (!D) return;
  var M = D.metrics, AREAS = D.areas;
  var NS = "http://www.w3.org/2000/svg";
  var byId = {}; M.forEach(function (m) { byId[m.id] = m; });
  var areaName = {}; AREAS.forEach(function (a) { areaName[a.key] = a.name; });

  var EVIDENCE = [
    { key: "count", label: "Count" },
    { key: "ratio", label: "Ratio / rate" },
    { key: "money", label: "Money" },
    { key: "effort", label: "Time / FTE" },
    { key: "survey", label: "Survey / assessment" },
    { key: "story", label: "Story" },
    { key: "count+story", label: "Count + story" }
  ];

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function el(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function svg(w, h, label) {
    var s = el("svg", { viewBox: "0 0 " + w + " " + h, width: "100%", role: "img", "aria-label": label, class: "viz-svg" });
    return s;
  }
  function text(parent, x, y, str, attrs) {
    var t = el("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  // Bar with a 4px rounded data end and a square baseline end.
  function barPath(x, y, w, h, roundRight) {
    var r = Math.min(4, w / 2, h / 2);
    if (!roundRight || w <= 0) return "M" + x + "," + y + "h" + w + "v" + h + "h" + -w + "z";
    return "M" + x + "," + y + "h" + (w - r) + "a" + r + "," + r + " 0 0 1 " + r + "," + r +
      "v" + (h - 2 * r) + "a" + r + "," + r + " 0 0 1 " + -r + "," + r + "h" + -(w - r) + "z";
  }
  function idList(list) { return list.map(function (m) { return m.id; }).join(", "); }

  // ---------- tooltip ----------
  var tip = document.getElementById("viz-tip");
  var root = document.getElementById("metrics-viz");
  function showTip(evt, html) {
    tip.innerHTML = html;
    tip.hidden = false;
    var r = root.getBoundingClientRect();
    var x = evt.clientX - r.left + 14, y = evt.clientY - r.top + 14;
    var maxX = root.clientWidth - tip.offsetWidth - 4;
    tip.style.left = Math.max(0, Math.min(x, maxX)) + "px";
    tip.style.top = y + "px";
  }
  function hideTip() { tip.hidden = true; }
  function hover(node, html) {
    node.addEventListener("mousemove", function (e) { showTip(e, typeof html === "function" ? html() : html); });
    node.addEventListener("mouseleave", hideTip);
  }

  // ---------- stat tiles ----------
  (function stats() {
    var story = M.filter(function (m) { return m.evidence.indexOf("story") !== -1; }).length;
    var pureStory = M.filter(function (m) { return m.evidence === "story"; }).length;
    var tiles = [
      [M.length, "metrics", "across " + AREAS.length + " areas"],
      [M.length - pureStory, "quantitative", "counted, measured or assessed"],
      [story, "use stories", "evidence is partly or fully narrative"]
    ];
    document.getElementById("stats").innerHTML = tiles.map(function (t) {
      return '<div class="stat"><div class="stat-n">' + t[0] + '</div><div class="stat-l">' + t[1] +
        '</div><div class="stat-s">' + esc(t[2]) + "</div></div>";
    }).join("");
  })();

  // ---------- chart 1: metrics per area ----------
  (function areas() {
    var W = 720, labelW = 190, rowH = 34, barH = 22, max = 0;
    var rows = AREAS.map(function (a) {
      var ms = M.filter(function (m) { return m.area === a.key; });
      max = Math.max(max, ms.length);
      return { area: a, ms: ms };
    });
    var scale = (W - labelW - 40) / max;
    var s = svg(W, rows.length * rowH + 4, "Bar chart: number of metrics per area");
    rows.forEach(function (row, i) {
      var y = i * rowH + 4, w = row.ms.length * scale;
      text(s, labelW - 10, y + barH / 2 + 5, row.area.name, { "text-anchor": "end", class: "viz-label" });
      var g = el("g", { class: "viz-hit" }, s);
      el("rect", { x: labelW, y: y - 6, width: W - labelW, height: rowH, fill: "transparent" }, g);
      el("path", { d: barPath(labelW, y, w, barH, true), class: "area-" + row.area.key }, g);
      text(g, labelW + w + 8, y + barH / 2 + 5, row.ms.length, { class: "viz-total" });
      hover(g, "<strong>" + esc(row.area.name) + "</strong>: " + row.ms.length + " metrics<br>" +
        row.ms.map(function (m) { return esc(m.id + " " + m.name); }).join("<br>"));
    });
    document.getElementById("chart-areas").appendChild(s);
  })();

  // ---------- chart 3: data holders ----------
  (function holders() {
    var counts = {};
    M.forEach(function (m) {
      m.holders.forEach(function (h) { (counts[h] = counts[h] || []).push(m); });
    });
    var rows = Object.keys(counts).map(function (h) { return { h: h, ms: counts[h] }; })
      .sort(function (a, b) { return b.ms.length - a.ms.length; });
    var none = M.filter(function (m) { return !m.holders.length; });
    var W = 720, labelW = 190, rowH = 30, barH = 18;
    var max = rows[0].ms.length, scale = (W - labelW - 40) / max;
    var s = svg(W, rows.length * rowH + 4, "Bar chart: number of metrics per data holder");
    var names = { HoRSE: "Head of RSE (HoRSE)" };
    rows.forEach(function (r, i) {
      var y = i * rowH + 4, w = r.ms.length * scale;
      text(s, labelW - 10, y + barH / 2 + 5, names[r.h] || r.h, { "text-anchor": "end", class: "viz-label" });
      var g = el("g", { class: "viz-hit" }, s);
      el("rect", { x: labelW, y: y - 5, width: W - labelW, height: rowH, fill: "transparent" }, g);
      el("path", { d: barPath(labelW, y, w, barH, true), class: "viz-bar" }, g);
      text(g, labelW + w + 8, y + barH / 2 + 5, r.ms.length, { class: "viz-total" });
      hover(g, "<strong>" + esc(names[r.h] || r.h) + "</strong>: " + r.ms.length + ' metrics<br><span class="tip-ids">' + idList(r.ms) + "</span>");
    });
    var host = document.getElementById("chart-holders");
    host.appendChild(s);
    if (none.length) {
      var p = document.createElement("p");
      p.className = "viz-note";
      p.textContent = "No data holder given: " + none.map(function (m) { return m.id + " " + m.name; }).join(", ") + ".";
      host.appendChild(p);
    }
  })();

  // ---------- chart 4: related-metrics network (circular layout grouped by area) ----------
  (function network() {
    var W = 720, H = 640, cx = W / 2, cy = H / 2 + 6, R = 230;
    var s = svg(W, H, "Network of related metrics, arranged in a circle grouped by area");
    var gap = 0.18; // radians between area groups
    var total = M.length, slot = (2 * Math.PI - gap * AREAS.length) / total;
    var pos = {}, angle = -Math.PI / 2, ordered = [];
    AREAS.forEach(function (a) {
      var ms = M.filter(function (m) { return m.area === a.key; });
      var start = angle;
      ms.forEach(function (m) {
        var t = angle + slot / 2;
        pos[m.id] = { x: cx + R * Math.cos(t), y: cy + R * Math.sin(t), t: t };
        ordered.push(m);
        angle += slot;
      });
      var mid = (start + angle) / 2, lr = R + 70;
      var lx = cx + lr * Math.cos(mid), ly = cy + lr * Math.sin(mid);
      var anchor = Math.abs(Math.cos(mid)) < 0.3 ? "middle" : (Math.cos(mid) > 0 ? "start" : "end");
      var arc = el("path", {
        d: "M" + (cx + (R + 34) * Math.cos(start)) + "," + (cy + (R + 34) * Math.sin(start)) +
          "A" + (R + 34) + "," + (R + 34) + " 0 " + ((angle - start) > Math.PI ? 1 : 0) + " 1 " +
          (cx + (R + 34) * Math.cos(angle - 0.01)) + "," + (cy + (R + 34) * Math.sin(angle - 0.01)),
        class: "net-arc area-" + a.key
      }, s);
      text(s, lx, ly + 4, a.name, { "text-anchor": anchor, class: "viz-label net-area" });
      angle += gap;
    });
    // undirected edges
    var seen = {}, edges = [], nbr = {};
    M.forEach(function (m) {
      nbr[m.id] = nbr[m.id] || {};
      m.related.forEach(function (r) {
        if (!byId[r]) return;
        nbr[r] = nbr[r] || {};
        nbr[m.id][r] = nbr[r][m.id] = true;
        var k = [m.id, r].sort().join("|");
        if (!seen[k]) { seen[k] = 1; edges.push([m.id, r]); }
      });
    });
    var eg = el("g", {}, s), edgeEls = [];
    edges.forEach(function (e) {
      var a = pos[e[0]], b = pos[e[1]];
      var p = el("path", { d: "M" + a.x + "," + a.y + "Q" + cx + "," + cy + " " + b.x + "," + b.y, class: "net-edge" }, eg);
      edgeEls.push({ el: p, a: e[0], b: e[1] });
    });
    var ng = el("g", {}, s), nodeEls = {};
    ordered.forEach(function (m) {
      var p = pos[m.id];
      var g = el("g", { class: "viz-hit net-node", tabindex: "0", role: "link", "aria-label": m.id + " " + m.name }, ng);
      el("circle", { cx: p.x, cy: p.y, r: 14, fill: "transparent" }, g);
      el("circle", { cx: p.x, cy: p.y, r: 8, class: "net-dot area-" + m.area }, g);
      var lx = cx + (R + 16) * Math.cos(p.t), ly = cy + (R + 16) * Math.sin(p.t);
      var deg = p.t * 180 / Math.PI, flip = Math.cos(p.t) < 0;
      text(g, lx, ly, m.id, {
        class: "net-id", "dominant-baseline": "middle", "text-anchor": flip ? "end" : "start",
        transform: "rotate(" + (flip ? deg + 180 : deg) + " " + lx + " " + ly + ")"
      });
      nodeEls[m.id] = g;
      function on() {
        s.classList.add("net-focus");
        g.classList.add("on");
        Object.keys(nbr[m.id]).forEach(function (n) { nodeEls[n].classList.add("on"); });
        edgeEls.forEach(function (e) { if (e.a === m.id || e.b === m.id) e.el.classList.add("on"); });
      }
      function off() {
        s.classList.remove("net-focus");
        s.querySelectorAll(".on").forEach(function (n) { n.classList.remove("on"); });
        hideTip();
      }
      var links = Object.keys(nbr[m.id]);
      g.addEventListener("mouseenter", on);
      g.addEventListener("mouseleave", off);
      g.addEventListener("focus", on);
      g.addEventListener("blur", off);
      hover(g, "<strong>" + esc(m.id + " " + m.name) + "</strong><br>" + esc(areaName[m.area]) +
        "<br>" + (links.length ? '<span class="tip-head">Related:</span><br>' + links.map(function (id) {
          return esc(id + " " + byId[id].name);
        }).join("<br>") : "No related metrics"));
      function go() { openCard(m.id); }
      g.addEventListener("click", go);
      g.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
    });
    var host = document.getElementById("chart-network");
    host.appendChild(s);
    var iso = M.filter(function (m) { return !Object.keys(nbr[m.id]).length; });
    var p = document.createElement("p");
    p.className = "viz-note";
    p.textContent = edges.length + " links. Not linked to any other metric: " + idList(iso) + ".";
    host.appendChild(p);
  })();

  // ---------- catalogue ----------
  var cardsEl = document.getElementById("cards");
  cardsEl.innerHTML = M.map(function (m) {
    var rel = m.related.length ? m.related.map(function (r) {
      return '<a href="#metric-' + r + '" data-open="' + r + '">' + r + "</a>";
    }).join(", ") : "";
    function row(k, v) { return "<tr><th>" + k + "</th><td>" + (v || "") + "</td></tr>"; }
    // Keep the report's line breaks; lines starting with "-" become a bullet list.
    function fmt(v) {
      if (!v || /^\s*N\.?\s*A\.?\s*$/i.test(v)) return "";  // "N.A." shows as an empty row
      var out = "", list = [];
      function flush() { if (list.length) { out += "<ul>" + list.join("") + "</ul>"; list = []; } }
      v.split("\n").forEach(function (ln) {
        var b = ln.match(/^\s*-\s*(.*)$/);
        if (b) list.push("<li>" + linkify(esc(b[1])) + "</li>");
        else { flush(); out += (out ? "<br>" : "") + linkify(esc(ln)); }
      });
      flush();
      return out;
    }
    function linkify(h) { return h.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>'); }
    return '<details class="card" id="metric-' + m.id + '" data-area="' + m.area + '">' +
      '<summary><span class="badge area-' + m.area + '">' + m.id + "</span>" +
      '<span class="card-name">' + esc(m.name) + "</span></summary>" +
      "<table>" +
      row("What it measures", fmt(m.measures)) +
      row("Evidence", fmt(m.evidence_text)) +
      row("Data source", fmt(m.source)) +
      row("Why it matters", fmt(m.why)) +
      row("Risks/caveat/comments", fmt(m.risks)) +
      row("Related", rel) +
      "</table></details>";
  }).join("");

  function openCard(id) {
    var c = document.getElementById("metric-" + id);
    if (!c) return;
    if (c.style.display === "none") setFilter("all");
    c.open = true;
    c.scrollIntoView({ behavior: "smooth", block: "center" });
    c.classList.add("flash");
    setTimeout(function () { c.classList.remove("flash"); }, 1200);
  }
  cardsEl.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-open]");
    if (a) { e.preventDefault(); openCard(a.getAttribute("data-open")); }
  });

  var filtersEl = document.getElementById("filters");
  var opts = [{ key: "all", name: "All (" + M.length + ")" }].concat(AREAS.map(function (a) {
    return { key: a.key, name: a.name + " (" + M.filter(function (m) { return m.area === a.key; }).length + ")" };
  }));
  filtersEl.innerHTML = opts.map(function (o) {
    return '<button type="button" data-f="' + o.key + '"' + (o.key === "all" ? ' aria-pressed="true"' : ' aria-pressed="false"') + ">" + esc(o.name) + "</button>";
  }).join("") + '<button type="button" class="expand" data-x="1">Expand all</button>';
  function setFilter(k) {
    filtersEl.querySelectorAll("button[data-f]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-f") === k); });
    cardsEl.querySelectorAll(".card").forEach(function (c) {
      c.style.display = (k === "all" || c.getAttribute("data-area") === k) ? "" : "none";
    });
  }
  filtersEl.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-x")) {
      var open = b.getAttribute("data-x") === "1";
      cardsEl.querySelectorAll(".card").forEach(function (c) { c.open = open; });
      b.setAttribute("data-x", open ? "0" : "1");
      b.textContent = open ? "Collapse all" : "Expand all";
    } else setFilter(b.getAttribute("data-f"));
  });
  if (location.hash.indexOf("#metric-") === 0) openCard(location.hash.slice(8));
})();
