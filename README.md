# Trello Board

React + Vite app configured with the Supabase JavaScript client.

## Getting started

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from your Supabase project settings.
4. Start the app with `npm run dev`.

Import the configured client from `src/lib/supabase.js` where needed. Only use a Supabase publishable key in this browser app; never put a `service_role` key in frontend code or environment variables prefixed with `VITE_`.
