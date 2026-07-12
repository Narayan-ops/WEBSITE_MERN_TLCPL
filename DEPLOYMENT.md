# Deployment Guide

Deploy backend first, then frontend. The frontend needs the final backend URL; the backend needs the final frontend URL for CORS/cookies.

## 1. Create production services

1. Create a MongoDB Atlas project and database user.
2. Create a Cloudinary product/environment and record cloud name, API key and API secret.
3. Push the repository to GitHub/GitLab/Bitbucket.
4. Create a Render account and Vercel account connected to that repository host.

## 2. Configure MongoDB Atlas

1. In Atlas, create a deployment.
2. Create a database user with a long password.
3. In Network Access, allow Render connectivity. For initial testing use `0.0.0.0/0`; replace with stricter access when Render egress addresses are known.
4. Copy the `mongodb+srv://...` connection string.
5. Replace `<password>` with the URL-encoded database-user password.

## 3. Deploy backend to Render

1. Create **New + > Web Service**.
2. Select the repository.
3. Set Root Directory to `backend`.
4. Set Runtime to Node.
5. Set Build Command to `npm install`.
6. Set Start Command to `npm start`.
7. Set environment variables:

| Name | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `PORT` | Render supplied port, or omit if Render injects it |
| `MONGODB_URI` | Atlas connection string |
| `JWT_SECRET` | long random secret, 32+ bytes |
| `CLIENT_URL` | temporary frontend URL; update after Vercel deploy |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `ADMIN_NAME` | initial administrator name |
| `ADMIN_EMAIL` | initial administrator email |
| `ADMIN_PASSWORD` | strong initial administrator password |

8. Deploy.
9. Open `https://<render-service>/api/health`; expect `{ "ok": true }`.
10. In Render Shell, run `npm run seed` only for a new empty production database. Do not rerun it after editor data exists.
11. Copy the backend API base URL: `https://<render-service>/api`.

## 4. Deploy frontend to Vercel

1. Create **Add New > Project**.
2. Import the same repository.
3. Set Root Directory to `frontend`.
4. Framework preset should resolve to Vite.
5. Set Environment Variable `VITE_API_URL` to the exact Render API base URL, including `/api`.
6. Build command: `npm run build`.
7. Output directory: `dist`.
8. Deploy.
9. Copy the final Vercel URL, for example `https://site-name.vercel.app`.

## 5. Finalize backend CORS and cookie origin

1. Return to Render environment variables.
2. Change `CLIENT_URL` to the exact final Vercel URL with no trailing slash.
3. Redeploy Render.
4. Because `NODE_ENV=production`, login cookies use `SameSite=None; Secure`, allowing Vercel-to-Render authenticated requests.

## 6. Production verification

1. Open public site in desktop and mobile browsers.
2. Open `/admin/login`; log in with the configured seed credentials.
3. Change a Home heading in `/admin/content`, save, reload Home, confirm the result.
4. Change WhatsApp number in `/admin/settings`, save, reload, confirm the floating WhatsApp target.
5. Upload a product image, Journey event gallery, About image, and PDF. Confirm Cloudinary URLs are saved and public pages display them.
6. Submit one general inquiry, one distributor inquiry and one doctor inquiry. Confirm all appear in `/admin/inquiries` and type filtering works.
7. Create a job, submit a test application with resume, confirm it appears in Applications.
8. Test all public links: WhatsApp, phone, map embed, downloads, products, brands and Journey.

## 7. Ongoing deployment

1. Push changes to the production branch connected to Render/Vercel.
2. Vercel rebuilds frontend automatically.
3. Render rebuilds backend automatically.
4. For data-model changes, deploy backend before frontend where possible.
5. For new required environment variables, add them in Render/Vercel before deploying code that reads them.
6. Back up MongoDB before manually running scripts that mutate/delete records.

## 8. Failure triage

- `401` from admin: confirm `CLIENT_URL`, HTTPS, `NODE_ENV=production`, browser cookie availability and Vercel API URL.
- CORS error: `CLIENT_URL` must equal the deployed Vercel origin exactly.
- Upload error: confirm all three Cloudinary variables and file size <= 8 MB.
- Backend fails boot: test `MONGODB_URI` and inspect Render logs.
- Website shows draft fallback: frontend cannot reach `/api/public/*` or database collections are empty.
