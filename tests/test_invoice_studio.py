import unittest
from pathlib import Path
from html.parser import HTMLParser
ROOT=Path(__file__).resolve().parents[1]
class StudioTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html=(ROOT/"invoice-studio.html").read_text(encoding="utf-8")
    def test_mobile_viewport_and_brand_palette(self):
        for token in ('name="viewport"','#E98BAF','#B77991','#D6A542','#11152D','@media(max-width:760px)'):
            self.assertIn(token,self.html)
    def test_document_modes_and_currencies(self):
        for token in ('value="invoice"','value="quote"','value="receipt"','value="EUR"','value="USD"','value="GBP"','value="BDT"'):
            self.assertIn(token,self.html)
    def test_calculations_and_local_privacy(self):
        for token in ('function calculate()','discountRate','taxRate','localStorage.setItem','trtt-invoice-studio-draft-v1','No account, server upload'):
            self.assertIn(token,self.html)
    def test_print_and_accessibility(self):
        for token in ('window.print()','@media print','aria-label','aria-live',':focus-visible'):
            self.assertIn(token,self.html)
    def test_no_external_script_or_inline_handlers(self):
        self.assertNotRegex(self.html,r'<script[^>]+src=')
        self.assertNotRegex(self.html,r'\son[a-z]+=')
if __name__=="__main__":unittest.main()
