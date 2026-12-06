# Cloudflare migration — isolated preview, NOT production-ready

The existing Node server and main branch are unchanged. This preview serves the existing Vite build and read-only public CMS data from D1. It does not implement authentication, administrative writes, analytics, newsletters, feedback, smart-link creation, wallpaper downloads, prompt counters, or attachment scanning. It must not replace the live domain until those are migrated and tested.

## Create a test environment
1. Clone the cloudflare-migration branch. Use the Node version supported by the project's Vite dependencies.
2. Run npm ci (or npm install if no lockfile), then npm run build and node --test cloudflare/worker.test.mjs.
3. In a Cloudflare account on Workers Free, create an isolated D1 database named saeed-ayidh-preview and replace REPLACE_WITH_D1_DATABASE_ID in wrangler.preview.jsonc with its actual ID.
4. Run npx wrangler d1 migrations apply saeed-ayidh-preview --remote --config wrangler.preview.jsonc.
5. Optionally export a backed-up CMS JSON locally: node cloudflare/export-public-cms.mjs /private/path/cms.json > /private/path/public-cms.sql. Run npx wrangler d1 execute saeed-ayidh-preview --remote --file /private/path/public-cms.sql --config wrangler.preview.jsonc. Do not upload backups or the generated SQL to GitHub. Export replaces preview public fields only. Fields larger than the SQL statement limit require a separate migration.
6. Optional public images: configure an R2 bucket binding MEDIA in the preview config only after verifying R2 billing requirements. Upload only existing public image files under public-media/ with original filenames. Never upload private feedback attachments, credentials or session files to that prefix. Images without a binding return 404.
7. Run npx wrangler deploy --config wrangler.preview.jsonc. Use the workers.dev preview URL only; no custom domain, no DNS changes. For private testing, restrict access through Cloudflare Access before sharing the URL. The preview is not a replacement for the full site.

## Production migration gates
- Recover Render runtime files (data, CMS, smart links, prompt counts, analytics, public images and private attachments) and secrets securely. The Git repository does not include data/cms.json.
- Preserve PBKDF2 password hashes and secure sessions, distributed abuse controls, and transactional CMS writes. Check Workers Free CPU constraints before choosing an authentication implementation.
- Replace local storage with a transactional durable design; split large content into records, and separate private submissions from public content. Preserve private attachments behind authorization and antivirus scanning; do not accept unscanned attachments.
- Port and test all existing API routes, metadata, media ranges, redirects and content migrations. Verify persisted writes after redeploy and test backup restoration.
- Confirm free quotas and R2 payment requirements; no guarantee of zero cost if usage exceeds included quotas.
- Only after full acceptance, migrate DNS for www.saeedbinayidh.com and apex, and keep rollback configuration. Render's past invoice remains outstanding.

Reference: https://developers.cloudflare.com/workers/static-assets/ and https://developers.cloudflare.com/workers/platform/limits/
