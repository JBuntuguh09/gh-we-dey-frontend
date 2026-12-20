# ★ Ghana Web Dey

The people's dictionary of Ghanaian words, slang and expressions. Anyone can browse and search.
Signed-in users submit words from their dashboard, and admins approve, decline or edit every
submission before it goes live.

## Features

**Public**
- Search by word or meaning, A–Z browsing, pagination
- Word pages showing part of speech, language/origin, meaning, an example and the contributor
- Word of the day and recently added words on the home page

**Contributors (signed-in users)**
- Register, log in and log out
- Submit words (Twi letters such as ɔ, ɛ and ŋ are supported)
- Track submissions as Pending, Approved or Declined
- Edit or delete words while they are pending
- Duplicate check: the same word with the same definition can't be submitted twice

**Admins**
- Review queue with Pending / Approved / Declined tabs and counts
- One-click approve, or decline with an optional comment (seen by admins)
- Full edit page: save changes, save and approve, or decline
- Admins' own submissions are published immediately
- Delete any entry
- User management at `/admin/users`: search, view, create, edit, deactivate and delete accounts

## Tech stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, Server Components, Server Actions), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Data | Ghwedey API (NestJS + PostgreSQL), called only from the Next.js server |
| Auth | The API's JWT, kept in an httpOnly cookie |
| Validation | Zod 4 |

## Getting started

Requires **Node.js 20.9+**.

Start the Ghwedey API first (it runs on port 3006 by default), then:

```bash
npm install
cp .env.example .env        # set API_URL if the API isn't on http://localhost:3006
npm run dev
```

The API needs some data before the site is usable. In the API project, run `seeds/languages.sql`
(words can't be submitted without languages) and `seeds/roles-and-admin.sql` (set the admin
username, email and password in that file first).

Log in with the admin credentials to see the review queue at `/admin`.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | TypeScript check |

### Making more admins
As an admin, open `/admin/users`, choose the person and set their role to `Admin`. The API checks for that exact name.

## Project structure

```
src/
├── proxy.ts                 # Route protection (Next 16's replacement for middleware.ts)
├── actions/
│   ├── auth.ts              # register, login, logout
│   ├── words.ts             # contributor actions: submit, edit, delete own words
│   ├── admin.ts             # admin actions: approve, decline, edit, delete
│   └── users.ts             # admin actions: create, edit, delete users
├── app/
│   ├── page.tsx             # Home
│   ├── words/               # Browse/search + /words/[slug] detail page
│   ├── login/ register/
│   ├── dashboard/           # Contributor dashboard + edit page
│   └── admin/               # Review queue + /admin/words/[id] editor
├── components/              # Header, WordForm, AuthForms, UI pieces
└── lib/
    ├── api.ts               # API client: token, errors, response unwrapping
    ├── dictionary.ts        # Words, languages and approvals from the API
    ├── auth.ts              # getCurrentUser / requireUser / requireAdmin
    ├── session.ts, jwt.ts   # Session cookie handling
    ├── validation.ts        # Zod schemas
    ├── words.ts             # Shared word form helpers
    └── constants.ts         # Parts of speech, statuses
```

## Security notes

- The access token stays in an `httpOnly`, `SameSite=Lax` cookie, marked `Secure` in production, and
  never reaches browser JavaScript.
- `proxy.ts` only checks that a session exists. Every page and server action loads the user from the
  API, which verifies the token, so a demoted or deleted user loses access immediately.
- All input is validated with Zod on the server, and search input is escaped.
- Server Actions get Next.js's built-in origin check against CSRF.
- Login redirects only accept same-site paths, so they can't be abused for open redirects.

**Before going live:** add rate limiting to login and register in the API, and consider email
verification and password reset.

## Deploying

Deploy the API, set `API_URL` to its public HTTPS address on your host, then deploy this app with
`npm run build && npm start` (or on a host such as Vercel).
