# CampusFlow Student Management System

CampusFlow is a React 19 and Vite application for student, academic, and campus service management. It supports standalone browser storage for college demonstrations and can use a separately hosted backend when configured.

## Run locally

Requirements: Node.js 20.19+ and npm.

```sh
npm ci
npm run dev
```

The application runs without a backend by default. Create an account from Register to begin. Accounts, sessions, and management records are stored in IndexedDB in the current browser and survive refreshes. On first launch, the app copies data and hashed accounts from the previous browser store without overwriting matching IndexedDB records, then removes the old keys after a successful migration. Passwords are stored as salted PBKDF2 hashes, not plaintext. This local authentication is intended for college demonstrations and is not secure production authentication. Browser data is not shared with other devices and can be lost if site data is cleared.

```sh
npm test
npm run build
```

## Optional backend

Copy `.env.example` to `.env.local` and set `VITE_API_BASE_URL` to a real backend API root to use backend authentication and CRUD operations. With this variable set, backend request failures are displayed and never fall back to local records. The backend must implement the routes in [docs/API_ENDPOINTS.md](docs/API_ENDPOINTS.md), persist data, enforce authorization, and use secure session cookies. No API server or database implementation is included here.

The SQL file in `database/` is schema reference material. Do not use local browser authentication for real users or sensitive student data.
