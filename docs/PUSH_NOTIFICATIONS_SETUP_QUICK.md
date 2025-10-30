# Quick Push Notifications Setup

## 1. Generate VAPID Keys

```bash
# Install web-push globally
npm install -g web-push

# Generate VAPID keys
web-push generate-vapid-keys
```

This will output something like:
```
=======================================

Public Key:
BEl62iUYgUivxIkv69yViEuiBIa40HI8YF5rq3vx5X5...

Private Key:
4K1bBdwcFexZ8-d_2v_WT6F8X7hOPUPizY7kXrsxd...

=======================================
```

## 2. Set Environment Variables

### For Local Development:
Add to your `.env.local` file:
```env
VITE_VAPID_PUBLIC_KEY=your_public_key_here
VAPID_PRIVATE_KEY=your_private_key_here
```

### For Supabase Edge Functions:
Set these in your Supabase project dashboard under Settings > Edge Functions:
- `VAPID_PUBLIC_KEY` = your public key
- `VAPID_PRIVATE_KEY` = your private key

## 3. Deploy the Edge Function

```bash
# Deploy the updated function
supabase functions deploy send-reminders
```

## 4. Test the Setup

The system will now:
1. ✅ **Detect timezone correctly** (already working)
2. ✅ **Send proper push notifications** (with VAPID keys)
3. ✅ **Handle encryption automatically** (via web-push library)

## Troubleshooting

If you see "VAPID keys not configured" error:
1. Make sure you've set the environment variables in Supabase
2. Redeploy the edge function after setting the variables
3. Check the Supabase logs for the exact error message






