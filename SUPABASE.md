# Enable free progress sync

[SQL to paste](supabase/user_progress.sql) · [Browser settings](site/config.js) · [Supabase dashboard](https://supabase.com/dashboard) · [Skillgrid](https://404migznotfound.github.io/skillgrid/)

For a new project, follow the steps below. Skip table creation on the existing Skillgrid project.

Guest progress, export and import work with both settings empty. While signed out, the app loads no Supabase SDK and makes no Supabase requests when unconfigured. You can leave it this way indefinitely.

## 1. Create the progress tables

1. Choose a **Free** Supabase organization and create a project. Skip upgrades and paid add-ons. Keep the database password private.
2. Open **SQL Editor → New query**. Paste the entire contents of [user_progress.sql](supabase/user_progress.sql), from `begin;` through `commit;`, and select **Run** once.
3. Verify that **Table Editor → public → user_progress** shows RLS enabled. If the table already exists, stop and inspect its schema. This script deliberately avoids replacing existing data.
4. Keep the Supabase Data API enabled with `public` exposed. The script grants authenticated users their own row only. Guests have no database access. No client can reassign or delete a row.

4. Run [living_world.sql](supabase/living_world.sql) after the original schema. For a version 3 upgrade, keep the existing progress table and apply only this additional script. It leaves earlier progress in place. Check that **user_world**, **user_mastery** and **user_challenges** each have RLS enabled and three owner policies. Each has a per-account JSON limit of 1 MiB. A pending sync warning means you should keep the local copy until the issue is resolved.

Run only the linked production SQL in Supabase. The test fixture in `tests/rls.sql` creates mock roles in an empty disposable Postgres instance.

## 2. Set the Pages return URL

Under **Authentication → URL Configuration**, enter the following exact URL as both **Site URL** and an allowed **Redirect URL**. Keep the final slash.

```text
https://404migznotfound.github.io/skillgrid/
```

Only for local testing, also allow `http://127.0.0.1:4173/`. Avoid wildcards. Skillgrid exchanges a short-lived PKCE code at the site root, so Pages needs no route rewrites. Complete confirmation links in the same browser profile that started the flow.

## 3. Enable sign-in methods

### GitHub

1. In **Supabase → Authentication → Sign In / Providers → GitHub**, copy the displayed callback URL. For standard projects it looks like `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`.
2. Open [GitHub → Settings → Developer settings → OAuth Apps → New OAuth App](https://github.com/settings/applications/new). Use **Skillgrid** as the name.
3. Enter `https://404migznotfound.github.io/skillgrid/` for **Homepage URL**. Enter the **Supabase callback URL** from step 1 for **Authorization callback URL**.
4. Register the app. Generate its client secret and copy the client ID and secret directly into Supabase’s GitHub provider settings. Enable the provider and save. Neither value belongs in this repository.

### Email and password

- Enable the **Email** provider and allow new signups. Keep **Confirm email** enabled for public registration. Sign-in uses the password directly.
- Supabase’s default email sender is restricted to project team members and has strict rate limits. For public verified signups, supply your own SMTP service with a free allowance and a permitted sender. Check that provider’s costs and limits first.
- For zero spending without an SMTP service, offer GitHub and codes to everyone. For a personal email login, use a project-team email address or create a confirmed user in **Authentication → Users** for your own verified address. Never share account passwords.
- Turning off confirmation skips email ownership verification. Avoid that setting for a public site. Password sign-in still works for existing confirmed accounts when the default mail service cannot send signup mail.

## 4. Paste the public values before committing

Copy **Project URL** from the Supabase **Connect** panel and a **Publishable key** from **Settings → API Keys**. Open [site/config.js](site/config.js) and set the two public values on lines 3 and 4. The Skillgrid deployment already has these values. For a fork, replace both or clear both before use.

```js
export const SUPABASE_URL = 'https://YOUR_PROJECT_REF.supabase.co'
export const SUPABASE_ANON_KEY = 'sb_publishable_YOUR_PUBLIC_KEY'
```

- Leave off the trailing slash and any `/rest/v1` or `/auth/v1` suffix in the project URL.
- The second field accepts the new publishable key or the legacy `anon` key. Both are public browser values. Every visitor can inspect the deployed configuration.
- Never use a secret key, `service_role` key, database password, OAuth client secret, personal access token or user session. Keep a dedicated project for Skillgrid and treat all scripts under the same GitHub Pages origin as trusted code.
- A blank pair keeps cloud sign-in hidden. The build rejects a partially filled or unrecognized pair. Review the file before committing because a failed build cannot remove secrets from Git history.

## 5. Build and verify

Run these commands in the repository root with Node.js 22 or 24. Stop an existing preview on port 4173 before starting a new one.

```powershell
npm.cmd ci --ignore-scripts
npm.cmd run install:sdk
npm.cmd test
npm.cmd run build
npm.cmd run test:browser
node serve.js --dist
```

The production build bundles the pinned Supabase client locally. Only the static `dist/` directory goes to GitHub Pages. The browser suite uses a test client for account actions. The deployment workflow runs policy tests against disposable PostgreSQL before publishing.

1. On device A, finish a lesson signed out. Select the avatar and **Copy Progress Code** for a safety copy.
2. Sign in. Wait for **Synced to Cloud**. Check that `user_progress` has one row for that Auth user.
3. On device B, complete a different lesson as a guest and sign into the same account. Both lessons should appear once. Return to device A and select **Sync now**.
4. Sign out. The guest profile should show only fresh guest work. Sign into a second account in a separate browser profile and verify that the first account’s lessons are absent.
5. To test code recovery, import the same code twice. XP should stay unchanged on the second import. A damaged code should leave the current record intact.

## What sync actually saves

| Field | Merge behavior |
| --- | --- |
| Completed node IDs | Combine unique IDs. Derive XP and unlocks from the roadmap. |
| Practice dates | Combine distinct local calendar dates. Derive streaks on each device. |
| Quiz scores | Keep the highest number of first-try correct answers, from zero to two per completed quiz. Earlier versions have no score until review. |
| Incomplete quizzes | Retain the furthest checkpoint and missed-question flags. Completion takes precedence. |
| Last selected track | Remains device-specific. Transferred to a fresh guest profile by code. |

Guest progress moves into an account-specific browser cache on sign-in. Sign-out returns to guest mode. The local cache remains on that browser for recovery, so use separate browser profiles on shared devices. Clearing site data removes cached sessions and any unsynced work.

Changes save locally first. Sync runs after login and edits, on reconnect, on returning to the tab, or with **Sync now**. The revision check retries concurrent saves. **Sync Pending** means the latest work has no confirmed cloud save yet. Retry before switching devices. A local reset affects only guests.

Progress codes use versioned base64url data with a copy-error check and optional gzip compression. Codes can include learning history, display name, preferences and your island. They exclude credentials and IndexedDB experiment files. They are portable and editable, so keep them private. A loaded page can transfer codes without a backend. The initial page load still needs the static site.

## Cost and reference links

Supabase Free has usage limits and may pause inactive projects. Keep the organization on Free, monitor usage and keep a recent progress code. A paused project can be restored in the dashboard. The app uses no paid functions, scheduled jobs or continuous polling.

- [Supabase pricing](https://supabase.com/pricing)
- [Browser API keys](https://supabase.com/docs/guides/getting-started/api-keys) and [RLS policies](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [GitHub OAuth](https://supabase.com/docs/guides/auth/social-sign-in/auth-github) and [redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)
- [Password authentication](https://supabase.com/docs/guides/auth/passwords), [SMTP restrictions](https://supabase.com/docs/guides/auth/auth-smtp) and [PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow)
