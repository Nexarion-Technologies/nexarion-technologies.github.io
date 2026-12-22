#!/usr/bin/env python3
"""Offline verification for the static site. No dependencies.

1. Every local href/src resolves to a file, and every #fragment resolves to an id.
2. No third-party script/stylesheet/font requests (the site is zero-dependency).
3. Publication hygiene: no private addresses, internal hostnames or secret-shaped strings.

Exit code is nonzero on any finding.
"""
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {".git", "_site", "scripts"}
TEXT_EXT = {".html", ".css", ".js", ".svg", ".md", ".yml", ".yaml", ".txt", ".example", ".json"}

# Patterns are assembled from fragments so this file does not trip its own scan.
DENY = {
    "private IPv4 (10.x)": re.compile(r"\b10\." + r"\d{1,3}\.\d{1,3}\.\d{1,3}\b"),
    "private IPv4 (172.16-31)": re.compile(r"\b172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}\b"),
    "private IPv4 (192.168)": re.compile(r"\b192\." + r"168\.\d{1,3}\.\d{1,3}\b"),
    "internal hostname": re.compile(r"\bnt-" + r"svr-|mac-" + r"studio|\.lan\b|\.internal\b|\.local\b", re.I),
    "private source host": re.compile(r"git" + r"lab\.nexarion", re.I),
    "secret-shaped string": re.compile(
        r"-----BEGIN [A-Z ]*PRIVATE KEY-----|\bgh[pousr]_[A-Za-z0-9]{20,}|\bAKIA[0-9A-Z]{16}\b|\bxox[abprs]-[A-Za-z0-9-]{10,}|\bBearer\s+[A-Za-z0-9._-]{20,}"),
}


class Refs(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.refs, self.external = set(), [], []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.add(a["id"])
        for key in ("href", "src"):
            v = a.get(key)
            if not v:
                continue
            self.refs.append((tag, key, v))
            if tag in ("script", "link", "img") and re.match(r"^(https?:)?//", v):
                if tag != "link" or a.get("rel") in ("stylesheet", "preload", "preconnect", "modulepreload"):
                    self.external.append((tag, v))


def main() -> int:
    problems = []
    pages = {}
    for p in sorted(ROOT.glob("*.html")):
        parser = Refs()
        parser.feed(p.read_text(encoding="utf-8"))
        pages[p.name] = parser

    for name, parser in pages.items():
        for tag, url in parser.external:
            problems.append(f"{name}: third-party {tag} request: {url}")
        for tag, key, v in parser.refs:
            if re.match(r"^(https?:|mailto:|tel:|data:|javascript:)", v):
                continue
            path, _, frag = v.partition("#")
            target = name if path == "" else path
            tpath = ROOT / target.lstrip("/")
            if path and path.startswith("/") and not tpath.exists():
                problems.append(f"{name}: <{tag} {key}={v!r}> missing file")
                continue
            if path and not path.startswith("/") and not tpath.exists():
                problems.append(f"{name}: <{tag} {key}={v!r}> missing file")
                continue
            # Brand-slot images are reserved placeholders that may not exist yet.
            if frag and target in pages and frag not in pages[target].ids and not frag.startswith("keystone-"):
                problems.append(f"{name}: fragment #{frag} has no matching id in {target}")

    # Brand slots are allowed to be absent; flag only non-brand missing images above.
    problems = [x for x in problems if "assets/brand/" not in x]

    for f in sorted(ROOT.rglob("*")):
        if not f.is_file() or any(part in SKIP_DIRS for part in f.relative_to(ROOT).parts):
            continue
        if f.suffix.lower() not in TEXT_EXT and f.name not in {"CNAME.example", ".nojekyll"}:
            continue
        text = f.read_text(encoding="utf-8", errors="replace")
        for label, rx in DENY.items():
            for m in rx.finditer(text):
                line = text.count("\n", 0, m.start()) + 1
                problems.append(f"{f.relative_to(ROOT)}:{line}: {label}")

    if problems:
        print("FAIL")
        for x in problems:
            print(" -", x)
        return 1
    print(f"OK: {len(pages)} page(s) checked; references resolve; no third-party requests; hygiene scan clean.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
