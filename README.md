# Gashaw Kidanu — Professional Portfolio

A responsive portfolio for cybersecurity and information security work, software projects, and professional profile content. The existing editorial visual identity is retained, with a Supabase-backed content studio for managing published portfolio entries without editing React components.

## Features

- Public home, about, project index and case studies, experience, skills, education, certifications, publications, achievements, CV, and contact pages.
- Project search and category filters; detail pages use stable project slugs.
- A private `/admin` content studio with password, magic-link, and password-recovery sign-in; dashboard counts; draft/publish controls; featured items; ordering; and CRUD for each content collection.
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
2. Run every file in [`supabase/migrations/`](./supabase/migrations/) in filename order. The first migration creates the content and administrator tables, row-level policies, storage buckets and policies, private CV metadata, contact rate limits, and project/skill seed content. The second adds the verified Wegagen Bank role titles as drafts; it does not invent employment dates or responsibilities.
3. In Supabase Auth, enable email/password sign-in and email sign-in links, disable public sign-ups, and require email confirmation according to your account policy. Add `https://gashawkidane.vercel.app/admin`, `https://gashawkidane.vercel.app/admin?recovery=1`, and the corresponding local `http://localhost:3000/admin` URLs to the allowed redirect URLs. Confirm the administrator email before using password recovery.
4. Create the administrator account in Supabase Auth, or use an existing confirmed account. To authorize an existing account, run this idempotent check-and-insert in the Supabase SQL Editor after the first migration. Replace both placeholders; the script refuses to insert unless the Auth user ID, email, and confirmation state match:

   ```sql
   do $$
   declare
     target_user_id constant uuid := 'YOUR_CONFIRMED_SUPABASE_USER_ID';
     target_email constant text := lower('YOUR_CONFIRMED_ADMIN_EMAIL');
   begin
     if not exists (
       select 1
       from auth.users
       where id = target_user_id
         and lower(email) = target_email
         and email_confirmed_at is not null
     ) then
       raise exception 'The user ID and email must match an existing, confirmed Supabase Auth user.';
     end if;

     insert into public.admin_users (user_id, email)
     values (target_user_id, target_email)
     on conflict (user_id) do update
       set email = excluded.email
       where public.admin_users.email is distinct from excluded.email;
   end $$;
   ```

   The signed-in account must correspond to this row. `admin_users` denies direct browser access; use the SQL Editor as the project owner. Do not add a public admin sign-up or a frontend-only password check.
6. To verify that the Auth user and allowlist row actually match, run this read-only diagnostic in the Supabase SQL Editor. It returns no password, token, or secret:

   ```sql
   select
     u.id as auth_user_id,
     u.email as auth_email,
     (u.email_confirmed_at is not null) as email_confirmed,
     a.user_id as admin_user_id,
     a.email as admin_email,
     (a.user_id is not null) as is_allowlisted
   from auth.users as u
   left join public.admin_users as a on a.user_id = u.id
   where lower(u.email) = lower('kidanugashaw@gmail.com');
   ```

   Exactly one row with `email_confirmed = true` and `is_allowlisted = true` is expected. No matching Auth row means the address differs from the actual Supabase Auth email. A matching Auth row with `is_allowlisted = false` means the insert selected no user; SQL Editor may still report a successful statement with no rows returned. If there are multiple rows, compare the authenticated UUID shown here with `admin_user_id` and authorize only the intended account.
7. In Supabase Storage, confirm that `portfolio-cv` and `portfolio-upload-staging` are private. The migration configures `portfolio-media` and `portfolio-certificates` as public, read-only asset buckets; validated uploads are copied into them by the authenticated server function. Review the migration's policies before applying it to an existing project.
8. Configure the React public URL and anon key in `.env.local` for local work. Never use the service-role key in a `REACT_APP_*` variable.

The migration can also be applied through the Supabase CLI by linking the project and pushing migrations. Keep a database backup before applying schema changes to an existing project.

## Environment variables

Copy `.env.example` and replace placeholders. Configure the same values in Vercel Project Settings → Environment Variables:

