(() => {
  const menuButton = document.querySelector("#main-nav-toggle");
  const menu = document.querySelector("#mobile-nav");
  const closeMenu = () => { if (menu?.open) menu.close(); };
  if (menu && menuButton) {
    menuButton.addEventListener("click", () => {
      menu.showModal();
      menuButton.setAttribute("aria-expanded", "true");
    });
    menu.addEventListener("close", () => menuButton.setAttribute("aria-expanded", "false"));
    menu.addEventListener("click", event => {
      if (event.target === menu || event.target.closest("a,button")) closeMenu();
    });
    matchMedia("(min-width:768px)").addEventListener("change", closeMenu);
  }

  const themeButton = document.querySelector(".dark-mode-btn");
  if (themeButton) {
    const systemTheme = matchMedia("(prefers-color-scheme: dark)");
    let mode = String(document.documentElement.dataset.theme === "dark");
    try {
      const saved = localStorage.getItem("dark_mode");
      if (["false", "true", "auto"].includes(saved)) mode = saved;
    } catch { /* Keep the template default. */ }
    const picker = themeButton.closest(".theme-picker");
    const choices = picker.querySelectorAll("[data-mode]");
    const menu = picker.querySelector("#appearance");
    function setOpen(open) {
      themeButton.setAttribute("aria-expanded",String(open));
      menu.hidden = !open;
      if (open) menu.querySelector('[aria-pressed="true"]').focus();
    }
    const applyTheme = () => {
      const dark = mode === "true" || (mode === "auto" && systemTheme.matches);
      if (dark) document.documentElement.dataset.theme = "dark";
      else delete document.documentElement.dataset.theme;
      for (const choice of choices) {
        const selected = choice.dataset.mode === mode;
        choice.setAttribute("aria-pressed",String(selected));
        if (selected) {
          themeButton.replaceChildren(choice.querySelector("svg").cloneNode(true));
          themeButton.title = "当前外观 · " + choice.textContent.trim();
          themeButton.setAttribute("aria-label",themeButton.title+"，选择外观");
        }
      }
      document.body.dispatchEvent(new CustomEvent("reimu:theme-set", {detail: {isDark: dark, mode}}));
    };
    themeButton.addEventListener("click", () => setOpen(menu.hidden));
    document.addEventListener("click", e => { if (!picker.contains(e.target)) setOpen(false); });
    picker.addEventListener("focusout", e => { if (!picker.contains(e.relatedTarget)) setOpen(false); });
    picker.addEventListener("keydown",e => {
      if (e.key === "Escape") { setOpen(false); themeButton.focus(); }
    });
    let themeTransition;
    menu.addEventListener("click", e => {
      const choice = e.target.closest("[data-mode]");
      if (!choice) return;
      mode = choice.dataset.mode;
      setOpen(false);
      themeButton.focus();
      try { localStorage.setItem("dark_mode", mode); } catch { /* Appearance still works. */ }
      const root = document.documentElement;
      const dark = mode === "true" || (mode === "auto" && systemTheme.matches);
      if (themeTransition || !document.startViewTransition ||
          dark === (root.dataset.theme === "dark") || matchMedia("(prefers-reduced-motion: reduce)").matches) {
        applyTheme();
        return;
      }
      root.classList.add("switching-theme");
      themeTransition = document.startViewTransition(applyTheme);
      themeTransition.finished.finally(() => {
        root.classList.remove("switching-theme");
        themeTransition = null;
      });
    });
    systemTheme.addEventListener("change", () => { if (mode === "auto") applyTheme(); });
    applyTheme();
  }
  const toTop = document.querySelector(".orbit-top");
  toTop?.addEventListener("click", () => window.scrollTo({top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"}));
  let topFrame = false;
  const updateTop = () => {
    if (toTop) toTop.hidden = window.scrollY < 320;
    topFrame = false;
  };
  updateTop();
  window.addEventListener("scroll", () => {
    if (!topFrame) { topFrame = true; requestAnimationFrame(updateTop); }
  }, {passive: true});
  // Dynamic module imports keep the vendor's integrity check.
  window.safeImport = async (url, integrity) => {
    const response = await fetch(url, integrity ? {integrity} : {});
    if (!response.ok) throw new Error(`Module request failed: ${response.status}`);
    const blob = URL.createObjectURL(new Blob([await response.text()], {type: "application/javascript"}));
    try { return await import(blob); } finally { URL.revokeObjectURL(blob); }
  };

  const friends = document.querySelector(".friend-page");
  if (friends) {
    const buttons = friends.querySelectorAll("[data-friend-filter]");
    const sections = friends.querySelectorAll("[data-friend-category]");
    const query = friends.querySelector("[data-friend-query]");
    const clear = friends.querySelector("[data-clear-friends]");
    let category = "all";
    query.hidden = false;
    function refresh() {
      const words = query.value.trim().toLowerCase().split(/\s+/);
      let total = 0;
      sections.forEach(section => {
        const group = section.dataset.friendCategory;
        let count = 0;
        section.querySelectorAll(".friend-card").forEach(card => {
          const text = (group + " " + card.textContent).toLowerCase();
          card.hidden = (category !== "all" && group !== category) || !words.every(w => text.includes(w));
          if (!card.hidden) count++;
        });
        section.hidden = !count;
        section.querySelector("h2 span").textContent = count + " 个站点";
        total += count;
      });
      buttons.forEach(button => {
        const active = button.dataset.friendFilter === category;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
      });
      clear.hidden = total !== 0;
      friends.querySelector(".friend-filter-status").textContent = total
        ? (category === "all" ? "全部" : category) + " · " + total + " 个站点"
        : "没有匹配的站点，试试其他关键词。";
    }
    buttons.forEach(button => button.addEventListener("click", () => {
      category = button.dataset.friendFilter;
      refresh();
    }));
    query.addEventListener("input", refresh);
    clear.onclick = () => {
      category = "all";
      query.value = "";
      refresh();
      query.focus();
    };
    friends.querySelectorAll(".site-initial img").forEach(img => {
      const show = () => { img.classList.toggle("loaded", Boolean(img.naturalWidth)); };
      img.addEventListener("load", show);
      if (img.complete) show();
    });
    refresh();
  }

  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.animate([{opacity:0,transform:"translateY(12px)"},{opacity:1,transform:"none"}],
          {duration:420,easing:"ease-out"});
        reveal.unobserve(entry.target);
      }
    });
    document.querySelectorAll(".friend-category,.archive-year").forEach(group=>reveal.observe(group));
  }

  const filterBooks = document.querySelector(".book-filter");
  const types = document.querySelector(".library-types");
  if (filterBooks || types) {
    const cards = [...document.querySelectorAll("#books .notebook-card")];
    const stats = document.querySelector(".library-stats");
    let kind = "all";
    function updateBooks() {
      const term = filterBooks?.value.trim().toLowerCase() || "";
      let count = 0, total = 0;
      for (const card of cards) {
        card.hidden = (kind !== "all" && card.dataset.kind !== kind) ||
          !card.querySelector(".notebook-copy").textContent.toLowerCase().includes(term);
        if (!card.hidden) {
          count++;
          total += Number(card.dataset.total);
        }
      }
      stats.textContent = count + (kind === "courses" ? " 门课程" : " 个分类") + " · " + total + " 篇笔记";
      document.querySelector(".book-none").hidden = count > 0;
    }
    if (filterBooks) {
      filterBooks.hidden = false;
      filterBooks.addEventListener("input", updateBooks);
    }
    if (types) {
      types.hidden = false;
      const buttons = types.querySelectorAll("[data-library-type]");
      buttons.forEach(button => button.addEventListener("click", () => {
        kind = button.dataset.libraryType;
        buttons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
        updateBooks();
      }));
    }
  }
  const layout = document.querySelector("[data-layout]");
  if (layout) {
    const directory = document.querySelector(".notebook-directory");
    const setLayout = (list) => {
      directory.classList.toggle("is-list", list);
      layout.textContent = list ? "网格视图" : "列表视图";
    };
    layout.hidden = false;
    try { setLayout(localStorage.getItem("orbit-layout") === "list"); } catch { setLayout(false); }
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let switching;
    function changeLayout(list) {
      const root = document.documentElement;
      if (reducedMotion.matches || directory.closest(".motion-off") || !directory.animate) {
        setLayout(list);
        return;
      }
      if (!document.startViewTransition || root.classList.contains("switching-theme")) {
        setLayout(list);
        directory.animate([{opacity:.55,translate:"0 6px"},{opacity:1,translate:"0 0"}],{duration:220});
        return;
      }
      // Only the square emblems travel. Text reflows without scaling.
      const emblems = [...directory.querySelectorAll(".notebook-card:not([hidden]) .book-art")];
      emblems.forEach((el,i) => el.style.viewTransitionName = "emblem-" + i);
      root.classList.add("switching-books");
      switching = document.startViewTransition(() => setLayout(list));
      // An interrupted capture rejects ready, but still runs the layout update.
      switching.ready.catch(() => {});
      switching.finished.finally(() => {
        root.classList.remove("switching-books");
        emblems.forEach(el => el.style.removeProperty("view-transition-name"));
        switching = null;
      });
    }
    let wantsList = directory.classList.contains("is-list");
    layout.addEventListener("click", () => {
      wantsList = !wantsList;
      if (switching) {
        switching.skipTransition();
        switching.updateCallbackDone.then(() => setLayout(wantsList));
      } else changeLayout(wantsList);
      try { localStorage.setItem("orbit-layout", wantsList ? "list" : "grid"); } catch { /* Storage disabled. */ }
    });
  }
  const searchLink = document.querySelector(".orbit-search");
  const dialog = document.querySelector(".note-search");
  if (searchLink && dialog?.showModal && Array.isArray(window.orbitNotes)) {
    document.querySelector("[data-lost-search]")?.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      searchLink.click();
    });
    const field = dialog.querySelector("input");
    const results = dialog.querySelector(".search-results");
    const status = dialog.querySelector("[role=status]");
    const nav = dialog.querySelector(".search-nav");
    const pages = Array.from(nav.children, a => ({
      title: a.textContent.trim(), url: a.getAttribute("href"), kind: "页面",
      summary: a.textContent.includes("星图") ? "知识网络" : ""
    }));
    const index = [...pages, ...window.orbitNotes];
    const notes = index.filter(item => item.book);
    let bodies, loading, failed, current = -1;

    function loadText() {
      if (bodies || loading || failed) return;
      loading = fetch(dialog.dataset.index).then(response => {
        if (!response.ok) throw Error();
        return response.json();
      }).then(data => { bodies = data; }).catch(() => { failed = true; })
        .finally(() => {
          loading = null;
          if (dialog.open && field.value.trim()) filter();
        });
    }

    // Insert excerpts as text, including source code and special characters.
    function highlight(el, text, words) {
      const lower = text.toLowerCase();
      let start = 0;
      while (start < text.length) {
        let pos = text.length, size = 0;
        for (const word of words) {
          const i = lower.indexOf(word, start);
          if (i !== -1 && i < pos) { pos = i; size = word.length; }
        }
        el.append(text.slice(start, pos));
        if (!size) break;
        const mark = document.createElement("mark");
        mark.textContent = text.slice(pos, pos + size);
        el.append(mark);
        start = pos + size;
      }
    }

    function row(item, words, snippet, resume) {
      const a = document.createElement("a");
      a.href = item.url + (resume ? "#resume" : "");
      a.dataset.tone = item.tone || "aqua";
      a.id = "hit-" + results.childElementCount;
      a.setAttribute("role", "option");
      a.tabIndex = -1;
      const meta = document.createElement("small");
      meta.textContent = resume ? "继续阅读" : item.book || item.kind;
      const label = document.createElement("span");
      highlight(label, item.title, words);
      if (snippet) {
        const detail = document.createElement("span");
        detail.className = "search-snippet";
        highlight(detail, snippet, words);
        label.append(detail);
      }
      const arrow = document.createElement("span");
      arrow.textContent = "↗";
      arrow.setAttribute("aria-hidden","true");
      a.append(meta, label, arrow);
      results.append(a);
    }

    function select(i) {
      const rows = results.children;
      rows[current]?.setAttribute("aria-selected", "false");
      current = i;
      if (!rows[i]) return field.removeAttribute("aria-activedescendant");
      rows[i].setAttribute("aria-selected","true");
      field.setAttribute("aria-activedescendant", rows[i].id);
      rows[i].scrollIntoView({block:"nearest"});
    }

    function filter() {
      const query = field.value.toLowerCase().trim();
      const words = query ? query.split(/\s+/) : [];
      nav.hidden = !!query;
      results.replaceChildren();
      current = -1;
      if (!query) {
        const saved = new Set();
        try {
          for (const item of notes) {
            if (item.url !== location.pathname && localStorage.getItem("cecilia:reading:" + item.bookUrl) === item.url) saved.add(item);
          }
        } catch { /* Storage is optional. */ }
        status.textContent = saved.size ? "继续阅读 · 最近更新" : "最近更新";
        for (const item of saved) row(item, words, "", true);
        for (const item of notes) if (!saved.has(item)) row(item, words);
      } else {
        loadText();
        const hits = [];
        for (const item of index) {
          const title = item.title.toLowerCase();
          const meta = [item.book,item.section,item.summary,item.kind,...(item.keywords || [])].join(" ").toLowerCase();
          const body = bodies?.[item.url] || "";
          let score = title === query ? 100 : 0;
          let offset = -1;
          const matches = words.every(word => {
            if (title.includes(word)) score += 10;
            else if (meta.includes(word)) score += 4;
            else {
              const pos = body.toLowerCase().indexOf(word);
              if (pos < 0) return false;
              if (offset < 0) offset = pos;
            }
            return true;
          });
          if (matches) {
            const snippet = offset < 0 ? item.summary : (offset > 18 ? "…" : "") + body.slice(Math.max(0,offset-18),offset+56);
            hits.push({item,score,snippet});
          }
        }
        hits.sort((a,b)=>b.score-a.score).forEach(hit=>row(hit.item,words,hit.snippet));
        status.textContent = (hits.length ? "找到 " + hits.length + " 项" : loading ? "搜索中…" : "没有匹配结果，试试更短的关键词。") +
          (failed ? " · 正文暂不可用" : loading && hits.length ? " · 正在搜索正文" : "");
      }
      results.scrollTop = 0;
      select(results.childElementCount ? 0 : -1);
    }

    searchLink.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      closeMenu();
      failed = false;
      dialog.showModal();
      filter();
      field.select();
    });
    field.addEventListener("input", filter);
    dialog.addEventListener("click", event => {
      if (event.target === dialog || event.target.closest("a,button")) dialog.close();
    });
    field.addEventListener("keydown", event => {
      if (event.isComposing) return;
      const rows = results.children;
      if (event.key === "Escape") {
        event.preventDefault();
        dialog.close();
      } else if (event.key === "Enter") {
        event.preventDefault();
        rows[current]?.click();
      } else if (rows.length && ["ArrowDown","ArrowUp"].includes(event.key)) {
        event.preventDefault();
        select((current + (event.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length);
      }
    });
    document.addEventListener("keydown", event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (document.querySelector(".intro[open]")) return;
        if (dialog.open) field.select();
        else searchLink.click();
      }
    });
  }
  if (location.hash === "#archive-search") document.querySelector("[data-archive-search]")?.focus();

  const archivePage = document.querySelector(".archive-page");
  if (archivePage) {
    const items = [...archivePage.querySelectorAll("[data-archive-item]")];
    const years = [...archivePage.querySelectorAll("[data-archive-year]")];
    const search = archivePage.querySelector("[data-archive-search]");
    const status = archivePage.querySelector("[data-archive-status]");
    const empty = archivePage.querySelector("[data-archive-empty]");
    const normalize = (value) => value.trim().toLocaleLowerCase("zh-CN");
    const book = archivePage.querySelector("[data-archive-book]");
    const jump = archivePage.querySelector("[data-month-jump]");
    jump.hidden = years.length < 2;
    jump.addEventListener("change", () => {
      const month = document.getElementById(jump.value);
      if (!month) return;
      month.focus({preventScroll:true});
      month.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
      jump.value = "";
    });
    const applyFilters = () => {
      const query = normalize(search?.value || "");
      let total = 0;
      items.forEach((item) => {
        const matches = (!book.value || item.dataset.book === book.value) &&
          query.split(/\s+/).every(word => normalize(item.dataset.archiveSearch || "").includes(word));
        item.hidden = !matches;
        if (matches) total += 1;
      });
      years.forEach((year) => {
        const count = year.querySelectorAll("[data-archive-item]:not([hidden])").length;
        year.hidden = count === 0;
        const option = jump.querySelector('[value="' + year.id + '"]');
        option.hidden = option.disabled = year.hidden;
        const label = year.querySelector("[data-archive-year-count]");
        if (label) label.textContent = `${count} 篇`;
      });
      if (status) status.textContent = `${total} 篇内容`;
      if (empty) empty.hidden = total !== 0;
    };
    applyFilters();
    book.addEventListener("change", applyFilters);
    archivePage.querySelector("[data-clear-archive]").addEventListener("click", () => {
      book.value = search.value = "";
      applyFilters();
      search.focus();
    });
    search?.addEventListener("input", applyFilters);
    search?.addEventListener("keydown", (event) => {
      if (event.key === "Escape") { search.value = ""; applyFilters(); }
    });
  }

  const chapters = document.querySelector(".notebook-chapters");
  function locateChapter() {
    const active = chapters?.querySelector('[aria-current="page"]');
    if (!active || !active.getClientRects().length) return;
    // Scroll the directory only, leaving the article's reading position intact.
    const panel = chapters.scrollHeight > chapters.clientHeight ? chapters : chapters.closest("#sidebar");
    if (!panel || panel.scrollHeight <= panel.clientHeight) return;
    const item = active.getBoundingClientRect();
    const box = panel.getBoundingClientRect();
    if (item.bottom > box.bottom || item.top < box.top) {
      panel.scrollTop += item.top - box.top - (box.height - item.height) / 2;
    }
  }
  if (chapters) {
    const toggle = document.createElement("button");
    toggle.className = "chapter-toggle";
    toggle.setAttribute("aria-controls", "chapter-list");
    toggle.type = "button";
    const showChapters = (open) => {
      chapters.closest(".profile-panel").classList.toggle("chapters-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      if (open) requestAnimationFrame(locateChapter);
      toggle.textContent = open ? "收起目录 −" : "章节目录 +";
    };
    showChapters(false);
    toggle.addEventListener("click", () => showChapters(toggle.getAttribute("aria-expanded") !== "true"));
    chapters.closest(".profile-panel").prepend(toggle);
  }
  const folds = [...document.querySelectorAll("[data-chapter-group] .chapter-fold")].map(button => {
    const list = document.getElementById(button.getAttribute("aria-controls"));
    const group = button.closest("[data-chapter-group]");
    const storageKey = "cecilia:group:" + list.querySelector("a").getAttribute("href");
    let expanded = Boolean(list.querySelector("[aria-current]"));
    group.classList.toggle("current-group", expanded);
    try { expanded ||= sessionStorage.getItem(storageKey) === "open"; } catch {}
    function sync(searching = false) {
      list.hidden = !searching && !expanded;
      button.hidden = false;
      button.disabled = searching;
      button.setAttribute("aria-expanded",String(!list.hidden));
    }
    button.onclick = () => {
      expanded = !expanded;
      try { sessionStorage.setItem(storageKey,expanded ? "open" : "closed"); } catch {}
      sync();
    };
    sync();
    return sync;
  });
  if (chapters) requestAnimationFrame(locateChapter);
  const chapterSearch = document.querySelector("[data-chapter-search]");
  if (chapterSearch) {
    const items = [...document.querySelectorAll("[data-chapter-item]")];
    const groups = [...document.querySelectorAll("[data-chapter-group]")];
    const empty = document.querySelector("[data-chapter-empty]");
    const filterChapters = () => {
      const query = chapterSearch.value.trim().toLocaleLowerCase();
      folds.forEach(sync=>sync(!!query));
      items.forEach((item) => {
        item.hidden = query !== "" && !item.textContent.toLocaleLowerCase().includes(query);
      });
      groups.forEach((group) => {
        const title = group.querySelector(".chapter-fold span,.chapter-group-title");
        const titleMatch = query !== "" && title && title.textContent.toLocaleLowerCase().includes(query);
        const overview = group.querySelector(".chapter-overview");
        if (overview) overview.hidden = !!query && !titleMatch;
        const children = [...group.querySelectorAll("[data-chapter-item]")];
        if (titleMatch) children.forEach((child) => { child.hidden = false; });
        group.hidden = query !== "" && !titleMatch && !children.some((child) => !child.hidden);
      });
      if (!query) requestAnimationFrame(locateChapter);
      if (empty) empty.hidden = items.some((item) => !item.hidden) || groups.some((group) => !group.hidden);
    };
    chapterSearch.addEventListener("input", filterChapters);
    chapterSearch.addEventListener("search", filterChapters);
    chapterSearch.addEventListener("keydown", (event) => {
      if (event.key === "Escape") { chapterSearch.value = ""; filterChapters(); }
    });
  }

  const cover = document.querySelector(".book-cover");
  const key = el => "cecilia:reading:"+el.dataset.book;
  if (cover) {
    const start = cover.querySelector(".start-book");
    try {
      const page = localStorage.getItem(key(cover));
      const row = [...document.querySelectorAll("[data-chapter-item] a")].find(a=>a.getAttribute("href")===page);
      if (start && row && page!==cover.dataset.book && page.startsWith(cover.dataset.scope)) {
        start.href = row.href+"#resume";
        start.title = row.lastElementChild.textContent;
        start.querySelector("span").textContent = "继续阅读";
      }
    } catch { /* Storage is optional. */ }
  }
  const article = document.querySelector(".stellar-article-shell");
  if (!article) return;
  const note = article.querySelector("[data-page]");
  if (note) {
    const positionKey = key(note)+":"+note.dataset.page;
    if (location.hash==="#resume") {
      try {
        const progress = Math.min(1,Math.max(0,Number(localStorage.getItem(positionKey))||0));
        if (progress) {
          const restore = () => window.scrollTo(0,progress*(document.documentElement.scrollHeight-innerHeight));
          if (document.readyState==="complete") restore();
          else window.addEventListener("load",restore,{once:true});
        }
      } catch { /* Fall back to the beginning. */ }
      history.replaceState(history.state,"",location.pathname+location.search);
    }
    const save = () => {
      try {
        localStorage.setItem(key(note),note.dataset.page);
        localStorage.setItem(positionKey,String(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)));
      } catch { /* Reading works without storage. */ }
    };
    window.addEventListener("pagehide",save);
    document.addEventListener("visibilitychange",()=>{if(document.hidden)save()});
  }
  const progress = document.createElement("div");
  progress.className = "reading-progress";
  progress.setAttribute("role", "progressbar");
  progress.setAttribute("aria-label", "文章阅读进度");
  progress.setAttribute("aria-valuemin", "0");
  progress.setAttribute("aria-valuemax", "100");
  document.querySelector("#content").append(progress);
  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const value = scrollable > 0 ? Math.min(100, Math.max(0, window.scrollY / scrollable * 100)) : 0;
    const output = article.querySelector(".toc-position");
    if (output) output.textContent = Math.round(value)+"%";
    progress.style.setProperty("--reading-progress", `${value}%`);
    progress.setAttribute("aria-valuenow", String(Math.round(value)));
  };
  updateProgress();
  new ResizeObserver(updateProgress).observe(article);
  let progressFrame = false;
  window.addEventListener("scroll", () => {
    if (progressFrame) return;
    progressFrame = true;
    requestAnimationFrame(() => { updateProgress(); progressFrame = false; });
  }, { passive: true });
  window.addEventListener("resize", updateProgress);
})();
