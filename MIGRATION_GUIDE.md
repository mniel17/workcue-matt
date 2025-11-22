# Migration Guide: Transition Library

This guide will help you run the migrations to add the transition library feature.

## Option 1: Run via Supabase Dashboard (Recommended)

1. **Open your Supabase project dashboard**
   - Go to https://supabase.com/dashboard
   - Select your WorkCue project

2. **Open SQL Editor**
   - Click on "SQL Editor" in the left sidebar
   - Click "New query"

3. **Run Migration 1: Schema Updates**
   - Copy the contents of `supabase/migrations/20250127000001_add_transition_library_fields.sql`
   - Paste into the SQL Editor
   - Click "Run" (or press Cmd/Ctrl + Enter)
   - Wait for success message

4. **Run Migration 2: Seed Library Data**
   - Copy the contents of `supabase/migrations/20250127000002_seed_transition_library.sql`
   - Paste into the SQL Editor
   - Click "Run"
   - Wait for success message (this may take a moment as it inserts 100 transitions)

5. **Verify**
   - Go to "Table Editor" → `rituals` table
   - You should see 100+ rituals with categories, role_filter, and tags
   - Check that `favorite_rituals` table exists

## Option 2: Install Supabase CLI and Run

1. **Install Supabase CLI**
   ```bash
   npm install -g supabase
   ```

2. **Login to Supabase**
   ```bash
   supabase login
   ```

3. **Link your project** (if not already linked)
   ```bash
   supabase link --project-ref your-project-ref
   ```
   (Find your project ref in Supabase dashboard → Settings → General)

4. **Run migrations**
   ```bash
   supabase db push
   ```

## Verification

After running migrations, verify:

1. **Check rituals table has new columns:**
   ```sql
   SELECT column_name, data_type 
   FROM information_schema.columns 
   WHERE table_name = 'rituals' 
   AND column_name IN ('category', 'role_filter', 'tags', 'usage_count');
   ```

2. **Check favorite_rituals table exists:**
   ```sql
   SELECT * FROM favorite_rituals LIMIT 1;
   ```

3. **Check library transitions were seeded:**
   ```sql
   SELECT COUNT(*), category 
   FROM rituals 
   WHERE is_default = true 
   GROUP BY category;
   ```
   Should show ~100 transitions across 8 categories.

## Troubleshooting

- **If you get "column already exists" errors**: The migration uses `IF NOT EXISTS`, so it's safe to run multiple times
- **If seed data fails**: Check that the rituals table exists and has the required columns
- **If you see permission errors**: Make sure you're running as the database owner or have proper permissions

## Next Steps

After migrations complete:
1. Refresh your app
2. Navigate to `/app/library` to see the transition library
3. Start browsing and favoriting transitions!

