# Deploy CodeCache on Render and Vercel

This guide prepares the Django API on Render and the Vite site on Vercel. Both services use the existing Supabase project. Each Render build runs Django migrations and ensures the persistent request-throttling cache table exists.

## Free plan limits

- Render Free web services sleep after 15 minutes without traffic and can take about a minute to start again. Render describes the free service as suitable for hobby projects and previews, and advises against using it for production applications. An API call made during wake-up can take longer than usual.
- Vercel Hobby is limited to non-commercial personal use. Check Vercel's current [Hobby fair-use policy](https://vercel.com/docs/limits/fair-use-guidelines) if the project is used for business or financial gain.

Public login and registration, AI requests, code execution, and analytics writes have server-side request limits. The production limits use the persistent cache table in the configured Supabase database, so they survive Render restarts.

## 1. Prepare GitHub

Commit and push the deployment files and the CodeCache app to a GitHub repository. This repository contains both apps. Keep `backend/.env` and `frontend/.env` out of Git. Their `.env.example` templates are safe to commit.

## 2. Back up Supabase and choose its connection string

The first Render build, and each later build, runs pending Django migrations against the configured Supabase database and ensures the `django_cache` table exists. This adds a small table to the existing project; it does not create or switch databases. The table stores request-throttle counters across Render restarts. Back up the database and review the migrations in `backend/apps/*/migrations/` before you create the Render service and before deploying schema changes later.

In the Supabase project, open **Connect** and select the **Session pooler** connection string, using port **5432**. Render Free uses an IPv4 network. The session pooler is reachable over IPv4 and works with Django migrations. Use the complete connection string as Render's `DATABASE_URL`. Keep its username and password private, and URL-encode special characters in the password.

Do not use the Supavisor transaction pooler on port 6543 for this deployment. See Supabase's [connection options](https://supabase.com/docs/guides/database/connecting-to-postgres) for details.

## 3. Create the Render API

1. Sign in to Render and choose **New → Blueprint**.
2. Connect the GitHub repository and select its deployment branch.
3. Set the Blueprint file path to `render.yaml` at the repository root.
4. When prompted for `SECRET_KEY`, generate one locally with `python -c "import secrets; print(secrets.token_urlsafe(64))"` and paste the result into Render's secret field. Do not commit the generated key.
5. Set `DATABASE_URL` to the Supabase Session pooler URL from step 2.
6. For `FRONTEND_URL`, enter `https://codecachee.vercel.app` temporarily if you do not know the Vercel hostname yet. Replace it with the exact Vercel domain after step 4.
7. Review the planned service and create it. Render installs the production requirements, checks Django's production settings, collects static files, runs migrations, ensures the throttle-cache table exists, then starts Gunicorn. The health check uses `/`.

Wait for the first deploy to finish. Render assigns a hostname such as `https://codecache-6on4.onrender.com`. Open that URL and confirm the JSON response reports `"status":"ok"`.

### Optional backend features

Set optional values in the Render service's **Environment** settings if you use these features:

- `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, and `SUPABASE_BUCKET` for media uploads and storage.
- `GROQ_API_KEY` and `GROQ_MODEL` for the AI Code Doctor and generated quizzes.
- `JDOODLE_CLIENT_ID`, `JDOODLE_CLIENT_SECRET`, `JDOODLE_API_URL`, and `JDOODLE_VERSION_INDEX` for real code execution.

Provider credentials belong in Render's backend environment only. Leave optional features unconfigured if you do not have their provider credentials.

## 4. Create the Vercel site

1. Sign in to Vercel and import the same GitHub repository as a new project.
2. Set **Root Directory** to `frontend` and keep the `frontend/vercel.json` settings enabled.
3. In **Environment Variables**, add `VITE_API_URL` with your Render API URL, including `/api/v1`, for example `https://codecache-6on4.onrender.com/api/v1`.
4. Add `VITE_USE_MOCK` with value `false`.
5. Apply both variables to **Production**. If you also want Vercel Preview builds, apply them to **Preview** too so those builds pass validation. Preview sites cannot call the API until you add their exact HTTPS origin (or a stable preview domain) as `CORS_ALLOWED_ORIGINS` in Render. Do not use a wildcard. For the first deploy, Production is simplest.
6. Note the exact production domain Vercel assigns, currently `https://codecachee.vercel.app`.

The Vercel build command checks that `VITE_API_URL` is a public HTTPS URL and that the production bundle does not enable mock data. It also reads the public language catalog and lesson content from Render and pre-renders SEO pages, `sitemap.xml`, and `llms.txt`; if the catalog is unavailable, the build stops rather than emit an incomplete sitemap. The rewrites in `frontend/vercel.json` serve static reference and guide snapshots on direct links, route the known React app pages, and use the branded 404 page for unknown URLs.

## 5. Set the exact frontend origin on Render

Return to the Render service's **Environment** settings. Set `FRONTEND_URL` to the exact Vercel production origin, with the `https://` scheme and no trailing slash or path. Save the changes and wait for Render to finish redeploying.

The production API accepts cross-origin requests only from this exact configured origin. The included configuration intentionally does not allow wildcard origins or arbitrary preview deployments.

## 6. Check the live app

Open the Vercel production domain and check the main workflows:

1. Load the language catalog and open a reference page.
2. Register a regular account, sign in and refresh the page.
3. Mark a topic complete and save a snippet.
4. Try the playground. Real code execution requires JDoodle credentials.
5. Open the AI features if Groq credentials were configured.

The first request after the Render service has slept may show a delay while it starts. Keep the Render health response available for checking API status. Verify Vercel preview domains separately before adding any origin to CORS.

For optional UptimeRobot monitoring, use `https://<your-render-host>/warmup/`. The endpoint accepts both GET and HEAD requests and runs a lightweight `SELECT 1` against Supabase; it returns HTTP 503 if the database is unavailable. Render Free spins down after 15 minutes without inbound requests, so a monitor interval shorter than 15 minutes can keep the Render service active, but consumes its free instance hours. Supabase Free may pause projects with insufficient database activity over a rolling week; this probe creates database activity, but Supabase does not guarantee that any particular probe frequency will prevent pausing. See [Render's free service limits](https://render.com/docs/free) and [Supabase's project pausing policy](https://supabase.com/docs/guides/platform/free-project-pausing).

Render Free does not provide service shell or SSH access. To create the first Django superuser, run `python manage.py createsuperuser` from your own machine with the production environment variables set for that PowerShell session: `DJANGO_SETTINGS_MODULE=config.settings.production`, `SECRET_KEY` (the same value stored in Render), `DATABASE_URL` (the Supabase session-pooler URL), `RENDER_EXTERNAL_HOSTNAME` (the Render API host without `https://`), and `FRONTEND_URL` (the exact Vercel origin). Use the backend virtual environment and clear those session variables when finished. This command connects to the production Supabase database and creates an account there. Then sign in at `https://<your-render-host>/admin/`.

## Files prepared for deployment

- `render.yaml` defines the Render Free API service, health check, build, migrations, and start command.
- `backend/config/settings/production.py` configures HTTPS, strict CORS, console logging, WhiteNoise, and the Render hostname.
- `backend/requirements/production.txt` defines the backend install set. Django 5.2 LTS is selected in `backend/requirements/base.txt`.
- `frontend/vercel.json` configures the Vite build, SEO snapshots, known React route rewrites, and security headers; `frontend/public/404.html` provides the unknown-route page.
- `frontend/vite.config.js` validates the production API URL during Vercel builds.
- `README.md` links back to this guide.
