# T-2 — 500 Tools SaaS Portfolio

## Source-of-truth rule

The file 500-TOOLS-LIST.md is the owner's original 500-idea source. T-2 does not delete, rewrite, reorder, or silently replace it. The Command Center reads that source and validates IDs 1–500. New product decisions are additive and must retain the originating idea ID.

## Product direction

Build a portfolio of coherent, independently useful SaaS products—not 500 unrelated demo pages. Group related ideas into customer workflows, then ship the smallest paid-value product for a clearly defined audience. Existing standalone HTML tools remain separate until an explicit integration is justified.

## First product platform

**500 Tools Command Center** (saas/500-tools-command-center.html)

- Search and filter the original 500 ideas across ten categories.
- Shortlist ideas and score pain, frequency, willingness to pay, and differentiation.
- Export all ideas or a shortlist to CSV.
- Store shortlist and scores locally in the current browser.
- Preserve source IDs so every roadmap item traces back to the owner's list.

Current boundary: browser-local MVP. No account system, cloud database, AI provider integration, payments, team collaboration, or production hosting is implemented by this change.

## Productization sequence

| Stage | Scope | Exit evidence |
|---|---|---|
| T-2.1 | Catalogue integrity and product discovery | 500 sequential IDs, 10 categories, automated tests |
| T-2.2 | Evidence-backed opportunity ranking | Customer interviews, competitor review, willingness-to-pay evidence |
| T-2.3 | First focused product vertical | Working end-to-end user workflow and acceptance tests |
| T-2.4 | Multi-user SaaS foundation | Auth, tenant isolation, database, audit trail, privacy review |
| T-2.5 | Commercial release | Billing, support, monitoring, backups, deployment and rollback evidence |

## Initial portfolio hypotheses

These are candidates to validate, not claims of market demand:

1. **AI Builder Workbench** — combine prompt testing, prompt versioning, evaluation, trace inspection, policy checks, and release health. Source ideas: 1–6, 27–30, 201–250, plus the existing Agent Trace Lab.
2. **Freelancer Business Desk** — connect proposal, scope, quote, invoice, client pipeline, time tracking, and cash-flow workflows. Source ideas: 103, 117, 151–200, 187–190, 460–463.
3. **Travel Operations Planner** — connect itinerary, trip budget, document checklist, expense split, eSIM guide, and destination research. Source ideas: 51–100.
4. **Creator Growth Studio** — connect content planning, hooks, scripts, SEO briefs, campaign tracking, and performance reporting. Source ideas: 401–450 and 451–480.
5. **Personal Utility Vault** — local-first calculators, reminders, file helpers, and personal organization. Source ideas: 251–300; sensitive health and finance tools require additional safeguards and must not imply professional advice.

## Release and governance rules

- Every shipped feature must cite source idea IDs and include tests.
- Distinguish EXISTS, MVP, ROADMAP, BLOCKED, and NOT TESTED; never count a roadmap item as shipped.
- No secret values in browser code or Git history.
- Do not store sensitive health, financial, identity, or client data in this local prototype.
- Production SaaS requires explicit architecture, security, privacy, accessibility, backup, monitoring, and deployment validation.
