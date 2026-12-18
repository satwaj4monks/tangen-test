# tangen-test

A small Tangen CMS backend for testing Tangen Cloud: the Tangen project check, the builder (BuildKit + Trivy) and push-to-deploy. Not a real site. No real secrets, and no `.env`, are committed.

Made with `tangen create` (@tangen/cli 0.2.10). Starts with `tangen start` (the API on `PORT`, default 3000); health check: `GET /api/health`.

## Branches

| Branch | What it tests | Expected check result |
|---|---|---|
| `main` | A normal Tangen backend: `@tangen/cms`, `"start": "tangen start"`, `bun.lock` | **Pass**, deploys |
| `no-start` | Backend without a `start` script | **Fail**: deploy blocked |
| `no-lockfile` | No `bun.lock` committed | **Warn**: deploys, with a warning |
| `monorepo` | The same app in `apps/web`, lockfile at the root (set Folder to `apps/web`) | **Pass** |

## Run locally

```bash
bun install
# set DATABASE_URL and JWT_SECRET in your own .env (see .env.example), then:
bunx tangen bootstrap
bun run start
```

## cms-cloud: run the whole thing locally

Tangen CMS (API + Admin) + a small site + Deploy to a local Tangen Cloud. Runs in Linux containers because `tangen bootstrap` breaks on Windows paths.

```bash
cp cloud.env.example cloud.env   # fill TANGEN_CLOUD_TOKEN and TANGEN_API_KEY (never committed)
docker compose -f docker-compose.cms.yml up
```

- API http://localhost:3100 · Admin http://localhost:3001 · Site http://localhost:3200
- Tangen Cloud panel: http://localhost:3100/api/v1/custom/cloud (localhost only; Deploy calls Tangen Cloud from the server with the project token)
- First run: create the owner account at http://localhost:3001/wsp_tangen_test/setup, then an API key (Read-only content) for the site.
