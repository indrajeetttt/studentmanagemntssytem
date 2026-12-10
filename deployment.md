# CampusFlow deployment guide

## 1. Project overview

CampusFlow is a frontend-only student management dashboard. It provides a dashboard and CRUD screens for student, academic, and campus-service records. Seed mode keeps demo changes in this browser's LocalStorage. Backend mode calls a REST API; this repository does not include that backend or a database service.

## 2. Technology stack and versions

- React 19.3.1, React DOM 19.3.1
- Vite 8.4.1 and `@vitejs/plugin-react` 6.3.1
- Lucide React 0.468.0; CSS is project-authored, with no UI framework
- JavaScript with JSX and ES modules
- npm with the committed npm lockfile

The package manifest permits compatible patch/minor updates within these major versions. Use `npm ci` to install the exact lockfile versions. Vite 8 requires Node.js 20.19 or newer; use a current Node LTS release.

## 3. System requirements

Install Node.js 20.19+ and npm. Git is needed for GitHub deployment. No database or backend is needed for seed mode.

## 4. Project structure

```text
database/                 Reference SQL schema
docs/API_ENDPOINTS.md     Proposed REST API contract
src/api/                  API client, auth/data services, configuration and browser stores
src/components/            Shared UI components
src/data/modules.js       Module metadata and seed records
src/pages/                 Dashboard and record management views
src/App.jsx                Application shell and hash navigation
src/styles.css             Responsive project styles
deployment.md              This guide
```

## 5. Installation

From the repository root:

```bash
npm ci
```

## 6. Local development

Copy `.env.example` to `.env.local` if you want a local override, then run:

```bash
npm run dev
```

Open the localhost address Vite prints. Stop the server with Ctrl+C.

## 7. Environment variables

| Variable | Purpose | Example |
|---|---|---|
| `VITE_ENABLE_SEED_DATA` | `true` uses local seed records; `false` uses only the API | `true` |
| `VITE_API_BASE_URL` | Public backend API root, required in backend mode | `https://api.example.com/api` |
| `VITE_API_TIMEOUT_MS` | Request timeout in milliseconds | `10000` |

Vite embeds `VITE_` variables into browser code. Never put passwords, private tokens, or server secrets in them. `.env` files are excluded from Git; configure production values in Vercel's project settings.

## 8. Enable or disable seed data

Set `VITE_ENABLE_SEED_DATA=true` (the default) to load the sample records and persist local CRUD changes in this browser. Use **Reset demo data** to restore the original records. These changes are not sent to a server.

Set `VITE_ENABLE_SEED_DATA=false` to fetch records from the configured API. Backend mode starts with empty state and does not show seed records. A missing or unreachable backend displays an error. Restart Vite after changing environment files.

## 8a. Create and use a demo account

In seed mode, open **Register**, enter your own name, email, and password, then confirm the password. The app creates the account in this browser and rejects duplicate email addresses. Return to **Login** and use the same email and password. Successful login opens the dashboard; the demo session survives a refresh and **Sign out** clears it. There are no preset credentials. Use a password you do not use elsewhere. Demo accounts and sessions are browser-local and can be removed by clearing this site's local storage. Passwords are stored as salted PBKDF2 hashes, but local browser storage is user-controlled and is not suitable for production authentication.

## 9. Configure a future backend

Set `VITE_API_BASE_URL` to the backend's API root, then set seed mode to false. The backend must allow the frontend origin through credentialed CORS and implement collection GET/POST and item PUT/DELETE routes matching `src/data/modules.js` and `docs/API_ENDPOINTS.md`. It must also implement `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, and `POST /auth/logout`. Login should issue an HttpOnly, Secure, appropriately SameSite session cookie; frontend requests include credentials. The frontend does not store backend passwords or tokens. Collection GET responses may be an array or `{ "data": [...] }`; writes may return `{ "data": ... }`. No backend mode request falls back to demo accounts.

## 10. Production build

```bash
npm ci
npm run build
npm run preview
```

Vite writes the static production site to `dist/`. Vercel detects Vite automatically; use `npm run build` and `dist` if entering settings manually. No `vercel.json` is required for this hash-routed SPA.

