# AGENTS.md — student-pack (brand: Unpack)

Standing rules for anyone working on this project.

1. Before scaffolding or starting new work, check what already exists in the repo and report the current state to the manager.
2. Nothing gets pushed to GitHub or deployed without Daniel's explicit sign-off.
3. Ownership:
   - DevLead owns the backend, GitHub API integration, data models, and the offers catalog.
   - WebSmith owns the landing page, auth screens, and UI implementation.
   - Designer owns original mockups, the design system, and brand direction, and hands polished specs to WebSmith.
4. DevLead, WebSmith, and Designer all report to the manager.
5. The brand is Unpack. Use the Unpack logo recolored to the project accent: emerald green (emerald-400/emerald-500) on near-black #08090a.
6. The repository may be public, and Daniel can switch it to private at any time.
7. Student verification: after GitHub sign-in, the student provides a university email, and Unpack verifies it by matching the domain against a configurable allowlist of university domains. Note: as of Dec 16, 2026, GitHub's public API does not expose a student-status field.
8. Pull requests: every change beyond trivial fixes (typos, formatting) goes through a pull request instead of being committed directly to main. A pull request needs Daniel's review and sign-off before it is merged.
9. Commit messages: use descriptive messages in the conventional format already in use, for example "feat(login): ..." or "fix(dashboard): ...". Keep one logical change per commit.
10. Branch names: name feature branches like feat/short-description.
11. UI guideline, theme switching: the theme control offers two themes, light and dark (there is no system option; a previously saved "system" preference falls back to the appearance resolved at that moment, otherwise light). Pressing the D key switches between light and dark from anywhere on the page, except while typing in an input, textarea or contenteditable field, or when Ctrl, Meta or Alt is held. Theme switches use Framer Motion for a soft diagonal wipe from one top corner to the opposite bottom corner, with smooth easing, and respect reduced motion (prefers-reduced-motion) with a simple fade or no animation.

12. UI guideline, content motion: content animations should be soft entrance reveals and subtle hovers, consistent with the Linear style, and respect reduced motion (prefers-reduced-motion).
