# Project implementation status

- The existing React/Vite UI, routes, dashboard, forms, and module screens are retained.
- With no `VITE_API_BASE_URL`, standalone mode uses IndexedDB for account hashes, the current session, and management CRUD records. Refresh reloads this data from IndexedDB.
- Standalone passwords use per-account random salts and PBKDF2-SHA-256 hashes. Local authentication is for college demonstrations and is not production authentication.
- Setting `VITE_API_BASE_URL` selects backend-only authentication and CRUD. Requests do not fall back to browser data when the backend fails.
- LocalStorage is used only for dashboard and sidebar display preferences.
- No API server or database runtime is included. Backend behavior must be verified against a deployed service.

See [API_ENDPOINTS.md](API_ENDPOINTS.md) for the optional backend contract.
