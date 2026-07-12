# AI Developer Handoff

## 0. Identity and operating rule

- Repository: `Tuntunji Life Care Pvt. Ltd.` pharma distributor CMS website.
- Stack: React 18 + Vite + Tailwind 3 frontend; Express 4 + Mongoose 8 backend; MongoDB; Cloudinary uploads; JWT in httpOnly cookie.
- Do not remove the non-technical editor behavior. Public copy, public assets, catalogue data and form data are intentionally database/editor driven.
- Preserve product archive behavior. Products are not hard-deleted from the current UI.
- Preserve draft fallbacks in `frontend/src/data/draftContent.js`. They make the public draft visually useful when the API/database is unavailable or empty.

## 1. Runtime topology

```text
Browser -> Vite/React (5173) -> fetch credentials:include -> Express API (5000/api)
Express -> MongoDB
Express multipart uploads -> Cloudinary -> secure URL stored in MongoDB
```

- Frontend API root: `VITE_API_URL`, fallback `http://localhost:5000/api`.
- Backend CORS origin: `CLIENT_URL`; one exact frontend origin only.
- Production frontend/backend origins differ. Auth cookie code uses `SameSite=None; Secure` when `NODE_ENV=production`; do not regress this.
- All admin routes use `requireAuth` and CSRF checks for writes; current implementation intentionally grants both `admin` and `marketing` roles the same CMS privileges. `requireRole` exists but is unused.

## 2. Commands

```powershell
npm install
npm run install:all
Copy-Item backend\.env.example backend\.env
npm run seed --prefix backend
npm run dev
npm run build --prefix frontend
Get-ChildItem backend\src -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }
```

Root scripts:

- `npm run dev`: concurrently starts `backend` and `frontend`.
- `npm run build`: frontend production build only.
- `npm run install:all`: installs both workspaces.
- Backend: `npm run dev`, `npm start`, `npm run seed`.
- Frontend: `npm run dev`, `npm run build`, `npm run preview`.

## 3. Directory map

```text
backend/src/server.js                 Express bootstrap
backend/src/routes/auth.js            Login/logout/me; JWT cookie
backend/src/routes/public.js          Unauthenticated website API
backend/src/routes/admin.js           Authenticated CMS API
backend/src/models/*                  Mongoose collections
backend/src/middleware/auth.js        Cookie JWT enforcement
backend/src/middleware/upload.js      Multer memory upload; 8 MB/file
backend/src/utils/uploadToCloudinary.js
backend/src/seed.js                   non-destructive starter-data seed; preserves existing editor content

frontend/src/main.jsx                 All React Router routes
frontend/src/api/client.js            fetch wrapper; FormData support; 204 handling
frontend/src/components/AppLayout.jsx Site header/footer/floating contact actions
frontend/src/pages/*                  Public routes
frontend/src/pages/admin/*            CMS routes
frontend/src/data/draftContent.js     Public fallback records/media
frontend/src/data/pageContent.js      Editable-copy schema/defaults
frontend/src/hooks/usePageContent.js  Fetch+merge editable page copy
frontend/src/styles.css               Tailwind component utilities/global responsive rules
frontend/public/                      Local fallback logo and director image assets
```

## 4. Route inventory

Public React routes:

| Route | Component | Primary data |
| --- | --- | --- |
| `/` | `Home` | HomePage, Products, Brands, Categories, page-content/home |
| `/about` | `About` | AboutSections, page-content/about |
| `/products` | `Products` | Products, categories, brands, page-content/products |
| `/products/:slug` | `ProductDetail` | Product by slug |
| `/brands` | `Brands` | Brands, page-content/brands |
| `/brands/:slug` | `BrandProducts` | Brand + related products |
| `/journey` | `Journey` | JourneyMilestones, page-content/journey |
| `/downloads` | `Downloads` | Downloads, page-content/downloads |
| `/careers` | `Careers` | open Jobs, Applications POST, page-content/careers |
| `/contact` | `Contact` | Settings, ContactQueries POST, page-content/contact |

Admin React routes:

| Route | Scope |
| --- | --- |
| `/admin/login` | cookie login |
| `/admin` | dashboard counts |
| `/admin/products` | add/edit/archive products |
| `/admin/brands` | brands and therapy areas/categories CRUD |
| `/admin/downloads` | download CRUD |
| `/admin/careers` | job CRUD/close/reopen; application list |
| `/admin/inquiries` | query list/status |
| `/admin/journey` | event CRUD; up to 10 uploaded photos/event; URL gallery editing |
| `/admin/content` | page headings, paragraphs, nav/footer labels |
| `/admin/settings` | Settings, HomePage, AboutSections, uploaded assets |

## 5. API contract summary

All API routes begin `/api`. `api/client.js` sends credentials and serializes JSON unless body is FormData.

Auth:

- `POST /auth/login` `{ email, password }` -> cookie + safe user.
- `POST /auth/logout` -> clears cookie.
- `GET /auth/me` -> authenticated user.

Public read/write:

