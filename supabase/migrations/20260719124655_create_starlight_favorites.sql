/*
# Create favorites and recently-viewed tables for Starlight Time Machine

## Summary
This migration creates the persistence layer for the "Starlight Time Machine"
experience. The app is intentionally single-tenant (no sign-in screen) — the
favorites, bookmarks, and recently-viewed stars are shared/public across all
visitors of this demo, so the anon-key client can read and write them freely.

## New Tables
1. `star_favorites`
   - `id` (uuid, primary key)
   - `star_id` (text, not null) — the star identifier from the in-app catalog
   - `star_name` (text, not null) — denormalized for quick display
   - `created_at` (timestamptz, defaults to now())
   - Unique constraint on `star_id` so each star can only be favorited once.

2. `star_recently_viewed`
   - `id` (uuid, primary key)
   - `star_id` (text, not null)
   - `star_name` (text, not null)
   - `viewed_at` (timestamptz, defaults to now())
   - Unique constraint on `star_id` so re-viewing a star updates the timestamp
     via ON CONFLICT upsert rather than creating duplicates.

## Security
- RLS is enabled on both tables.
- Because the app has NO sign-in screen, all CRUD policies are scoped to
  `TO anon, authenticated` with `USING (true)` / `WITH CHECK (true)`. The data
  is intentionally public/shared (a single-tenant demo), so this is the
  correct policy — not a shortcut around ownership checks.

## Important Notes
1. Both tables are safe to re-run (IF NOT EXISTS + DROP POLICY IF EXISTS).
2. No foreign keys to `auth.users` — this is a no-auth app.
3. The `star_id` values correspond to the catalog in `lib/stars.ts`.
*/

CREATE TABLE IF NOT EXISTS star_favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  star_id text NOT NULL,
  star_name text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE (star_id)
);

ALTER TABLE star_favorites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_favorites" ON star_favorites;
CREATE POLICY "anon_select_favorites" ON star_favorites FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_favorites" ON star_favorites;
CREATE POLICY "anon_insert_favorites" ON star_favorites FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_favorites" ON star_favorites;
CREATE POLICY "anon_delete_favorites" ON star_favorites FOR DELETE
  TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS star_recently_viewed (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  star_id text NOT NULL,
  star_name text NOT NULL,
  viewed_at timestamptz DEFAULT now(),
  UNIQUE (star_id)
);

ALTER TABLE star_recently_viewed ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_recently_viewed" ON star_recently_viewed;
CREATE POLICY "anon_select_recently_viewed" ON star_recently_viewed FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_recently_viewed" ON star_recently_viewed;
CREATE POLICY "anon_insert_recently_viewed" ON star_recently_viewed FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_recently_viewed" ON star_recently_viewed;
CREATE POLICY "anon_update_recently_viewed" ON star_recently_viewed FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_recently_viewed" ON star_recently_viewed;
CREATE POLICY "anon_delete_recently_viewed" ON star_recently_viewed FOR DELETE
  TO anon, authenticated USING (true);
