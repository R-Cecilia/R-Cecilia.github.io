// Split articles use approximate boundaries measured in the original Markdown.
(() => {
  try {
    const prefix = "cecilia:reading:";
    const oldBook = "/notes/数据结构与算法设计/";
    const oldKey = prefix + encodeURI(oldBook);
    const last = decodeURI(localStorage.getItem(oldKey) || "");
    if (!last.startsWith(oldBook)) return;
    const routes = {{ . | jsonify | safeJS }};
    for (const [slug, parts] of Object.entries(routes)) {
      const oldPage = oldBook + slug;
      const saved = localStorage.getItem(oldKey + ":" + encodeURI(oldPage));
      if (saved === null && oldPage !== last) continue;
      const ratio = Math.max(0, Math.min(1, Number(saved) || 0));
      const i = parts.reduce((index, [start], j) => start <= ratio ? j : index, 0);
      const [start, path] = parts[i];
      const end = parts[i+1]?.[0] ?? 1;
      const book = prefix + "/notes/" + path.split("/")[0] + "/";
      const page = "/notes/" + path + "/";
      if (oldPage === last && !localStorage.getItem(book)) localStorage.setItem(book, page);
      const key = book + ":" + page;
      if (saved !== null && localStorage.getItem(key) === null) {
        localStorage.setItem(key, String((ratio-start)/(end-start)));
      }
    }
    localStorage.removeItem(oldKey);
  } catch { /* Storage may be disabled. */ }
})();
