# Database Setup Instructions

Since the Supabase CLI installation failed, follow these steps to set up your database manually:

## 1. Go to Supabase Dashboard

1. Open your Supabase project dashboard
2. Go to the **SQL Editor** tab

## 2. Run the Migration Files

Run each of these SQL files in order:

### Step 1: Initial Schema
Copy and paste the contents of `supabase/migrations/20250117000001_initial_schema.sql` into the SQL Editor and run it.

### Step 2: RLS Policies  
Copy and paste the contents of `supabase/migrations/20250117000002_rls_policies.sql` into the SQL Editor and run it.

### Step 3: Seed Data
Copy and paste the contents of `supabase/migrations/20250117000003_seed_data.sql` into the SQL Editor and run it.

### Step 4: Admin Functions
Copy and paste the contents of `supabase/migrations/20250117000004_admin_functions.sql` into the SQL Editor and run it.

## 3. Create an Admin User

After running the migrations, you can create an admin user by:

1. Go to **Authentication** > **Users** in your Supabase dashboard
2. Click **Add user**
3. Enter an email and password
4. Go to **Table Editor** > **profiles**
5. Find your user and change the `role` from 'student' to 'admin'

## 4. Test the App

Once the database is set up, refresh your app and you should see:
- Default rituals in Enter/Exit Mode
- Ability to create custom rituals
- Admin dashboard (if you're logged in as admin)

## Troubleshooting

If you still see a blank page:
1. Check the browser console for errors
2. Verify your environment variables are correct
3. Make sure all migrations ran successfully
4. Check that the `profiles` table has your user with the correct role

