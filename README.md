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
| `frontend` | Frontend only: a small Bun site that reads posts with `@tangen/sdk` (`build` + `start`, health `GET /health`; set `TANGEN_API_URL` and `TANGEN_API_KEY`) | **Pass** (frontend) |

## Run locally

```bash
bun install
# set DATABASE_URL and JWT_SECRET in your own .env (see .env.example), then:
bunx tangen bootstrap
bun run start
```
