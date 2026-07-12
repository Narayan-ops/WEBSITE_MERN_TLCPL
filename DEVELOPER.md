# Developer Guide

## 1. Prerequisites

1. Install Node.js 20 LTS or newer and npm.
2. Install or obtain a MongoDB instance. Local MongoDB or MongoDB Atlas both work.
3. Create a Cloudinary account if uploads must work.
4. Open PowerShell in the repository root.

## 2. Install dependencies

1. Run `npm install` in the repository root.
2. Run `npm run install:all`.
3. Confirm `backend/node_modules` and `frontend/node_modules` exist.

## 3. Configure backend environment

1. Copy `backend/.env.example` to `backend/.env`.
2. Set `NODE_ENV=development` for local work.
3. Set `PORT=5000` unless another local port is required.
4. Set `MONGODB_URI` to a reachable MongoDB database.
5. Set a long random `JWT_SECRET`; do not use the example value.
6. Set `CLIENT_URL=http://localhost:5173`.
7. Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` to enable image/PDF/resume uploads.
8. Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` for the seed account.

## 4. Initialize database

1. Ensure MongoDB is reachable.
2. Run `npm run seed --prefix backend` once on a fresh local database.
3. The seed only creates missing starter data and preserves existing editor content. Still review it before running against production.
4. Admin writes require a CSRF token, which the frontend obtains automatically after login. Keep `CLIENT_URL` set to the exact frontend origin.

## 5. Run locally

1. Run `npm run dev` from the root.
2. Open `http://localhost:5173` for the website.
3. Open `http://localhost:5173/admin/login` for CMS login.
4. Open `http://localhost:5000/api/health`; expected response is `{ "ok": true }`.
5. If the frontend is on a phone hotspot, use the laptop IPv4 address and permit port 5173 in Windows Firewall if needed.

## 6. Verify before handoff

1. Run `npm run build --prefix frontend`.
2. Run:

```powershell
Get-ChildItem backend\src -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }
```

3. Check public Home, Products, About, Our Journey, Contact and a mobile-width viewport.
4. Log in as editor; add and edit a test Journey event with multiple photos.
5. Change a page heading in `/admin/content`; reload its public route and confirm it renders.
6. Change WhatsApp in `/admin/settings`; confirm header/floating link target changes after reload.

## 7. Implementation conventions

- Use ESM syntax in backend.
- Use `apply_patch` for code edits.
- Use existing `api` helpers; FormData uploads must retain `credentials: include`.
- Use `uploadBuffer` for new Cloudinary uploads.
- When adding public editable text, update `frontend/src/data/pageContent.js`, public rendering, and `AdminPageContent` behavior.
- When using `findByIdAndUpdate` on Brand/Category/Product name fields, explicitly update `slug`.
- Product removal is archive-only. Preserve this unless business requirements change.
- Follow `HANDOFF.md` for API/data-model details and known limitations.
