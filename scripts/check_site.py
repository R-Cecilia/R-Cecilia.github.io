#!/usr/bin/env python3
"""Check a built site's local links, assets, and notebook tree navigation."""

from __future__ import annotations

import argparse
from collections import deque
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import unquote, urljoin, urlsplit

# Routes that no longer exist after the three-level notebook refactor.
LEGACY_PREFIXES = ("docs/", "categories/", "tags/", "post/")


class Page(HTMLParser):
    def __init__(self, text: str) -> None:
        super().__init__()
        self.refs: list[str] = []
        self.ids: set[str] = set()
        self.duplicates: set[str] = set()
        self.redirect = None
        self.mains = 0
        self.breadcrumb: list[str] = []
        self.sidebar: list[str] = []
        self.books: list[str] = []
        self.active: list[str] = []
        self.reader = False
        self._breadcrumb = False
        self._sidebar = False
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "meta" and attrs.get("http-equiv") == "refresh":
            self.redirect = attrs.get("content", "").partition("url=")[2]
        if tag == "main":
            self.mains += 1
        if name := attrs.get("id"):
            if name in self.ids:
                self.duplicates.add(name)
            self.ids.add(name)
        if tag in ("img", "source") and attrs.get("srcset"):
            for item in attrs["srcset"].split(","):
                if item.strip():
                    self.refs.append(item.split()[0])
        classes = attrs.get("class", "").split()
        if "notebook-reader" in classes:
            self.reader = True
        if tag == "nav":
            if "notebook-breadcrumb" in classes:
                self._breadcrumb = True
            if "notebook-chapters" in classes:
                self._sidebar = True
        for attribute in ("src", "href", "poster", "data-index"):
            value = attrs.get(attribute)
            if value:
                self.refs.append(value)
        if tag == "a":
            href = attrs.get("href")
            if href:
                if "notebook-link" in classes:
                    self.books.append(href)
                if self._breadcrumb:
                    self.breadcrumb.append(href)
                if self._sidebar:
                    self.sidebar.append(href)
                    if attrs.get("aria-current") == "page":
                        self.active.append(href)

    def handle_endtag(self, tag):
        if tag == "nav":
            self._breadcrumb = False
            self._sidebar = False


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, help="Hugo build output directory")
    parser.add_argument("--base-url", default="https://r-cecilia.github.io/")
    args = parser.parse_args()
    root = args.directory.resolve()
    base = args.base_url.rstrip("/") + "/"
    origin = urlsplit(base)
    base_path = unquote(origin.path)
    errors: set[str] = set()
    pages: dict[Path, list[Path]] = {}
    articles = 0
    article_files: set[Path] = set()
    directories: dict[Path, set[Path | None]] = {}
    indexes: set[Path] = set()
    body_indexes: set[Path] = set()

    def target(source: Path, reference: str) -> Path | None:
        source_url = urljoin(base, source.relative_to(root).as_posix())
        url = urlsplit(urljoin(source_url, reference))
        if url.scheme not in ("http", "https") or url.netloc != origin.netloc:
            return None
        path = unquote(url.path)
        if not path.startswith(base_path):
            errors.add(f"{source.relative_to(root)}: outside base URL: {reference}")
            return None
        relative = path[len(base_path):]
        if any(relative.startswith(prefix) or relative == prefix.rstrip("/") for prefix in LEGACY_PREFIXES):
            errors.add(f"{source.relative_to(root)}: legacy route still linked: {reference}")
        local = (root / relative).resolve()
        if not local.is_relative_to(root):
            errors.add(f"{source.relative_to(root)}: outside output directory: {reference}")
            return None
        if local.is_dir():
            local /= "index.html"
        if not local.is_file():
            errors.add(f"{source.relative_to(root)}: missing target: {reference}")
            return None
        return local

    redirects = {}
    for found in sorted(root.rglob("*.html")):
        file = found.resolve()
        page = Page(file.read_text(encoding="utf-8"))
        if page.redirect is not None and not page.mains:
            redirects[file] = target(file, page.redirect)
            continue
        if page.mains != 1:
            errors.add(f"{file.relative_to(root)}: expected one main landmark")
        for duplicate in page.duplicates:
            errors.add(f"{file.relative_to(root)}: duplicate id {duplicate}")
        if file == root / "index.html":
            # Include SVG <use> references as well as chapter and return links.
            anchors = {"hero", "notebooks", "recent"}
            anchors.update(unquote(ref[1:]) for ref in page.refs if ref.startswith("#") and len(ref) > 1)
            for missing in sorted(anchors - page.ids):
                errors.add(f"index.html: missing anchor #{missing}")
        links: list[Path] = []
        for ref in page.refs:
            resolved = target(file, ref)
            if resolved is not None and resolved.suffix == ".html":
                links.append(resolved)
            if resolved and resolved.name.startswith("note-index.") and resolved.suffix == ".js":
                indexes.add(resolved)
            if resolved and resolved.name.startswith("notes.") and resolved.suffix == ".json":
                body_indexes.add(resolved)
        pages[file] = links

        for ref in page.books:
            book = target(file, ref)
            if book and len(book.relative_to(root).parts) != 3:
                errors.add(f"{file.relative_to(root)}: expected a top-level notebook, got {ref}")

        if page.reader:
            directories[file] = {target(file, ref) for ref in page.sidebar}
            articles += 1
            article_files.add(file)
            if len(page.active) != 1:
                errors.add(f"{file.relative_to(root)}: expected one active tree item, found {len(page.active)}")
            elif target(file, page.active[0]) != file:
                errors.add(f"{file.relative_to(root)}: active tree item points to another page")
            if len(page.breadcrumb) < 2:
                errors.add(f"{file.relative_to(root)}: breadcrumb is missing its home or notebook link")
            elif target(file, page.breadcrumb[0]) != (root / "index.html").resolve():
                errors.add(f"{file.relative_to(root)}: breadcrumb does not start at the home page")

    by_book: dict[Path, set[Path]] = {}
    for article in article_files:
        section, book = article.relative_to(root).parts[:2]
        by_book.setdefault(root / section / book, set()).add(article)
    for siblings in by_book.values():
        for article in siblings:
            if directories[article] & article_files != siblings:
                errors.add(f"{article.relative_to(root)}: sidebar must contain every article in its notebook")

    if len(indexes) != 1:
        errors.add(f"expected a single shared search index, got {len(indexes)}")
    for index in indexes:
        try:
            payload = index.read_text(encoding="utf-8").split("=", 1)[1].strip().rstrip(";")
            entries = json.loads(payload)
            paths = [target(root / "index.html", row["url"]) for row in entries]
            indexed = {path for row, path in zip(entries, paths) if row["kind"] == "笔记"}
            if len(paths) != len(set(paths)) or indexed != article_files:
                errors.add("search index does not match notebook articles")
            if any(row["kind"] not in ("笔记", "笔记本", "课程") for row in entries):
                errors.add("unknown search entry type")
        except (IndexError, ValueError, KeyError, TypeError) as exc:
            errors.add(f"invalid search index: {exc}")

    if len(body_indexes) != 1:
        errors.add(f"expected one full-text index, got {len(body_indexes)}")
    for index in body_indexes:
        try:
            bodies = json.loads(index.read_text(encoding="utf-8"))
            if not isinstance(bodies, dict) or {target(root / "index.html", url) for url in bodies} != article_files:
                errors.add("full-text index does not match notebook articles")
        except (IndexError, ValueError, KeyError, TypeError) as exc:
            errors.add(f"invalid search index: {exc}")

    knowledge = root / "knowledge" / "index.html"
    if knowledge.is_file():
        text = knowledge.read_text(encoding="utf-8")
        match = re.search(r'<script[^>]*\bsrc=["\']?([^"\'\s>]*knowledge-data[^"\'\s>]*)', text)
        payload = None
        if not match:
            errors.add("knowledge/index.html: missing knowledge-data script")
        else:
            reference = unquote(match.group(1))
            if reference.startswith(base_path):
                reference = reference[len(base_path):]
            data_file = (root / reference.lstrip("/")).resolve()
            if not data_file.is_file():
                errors.add("knowledge: knowledge-data script not found in output")
            else:
                inner = re.search(r"window\.__KNOWLEDGE__\s*=\s*(\{.*\})\s*;?\s*$", data_file.read_text(encoding="utf-8"), re.S)
                if not inner:
                    errors.add("knowledge: cannot parse knowledge-data payload")
                else:
                    try:
                        payload = json.loads(inner.group(1))
                    except json.JSONDecodeError as exc:
                        errors.add(f"knowledge: invalid knowledge-data ({exc})")
        if payload:
            nodes = {node["id"] for node in payload.get("nodes", [])}
            for node in payload.get("nodes", []):
                if node.get("url"):
                    target(knowledge, node["url"])
            seen = set()
            for link in payload.get("links", []):
                source = link.get("source")
                sink = link.get("target")
                if source not in nodes or sink not in nodes:
                    errors.add(f"knowledge: dangling relation {source} -> {sink}")
                if source == sink:
                    errors.add(f"knowledge: self relation {source}")
                key = tuple(sorted((source, sink)))
                if key in seen:
                    errors.add(f"knowledge: duplicate relation {source} <-> {sink}")
                seen.add(key)

    for file in root.rglob("*.css"):
        for ref in re.findall(r"url\(\s*[\"']?([^\"')]+)", file.read_text(encoding="utf-8")):
            reference = ref.strip()
            if not reference or reference.startswith(("#", "%23", "data:")):
                continue
            target(file, reference)

    for alias, destination in redirects.items():
        if destination not in pages:
            errors.add(f"{alias.relative_to(root)}: redirect must lead to a local content page")

    home = (root / "index.html").resolve()
    if not home.is_file():
        errors.add("No index.html found; build the site first.")
    else:
        seen = {home}
        queue = deque([home])
        while queue:
            current = queue.popleft()
            for link in pages.get(current, []):
                if link not in seen:
                    seen.add(link)
                    queue.append(link)
        for file in sorted(pages):
            if file not in seen and file.name != "404.html":
                errors.add(f"{file.relative_to(root)}: unreachable from the home page")

    if errors:
        print("\n".join(sorted(errors)))
        return 1
    print(
        f"Validated {len(pages)} HTML pages, {len(redirects)} redirects, local asset references, "
        f"{articles} notebook articles and their tree navigation."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
