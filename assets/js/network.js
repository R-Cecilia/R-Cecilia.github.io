(() => {
  const root = document.getElementById("knowledge-network");
  if (!root) return;
  const data = window.__KNOWLEDGE__;
  const svg = document.getElementById("kn-graph");
  if (!data || !Array.isArray(data.nodes) || !data.nodes.length || !svg) return;

  const NS = "http://www.w3.org/2000/svg";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- palette ---------- */
  const palette = Object.create(null);
  function readPalette() {
    const swatch = document.createElement("span");
    swatch.hidden = true;
    root.append(swatch);
    for (const tone of new Set(data.nodes.map(node=>node.color))) {
      swatch.dataset.tone = tone;
      const style = getComputedStyle(swatch);
      palette[tone] = {color:style.getPropertyValue("--ink").trim(),deep:style.getPropertyValue("--day").trim()};
    }
    swatch.remove();
  }
  readPalette();

  /* ---------- model ---------- */
  const nodeById = new Map();
  const childrenOf = new Map();
  data.nodes.forEach((node) => {
    node.x = 0; node.y = 0; node.visible = false;
    node.r = node.level === 0 ? 43 : 7;
    nodeById.set(node.id, node);
    childrenOf.set(node.id, []);
  });
  data.nodes.forEach((node) => {
    if (node.parent && childrenOf.has(node.parent)) childrenOf.get(node.parent).push(node);
  });
  const links = data.links.filter((l) => nodeById.has(l.source) && nodeById.has(l.target));
  const books = data.nodes.filter((n) => n.level === 0);
  const bookOf = (node) => {
    let cur = node;
    while (cur && cur.level !== 0) cur = nodeById.get(cur.parent);
    return cur;
  };

  /* ---------- state ---------- */
  let selected = null;
  let subgroup = "";
  const preview = root.querySelector(".kn-preview");
  const closeButton = preview.querySelector("button");
  let filterBook = "";
  const statusFilter = root.querySelector(".kn-status");
  const directory = root.querySelector(".kn-directory");
  const results = root.querySelector("[data-kn-results]");
  const countLabel = root.querySelector("[data-kn-count]");
  let query = "";
  let hovered = null;

  /* ---------- svg scaffold ---------- */
  const defs = document.createElementNS(NS, "defs");
  const viewport = document.createElementNS(NS, "g");
  const gLinks = document.createElementNS(NS, "g");
  const gNodes = document.createElementNS(NS, "g");
  viewport.append(gLinks, gNodes);
  svg.append(defs, viewport);
  const view = { x: 0, y: 0, k: 1 };

  /* ---------- gradients ---------- */
  function gradient(id, type, stops, attrs) {
    const el = document.createElementNS(NS, type);
    el.setAttribute("id", id);
    Object.entries(attrs || {}).forEach(([key, value]) => el.setAttribute(key, value));
    stops.forEach(([offset, color, opacity]) => {
      const stop = document.createElementNS(NS, "stop");
      stop.setAttribute("offset", offset);
      stop.setAttribute("stop-color", color);
      if (opacity !== undefined) stop.setAttribute("stop-opacity", opacity);
      el.append(stop);
    });
    defs.append(el);
    return el;
  }

  function buildDefs() {
    defs.replaceChildren();
    for (const [tone, { color, deep }] of Object.entries(palette)) {
      gradient("planet-" + tone, "radialGradient", [
        ["0%", "#ffffff"], ["9%", color], ["38%", deep], ["82%", "#091831"], ["100%", deep]
      ], { cx: "32%", cy: "12%", r: "90%" });
    }
    links.forEach((link) => {
      const source = nodeById.get(link.source);
      const target = nodeById.get(link.target);
      const a = palette[source.color].color;
      const b = palette[target.color].color;
      gradient("kn-edge-" + link.index, "linearGradient", [
        ["0%", a, link.kind === "relation" ? ".76" : ".46"],
        ["100%", b, link.kind === "relation" ? ".76" : ".46"],
      ], { x1: "0%", y1: "0%", x2: "100%", y2: "0%" });
    });
  }

  /* ---------- geometry ---------- */
  function toWorld(clientX, clientY) {
    const rect = svg.getBoundingClientRect();
    return {
      x: (clientX - rect.left - view.x) / view.k,
      y: (clientY - rect.top - view.y) / view.k,
    };
  }

  function applyView() {
    root.classList.toggle("is-distant", view.k < .58);
    viewport.setAttribute("transform", "translate(" + view.x + "," + view.y + ") scale(" + view.k + ")");
  }

  function zoomAt(screenX, screenY, factor) {
    hideCard();
    cancelAnimationFrame(cameraFrame);
    const next = Math.min(2.5, Math.max(Math.min(.35, fittedScale), view.k * factor));
    const ratio = next / view.k;
    view.x = screenX - (screenX - view.x) * ratio;
    view.y = screenY - (screenY - view.y) * ratio;
    view.k = next;
    applyView();
  }

  let fittedScale = 1;
  function fitTarget(nodes) {
    if (!nodes.length) return { x: 0, y: 0, k: 1 };
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
    for (const n of nodes) {
      const half = Math.max(n.level ? 24 : 69, labelEls.get(n.id).getComputedTextLength() / 2 + 6);
      left = Math.min(left, n.x - half);
      right = Math.max(right, n.x + half);
      top = Math.min(top, n.y - (n.level ? 20 : 62));
      bottom = Math.max(bottom, n.y + (n.level ? 36 : 78));
    }
    const { width, height } = svg.getBoundingClientRect();
    const k = fittedScale = Math.max(.01, Math.min(1.52, (width - 26)/(right-left), (height - 18)/(bottom-top)));
    return { x: (width - k*(left+right))/2, y: (height - k*(top+bottom))/2, k };
  }

  let cameraFrame = 0;
  function animateView(target, duration) {
    cancelAnimationFrame(cameraFrame);
    if (reduced) {
      view.x = target.x; view.y = target.y; view.k = target.k;
      applyView();
      return;
    }
    const start = { x: view.x, y: view.y, k: view.k };
    const duration_ = duration || 500;
    const begin = performance.now();
    const frame = (now) => {
      const p = Math.min(1, (now - begin) / duration_);
      const e = 1 - Math.pow(1 - p, 5);
      view.x = start.x + (target.x - start.x) * e;
      view.y = start.y + (target.y - start.y) * e;
      view.k = start.k + (target.k - start.k) * e;
      applyView();
      if (p < 1) cameraFrame = requestAnimationFrame(frame);
    };
    cameraFrame = requestAnimationFrame(frame);
  }

  /* ---------- element helpers ---------- */
  function svgEl(tag, attrs, className) {
    const el = document.createElementNS(NS, tag);
    if (className) el.setAttribute("class", className);
    Object.entries(attrs || {}).forEach(([key, value]) => el.setAttribute(key, value));
    return el;
  }

  /* Titles read "书名 主题：细节"; the book name is already encoded by colour and cluster,
     so strip only that book's own prefix and keep the rest. */
  function shortLabel(title, bookTitle) {
    const clean = title.replace(/^\d+\.\s*/, "").trim();
    const parts = clean.split(/[：:]/);
    let head = parts[0].trim();
    const tail = parts.length > 1 ? parts.slice(1).join("：").trim() : "";
    if (bookTitle) {
      const prefix = bookTitle.trim() + " ";
      if (head.startsWith(prefix)) head = head.slice(prefix.length).trim();
    }
    if (head.length <= 10) return head;
    const fallback = tail || head;
    return fallback.length > 10 ? fallback.slice(0, 9) + "…" : fallback;
  }

  function bookTitleOf(node) {
    const book = bookOf(node);
    return book ? book.title : "";
  }

  function tailLabel(title) {
    const clean = title.replace(/^\d+\.\s*/, "").trim();
    const parts = clean.split(/[：:]/);
    const tail = parts.length > 1 ? parts.slice(1).join("：").trim() : "";
    const base = tail || clean;
    return base.length > 10 ? base.slice(0, 9) + "…" : base;
  }

  /* Two chapters can share a topic (two "语言模型" chapters); fall back to the detail after the colon. */
  function computeLabels() {
    const groups = new Map();
    data.nodes.forEach((node) => {
      if (node.level === 0) return;
      if (!groups.has(node.parent)) groups.set(node.parent, []);
      groups.get(node.parent).push(node);
    });
    groups.forEach((list) => {
      const counts = new Map();
      list.forEach((node) => {
        node.label = shortLabel(node.title, bookTitleOf(node));
        counts.set(node.label, (counts.get(node.label) || 0) + 1);
      });
      list.forEach((node) => {
        if (counts.get(node.label) > 1) node.label = tailLabel(node.title);
      });
    });
  }

  const els = new Map();
  const enterEls = new Map();
  const labelEls = new Map();

  function createNode(node, order) {
    const group = svgEl("g", { "data-id": node.id, role: "button", tabindex: "0", "aria-label": (node.section === "courses" ? "课程 · " : "") + node.title }, "kn-node kn-l" + node.level);
    const entry = palette[node.color];
    if (node.status === "planned") group.classList.add("kn-planned");
    group.style.setProperty("--kn-color", entry.color);
    group.style.setProperty("--kn-deep", entry.deep);

    const enter = svgEl("g", {}, "kn-enter");
    enter.style.setProperty("--kn-delay", (order * 45) + "ms");
    const scale = svgEl("g", {}, "kn-scale");
    enter.append(scale);
    group.append(enter);

    // Keep the touch target larger than the visible dot.
    scale.append(svgEl("circle", {r: Math.max(node.r, 19), fill: "transparent"}, "kn-hit"));
    if (!node.level) {
      scale.append(svgEl("ellipse", {rx:67, ry:16, transform:"rotate(-20)"}, "kn-belt"));
      scale.append(svgEl("circle", {r:52}, "kn-orbit"));
      scale.append(svgEl("circle", {r:node.r, fill:"url(#planet-" + node.color + ")"}, "kn-body"));
      scale.append(svgEl("path", {d:"M-67 0 A67 16 0 0 0 67 0", transform:"rotate(-20)"}, "kn-belt kn-front"));
      scale.append(svgEl("path", {d:"M53 -25 l1 6 5 1 -5 1 -1 6 -1 -6 -5 -1 5 -1Z"}, "kn-spark"));
    } else {
      scale.append(svgEl("circle", {r:node.r}, "kn-body"));
    }
    scale.append(svgEl("circle", { r: node.r + 4, fill: "none" }, "kn-ring"));

    const label = svgEl("text", {
      "text-anchor": "middle",
      y: node.level === 0 ? 5 : node.r + 19,
    }, "kn-label");
    label.textContent = node.level === 0 ? (node.title.length > 8 ? node.title.slice(0,7)+"…" : node.title) : (node.label || shortLabel(node.title, bookTitleOf(node)));
    if (!node.level && node.title.replace(/[a-z0-9]/gi,".").split("").reduce((n,c)=>n+(c==="."?1:2),0)>7) label.style.fontSize = "11px";
    scale.append(label);
    labelEls.set(node.id, label);

    if (node.level === 0) {
      const count = svgEl("text", { "text-anchor": "middle", y: node.r + 26 }, "kn-count");
      count.textContent = (node.section === "courses" ? "课程 · " : "") + node.count + " 篇";
      scale.append(count);
    }

    gNodes.append(group);
    els.set(node.id, group);
    enterEls.set(node.id, enter);
  }

  function edgePath(source, target) {
    const dx = target.x - source.x;
    const dy = target.y - source.y;
    const dist = Math.hypot(dx, dy) || 1;
    const curve = !target.level ? dist * .26 : Math.min(28, dist * .12);
    const nx = -dy / dist;
    const ny = dx / dist;
    const mx = (source.x + target.x) / 2 + nx * curve;
    const my = (source.y + target.y) / 2 + ny * curve;
    return "M" + source.x.toFixed(2) + "," + source.y.toFixed(2) + "Q" + mx.toFixed(2) + "," + my.toFixed(2) + " " + target.x.toFixed(2) + "," + target.y.toFixed(2);
  }

  function createLinks() {
    links.forEach((link, index) => {
      link.index = index;
      const path = svgEl("path", { stroke: "url(#kn-edge-" + index + ")" }, "kn-link kn-" + link.kind);
      gLinks.append(path);
      link.el = path;
    });
  }

  /* ---------- visibility ---------- */
  const compact = matchMedia("(max-width: 999px)");
  function isVisible(node) {
    if (filterBook && bookOf(node).id !== filterBook) return false;
    if (!node.level) return true;
    if (!filterBook && (compact.matches || books.length > 4)) return false;
    if (subgroup) {
      if (node.id !== subgroup && node.parent !== subgroup) return false;
    } else if (node.level > 1) return false;
    return !node.status || !statusFilter.value || node.status === statusFilter.value;
  }

  function neighborsOf(id) {
    const set = new Set([id]);
    links.forEach((link) => {
      if (!link.visible) return;
      if (link.source === id) set.add(link.target);
      if (link.target === id) set.add(link.source);
    });
    return set;
  }

  function applyHighlight() {
    let matches = null;
    if ((query || statusFilter.value) && !selected && !hovered) {
      matches = new Set();
      data.nodes.forEach((node) => {
        if (node.visible && (!statusFilter.value || node.status === statusFilter.value) && (node.title.toLowerCase().includes(query) || bookOf(node).title.toLowerCase().includes(query))) matches.add(node.id);
      });
    }
    if (matches) {
      for (const node of data.nodes) {
        if ((node.title.toLowerCase().includes(query) || bookOf(node).title.toLowerCase().includes(query)) && (!statusFilter.value || node.status === statusFilter.value)) matches.add(bookOf(node).id);
      }
    }
    const focus = (hovered || selected) ? neighborsOf(hovered || selected) : null;

    data.nodes.forEach((node) => {
      const el = els.get(node.id);
      if (!el) return;
      let dim = false;
      if (node.visible) {
        if (matches) dim = !matches.has(node.id);
        else if (focus) dim = !focus.has(node.id);
      }
      el.classList.toggle("kn-dim", dim);
      el.classList.toggle("kn-match", Boolean(matches && matches.has(node.id)));
      el.classList.toggle("is-selected", node.id === selected);
    });

    links.forEach((link) => {
      if (!link.el) return;
      let dim = false;
      let hot = false;
      if (link.visible) {
        if (matches) dim = !(matches.has(link.source) || matches.has(link.target));
        else if (focus) {
          const both = focus.has(link.source) && focus.has(link.target);
          hot = both;
          dim = !both;
        }
      }
      link.el.classList.toggle("kn-dim", dim);
      link.el.classList.toggle("kn-hot", hot);
    });
  }

  function updateDirectory() {
    const hits = data.nodes.filter(node => node.status &&
      (!filterBook || bookOf(node).id === filterBook) &&
      (!statusFilter.value || statusFilter.value === node.status) &&
      (!query || node.title.toLowerCase().includes(query) || bookOf(node).title.toLowerCase().includes(query)));
    results.replaceChildren();
    countLabel.textContent = hits.length + " 篇";
    for (const node of hits) {
      const link = document.createElement("a");
      link.href = node.url;
      const meta = document.createElement("small");
      meta.textContent = bookOf(node).title + " · " + node.minutes + " 分钟";
      link.append(meta, node.title);
      results.append(link);
    }
    if (!hits.length) {
      const clear = document.createElement("button");
      clear.type = "button";
      clear.textContent = "没有匹配的文章，清除筛选";
      clear.onclick = () => {
        statusFilter.value = search.value = query = "";
        segItems[0].click();
        directory.open = false;
      };
      results.append(clear);
    }
  }

  function updateVisibility() {
    hideCard();
    updateDirectory();
    data.nodes.forEach((node) => {
      node.visible = isVisible(node);
      const el = els.get(node.id);
      if (el) {
        el.classList.toggle("kn-hidden", !node.visible);
        el.setAttribute("tabindex", node.visible ? "0" : "-1");
        el.setAttribute("aria-hidden", String(!node.visible));
      }
    });
    links.forEach((link) => {
      const source = nodeById.get(link.source);
      const target = nodeById.get(link.target);
      link.visible = Boolean(source.visible && target.visible);
      if (link.el) link.el.classList.toggle("kn-hidden", !link.visible);
    });
    applyHighlight();
  }

  /* ---------- layout ---------- */
  // Preserve the planet positions when zooming into a single book.
  function layout(animate = true) {
    updateVisibility();
    const { width, height } = svg.getBoundingClientRect();
    const overview = compact.matches || books.length > 4;
    const cols = overview
      ? Math.max(1, Math.min(books.length, Math.round(Math.sqrt(books.length * width / Math.max(height,1) * .8))))
      : books.length === 4 ? 2 : books.length;
    books.forEach((book, i) => {
      const row = Math.floor(i / cols);
      const col = i % cols;
      book.x = (col - (Math.min(cols, books.length - row*cols)-1)/2) * (overview ? 204 : 450);
      book.y = row * (overview ? 174 : 440) + (cols > 2 && books.length === 3 ? [20,-84,54][i] : 0);
      if (cols === 1 && overview) book.x += row % 2 ? 49 : -49;
      if (!book.visible) return;
      const center = subgroup ? nodeById.get(subgroup) : book;
      if (subgroup) Object.assign(center, {x:book.x,y:book.y-114});
      const children = childrenOf.get(center.id).filter(n=>n.visible);
      const portrait = width < height;
      const radius = Math.max(1, children.length / 10);
      children.forEach((n,j) => {
        const angle = Math.PI*2*j/children.length - Math.PI/2;
        n.x = book.x + Math.cos(angle) * radius * (portrait ? 134 : 157);
        n.y = book.y + Math.sin(angle) * radius * (portrait || subgroup ? 215 : 176);
      });
    });
    render();
    const target = fitTarget(data.nodes.filter(n=>n.visible));
    if (animate) animateView(target, 610);
    else {
      cancelAnimationFrame(cameraFrame);
      Object.assign(view, target);
      applyView();
    }
  }

  function render() {
    data.nodes.forEach((node) => {
      const el = els.get(node.id);
      if (el) el.setAttribute("transform", "translate(" + node.x.toFixed(2) + "," + node.y.toFixed(2) + ")");
    });
    links.forEach((link) => {
      if (!link.el) return;
      link.el.setAttribute("d", edgePath(nodeById.get(link.source), nodeById.get(link.target)));
    });
  }

  function playEnter(node, delay) {
    if (reduced) return;
    const el = enterEls.get(node.id);
    if (!el) return;
    el.classList.remove("is-in", "is-pop");
    void el.getBoundingClientRect();
    el.style.setProperty("--kn-delay", delay + "ms");
    el.classList.add("is-in");
  }

  function playEnterVisible(step) {
    let i = 0;
    data.nodes.forEach((node) => {
      if (!node.visible) return;
      playEnter(node, Math.min(360, i * (step || 28)));
      i += 1;
    });
  }

  function drawEdges() {
    if (reduced) return;
    links.forEach((link) => {
      if (!link.visible || !link.el) return;
      let length = 0;
      try { length = link.el.getTotalLength(); } catch { length = 0; }
      if (!length) return;
      link.el.style.strokeDasharray = String(length);
      link.el.style.strokeDashoffset = String(length);
      const animation = link.el.animate(
        [{ strokeDashoffset: length }, { strokeDashoffset: 0 }],
        { duration: 800, easing: "ease-out" },
      );
      animation.onfinish = () => {
        link.el.style.strokeDasharray = "";
        link.el.style.strokeDashoffset = "";
      };
    });
  }

  /* ---------- hover card ---------- */
  const card = document.createElement("div");
  card.className = "kn-card";
  root.append(card);
  let cardTimer = 0;

  function buildCard(node) {
    const entry = palette[node.color];
    card.style.setProperty("--kn-color", entry.color);
    card.textContent = "";
    const title = document.createElement("div");
    title.className = "kn-card-title";
    const dot = document.createElement("span");
    dot.className = "kn-card-dot";
    const name = document.createElement("span");
    name.textContent = node.title;
    title.append(dot, name);

    const meta = document.createElement("div");
    meta.className = "kn-card-meta";
    const book = bookOf(node);
    meta.textContent = node.status ? [book.title, node.minutes + " 分钟", node.summary].filter(Boolean).join(" · ") : "点击聚焦，再次点击返回";

    const foot = document.createElement("div");
    foot.className = "kn-card-foot";
    const badge = document.createElement("span");
    if (!node.status) {
      badge.className = "kn-badge";
      badge.textContent = (node.section === "courses" ? "课程 · " : "") + node.count + " 篇";
    } else {
      badge.className = "kn-badge" + (node.status === "planned" ? " is-planned" : "");
      badge.textContent = node.status === "planned" ? "计划学习" : node.status === "learned" ? "已学" : "未设置";
    }
    foot.append(badge);
    if (node.level > 0 && node.url) {
      const open = document.createElement("span");
      open.className = "kn-card-open";

      open.textContent = node.status ? "点击预览 →" : "";
      foot.append(open);
    }

    card.append(title, meta, foot);
  }

  function placeCard(node) {
    const rect = svg.getBoundingClientRect();
    const x = view.x + node.x * view.k;
    const y = view.y + node.y * view.k;
    const left = x + card.offsetWidth + 32 > rect.width ? x - card.offsetWidth - 24 : x + 24;
    card.style.left = Math.max(8, left) + "px";
    card.style.top = svg.offsetTop + Math.max(0,Math.min(y + 16, rect.height - card.offsetHeight)) + "px";
  }

  function showCard(node) {
    buildCard(node);
    placeCard(node);
    card.classList.add("is-open");
  }

  function hideCard() {
    clearTimeout(cardTimer);
    card.classList.remove("is-open");
  }

  gNodes.addEventListener("focusin", event => {
    const group = event.target.closest(".kn-node");
    if (group && group.matches(":focus-visible")) showCard(nodeById.get(group.dataset.id));
  });
  gNodes.addEventListener("focusout", hideCard);

  function scheduleCard(node) {
    clearTimeout(cardTimer);
    if (directory.open || selected) return;
    cardTimer = window.setTimeout(() => showCard(node), 200);
  }

  /* ---------- interaction ---------- */
  function dismiss() {
    preview.hidden = true;
    selected = hovered = null;
    hideCard();
    applyHighlight();
  }

  function showPreview(node) {
    hideCard();
    directory.open = false;
    selected = node.id;
    hovered = null;
    preview.dataset.tone = node.color;
    preview.querySelector("small").textContent = [bookOf(node).title, node.status === "planned" ? "计划学习" : node.status === "learned" ? "已学" : "未设置", node.minutes + " 分钟"].join("  ·  ");
    preview.querySelector("h2").textContent = node.title;
    preview.querySelector("p").textContent = node.summary;
    preview.querySelector("a").href = node.url;
    const related = preview.querySelector(".kn-related");
    related.replaceChildren();
    const parent = nodeById.get(node.parent);
    for (const item of [parent, ...childrenOf.get(parent.id).filter(n=>n.status && n!==node).slice(0,3)]) {
      const a = document.createElement("a");
      a.href = item.url;
      a.textContent = (item === parent ? "所属目录 · " : "↗ ") + item.title;
      related.append(a);
    }
    preview.hidden = false;
    preview.scrollTop = 0;
    preview.classList.toggle("on-left", node.x*view.k + view.x > svg.clientWidth/2);
    applyHighlight();
    closeButton.focus({preventScroll:true});
  }
  function closePreview() {
    const previous = els.get(selected);
    dismiss();
    previous?.focus({preventScroll:true});
    hideCard();
  }
  closeButton.onclick = closePreview;
  directory.addEventListener("toggle", () => { if (directory.open) dismiss(); });

  function activate(node) {
    if (node.status) return showPreview(node);
    if (!childrenOf.get(node.id).length) return location.assign(node.url);
    if (!node.level) {
      segItems.find(item=>item.dataset.knFilter === (filterBook === node.id ? "" : node.id)).click();
    } else {
      subgroup = subgroup === node.id ? "" : node.id;
      focusBook(bookOf(node).id);
    }
  }

  const pointers = new Map();
  let dragNode = null;
  let dragOffset = { x: 0, y: 0 };
  let dragMoved = false;
  let panStart = null;
  let pinchStart = null;

  function pinchInfo() {
    const pts = [...pointers.values()];
    const rect = svg.getBoundingClientRect();
    return {
      midX: (pts[0].x + pts[1].x) / 2 - rect.left,
      midY: (pts[0].y + pts[1].y) / 2 - rect.top,
      dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1,
    };
  }

  svg.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    cancelAnimationFrame(cameraFrame);
    hideCard();
    svg.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x:event.clientX, y:event.clientY });
    if (pointers.size === 2) {
      pinchStart = pinchInfo();
      dragNode = panStart = null;
      return;
    }
    if (pointers.size > 2) return;
    const group = event.target.closest(".kn-node");
    dragNode = group && nodeById.get(group.dataset.id);
    if (dragNode) {
      const point = toWorld(event.clientX, event.clientY);
      dragOffset = { x: point.x - dragNode.x, y: point.y - dragNode.y };
      dragMoved = false;
    } else {
      panStart = { x:event.clientX - view.x, y:event.clientY - view.y };
      directory.open = false;
      dismiss();
    }
  });

  svg.addEventListener("pointermove", (event) => {
    if (dragNode) {
      const start = pointers.get(event.pointerId);
      if (!start || (!dragMoved && Math.hypot(start.x-event.clientX,start.y-event.clientY)<6)) return;
      const point = toWorld(event.clientX, event.clientY);
      dragNode.x = point.x - dragOffset.x;
      dragNode.y = point.y - dragOffset.y;
      dragMoved = true;
      render();
      return;
    }
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 1 && panStart) {
      view.x = event.clientX - panStart.x;
      view.y = event.clientY - panStart.y;
      applyView();
    } else if (pointers.size === 2 && pinchStart) {
      const info = pinchInfo();
      zoomAt(info.midX, info.midY, info.dist / pinchStart.dist);
      pinchStart = info;
    }
  });

  function endPointer(event) {
    if (dragNode) {
      if (!dragMoved && event.type === "pointerup") activate(dragNode);
      dragNode = null;
      dragMoved = false;
    }
    pointers.delete(event.pointerId);
    if (pointers.size === 0) {
      panStart = null;
      pinchStart = null;
    }
    if (pointers.size < 2) pinchStart = null;
  }
  svg.addEventListener("pointerup", endPointer);
  svg.addEventListener("pointercancel", endPointer);

  gNodes.addEventListener("pointerover", (event) => {
    const group = event.target.closest(".kn-node");
    if (!group) return;
    if (event.pointerType === "touch" || selected || pointers.size) return;
    hovered = group.dataset.id;
    applyHighlight();
    const node = nodeById.get(hovered);
    if (node) scheduleCard(node);
  });

  gNodes.addEventListener("pointerout", (event) => {
    if (!event.target.closest(".kn-node")) return;
    hovered = null;
    clearTimeout(cardTimer);
    hideCard();
    applyHighlight();
  });

  gNodes.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const group = event.target.closest(".kn-node");
    if (!group) return;
    event.preventDefault();
    const node = nodeById.get(group.dataset.id);
    if (node) activate(node);
  });

  svg.addEventListener("wheel", (event) => {
    event.preventDefault();
    const rect = svg.getBoundingClientRect();
    zoomAt(event.clientX - rect.left, event.clientY - rect.top, event.deltaY < 0 ? 1.12 : 0.89);
  }, { passive: false });

  svg.addEventListener("dblclick", (event) => {
    if (event.target.closest(".kn-node")) return;
    animateView(fitTarget(data.nodes.filter((n) => n.visible)), 500);
  });

  /* ---------- toolbar ---------- */
  const search = root.querySelector("[data-kn-search]");
  const segItems = [...root.querySelectorAll(".kn-seg-item")];
  function focusBook(id) {
    dismiss();
    directory.open = false;
    filterBook = id;
    segItems.forEach(item => {
      const active = item.dataset.knFilter === id;
      item.classList.toggle("is-active",active);
      item.setAttribute("aria-pressed",String(active));
      if (active) item.scrollIntoView({block:"nearest",inline:"nearest"});
    });
    layout();
    playEnterVisible(25);
  }
  for (const item of segItems) item.onclick = () => {
    subgroup = "";
    focusBook(item.dataset.knFilter);
  };
  function reset() {
    statusFilter.value = query = search.value = subgroup = "";
    focusBook("");
  }
  function filter() {
    dismiss();
    query = search.value.trim().toLowerCase();
    layout(false);
    directory.open = Boolean(query || statusFilter.value);
  }
  statusFilter.addEventListener("change",filter);
  search.addEventListener("input",filter);

  const zoomButtons = [...root.querySelectorAll("[data-kn-zoom]")];
  zoomButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const rect = svg.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const mode = button.dataset.knZoom;
      if (mode === "in") zoomAt(cx, cy, 1.2);
      else if (mode === "out") zoomAt(cx, cy, 0.83);
      else reset();
    });
  });

  document.addEventListener("keydown", (event) => {
    if (document.querySelector("dialog[open]") || event.defaultPrevented) return;
    if (event.target.matches("input,select") && event.key !== "Escape") return;
    const rect = svg.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    if (event.key === "/" && document.activeElement !== search) {
      event.preventDefault();
      if (search) search.focus();
    } else if (event.key === "Escape") {
      if (selected) return closePreview();
      search.blur();
      reset();
    } else if (event.key === "+" || event.key === "=") {
      zoomAt(cx, cy, 1.2);
    } else if (event.key === "-") {
      zoomAt(cx, cy, 0.83);
    } else if (event.key === "0") {
      animateView(fitTarget(data.nodes.filter((n) => n.visible)), 500);
    }
  });

  document.body.addEventListener("reimu:theme-set", () => {
    readPalette();
    buildDefs();
    data.nodes.forEach((node) => {
      const el = els.get(node.id);
      if (!el) return;
      const entry = palette[node.color];
      el.style.setProperty("--kn-color", entry.color);
      el.style.setProperty("--kn-deep", entry.deep);
    });
    links.forEach((link) => {
      if (link.el) link.el.setAttribute("stroke", "url(#kn-edge-" + link.index + ")");
    });
  });

  new ResizeObserver(() => layout(false)).observe(svg);

  /* ---------- boot ---------- */
  computeLabels();
  books.forEach((book, index) => createNode(book, index));
  data.nodes.filter((node) => node.level > 0).forEach((node, index) => createNode(node, books.length + index));
  createLinks();
  buildDefs();
  layout(false);
  root.classList.add("is-ready");
  playEnterVisible(45);
  drawEdges();
})();

