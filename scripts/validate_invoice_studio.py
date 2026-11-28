#!/usr/bin/env python3
"""Static validation for the TRTT Voyage Invoice Studio page."""
from html.parser import HTMLParser
from pathlib import Path
import re, subprocess, tempfile
ROOT=Path(__file__).resolve().parents[1]
PAGE=ROOT/"invoice-studio.html"
class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids=[]; self.scripts=[]; self.in_script=False; self.current=[]
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        if "id" in attrs:self.ids.append(attrs["id"])
        if tag=="script":
            if "src" in attrs: raise ValueError("External scripts are not allowed")
            self.in_script=True; self.current=[]
        for key in attrs:
            if key.lower().startswith("on"): raise ValueError("Inline event handlers are not allowed")
    def handle_data(self,data):
        if self.in_script:self.current.append(data)
    def handle_endtag(self,tag):
        if tag=="script" and self.in_script:
            self.scripts.append("".join(self.current));self.in_script=False
def main():
    raw=PAGE.read_text(encoding="utf-8")
    parser=PageParser();parser.feed(raw);parser.close()
    if len(parser.ids)!=len(set(parser.ids)):raise SystemExit("Duplicate HTML id")
    required=["TRTT Voyage","#E98BAF","#B77991","#D6A542","#11152D","Invoice","Quotation","Receipt","localStorage","window.print","discount","tax","EUR","USD","GBP","BDT"]
    missing=[token for token in required if token.lower() not in raw.lower()]
    if missing:raise SystemExit("Missing required features: "+", ".join(missing))
    if not parser.scripts:raise SystemExit("Inline application script missing")
    script="\n".join(parser.scripts)
    with tempfile.NamedTemporaryFile("w",suffix=".js",encoding="utf-8",delete=False) as f:
        f.write(script); path=f.name
    result=subprocess.run(["node","--check",path],capture_output=True,text=True)
    Path(path).unlink(missing_ok=True)
    if result.returncode:raise SystemExit(result.stderr or "JavaScript syntax validation failed")
    print("PASS: HTML structure, unique IDs, no external scripts/inline handlers, required features and JavaScript syntax.")
if __name__=="__main__":main()
