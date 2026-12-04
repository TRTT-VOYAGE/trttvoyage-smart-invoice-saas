# Forking and fleet automation

## What a fork gives you

A fork gives you a copy of this repository's Git history at the time you fork it. It does not grant access to TRTT Voyage accounts, private repositories, secrets, deployments, or other repositories.

## The DR-DK fleet vision

The target architecture is one governed control repository coordinating up to 1,000 registered repositories through reusable workflows and shared policy contracts. This is a roadmap target, not a verified one-click capability.

For every cross-repository operation: register the target, verify upstream provenance and license, authorize a narrowly scoped GitHub App, run a read-only dry-run, approve the exact plan, execute only approved paths, run repository-specific tests and preserve audit evidence.

## Safety

- No all-repository token by default.
- No changes to unregistered repositories.
- No direct push to protected branches.
- No publishing, deployment, DNS or secret changes by default.
- Preserve upstream licenses and attribution.
- Stop on failed checks, permission errors or unexpected changes.

**Current status:** the 1,000-repository target is PLANNED / NOT VERIFIED as a live end-to-end capability. Forking alone does not activate automation.
