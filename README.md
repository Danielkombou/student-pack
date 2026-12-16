# student-pack

Student pack claim platform (working name). A student signs in with GitHub, and
It shows the student developer offers they are eligible for, with filters and
a way to track which offers are already claimed.

> Status: early scaffold. The landing page, login page and dashboard are
> placeholders. The student-status check and the offer catalog are not wired in yet.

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

- `pnpm dev` — start the dev server
- `pnpm build` — production build
- `pnpm start` — serve the production build
- `pnpm lint` — run ESLint

## Notes

- GitHub does not currently expose a user's student status through its public
  API, so the eligibility check needs a separate approach before launch.
- Student Pack is an independent project and is not affiliated with GitHub.
