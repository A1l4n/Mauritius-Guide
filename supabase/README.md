## Supabase setup

### 1) Create project
Create a new Supabase project in the Supabase dashboard.

### 2) Create Storage bucket
Create a bucket named `business-images` (public).

### 3) Apply schema + RLS
Open Supabase **SQL Editor** and run:
- [`supabase/schema.sql`](./schema.sql)

### 4) Environment variables
Create these env vars for the web app:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`

For the seed script only (never ship to client apps):
- `SUPABASE_SERVICE_ROLE_KEY`

