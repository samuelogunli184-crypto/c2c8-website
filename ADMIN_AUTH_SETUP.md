# C2C8 admin password recovery setup

In Supabase Dashboard -> Authentication -> URL Configuration, add these password-recovery page URLs to Additional Redirect URLs:

- http://localhost:5173/admin/reset-password.html
- http://127.0.0.1:5173/admin/reset-password.html
- Your deployed preview URL, such as https://preview-host/admin/reset-password.html
- Your production URL, such as https://production-domain/admin/reset-password.html

The login page builds the redirect URL from window.location.origin, so the same frontend code works across local, preview, and production hosts. The Supabase publishable key is used through src/supabase.js; no service-role key is included.

## Custom project categories

Apply `supabase/migrations/20261105000000_project_categories.sql` in the Supabase SQL Editor before using category management. It creates the shared category table, allows public reads and owner-only inserts, and seeds categories already used by content items. Newly created categories are then available in the dashboard and on the landing page.

To enable owner-only category deletion and live landing-page filter updates, also apply `supabase/migrations/20261105143000_project_category_deletion.sql`.
