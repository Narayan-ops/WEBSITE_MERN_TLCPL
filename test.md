## Manual browser test checklist

Use a disposable development database or clearly named `TEST-` records. Keep one open browser session and one private/incognito session for auth checks.

The previously completed fixes are included below as verification items, not new findings: non-destructive seed, CSRF, rate limits, lockout, JWT hardening, validation, upload checks, security headers, production-safe errors, password eye, Gmail-dot login fix, and fixed `useEffect` loaders.

### Before testing

- [ ] Start backend and frontend; confirm `GET /api/health` returns 200.
- [ ] Confirm the browser app uses the intended `VITE_API_URL`; verify cookie login works from the configured `CLIENT_URL`.
- [ ] Confirm `npm run seed --prefix backend` preserves all existing custom records, then adds only missing starter/sample records. Re-run it twice; counts and edited content must not change.
- [ ] Ensure test data exists:
  - two categories, two brands, three products;
  - one product with image and visual-aid PDF;
  - one active and one archived product;
  - one download;
  - two jobs, including one with an application;
  - one Journey entry with 0, 1, and multiple photos;
  - one About director section;
  - inquiries of each type.
- [ ] In production-like deployment, inspect response headers:
  - `Content-Security-Policy`
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Strict-Transport-Security` over HTTPS only.
- [ ] Test with normal desktop width and a mobile-width viewport.

## Public website

### Shared header, footer, and navigation

- [ ] Open every nav link from desktop header and mobile menu.
- [ ] Confirm mobile menu opens, closes, and closes after selecting a route.
- [ ] Confirm logo links home.
- [ ] Confirm configured company logo, name, tagline, contact details, GST, drug license, footer text, WhatsApp and phone links render.
- [ ] Verify WhatsApp number works with country code only; test an invalid/blank configured number falls back safely.
- [ ] Disconnect the API temporarily and confirm draft content renders rather than a crash.
- [ ] Restore API and reload; confirm live editor content replaces draft fallback.

### `/` — Home

- [ ] Confirm hero heading, text, image, and CTA links render from admin settings/content.
- [ ] Click every category card; confirm it opens `/products?category=<id>` and filters products.
- [ ] Confirm featured products open the matching product detail page.
- [ ] Confirm brand cards open `/brands/:slug`.
- [ ] Add/rename a category and verify it appears in Home and Products after reload.
- [ ] Archive a product and confirm it disappears from Home and public product listings.
- [ ] Empty-state test: temporarily remove active products/categories/brands and confirm the intended fallback behavior is acceptable to stakeholders.

### `/about` — About

- [ ] Confirm Story, Vision, Mission/Credibility/custom sections render in `order`.
- [ ] Confirm the first non-director section supplies the main image/text.
- [ ] Add two director sections; verify both leadership cards render.
- [ ] Test an About section with no image; confirm local fallback image renders.
- [ ] Test long heading/body text, order `0`, and high order values.
- [ ] Test deleting a section and confirm it disappears after public reload.

### `/products` — Product listing

- [ ] Search by product name and composition, including mixed case.
- [ ] Filter by one category, one brand, both filters, then clear each filter.
- [ ] Confirm product count updates after client-side search.
- [ ] Verify product cards display dosage form, composition, category, and image placeholder.
- [ ] Test zero matching search results.
- [ ] Test an archived product’s direct public URL; it must not be returned.
- [ ] Test invalid category/brand query IDs; expected result should be a controlled client/API error, not a server 500.

### `/products/:slug` — Product detail

- [ ] Open each active product from Home and Products.
- [ ] Verify all facts: generic name, composition, dosage form, pack size, category, brand.
- [ ] Verify uploaded image and no-image placeholder.
- [ ] Verify visual-aid PDF opens in a new tab.
- [ ] Test an invalid slug and an archived product slug.

### `/brands` — Brands

- [ ] Confirm every brand renders with logo or name fallback.
- [ ] Click every brand; verify link slug is correct.
- [ ] Test renamed brand and confirm new slug URL works.
- [ ] Test logo upload, URL logo, missing logo, unsupported logo type, and over-8-MB logo.

### `/brands/:slug` — Brand portfolio

- [ ] Verify active products belonging to the selected brand display.
- [ ] Archive all products for one brand and visit that brand URL.
- [ ] Test invalid brand slug.
- [ ] Confirm products from a different brand never appear.

### `/journey` — Our Journey

- [ ] Confirm events sort by date, then display order.
- [ ] Test event with no photos, one photo, four photos, and more than four photos.
- [ ] Confirm gallery count and `+N` overlay are correct.
- [ ] Verify title, description, dates, and image alt text.
- [ ] Edit an event photo list in admin and reload public Journey.
- [ ] Test empty Journey collection and API-unavailable fallback behavior.

### `/downloads` — Downloads

- [ ] Verify active downloads appear with correct label/type.
- [ ] Open each PDF in a new tab.
- [ ] Test profile, catalogue, and pricelist types.
- [ ] Confirm deleted downloads disappear after reload.
- [ ] Test no active downloads.

### `/careers` — Careers and applications

- [ ] Confirm only open jobs appear publicly.
- [ ] Submit a valid application with PDF, DOC, and DOCX resumes.
- [ ] Verify resulting application appears in Admin Careers with job, name, phone, and downloadable resume.
- [ ] Test invalid/missing name, phone, job ID, and resume.
- [ ] Test a forged `.pdf`/`.docx` with invalid file bytes; it must be rejected.
- [ ] Test unsupported resume type, file above 8 MB, and application request rate limit.
- [ ] Close a job; confirm it disappears publicly but remains in admin.
- [ ] Test no open jobs.

### `/contact` — Contact and inquiries

- [ ] Verify phone, email, address, WhatsApp, and Google Maps iframe use admin settings.
- [ ] Submit each inquiry type:
  - General
  - Distributor, including company/city/state/GST
  - Doctor, including hospital/product of interest
- [ ] Verify each appears in Admin Inquiries with correct type/details.
- [ ] Test valid and invalid email/phone, blank optional fields, 2,000-character field boundaries, and over-limit text.
- [ ] Submit more than 10 inquiries from one client in one hour; verify rate-limit response.
- [ ] Test API/network failure messaging.

## Admin authentication and session behavior

### `/admin/login`

- [ ] Valid admin login redirects to `/admin`.
- [ ] Login with an email containing Gmail dots; verify the exact configured email works. This verifies the `gmail_remove_dots: false` correction.
- [ ] Password is masked by default.
- [ ] Eye button reveals password; Eye-off button masks it again.
- [ ] Invalid email, blank fields, password under eight characters, and incorrect password produce controlled errors.
- [ ] Enter five incorrect valid-format passwords for one account; verify lockout is set for 15 minutes.
- [ ] Verify a correct password during lockout cannot log in.
- [ ] Test login rate limit separately; after five attempts per 15 minutes, verify a 429 response.
- [ ] After lockout expires, verify valid login resets failure count.
- [ ] Inspect cookie in production: `httpOnly`, `Secure`, `SameSite=None`, one-day expiry.
- [ ] Test a manually expired cookie/session and verify protected requests return 401 rather than leaking data.

### Admin session and CSRF

- [ ] In a valid session, open each admin screen and confirm read data loads.
- [ ] Make one create, update, archive, and delete action; all should succeed normally through frontend CSRF token handling.
- [ ] Using DevTools or an API client, retry an admin `POST`, `PUT`, `PATCH`, and `DELETE` without `X-CSRF-Token`; each must return 403.
- [ ] Retry with mismatched token/header; verify 403.
- [ ] Log out; verify subsequent admin writes cannot succeed.
- [ ] Reload after logout and navigate directly to `/admin/*`; verify the app does not permit mutations.

## Admin pages

### `/admin` — Dashboard

- [ ] Confirm “Today’s new inquiries” changes when a new inquiry is submitted today.
- [ ] Confirm “Pending job applications” reflects applications with `status: new`.
- [ ] Test zero values and API/session failure.

### `/admin/products` — Products

- [ ] Create a product with all required fields, valid category/brand, image URL, and PDF URL.
- [ ] Create a product using an uploaded JPEG/PNG/WebP image and uploaded PDF visual aid.
- [ ] Verify the product appears in Admin Products, Home, Products, Product Detail, and Brand Portfolio.
- [ ] Edit every field; confirm slug changes when `brandName` changes and old public slug no longer resolves.
- [ ] Archive a product; confirm it remains visible as Archived in admin and is hidden publicly.
- [ ] Test required-field errors, invalid category/brand ID, invalid dosage form, over-limit text, malformed/non-HTTPS URLs.
- [ ] Attempt two products whose names normalize to the same slug; verify a clear, usable duplicate-slug error.
- [ ] Test image/PDF MIME mismatch, forged signature, unsupported type, 8 MB + 1 byte, and network/Cloudinary failure.

### `/admin/brands` — Brands and therapy areas

- [ ] Create/edit/delete a brand with URL logo and uploaded logo.
- [ ] Confirm renamed brand gets a new working public slug.
- [ ] Attempt duplicate name and slug-normalized duplicate names.
- [ ] Attempt to delete a brand used by a product; verify deletion is blocked with an explanatory message.
- [ ] Create/edit/delete categories.
- [ ] Attempt to delete a category used by a product; verify deletion is blocked.
- [ ] Confirm category/brand edits update public filters/cards after reload.
- [ ] Verify the loader remains stable in React Strict Mode; this specifically covers the corrected `useEffect(() => load(), [])` pattern.

### `/admin/downloads` — Downloads

- [ ] Create with an uploaded valid PDF.
- [ ] Create with a valid HTTPS PDF URL.
- [ ] Edit label, type, URL, and replace uploaded PDF.
- [ ] Confirm changed file is accessible publicly and in admin.
- [ ] Delete with confirmation; confirm it disappears publicly.
- [ ] Test invalid type, missing label, invalid URL, non-PDF, forged PDF bytes, and file larger than 8 MB.
- [ ] Verify loader stability in Strict Mode, covering the corrected `useEffect` issue.

### `/admin/careers` — Jobs and applications

- [ ] Post a job; verify public visibility.
- [ ] Edit a job’s title/location/experience/description.
- [ ] Close/reopen using the toggle; verify public visibility changes correctly.
- [ ] Delete a job with no applications.
- [ ] Submit an application, then attempt to delete its job; verify deletion is blocked and “Close” remains available.
- [ ] Verify applications table populates with resume download links.
- [ ] Test every application status through API and verify whether the admin UI exposes the expected workflow.
- [ ] Test malformed/overlong job fields and partial-update behavior.
- [ ] Verify loader stability in Strict Mode, covering the corrected `useEffect` issue.

### `/admin/inquiries` — Inquiries

- [ ] Verify all inquiry types display.
- [ ] Filter General, Distributor, Doctor, then All.
- [ ] Change each inquiry through New → Followed Up → Closed.
- [ ] Reload and verify persisted status.
- [ ] Confirm long messages/details do not break table layout.
- [ ] Test expired session during status update.

### `/admin/journey` — Journey editor

- [ ] Create event with date, title, description, order, and no image.
- [ ] Create event with one image URL and with several newline-separated URLs.
- [ ] Create event with one, four, and ten uploaded photos.
- [ ] Attempt eleven uploads; verify rejection.
- [ ] Edit an event: remove one URL, replace a URL, add uploaded photos, modify date/order.
- [ ] Confirm `imageUrl` cover and `imageUrls` gallery remain synchronized on public page.
- [ ] Delete with confirmation and verify public disappearance.
- [ ] Test required fields, invalid date, negative/non-integer order, title/body limits, unsupported/forged image, file larger than 8 MB, and request total of ten 8-MB files.
- [ ] Verify loader stability in Strict Mode, covering the corrected `useEffect` issue.

### `/admin/content` — Page Content

For each tab — Site, Home, About, Products, Brands, Journey, Downloads, Careers, Contact:

- [ ] Change one short field and one multiline field.
- [ ] Save, reload the relevant public page, and confirm exact persisted values render.
- [ ] Switch tabs without saving; verify the expected unsaved-change behavior.
- [ ] Test empty text, very long text, and special characters.
- [ ] Confirm invalid key requests are rejected server-side.
- [ ] Confirm content object updates do not erase unrelated default fields after reload.
- [ ] Test expired session/CSRF failure during save.

### `/admin/settings` — Site settings, Home, About sections

**Company/contact settings**

- [ ] Edit all contact, social, GST, license, map, footer, logo, and favicon fields.
- [ ] Verify Contact, header/footer, WhatsApp/call buttons, and map reflect changes.
- [ ] Upload valid logo/favicon image; test URL and no-image fallback.
- [ ] Test invalid URLs, invalid email/phone, overly long text, unsupported/forged image, and 8-MB boundary.

**Home settings**

- [ ] Edit hero heading, subtext, image URL, intro, and uploaded hero image.
- [ ] Confirm Home shows changes after reload.
- [ ] Test required text and URL validation failures.
- [ ] Test file upload replacement and Cloudinary failure behavior.

**About sections**

- [ ] Create each valid `kind`: story, vision, mission, credibility, director, custom.
- [ ] For director, enter name/designation and verify leadership rendering.
- [ ] Edit order and confirm public ordering.
- [ ] Upload/replace image, remove it through URL field, and confirm fallback.
- [ ] Delete a section with confirmation.
- [ ] Test title/body/order limits and invalid kind.

## Cross-cutting file upload tests

Run these against every applicable screen: brand logo, product image, product PDF, download PDF, application resume, Journey photos, settings logo/favicon/hero, About image.

- [ ] Valid JPEG, PNG, WebP image succeeds where images are accepted.
- [ ] Valid PDF succeeds where PDF is accepted.
- [ ] Valid PDF/DOC/DOCX succeeds for a resume.
- [ ] GIF, SVG, EXE, ZIP, HTML, renamed-extension file, and valid MIME with invalid magic bytes are rejected.
- [ ] 8 MB exactly versus 8 MB + 1 byte.
- [ ] Ten Journey images accepted; eleven rejected.
- [ ] Cloudinary unavailable/missing credentials shows a controlled failure and does not create a broken DB record.
- [ ] Remove a file URL from an editor and verify DB/UI effect; note Cloudinary asset deletion is intentionally not implemented.

## Fragile or broken behavior found during review

1. **Public 404s can show unrelated draft data.**  
   `ProductDetail` starts with a draft product and ignores API errors; an invalid or archived slug can display the first draft product. `BrandProducts` only updates state when server returns products, so a valid brand with zero active products can show a different draft brand/product list. These should become explicit “not found” / empty states.

2. **Empty real collections are masked by draft content.**  
   Products, Brands, Journey, Downloads, Careers, About, and Home commonly substitute draft records when the API returns an empty array. This is intentional for offline drafts, but in a live configured production database it hides genuine empty states and can look like stale/deleted content.

3. **Public form failures are misleading.**  
   Careers and Inquiry forms report that the backend is disconnected for every error—including validation errors, file rejection, rate limiting, and server errors. Show the returned API message instead.

4. **Admin mutation screens lack consistent error handling.**  
   Most admin create/update/delete functions do not catch errors, so invalid input, expired session, CSRF error, rate limit, or Cloudinary failure can become an unhandled promise rather than a visible message.

5. **Home save is likely fragile with `featuredCategories`.**  
   `/admin/home-page` returns populated category objects. `AdminSettings` serializes every `home` property into `FormData`; a populated array becomes a string such as `[object Object]`, but server validation expects an array. The UI does not expose featured-category selection either. Manually test Home save immediately.

6. **Downloads accepts “no actual file” through validation.**  
   `fileUrl` is optional in route validation, while the model requires `fileUrl`; submitting without URL or upload likely becomes a server/model error instead of a clear 422 message.

7. **Journey URL entries are length-validated but not URL-validated individually.**  
   Test malformed and non-HTTPS URLs carefully; uploaded files are strongly validated, but typed gallery URLs are not equivalently constrained.

8. **No frontend route guard.**  
   Direct unauthenticated `/admin/*` navigation renders the admin shell until API calls fail. The backend prevents data access/writes, but UX should redirect through `/auth/me`.

9. **Application status API has no admin control.**  
   The backend supports `new`, `reviewed`, `closed`, but Admin Careers only lists applications; it does not allow status changes.

10. **Encoding artifacts are visible in source.**  
    Several admin confirmation strings and separators render as `â€œ` / `Â·` in source. Verify browser text; if visible, normalize file encoding to UTF-8.

## Automated-test suggestions

Worth adding before launch:

- Auth integration tests: correct Gmail-dot email behavior, HS256-only JWT verification, expiry, lockout, logout, 401/403 CSRF enforcement.
- Upload integration tests: MIME/signature mismatches, 8-MB boundary, ten-vs-eleven Journey photos, resume formats.
- API tests for product/brand/category referential-delete protection, archive visibility, duplicate slug handling, and non-destructive seed idempotence.
- Frontend tests for ProductDetail/BrandProducts 404 and zero-state behavior, admin error rendering, and the Home `featuredCategories` serialization case.