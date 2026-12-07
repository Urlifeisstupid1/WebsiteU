# Rollback points

Known good builds to go back to if a later change breaks the site.

## Before the overnight batch (7 December 2026)

- Commit: `c4dc2a6` (Privacy: what Plaza Doodles keeps, who sees it, how long, and the send limits)
- Everything after it on `main` was pushed overnight, one fix per commit, each listed in
  `docs/overnight-2026-12-07.md`.

To go back:

1. **Quickest, the live site only:** Cloudflare dashboard, Workers & Pages, websiteu, Deployments.
   Find the deployment of `c4dc2a6` and choose Rollback. The repo stays as it is, and the next push
   deploys over it.
2. **One change only:** `git revert <commit>` for the commit in question, then push.
3. **Everything since:** `git revert --no-edit c4dc2a6..HEAD`, then push.
