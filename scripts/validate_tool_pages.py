#!/usr/bin/env python3
"""Check JavaScript syntax in inline scripts across the 29 catalogue pages."""
from html.parser import HTMLParser
from pathlib import Path
import subprocess
import tempfile
import re

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "TOOLS-CATALOG.md"
LINK_RE = re.compile(r"\[[^\]]+\]\(([^)]+\.html)\)")

class ScriptCollector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.scripts = []
        self.current = None
        self.current_type = ""
    def handle_starttag(self, tag, attrs):
        if tag == "script":
            attrs = dict(attrs)
            if attrs.get("src"):
                self.current = None
                return
            self.current_type = attrs.get("type", "text/javascript").lower()
            self.current = [] if self.current_type in ("", "text/javascript", "application/javascript", "module") else None
    def handle_data(self, data):
        if self.current is not None:
            self.current.append(data)
    def handle_endtag(self, tag):
        if tag == "script" and self.current is not None:
            self.scripts.append("".join(self.current))
            self.current = None

paths = LINK_RE.findall(CATALOG.read_text(encoding="utf-8"))
if len(paths) != 29 or len(set(paths)) != 29:
    raise SystemExit(f"FAIL: expected 29 unique tool pages; found {len(paths)}")
failures = []
checked = 0
for relative in paths:
    page = ROOT / relative
    if not page.is_file():
        failures.append(f"{relative}: file missing")
        continue
    parser = ScriptCollector()
    parser.feed(page.read_text(encoding="utf-8", errors="replace"))
    for number, script in enumerate(parser.scripts, start=1):
        checked += 1
        with tempfile.NamedTemporaryFile("w", suffix=".js", encoding="utf-8", delete=False) as handle:
            handle.write(script)
            temp_path = handle.name
        result = subprocess.run(["node", "--check", temp_path], capture_output=True, text=True)
        Path(temp_path).unlink(missing_ok=True)
        if result.returncode:
            failures.append(f"{relative} inline script {number}: {result.stderr.strip()}")
if failures:
    for failure in failures:
        print("FAIL:", failure)
    raise SystemExit(f"FAIL: {len(failures)} inline script/file issue(s); {checked} scripts checked")
print(f"PASS: {len(paths)} tool pages found; {checked} inline JavaScript blocks passed Node syntax checks.")
