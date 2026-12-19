# Connecting the React client to the API

Applies to `Al-Alamia-Frontend/Al-Alamia-Frontend` (the client) and `src/alealamia.API`.
No secret belongs in this repository: connection strings, JWT key and SMTP credentials live on the host.

## 1. Client (build time)

| Setting | Where | Value |
|---|---|---|
| `VITE_API_URL` | build environment (see `.env.example`) | API origin, e.g. `https://alalamia.runasp.net` (no trailing slash, no `/api`) |

In development leave it empty: requests go to `/api` and `vite.config.js` proxies them to `https://localhost:7180`.

```bash
cd Al-Alamia-Frontend/Al-Alamia-Frontend
npm ci
VITE_API_URL=https://<api-host> npm run build   # output: dist/
```

`public/web.config` is copied into `dist/` and provides SPA routing and security headers on IIS.
Upload the contents of `dist/` to the frontend site.

## 2. API (host configuration, not committed)

Set in `appsettings.Production.json` on the host (or environment variables):

| Key | Purpose |
|---|---|
| `ConnectionStrings:DefaultConnection` | database |
| `Jwt:*` | issuer, audience and a long random signing key |
| `Cors:AllowedOrigins` | the frontend origin, e.g. `["https://<frontend-host>"]`. Empty means the browser blocks every call |
| `App:FrontendUrl` | origin used in e-mailed links (password reset). Falls back to the first CORS origin |
| SMTP section | outgoing mail |

## 3. Session behaviour in the client

- Access token and refresh token are kept in `localStorage`.
- On HTTP 401 the client calls `POST /api/Auth/refresh` once, retries the request, and signs the user out when refresh fails.
- Logout calls `POST /api/Auth/logout` to revoke the refresh token.

## 4. Smoke test after deployment

1. Open the frontend, register a client and a freelancer, sign in as each.
2. Admin approves the freelancer; the freelancer completes the profile.
3. Client creates a project; admin creates and publishes a task; freelancer accepts and submits; admin reviews.
4. "Forgot your password?" sends an e-mail whose link opens `/reset-password`.
5. Browser console shows no CORS or 401 loops.

## 5. Client tests

```bash
cd Al-Alamia-Frontend/Al-Alamia-Frontend
npm test          # vitest, 57 tests: session refresh, route guards, solutions, skills check, password reset, admin task panel
```

The tests mock the network, so they run without the API. The API has its own suite (`dotnet test`).
