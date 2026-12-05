# DR-DK SOVEREIGN GOVERNANCE — RULE 01 & RULE 02
Canonical policy: https://github.com/TRTT-VOYAGE/DR-DK-SOVEREIGN-AI-OS/blob/main/docs/DR-DK-SOVEREIGN-GOVERNANCE-RULES.md

## RULE 01 — NINE-REPO SOVEREIGN GOVERNANCE
- Keep the nine designated repositories independently governed under verified owner TRTT-VOYAGE.
- Use feature branch → scoped PR → tests → diff/read-back → merge; never push directly to main.
- Merge only after required checks pass, the diff matches the approved scope and no conflicts/security surprises exist.
- Keep append-only evidence memory with exact repo, branch, commit, PR and test results. Label PASS / FAIL / NOT TESTED / BLOCKED.
- No deletion, archive, overwrite, visibility/permission or secret changes, production config, publishing or deployment without separate explicit approval.
- Never treat mocks, plans or documentation as proof of live integration.

## RULE 02 — UNIVERSAL ONE-MENU SYSTEM
- The canonical menu catalogue and reusable component live in DR-DK SOVEREIGN AI OS under navigation/.
- Participating web properties consume the same categories, labels, verified HTTPS destinations, search, keyboard accessibility and responsive design.
- Original TRTT design only; do not copy another service's branding, assets or proprietary CSS.
- Categories: Explore TRTT, Travel & Guides, Tools & SaaS, News & Media, DR-DK OS & Projects, Community.
- Public site adapters load the canonical JSON over HTTPS, validate it, use text APIs (not innerHTML), and keep a safe fallback.
- Merging source code does not publish to Blogger, Vercel or Cloudflare. Host-specific adapter and deployment require separate review/approval.
- Do not expose private repositories or unverified production URLs in public navigation.

This repository carries a local copy of the governance contract and canonical menu catalogue for discoverability. Actual rendering is enabled only on web properties with a reviewed adapter. No production deployment is authorized.
