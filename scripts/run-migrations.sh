#!/bin/bash

# Script to run the new migrations for profile creation
# Make sure you're in the project root directory

echo "Running profile creation migrations..."

# Run the migration to check trigger and create profiles
echo "Running migration: check_trigger_and_create_profile"
supabase db push --include-all

echo "Migrations completed!"
echo ""
echo "Next steps:"
echo "1. Check the migration output above for any notices or errors"
echo "2. If you see 'Profile creation trigger is missing', run the fix migration"
echo "3. Refresh your app to see if the profile was created"
echo "4. If you want admin access, update your profile role to 'admin'"

