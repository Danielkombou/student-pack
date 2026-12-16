# Unpack

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)

Unpack helps students get the most value from the GitHub Student Developer Pack.

![Unpack landing page](docs/unpack-landing.png)

Unpack landing page

## Why I built it

I ran a short survey of students about the GitHub Student Developer Pack. 8 of 9 had heard of the pack, but only 2 of 9 actually had it. Most students know these benefits exist, yet they never get to use them, and even students who have the pack often miss offers or find them too late.

I ran into this problem myself. The GitHub Student Developer Pack has so many offers that I felt overwhelmed and didn't know which ones to try. Thinking it over, I realized other students probably feel the same way, and that realization is part of why I built Unpack.

Unpack is my answer to that gap. The goal is a one-page claim flow that takes a student from knowing about the pack to having it, then shows the offers they're eligible for in one place, with a simple way to track which ones they've claimed.

> Status: early scaffold. The landing page, login page and dashboard are in place. The student-status check and the offer catalog are not wired in yet.

## Stack

- [Next.js](https://nextjs.org/) 16 (App Router) with TypeScript
- [Tailwind CSS](https://tailwindcss.com/) 4
- [Auth.js](https://authjs.dev/) (NextAuth v5), GitHub provider only
- pnpm

## Pages

| Route | What it is |
| --- | --- |
| `/` | Light, Linear-style landing page with a "Connect GitHub" call to action |
| `/login` | Dark split-screen sign-in inspired by Hirael's Login 03 block, with a single "Continue with GitHub" button |
| `/dashboard` | Dark shell styled after Linear's integrations page: category sidebar, filters, and offer cards with claimed status. Requires sign-in. |
| `/api/auth/*` | Auth.js route handlers |

## Getting started

```bash
pnpm install
cp .env.example .env.local
```

1. Create a GitHub OAuth App at <https://github.com/settings/developers>.
   - Homepage URL: `http://localhost:3000`
   - Authorization callback URL: `http://localhost:3000/api/auth/callback/github`
2. Put the client ID and secret in `.env.local` as `AUTH_GITHUB_ID` and
   `AUTH_GITHUB_SECRET`, and set `AUTH_SECRET` (for example `npx auth secret`).
3. Start the dev server:

```bash
pnpm dev
```

Open <http://localhost:3000>.

## Scripts

- `pnpm dev`: start the dev server
- `pnpm build`: production build
- `pnpm start`: serve the production build
- `pnpm lint`: run ESLint

## Notes

- GitHub does not currently expose a user's student status through its public
  API, so the eligibility check needs a separate approach before launch.
- Unpack is an independent project and is not affiliated with GitHub.
