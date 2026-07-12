# Tuntunji Life Care Pvt. Ltd. Website

MERN project for a focused pharma distributor website:

- Public website: Home, About, Products, Brands, Downloads, Careers, Contact
- Admin panel: Dashboard, Products, Brands/Categories, Downloads, Careers, Inquiries, Settings
- Backend: Express REST API, MongoDB/Mongoose models, JWT httpOnly cookie auth, Cloudinary uploads

## Local Setup

1. Install dependencies:

```bash
npm run install:all
```

2. Create backend env:

```bash
copy backend\.env.example backend\.env
```

3. Update `backend\.env` with MongoDB, JWT secret, Cloudinary keys, and admin credentials.

4. Seed starter data and admin user:

```bash
npm run seed --prefix backend
```

5. Run both apps:

```bash
npm run dev
```

Frontend: `http://localhost:5173`

Backend: `http://localhost:5000/api/health`

Admin login: `http://localhost:5173/admin/login`

## Deployment Notes

- Backend deploys cleanly to Render using `backend` as the root directory.
- Frontend deploys to Vercel using `frontend` as the root directory.
- Set `VITE_API_URL` in Vercel to the Render API URL, ending in `/api`.
- Set `CLIENT_URL` in Render to the Vercel frontend URL.

## Collections

The app includes models for Users, Products, Categories, Brands, Downloads, Jobs, Applications, ContactQueries, HomePage, AboutSections, and Settings.
