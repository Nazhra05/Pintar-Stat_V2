# PINTAR-STAT

A Progressive Web App that teaches the basics of data and statistics to the people who manage data in the government offices (OPD) of Solok Selatan Regency, Indonesia. It supports the coaching programme for sectoral statistics of BPS Kabupaten Solok Selatan. The interface is in Indonesian.

## Who it is for
- **Agents of an OPD:** people for whom statistics is one task among many. They start from zero and learn in short breaks, at an office computer or on a phone.
- **Admins:** approve registrations and moves between OPD.

## What is in it
- 9 Kelas with 30 Langkah: short interactive lessons in which the learner does something, sees what comes of it, and then reads its name. All figures in the lessons are examples, not official statistics.
- Pustaka (the rules of finished Langkah, to look up at work), a ranking of the OPD, and a profile with the titles earned.
- Sign-in with Google, and registration that an admin approves.

What is planned or partly built is in [PRD.md](PRD.md), with the status of each requirement.

## Set it up on your computer
Needed: Node.js 20.9 or newer, npm, and PostgreSQL (developed with version 18). The browser checks need Microsoft Edge and run on Windows only.

```
npm install
npm run env:init
```

`env:init` creates `.env` from `.env.example` and writes a random `AUTH_SECRET`. Fill in the rest yourself; never commit the file.

| Variable | What it is |
|---|---|
| `DATABASE_URL` | connection to your local PostgreSQL database |
| `AUTH_SECRET` | signs the session cookie |
| `CLIENT_ID`, `CLIENT_SECRET` | OAuth client of Google, for signing in |
| `ADMIN_EMAIL` | Google addresses of the admins, separated by commas |
| `NEXT_PUBLIC_APP_URL` | address of the app |
| `AUTH_URL` | only on a server behind a proxy |

Create the database, then:

```
npm run db:migrate
npm run db:seed
npm run dev
```

## Databases
- Development uses the database in `DATABASE_URL`.
- Tests and browser checks use a separate database, `pintar_stat_verify`, on the same server. **They empty it every time.** Create it once: `CREATE DATABASE pintar_stat_verify OWNER <your role>;`
- Never point `DATABASE_URL` on your computer at production.

## Commands
| Command | What it does |
|---|---|
| `npm run dev` | development server on port 3000 |
| `npm run build` | production build |
| `npm test` | unit and integration tests; needs PostgreSQL |
| `npm run type-check`, `npm run lint`, `npm run lint:oxlint` | static checks |
| `npm run test:harness` | tests of the quality gate |
| `node tools/ps-qa.cjs install` | switches the quality gate on in this clone |
| `node tools/ps-qa.cjs verify` | the final check of a change, with browser checks where they apply |

A commit of code needs a self-review and the final check, and an independent review unless the change is small and ordinary: see [WORKFLOW.md](WORKFLOW.md), "Quality gate", and [tools/PS-QA.md](tools/PS-QA.md).

## More
- [PRODUCT.md](PRODUCT.md), [PRD.md](PRD.md): what the app is for, and its requirements
- [ARCHITECTURE.md](ARCHITECTURE.md): modules, data model, sign-in
- [DESIGN.md](DESIGN.md), [DESIGN-APP.md](DESIGN-APP.md): how a Langkah and the other pages look
- [docs/curriculum-blueprint.md](docs/curriculum-blueprint.md): what is taught, and why
- [docs/hosting.md](docs/hosting.md): the server
- [AGENTS.md](AGENTS.md), [WORKFLOW.md](WORKFLOW.md): how agents work in this repository