| Group | Variable | Exposure / Vercel environments | Required when |
| --- | --- | --- | --- |
| Public website | `REACT_APP_SUPABASE_URL` | Embedded in browser bundle; Production and Preview (Development for local `vercel dev`) | Live public content and browser authentication |
| Public website | `REACT_APP_SUPABASE_ANON_KEY` | Public by design; Production and Preview (Development for local `vercel dev`); protect data with RLS | Live public content and browser authentication |
| Server content and auth | `SUPABASE_URL` | Server-only; Production and Preview (Development for local `vercel dev`) | Any Supabase-backed Vercel function |
| Server content and auth | `SUPABASE_ANON_KEY` | Server-only; Production and Preview (Development for local `vercel dev`) | Server-side access-token verification |
| Server content and auth | `SUPABASE_SERVICE_ROLE_KEY` | **Secret, server-only**; Production and Preview as needed (Development only in a local server environment) | Any Supabase-backed Vercel function; obtain from Supabase API settings |
| Optional contact delivery | `RESEND_API_KEY` | **Secret, server-only**; Production and Preview if contact delivery is enabled | Sending contact form messages; obtain from Resend |
| Optional contact delivery | `CONTACT_TO_EMAIL` | Server-only; same environments as Resend | Destination mailbox |
| Optional contact delivery | `CONTACT_FROM_EMAIL` | Server-only; same environments as Resend | Sender address on a domain verified with Resend |
| Optional canonical URL | `SITE_URL` | Server-only; Production and Preview if they need separate sitemap origins | Defaults to `https://gashawkidane.vercel.app`; set to the canonical deployment origin |

Obtain the Supabase project URL and public anon key from Supabase Project Settings → API; obtain the service-role key from the same server-side key settings. Use Vercel's encrypted environment-variable settings for server secrets. Set the public `REACT_APP_*` values for every build environment that needs live content, because they are embedded at build time. Keep `.env.local` out of Git and rotate a secret immediately if it is exposed.

## Using the admin studio

After completing Supabase setup and deploying the environment variables:

1. Visit `/admin` and sign in with the allowlisted account's password or request a one-time email sign-in link. Use **Forgot password?** for Supabase email recovery.
2. Create and publish projects, experience, education, skills, certifications, publications, and achievements. Draft entries remain private to authenticated administrators.
3. Set project categories, featured state, order, repository/demo/documentation links, and project media in the project editor.
4. Upload a PDF in **CV and resume** to make it the current public version. Replaced versions remain private and can be removed from the studio.
5. Published content is read by the public site immediately. Review public pages after publishing; do not add unverified credentials, achievements, or outcomes.

If an email link does not arrive, verify that the Auth email provider, redirect URL, and administrator row are configured. Never share service-role or Resend keys in an issue or chat.

## Deployment

The verified public production origin is `https://gashawkidane.vercel.app`. Connect the repository to Vercel with `master` as the production branch. Vercel detects the Create React App build and `api/` functions; the build command is `npm run build`, the output directory is `build`, and `/sitemap.xml` rewrites to the sitemap function. Vercel provides HTTPS for the deployment. The SPA serves `/admin` directly; API functions are under `/api/`.

Add the environment variables above to the required Vercel environments, apply every migration in order, and verify `/admin`, `/api/content?kind=projects`, `/api/cv`, and `/sitemap.xml` after deployment. The live production site was reachable during this repair, but `/api/content?kind=projects` and `/api/content?kind=experience` returned HTTP 500 while `/admin` returned HTTP 200. This confirms a production server-function failure, but does not by itself distinguish missing/mismatched server environment variables from a Supabase/database failure; Vercel settings and Supabase project logs must be checked to determine which. The contact form also cannot send messages until Resend is configured with a verified sender.

Admin API authorization is checked on the server for every request: the access token is verified by Supabase Auth and the resulting user UUID must match `admin_users.user_id`. Missing/expired sessions return HTTP 401, signed-in non-admin users return HTTP 403, and unavailable verification dependencies return HTTP 503 with a safe message; none of these cases bypasses RLS. After deployment, verify an admin login and dashboard refresh using the intended allowlisted account. Anonymous and ordinary-user requests to `/api/admin/*` must remain rejected.

The existing repository CV is a public fallback used until an active CV is published through private storage. Treat that bundled file as intentionally public; do not put confidential or unpublished material in it. Previously uploaded CV versions remain in the private storage bucket.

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

The server tests exercise content validation, upload signature checks, and fail-closed administrator authorization, including anonymous rejection by every admin API. Keep the migration and shared content field definitions in sync when changing a collection. The public content API uses a 15-second shared-cache lifetime; admin, contact, and private CV responses remain uncached. The legacy Create React App 5 toolchain has previously reported npm audit advisories; do not apply forced upgrades without a separate build-tool migration and Vercel verification.
