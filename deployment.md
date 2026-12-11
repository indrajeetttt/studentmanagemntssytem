# CampusFlow deployment

CampusFlow can run as a standalone browser application for college demonstrations, or connect to a separately deployed backend. The standalone mode is selected when `VITE_API_BASE_URL` is unset. It stores accounts, sessions, and records in IndexedDB on the current device. Local accounts use salted PBKDF2 password hashes; this is not production authentication and browser storage is not suitable for sensitive student data.

## Local development

Use Node.js 20.19+ and npm:

```sh
npm ci
npm run dev
npm test
npm run build
```

Open Register and create an account with your own name, email, and password. There are no preset credentials. Login with that account, then use the existing dashboard and modules. Refresh retains the local session and records. Signing out clears the active session, not the account or its records. Clearing browser site data removes local accounts and records.

## Connect a backend

Copy `.env.example` to `.env.local` and set `VITE_API_BASE_URL` to the real API root before starting/building. This selects backend-only mode for both authentication and CRUD. The frontend does not fall back to local storage after backend errors. Follow [docs/API_ENDPOINTS.md](docs/API_ENDPOINTS.md) to implement the expected routes. No backend or database server is included in this repository.

The backend must validate requests, enforce authorization, persist records, hash passwords, and enforce unique email addresses. Configure credentialed CORS for the exact frontend origin. Use HttpOnly, Secure, appropriately SameSite session cookies and clear them on logout. Never return passwords or password hashes. The frontend restores backend sessions with `/auth/me` after refresh.

## Static hosting

Build with `npm run build` and deploy `dist/` to a static host configured to serve `index.html` for application routes. Set `VITE_API_BASE_URL` in the host's build environment only when connecting a backend; Vite embeds the value in the frontend bundle. Do not put private secrets in Vite variables.

## Troubleshooting

- **Local account/storage error:** use a modern browser with IndexedDB and Web Crypto enabled; serve the app from localhost or HTTPS.
- **Backend connection error:** verify `VITE_API_BASE_URL`, the API availability, and browser network access.
- **CORS errors:** allow the deployed frontend origin and credentials on the backend.
- **401 responses:** verify login, session cookie attributes, and `/auth/me`.
- **Refresh fails:** configure static-host fallback to `index.html`; backend mode also requires the session and collection endpoints to be reachable.