- `GET /public/bootstrap`, `/home`, `/about`, `/journey`, `/page-content/:key`.
- `GET /public/products?category=<id>&brand=<id>`, `/products/:slug`.
- `GET /public/brands`, `/brands/:slug/products`, `/downloads`, `/jobs`.
- `POST /public/applications` FormData: `job`, `name`, `phone`, `resume` or `resumeUrl`.
- `POST /public/inquiries` JSON: general/distributor/doctor fields.

Admin:

- `/admin/categories`: GET/POST; `PUT/DELETE /:id`. Delete blocked when referenced by Product.
- `/admin/brands`: GET/POST; `PUT/DELETE /:id`. Delete blocked when referenced by Product.
- `/admin/products`: GET/POST; `PUT /:id`; `PATCH /:id/archive`.
- `/admin/downloads`: GET/POST; `PUT/DELETE /:id`.
- `/admin/jobs`: GET/POST; `PUT/DELETE /:id`. Delete blocked when Applications exist; close instead.
- `/admin/applications`: GET; `PATCH /:id/status`.
- `/admin/inquiries?type=`: GET; `PATCH /:id/status`.
- `/admin/home-page`: GET/PUT FormData (`heroImage` optional).
- `/admin/about-sections`: GET/POST FormData (`image` optional); `PUT/DELETE /:id`.
- `/admin/journey`: GET/POST FormData `images[]` max 10 + `imageUrls` newline list; `PUT/DELETE /:id`.
- `/admin/page-content`: GET; `PUT /:key` JSON `{ content }`.
- `/admin/settings`: GET/PUT FormData `companyLogo`, `favicon` optional.

## 6. Data model and invariants

- `User`: only roles `admin|marketing`; `isActive` gates login.
- `Category`, `Brand`, `Product` have unique slugs. Update endpoints manually regenerate slugs because `findByIdAndUpdate` bypasses Mongoose `pre('save')`.
- `Product`: `isActive=false` means archived and excluded from public list/detail queries.
- `Download`: public query filters `isActive=true`; admin screen currently deletes rather than toggles.
- `Job`: public query filters `isOpen=true`.
- `Application`: resume URL required; do not delete a Job with applications.
- `ContactQuery.status`: `new|followed_up|closed`.
- `AboutSection.kind`: `story|vision|mission|credibility|director|custom`. Multiple `director` sections are supported and render as leadership cards.
- `JourneyMilestone.imageUrls`: gallery array. `imageUrl` remains first/gallery-cover legacy compatibility. Keep both synchronized in writes.
- `PageContent.key`: one document per key. Valid frontend keys: `site`, `home`, `about`, `products`, `brands`, `journey`, `downloads`, `careers`, `contact`. Defaults live in frontend and merge with stored data.
- `Setting`: singleton. `HomePage`: singleton.

## 7. Editor behavior that must not regress

- Save actions are immediate database mutations; no draft/publish state exists.
- Public pages refetch on next navigation/reload. The current client does not implement websocket/live refresh.
- Cloudinary is required for file upload actions. URL fields still work without Cloudinary.
- Editable public text is configured in `pageContentDefaults`; add a key there, render it, and expose it in `AdminPageContent` for any new visible copy.
- Product cards, job cards, Journey cards and director cards are data-driven. Do not replace them with hardcoded records.
- The map uses an iframe `googleMapsLink`; no Maps JavaScript API key is required for this implementation.

## 8. Known limitations / change checklist

- No frontend auth guard: unauthenticated admin navigation can render the shell until API calls 401. Add `/auth/me` route protection if improving auth UX.
- Uploads are capped at 8 MB per file and 10 files per request. Images, PDFs, and resumes are restricted by MIME type and validated against their file signatures before upload.
- Cloudinary assets are not deleted when a DB item/photo URL is removed. Implement Cloudinary public-ID persistence before adding destructive asset cleanup.
- `PageContent` only covers fields declared in `pageContentDefaults`. Adding new public copy requires adding and rendering a field.
- Product `slug` uniqueness conflicts must return a clear UI error when two brand names normalize to the same slug.
- No automated tests currently exist. Minimum verification is frontend build + backend `node --check`; add API integration tests before high-risk changes.
- `seed.js` only creates missing starter data. It preserves existing editor content, but should still be reviewed before running against production.
- Local frontend is network-enabled via `vite --host 0.0.0.0`; hotspot access may still require a Windows Firewall inbound rule for port 5173.

## 9. Standard modification workflow

1. Read the relevant public component, admin component, model, and route before editing.
2. For a new content entity: model -> protected admin CRUD -> public GET -> admin editor -> public component -> seed/fallback -> docs.
3. For an existing rename field: check slug, URL, and references.
4. For an upload: use Multer memory storage and `uploadBuffer`; choose a dedicated Cloudinary folder.
5. Preserve HTTP 204 behavior: `api.client` returns `null` for 204.
6. Run frontend build and backend syntax check.
7. Check desktop/mobile layout if a public component changed.
8. Update `HANDOFF.md`, `DEVELOPER.md`, `DEPLOYMENT.md`, and `EDITOR_GUIDE.md` when behavior changes.
