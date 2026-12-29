# NextBand login/registration — local prototype and Supabase handoff

## What is implemented
- Branded responsive public landing, `/login`, `/register`, a working dummy demo sign-in, password visibility, validation, registration and sign-out. Unauthenticated direct links to all study routes redirect to Login.
- Auth context `apps/web/src/app/auth.tsx` separates the UI from the local demo adapter `demoAuth.ts`. `AccountIdentity.id` is independent from email. The learner store only mounts after sign-in and is keyed by an immutable account ID; switching learners unmounts the old state.
- Each local demo profile keeps separate attempts, reading/writing drafts, activity, vocabulary/SRS, profile and preferences. Existing data under the earlier key remains unchanged. The registration page offers a one-time explicit copy of previous local study data; it is never automatically imported into the shared demo account.
- Password verifiers are salted PBKDF2 hashes, not raw passwords. **This is a UI/test prototype, not secure authentication or true database separation.** Browser storage and session IDs can be inspected or modified by the device owner; do not store real passwords, sensitive personal information or production user data. No email is sent and this does not perform cloud sync.
- Demo: `demo@nextband.test` / `NextBand123!`. The demo button uses the same dedicated local profile.

## When connecting Supabase
1. Use a dedicated HTTPS origin rather than the shared GitHub Pages origin before collecting user data. Client-side code on a shared origin can access the same localStorage. Configure Auth Site URL and allowed redirect URLs.
2. Replace demoAuth.ts with a Supabase Auth adapter using `signUp`, `signInWithPassword`, session restoration/auth-state listener, `signOut`, verified email and password recovery. Map AccountIdentity.id to the verified Auth user's UUID; **never** trust a local demo account ID or client-supplied email to identify a cloud user.
3. Use one Postgres database with user-owned records (not a separate database per learner). Tables should have an immutable `user_id uuid references auth.users(id)`, a per-user primary/unique key and RLS policies for SELECT/INSERT/UPDATE/DELETE using `auth.uid() = user_id`, with both USING and WITH CHECK for UPDATE. Store progress, attempts, drafts and review scheduling per user. Public content tables can have read-only access separately.
4. Use only the publishable/anon client key, never a service-role/secret key in a GitHub Pages bundle. Validate all table grants, RLS, storage bucket policies and any backend functions. Two test accounts must be unable to view/write/delete each other's records; unauthenticated access must fail.
5. Keep this demo prototype disabled once cloud auth is live. Import local data only after verified Supabase sign-in and explicit confirmation; never upload local password verifiers. Design a private offline cache/backup policy for signed-in users and clear identity-scoped sensitive in-memory state at sign-out. Do not promise offline authentication against the cloud.

Official docs:
- https://supabase.com/docs/guides/auth/passwords
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/getting-started/api-keys
