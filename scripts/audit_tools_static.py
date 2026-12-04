#!/usr/bin/env python3
"""Static risk inventory for every standalone HTML tool in the TRTT catalogue.

This is a triage scanner, not a full security audit or runtime test.
"""
from html.parser import HTMLParser
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "TOOLS-CATALOG.md"
LINK_RE = re.compile(r"\[([^\]]+)\]\(([^)]+\.html)\)")
HARD_PATTERNS = {
    "dynamic-eval": re.compile(r"\beval\s*\(", re.I),
    "Function-constructor": re.compile(r"\bnew\s+Function\s*\(", re.I),
    "document-write": re.compile(r"\bdocument\.write(?:ln)?\s*\(", re.I),
    "javascript-url": re.compile(r"href\s*=\s*['\"]\s*javascript:", re.I),
}
REVIEW_PATTERNS = {
    "DOM-innerHTML": re.compile(r"\.(?:innerHTML|outerHTML)\s*=", re.I),
    "browser-storage": re.compile(r"\b(?:localStorage|sessionStorage|indexedDB)\b", re.I),
    "network-fetch": re.compile(r"\bfetch\s*\(", re.I),
    "XMLHttpRequest": re.compile(r"\bXMLHttpRequest\b", re.I),
    "WebSocket": re.compile(r"\bWebSocket\b", re.I),
    "sendBeacon": re.compile(r"\bsendBeacon\s*\(", re.I),
    "clipboard": re.compile(r"navigator\.clipboard", re.I),
    "geolocation": re.compile(r"navigator\.geolocation", re.I),
}

class MarkupAudit(HTMLParser):
    def __init__(self):
        super().__init__()
        self.external_scripts = []
        self.external_forms = []
        self.external_frames = []
        self.inline_handlers = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "script" and attrs.get("src", "").startswith(("http://", "https://", "//")):
            self.external_scripts.append(attrs["src"])
        if tag == "form" and attrs.get("action", "").startswith(("http://", "https://", "//")):
            self.external_forms.append(attrs["action"])
        if tag == "iframe" and attrs.get("src", "").startswith(("http://", "https://", "//")):
            self.external_frames.append(attrs["src"])
        for name in attrs:
            if name.lower().startswith("on"):
                self.inline_handlers.append(name.lower())

catalog = CATALOG.read_text(encoding="utf-8")
entries = LINK_RE.findall(catalog)
paths = [path for _, path in entries]
if len(paths) != 29 or len(set(paths)) != 29:
    raise SystemExit(f"FAIL: expected 29 unique catalogue pages, found {len(paths)} entries / {len(set(paths))} unique")

hard_total = 0
review_total = 0
for path in paths:
    if path.startswith("/") or ".." in Path(path).parts:
        raise SystemExit(f"FAIL: unsafe catalogue path: {path}")
    file_path = ROOT / path
    if not file_path.is_file():
        raise SystemExit(f"FAIL: catalogue page missing: {path}")
    source = file_path.read_text(encoding="utf-8", errors="replace")
    markup = MarkupAudit()
    markup.feed(source)
    hard = [name for name, pattern in HARD_PATTERNS.items() if pattern.search(source)]
    review = [name for name, pattern in REVIEW_PATTERNS.items() if pattern.search(source)]
    review.extend(["external-script"] * len(markup.external_scripts))
    review.extend(["external-form-action"] * len(markup.external_forms))
    review.extend(["external-iframe"] * len(markup.external_frames))
    review.extend(["inline-event-handler"] * len(markup.inline_handlers))
    if hard:
        hard_total += len(hard)
        print(f"BLOCK {path}: {', '.join(hard)}")
    if review:
        review_total += len(review)
        print(f"REVIEW {path}: {', '.join(sorted(set(review)))}")
if hard_total:
    raise SystemExit(f"FAIL: {hard_total} hard-coded unsafe pattern(s) found across {len(paths)} pages")
print(f"PASS: all {len(paths)} catalogue pages exist; no eval/Function/document.write/javascript-URL hard blockers found.")
print(f"REVIEW REQUIRED: {review_total} static risk flags require human/source review; this is not a security certification.")
