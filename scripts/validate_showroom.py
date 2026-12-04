#!/usr/bin/env python3
"""Validate the TRTT Voyage 30-tool showroom against its catalogue."""
from html.parser import HTMLParser
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "TOOLS-CATALOG.md"
PAGE = ROOT / "index.html"
PALETTE = ("#11152D", "#E98BAF", "#B77991", "#D6A542", "#FFFFFF", "#67E8F9", "#FFD700")

class Audit(HTMLParser):
    def __init__(self):
        super().__init__()
        self.cards = 0
        self.card_depth = 0
        self.links = []
        self.external_scripts = []
        self.has_search = False
        self.has_live_count = False
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = attrs.get("class", "").split()
        if tag == "article" and "tool-card" in classes:
            self.cards += 1
            self.card_depth += 1
        if tag == "a" and self.card_depth > 0:
            href = attrs.get("href", "")
            if href.endswith(".html") and not href.startswith(("http://", "https://", "/")):
                self.links.append(href)
        if tag == "script" and attrs.get("src", "").startswith(("http://", "https://")):
            self.external_scripts.append(attrs["src"])
        if tag == "input" and attrs.get("type") == "search":
            self.has_search = True
        if attrs.get("aria-live") == "polite":
            self.has_live_count = True
    def handle_endtag(self, tag):
        if tag == "article" and self.card_depth > 0:
            self.card_depth -= 1

catalog = CATALOG.read_text(encoding="utf-8")
page = PAGE.read_text(encoding="utf-8")
expected = set(re.findall(r"\]\(([^)]+\.html)\)", catalog))
parser = Audit()
parser.feed(page)
actual = set(parser.links)
if len(expected) != 30:
    raise SystemExit(f"FAIL: catalogue contains {len(expected)} tool links, expected 30")
if parser.cards != 30:
    raise SystemExit(f"FAIL: showroom contains {parser.cards} tool cards, expected 30")
if actual != expected:
    raise SystemExit(f"FAIL: showroom links differ from catalogue; missing={sorted(expected-actual)}, extra={sorted(actual-expected)}")
missing_files = sorted(path for path in expected if not (ROOT / path).is_file())
if missing_files:
    raise SystemExit(f"FAIL: linked tool pages missing: {missing_files}")
for color in PALETTE:
    if color.lower() not in page.lower():
        raise SystemExit(f"FAIL: approved brand color missing: {color}")
if not parser.has_search or not parser.has_live_count:
    raise SystemExit("FAIL: accessible search/filter result announcement missing")
if parser.external_scripts:
    raise SystemExit(f"FAIL: external scripts are not allowed: {parser.external_scripts}")
for stale in ("Live • Tool 01", "Next in Forge", "2008 Legacy Chronometer", "Forged by Taher Md. Abu × Gemini"):
    if stale.lower() in page.lower():
        raise SystemExit(f"FAIL: stale or unsupported showroom claim remains: {stale}")
print("PASS: 30 catalogue links, 30 cards, local pages, approved palette, accessible search, and no external scripts.")
