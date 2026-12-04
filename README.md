# Gashaw Kidanu — Professional Portfolio

A responsive portfolio for cybersecurity and information security work, software projects, and professional profile content. The existing editorial visual identity is retained, with a Supabase-backed content studio for managing published portfolio entries without editing React components.

## Features

- Public home, about, project index and case studies, experience, skills, education, certifications, publications, achievements, CV, and contact pages.
- Project search and category filters; detail pages use stable project slugs.
- A private `/admin` content studio with email sign-in, dashboard counts, draft/publish controls, featured items, ordering, and CRUD for each content collection.
- Private CV storage with active and archived versions. The public CV endpoint only serves the active version.
- Project image and certificate uploads with file type and size restrictions.
- A validated contact form with same-origin checks, a honeypot, database-backed IP rate limiting, and server-side Resend delivery.
- Route-level code splitting, lazy-loaded below-the-fold images, reduced-motion support, page metadata, Person structured data, a dynamic sitemap endpoint, and security response headers.

## Architecture

- **Frontend:** React 18, React Router 6, and the existing Create React App build. Public pages keep the current layout and styling.
- **Content and authentication:** Supabase Auth, Postgres, and Storage. Content is stored by collection with JSONB fields; the migration seeds the existing projects and skill categories without inventing employment or credential details.
- **Server:** Vercel Node.js functions under `api/`. Public reads filter to published entries. Admin writes verify the Supabase access token and an administrator row on every request. The service-role key is server-only.
- **Files:** Project images and certificate files are uploaded to a private staging bucket, checked server-side by file signature and size, and then copied to public asset buckets. CV files are in a private bucket; the public `/api/cv` endpoint only generates a short-lived URL for the active version. Do not store confidential documents in the public asset buckets.
- **Persistence:** Public content is fetched live from Supabase, so publishing does not require a frontend rebuild. Supabase and Resend credentials must be configured before dynamic administration and contact delivery are operational.

## Requirements and local development

- Node.js 20 or newer and npm.
- A Supabase project for dynamic content, authentication, and media.
- A Resend account and verified sending domain for contact-form delivery.

Install dependencies and run the React development server:

```sh
npm ci
npm start
```

On Windows PowerShell, create `.env.local` with `Copy-Item .env.example .env.local` before adding the local values.

`npm start` serves the frontend only. To run the Vercel functions locally as well, configure the environment values below and use the Vercel CLI:

```sh
npx vercel dev
```

The site remains viewable without Supabase; the current project and skills entries use bundled fallback data. Admin editing, live database content, private CV management, and contact delivery require their external services.

## Supabase setup

1. Create a Supabase project and open its SQL Editor.
2. Run [`supabase/migrations/202612040001_portfolio_platform.sql`](./supabase/migrations/202612040001_portfolio_platform.sql). It creates the content and administrator tables, restrictive row-level policies, storage buckets and policies, private CV metadata, contact rate limits, and seed content.
3. In Supabase Auth, enable email sign-in and disable public sign-ups. Add the deployed site URL and `/admin` to the allowed redirect URLs. For local `vercel dev`, also allow `http://localhost:3000/admin`.
4. Create/invite the administrator account from the Supabase dashboard. Then add that account to the administrator allowlist in the SQL Editor:

   ```sql
   insert into public.admin_users (user_id, email)
   select id, email
   from auth.users
   where lower(email) = lower('YOUR_ADMIN_EMAIL')
   on conflict (user_id) do update set email = excluded.email;
   ```

   The signed-in email must correspond to this row. Do not add a public admin sign-up or a frontend-only password check.
5. In Supabase Storage, confirm that `portfolio-cv` and `portfolio-upload-staging` are private. The migration configures `portfolio-media` and `portfolio-certificates` as public, read-only asset buckets; validated uploads are copied into them by the authenticated server function.
6. Configure the React public URL and anon key in `.env.local` for local work. Never use the service-role key in a `REACT_APP_*` variable.

