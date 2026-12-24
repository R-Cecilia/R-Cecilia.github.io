"""Exercise course layouts with isolated content. Never publish these fixtures."""
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import shutil
import subprocess
import sys

SITE = Path(__file__).resolve().parents[1]


def fixture(content):
    shutil.copytree(SITE / "content", content, ignore=shutil.ignore_patterns("courses"))
    courses = content / "courses"
    courses.mkdir()
    shutil.copyfile(SITE / "content/courses/_index.md", courses / "_index.md")

    def page(path, title, extra="", weight=1):
        file = courses / path
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(f"""---
title: {title}
weight: {weight}
date: 2025-01-01
{extra}
---
## 学习目标

{title} · 验证课程全文检索。
""", encoding="utf-8")

    for i, (slug, title, state, summary) in enumerate([
        ("agent", "深度学习入门", "learning", "从线性回归到神经网络"),
        ("git", "Git 版本控制", "paused", "分支管理与团队协作"),
        ("python", "Python 程序设计", "completed", "语言基础与编程实践"),
    ], 1):
        page(f"{slug}/_index.md", title,
             f"topics: [python, python, missing]\ncourse_status: {state}\nsummary_short: {summary}\nnotebook_icon: /images/notebooks/firefly-{slug}.svg", i)
    page("agent/overview.md", "课程概览")
    page("agent/theory/_index.md", "理论课程")
    page("agent/theory/regression.md", "线性回归")
    page("agent/labs/_index.md", "实验课程", weight=2)
    page("agent/labs/practice.md", "回归实验", "topics: [git, git]")
    page("git/intro.md", "版本控制入门")
    page("git/draft.md", "隐藏课程草稿", "draft: true\ntopics: [git]")
    page("python/labs/_index.md", "上机实验")
    page("python/labs/intro.md", "基础语法")


def check(work):
    content = work / "content"
    fixture(content)
    output = work / "public"
    hugo = SITE / "hugo.exe"
    subprocess.run([str(hugo) if hugo.exists() else "hugo", "--noBuildLock",
                    "--contentDir", str(content), "--destination", str(output),
                    "--cacheDir", str(work / "cache")], cwd=SITE, check=True)
    subprocess.run([sys.executable, str(SITE / "scripts/check_site.py"), str(output)], check=True)

    def html(path):
        return (output / path / "index.html").read_text(encoding="utf-8")

    for path in ("", "notes"):
        library = html(path)
        for state in ("learning", "paused", "completed"):
            assert f'data-s="{state}"' in library
        assert "/courses/git/" in library and "/notes/git/" in library
    assert "课程概览" in html("courses/agent")
    assert "实验课程" in html("courses/agent/theory/regression")
    assert "/courses/agent/overview/" in html("courses/agent/labs/practice").split('class="reading-nav')[1]
    assert "版本控制入门" in html("archives")
    assert not (output / "courses/git/draft").exists()
    graph = next(output.rglob("knowledge-data*.js")).read_text(encoding="utf-8")
    nodes = json.loads(graph.split("=",1)[1].strip().rstrip(";"))["nodes"]
    by_id = {node["id"]:node for node in nodes}
    assert len(nodes) == len(by_id)
    assert by_id["/courses/agent/"]["section"] == "courses"
    assert by_id["/notes/agent/"]["section"] == "notes"
    assert by_id["/courses/agent/"]["count"] == 3
    assert "/courses/git/draft/" not in by_id
    def related(path):
        return html(path).split('class="related-notes"', 1)[1].split("</nav>", 1)[0]
    assert related("courses/agent").count('href="/notes/python/"') == 1
    assert related("courses/agent/labs/practice").count('href="/notes/git/"') == 1
    assert "missing" not in related("courses/agent")
    assert related("notes/python").count('href="/courses/agent/"') == 1
    assert "/courses/agent/labs/" not in related("notes/python")
    assert related("notes/git").count('href="/courses/agent/labs/practice/"') == 1
    assert "隐藏课程草稿" not in html("notes/git")
    assert 'class="related-notes"' not in html("courses/agent/overview")


if __name__ == "__main__":
    with TemporaryDirectory() as tmp:
        check(Path(tmp))