## 11. Create a Vercel account

1. Visit [vercel.com](https://vercel.com/) and create or sign in to an account.
2. Connect the GitHub account that will own the repository.

## 12. Create a GitHub repository

1. Sign in to [github.com](https://github.com/).
2. Choose **New repository**, enter a name, and create it. For an existing local project, do not initialize it with a second README.

## 13. Push this project to GitHub

In the project directory, initialize Git only if this folder is not already a repository, then stage and commit:

```bash
git status
git add .
git commit -m "Prepare CampusFlow frontend for deployment"
git branch -M main
git remote add origin https://github.com/YOUR-NAME/YOUR-REPOSITORY.git
git push -u origin main
```

If `origin` already exists, use `git remote set-url origin ...` instead of adding it. Never stage `.env` or `.env.local` files containing local values.

## 14. Connect GitHub to Vercel

1. In Vercel choose **Add New → Project**.
2. Import the GitHub repository and authorize access if prompted.
3. Select the project root directory containing `package.json`.

## 15. Vercel project settings

Confirm the framework is Vite, install command is `npm ci`, build command is `npm run build`, and output directory is `dist`. Vercel supports this SPA's hash routes without rewrite rules.

## 16. Production environment variables

In **Project → Settings → Environment Variables**, add `VITE_ENABLE_SEED_DATA` and `VITE_API_BASE_URL`. For a demo deployment choose `true`. For a real backend choose `false` and set the production API URL. Add `VITE_API_TIMEOUT_MS` only if the default is unsuitable. Select the appropriate Production/Preview/Development environments and redeploy after changing variables.

## 17. Deploy

Choose **Deploy** in Vercel. Vercel installs packages, runs the production build, and publishes `dist/`. Review the build log and generated deployment URL.

## 18. Test the deployed app

Open the deployment URL. Navigate through dashboard and modules, refresh a hash route, try browser back/forward, test search and CRUD in seed mode, check the empty and API-error views in backend mode, and review the browser console and Vercel build log.

## 19. Custom domain

In the Vercel project choose **Settings → Domains**, add the domain, and apply the DNS records Vercel shows at your DNS provider. Wait for verification and HTTPS provisioning.

## 20. Troubleshooting

- **`vite` not found:** run `npm ci` from the directory containing `package.json`.
- **Build fails on Node version:** use Node 20.19 or newer.
- **Blank or stale deployment:** inspect Vercel build output and redeploy after checking the project root and `dist` output setting.
- **API network/CORS error:** verify the API URL, backend availability, TLS certificate, and CORS allowlist for the deployed frontend origin.
- **No records in backend mode:** verify the endpoint response and that `VITE_ENABLE_SEED_DATA=false` was set before the latest build.
- **Environment change has no effect:** Vite variables are build-time values; trigger a new deployment.

## 21–22. Update and redeploy

Make and review changes locally, then run `npm run build`. Commit and push to the connected branch:

```bash
git add .
git commit -m "Update frontend functionality"
git push origin main
```

Vercel automatically builds and deploys pushes to the configured production branch. Other branches and pull requests receive Preview deployments.

## 23. Future backend integration

Implement the documented collection and item routes, configure credentialed CORS, deploy the backend, and update `VITE_ENABLE_SEED_DATA=false` plus `VITE_API_BASE_URL` in Vercel. Implement the four authentication routes in `docs/API_ENDPOINTS.md` and issue/revoke an HttpOnly session cookie. Backend mode will not use demo accounts. Enforce authorization on every protected backend route.

## 24. Rollback

In Vercel open **Deployments**, select a previously successful deployment, and choose **Promote to Production** or **Rollback**. For source rollback, revert the relevant Git commit and push the production branch.

## 25. Production maintenance checklist

- Keep Node and dependencies on supported versions; review npm audit results.
- Confirm required environment variables for each Vercel environment.
- Verify API availability, TLS, CORS, authentication, and authorization.
- Review build logs and test Preview deployments before production changes.
- Keep `.env` files and credentials out of Git; rotate any exposed credentials.
- Periodically test the deployed routes, forms, error states, and mobile layout.
