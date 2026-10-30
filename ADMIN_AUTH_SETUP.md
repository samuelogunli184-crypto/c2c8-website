# C2C8 admin password recovery setup

In Supabase Dashboard -> Authentication -> URL Configuration, add these password-recovery page URLs to Additional Redirect URLs:

- http://localhost:5173/admin/reset-password.html
- http://127.0.0.1:5173/admin/reset-password.html
- Your deployed preview URL, such as https://preview-host/admin/reset-password.html
- Your production URL, such as https://production-domain/admin/reset-password.html

The login page builds the redirect URL from window.location.origin, so the same frontend code works across local, preview, and production hosts. The Supabase publishable key is used through src/supabase.js; no service-role key is included.
