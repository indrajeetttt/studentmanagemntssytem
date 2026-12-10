# Project audit

## Detected stack

- Frontend: React 19.3.1 with Vite 8.4.1 and `@vitejs/plugin-react` 6.3.1.
- Language: JavaScript, JSX, CSS; ES modules.
- Package manager: npm; lockfile version 3.
- Node: Vite requires Node 20.19+; project engine is declared in `package.json`.
- UI: custom CSS and Lucide React 0.468.0. State is React hooks; routing is hash navigation.
- Backend and database: none in this project. SQL schema is reference-only. The UI previously used LocalStorage mock CRUD.
- Vercel: static Vite output `dist`; no custom config needed for hash routing.

## Findings and actions

- Initial package manifest used `latest` for core packages even though the lock resolved specific versions. Manifest versions are now explicit compatible ranges and Node minimum is declared.
- The old `VITE_USE_MOCK_API` setting did not switch data sources. A centralized seed toggle, request client, and service layer now choose seed or API mode.
- Backend mode now requests data and starts empty, avoiding fake seed records when disabled. API and network failures are surfaced in the UI.
- Added loading feedback, retry action, session-expiry message mapping, keyboard focus styles, and a 404 view for unknown hash routes.
- Added separate demo and backend authentication services, persistent demo accounts/sessions, credentialed backend auth endpoints, and service-level auth tests.
- Vite's default SPA behavior is sufficient; no `vercel.json` was added.
- `.gitignore` already excludes `.env`, `node_modules`, and `dist`.

## Known limits

No backend or credentials are supplied. Demo authentication is browser-local and not production security. Backend mode requires the documented auth endpoints, a secure session cookie, and credentialed CORS. Service-level demo registration, login, refresh restore, logout, duplicate email and password checks have automated coverage; full browser interaction and responsive visual checks are not available in this environment. The UI does not provide role-based access or actual authorization.
