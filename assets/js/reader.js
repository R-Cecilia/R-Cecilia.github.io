// Reading enhancements load only on article and notebook pages.
(() => {
  const article = document.querySelector(".article-entry");
  if (!article) return;

  const focusToggle = document.querySelector(".focus-toggle");
  if (focusToggle) {
    focusToggle.hidden = false;
    const setFocus = (active) => {
      document.body.classList.toggle("focus-reading", active);
      focusToggle.setAttribute("aria-pressed", String(active));
      focusToggle.textContent = active ? "退出专注" : "专注阅读";
    };
    focusToggle.addEventListener("click", () => setFocus(!document.body.classList.contains("focus-reading")));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && document.body.classList.contains("focus-reading")) {
        setFocus(false);
        focusToggle.focus({preventScroll:true});
      }
    });
  }

  article.querySelectorAll("table").forEach((table) => {
    if (table.closest(".highlight, .table-wrapper")) return;
    const wrapper = document.createElement("div");
    wrapper.className = "table-wrapper";
    wrapper.tabIndex = 0;
    table.before(wrapper);
    wrapper.append(table);
  });

  article.querySelectorAll("img").forEach((image) => {
    if (image.closest("a") || image.classList.contains("no-lightbox")) return;
    const link = document.createElement("a");
    link.href = image.src;
    if (!image.alt) link.setAttribute("aria-label", "查看原图 " + image.src.split("/").pop());
    link.target = "_blank";
    link.rel = "noopener";
    link.className = "article-gallery-item";
    const dimensions = () => {
      link.dataset.pswpWidth = image.getAttribute("width") || image.naturalWidth || image.width;
      link.dataset.pswpHeight = image.getAttribute("height") || image.naturalHeight || image.height;
    };
    dimensions();
    image.addEventListener("load", dimensions, {once: true});
    image.before(link);
    link.append(image);
  });

  article.querySelectorAll(".highlight").forEach((block) => {
    const code = block.querySelector("tr td:last-of-type code") || block.querySelector("code");
    if (!code) return;
    const toolbar = document.createElement("div");
    toolbar.className = "code-figcaption";
    const icon = path => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
    const duplicate = icon("M9 9h11v12H9zM5 15H3V3h11v2");
    toolbar.innerHTML = '<div class="code-lang">'+icon("M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16")+'</div><div class="code-right-wrap"><output></output><button type="button" class="code-copy" aria-label="复制代码" title="复制代码">'+duplicate+'</button><button type="button" class="code-expand" aria-label="折叠代码" aria-expanded="true" title="折叠代码">'+icon("M5 9l7 7 7-7")+'</button></div>';
    const lang = code.dataset.lang || "text";
    toolbar.querySelector(".code-lang").append(({py:"Python",js:"JavaScript",sh:"Shell",python:"Python"})[lang] || lang.toUpperCase());
    const result = toolbar.querySelector("output");
    let timer;
    block.prepend(toolbar);
    const expand = toolbar.querySelector(".code-expand");
    expand.addEventListener("click", () => {
      const closed = block.classList.toggle("code-closed");
      expand.setAttribute("aria-expanded", String(!closed));
      expand.setAttribute("aria-label", closed ? "展开代码" : "折叠代码");
      expand.title = closed ? "展开代码" : "折叠代码";
    });
    const copy = toolbar.querySelector(".code-copy");
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        copy.innerHTML = icon("M4 12l5 5L20 6"); result.textContent = "已复制";
        copy.setAttribute("aria-label", "复制成功");
      } catch {
        result.textContent = "请手动复制";
        copy.setAttribute("aria-label", "复制失败，请手动选择代码");
      }
      copy.title = copy.getAttribute("aria-label");
      clearTimeout(timer);
      timer = setTimeout(() => { result.textContent = ""; copy.innerHTML = duplicate; copy.setAttribute("aria-label", "复制代码"); copy.title = "复制代码"; }, 1800);
    });
  });

  article.querySelectorAll(".tabs").forEach((tabs) => {
    tabs.querySelectorAll(".nav-tabs li.tab a").forEach((link) => link.addEventListener("click", (event) => {
      const id = (link.getAttribute("class") || "").slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      tabs.querySelectorAll(".tab-pane, li.tab").forEach((pane) => pane.classList.remove("active"));
      target.classList.add("active");
      link.parentElement.classList.add("active");
    }));
  });

  const toc = document.querySelector(".orbit-toc");
  const inline = document.querySelector(".inline-contents");
  const navigation = toc?.querySelector("nav");
  if (inline && navigation) {
    const tablet = matchMedia("(min-width:768px) and (max-width:1199px)");
    const placeToc = () => (tablet.matches ? inline : toc).append(navigation);
    tablet.addEventListener("change", placeToc);
    placeToc();
  }
  const links = [...document.querySelectorAll(".sidebar-toc-wrapper a, .orbit-toc a, .inline-contents a")];
  const headings = [...article.querySelectorAll("h1[id],h2[id],h3[id],h4[id],h5[id],h6[id]")];
  if (links.length && headings.length) {
    const activate = (id) => links.forEach((link) => {
      let target;
      try { target = decodeURIComponent(link.hash.slice(1)); } catch { return; }
      const active = target === id;
      link.closest("li")?.classList.toggle("current", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    let previous, frame;
    function syncHeading() {
      frame = 0;
      let current = headings[0];
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top>115) break;
        current = heading;
      }
      if (scrollY+innerHeight>=document.documentElement.scrollHeight-2) current=headings.at(-1);
      if (current===previous) return;
      previous=current;
      activate(current.id);
      const item=toc?.querySelector("a[aria-current]");
      if (item && toc.clientHeight) {
        const rect=item.getBoundingClientRect(), area=toc.getBoundingClientRect();
        if(rect.top<area.top||rect.bottom>area.bottom) toc.scrollTop+=rect.top-area.top-60;
      }
    }
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(syncHeading)};
    window.addEventListener("scroll",schedule,{passive:true});
    new ResizeObserver(schedule).observe(article);
    schedule();
  }
})();