The migration can also be applied through the Supabase CLI by linking the project and pushing migrations. Keep a database backup before applying schema changes to an existing project.

## Environment variables

Copy `.env.example` and replace placeholders. Configure the same values in Vercel Project Settings → Environment Variables:

| Variable | Where | Purpose |
| --- | --- | --- |
| `REACT_APP_SUPABASE_URL` | Build time / browser | Supabase project URL |
| `REACT_APP_SUPABASE_ANON_KEY` | Build time / browser | Public Supabase key; RLS must remain enabled |
| `SUPABASE_URL` | Server only | Supabase project URL for Vercel functions |
| `SUPABASE_ANON_KEY` | Server only | Verifies Supabase access tokens |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only, sensitive | Privileged database and private CV operations |
| `RESEND_API_KEY` | Server only, sensitive | Sends contact form messages |
| `CONTACT_TO_EMAIL` | Server only | Destination mailbox |
| `CONTACT_FROM_EMAIL` | Server only | Sender on a domain verified with Resend |
| `SITE_URL` | Optional server setting | Canonical site origin used by the sitemap; defaults to the current portfolio domain |

Use Vercel's encrypted environment-variable settings for server secrets. Keep `.env.local` out of Git and rotate a secret immediately if it is exposed.

## Using the admin studio

After completing Supabase setup and deploying the environment variables:

1. Visit `/admin` and request a sign-in link using the allowlisted email.
2. Create and publish projects, experience, education, skills, certifications, publications, and achievements. Draft entries remain private to authenticated administrators.
3. Set project categories, featured state, order, repository/demo/documentation links, and project media in the project editor.
4. Upload a PDF in **CV and resume** to make it the current public version. Replaced versions remain private and can be removed from the studio.
5. Published content is read by the public site immediately. Review public pages after publishing; do not add unverified credentials, achievements, or outcomes.

If an email link does not arrive, verify that the Auth email provider, redirect URL, and administrator row are configured. Never share service-role or Resend keys in an issue or chat.

## Deployment

Connect the repository to Vercel with `master` as the production branch. Vercel detects the Create React App build and the `api/` functions automatically; the production build command is `npm run build`. Add the environment variables above to the appropriate Vercel environments, apply the database migration, and verify `/admin`, `/api/content?kind=projects`, `/api/cv`, and `/api/sitemap` after deployment.

The contact form returns an explicit configuration error until Resend is configured with a verified sender. It is limited to five messages per IP per hour using a keyed IP hash stored in Supabase; the raw IP is not stored by the rate limiter.

## Security and operations

- Supabase Auth verifies sessions; Vercel functions separately check administrator membership before every content mutation.
- RLS protects content, administrator metadata, and Storage even if a browser attempts direct requests. Staged uploads are restricted to the signed-in admin's own path; public asset buckets are read-only to browsers and are written by the authenticated server function. Never expose the service-role key.
- CV uploads are PDF-only, checked for a PDF signature, and limited to 10 MB. Archived CV files are private and are not listed or served publicly.
- Project images and certificates are stored in public buckets after server-side signature and size validation, so only upload assets intended for public display. Draft content itself is not returned by the public content endpoint.
- Contact messages are sent as plain text; the endpoint validates fields, checks same-origin requests, rejects the honeypot, rate-limits requests, and does not expose mail credentials to the browser.
- Vercel adds `nosniff`, referrer, framing, transport security, and permissions headers.
- Back up both the Supabase database and Storage assets. Backup/point-in-time recovery availability depends on the selected Supabase plan; test restores periodically.

## Maintenance and checks

```sh
npm ci
npm run build
npm test -- --watchAll=false
npm run test:server
```

The server tests exercise content validation, upload signature checks, and fail-closed administrator authorization. Keep the migration and shared content field definitions in sync when changing a collection. The legacy Create React App 5 toolchain still reports npm audit advisories; do not apply forced upgrades without a separate build-tool migration and Vercel verification.
