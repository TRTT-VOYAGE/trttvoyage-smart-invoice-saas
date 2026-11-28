# 🧾 TRTT Smart Invoice & Quote Studio
**Browser-Based Invoice, Quotation & Receipt Generator — A TRTT VOYAGE Free SaaS Division**

> *"Learn -> Imagine -> Build -> Share. Go take what you need, build your own ship!"*

---

## ✨ Overview
**TRTT Smart Invoice & Quote Studio** is a zero-server, single-file web application built from scratch for freelancers, agencies, and businesses to generate clean **Invoices, Quotations, and Receipts** directly in the browser.

- **Zero Demo Bloat:** Opens completely clean with no fake pre-filled company or client records.
- **Zero External Dependencies:** Built purely with semantic HTML5, modern CSS3, and vanilla JavaScript—no external frameworks, CDNs, or backend servers required.
- **Privacy-First Local Storage:** Your issuer details (Company Name, Contact Info, and Currency) are saved only inside your own browser via `localStorage`.

---

## 🚀 Core Features
- **3-in-1 Document Modes:** Instantly switch between **INVOICE**, **QUOTATION**, and **RECEIPT**.
- **Multi-Currency Support:** Native formatting for **EUR (€)**, **USD ($)**, **BDT (৳)**, and **GBP (£)**.
- **Real-Time Math Engine:** Dynamic line-item calculation with customizable **Tax / VAT (%)** and **Discount** deductions.
- **One-Click Clean PDF Export:** Dedicated `@media print` styling strips away the editor interface to output a crisp, A4-ready PDF document.

---

## 🌐 Live Deployment
- **Live App:** https://trtt-voyage.github.io/trttvoyage-ashes-fall-king/
- https://trtt-voyage.github.io/trttvoyage-smart-invoice-saas/
- **Command Center:** https://github.com/TRTT-VOYAGE/trttvoyage-ashes-fall-king

---

## 🛡️ Fleet Alignment — TRTT VOYAGE
> *"One Team. One Vision. One Journey."*

* **🔥 Ashes Fall King** — Sovereign Cosmic Command Center
* **🧾 Smart Invoice & Quote Studio** — Free Business SaaS Tool
* **💎 Diamond King Master Franchise** — Learning & Ecosystem Hub

---

**Forged by Taher Md. Abu (TRTT VOYAGE) × Gemini Node**


## TRTT Voyage Invoice Studio (new version)

The new `invoice-studio.html` is the primary product candidate. It supports invoice, quotation and receipt documents, EUR/USD/GBP/BDT formatting, line items, discount and VAT calculations, browser-local draft saving, and print-to-PDF through the browser. It has no server, account, payment processing or external runtime dependencies. Drafts remain in the current browser profile. Review legal invoice requirements for the country where you operate before issuing real tax documents. The legacy `invoice.html` remains in the repository as a historical version.

Validation: `python scripts/validate_invoice_studio.py` and `python -m unittest discover -s tests -p "test_invoice_studio.py" -v`.
