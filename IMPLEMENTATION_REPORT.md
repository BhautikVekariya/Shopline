# Implementation Report

## Features completed
Auth + RBAC, product CRUD with Cloudinary, search/filter, wishlist, cart, Razorpay test checkout with signature verification, role-based order views, admin stats and user management, Render + Vercel deployment.

## How each was implemented
- **Auth/RBAC:** `middleware.js` verifies JWT, loads user from DB, `allow()` rejects other roles with 403.
- **Products:** Mongoose model with `seller` ref. An `owned` middleware blocks sales users from editing others' products.
- **Cloudinary:** multer memory storage, `upload_stream`, store URL only.
- **Cart/Wishlist:** one document per user, populated on read.
- **Payments:** `/orders/pay/create` totals the cart from DB prices, creates Razorpay order. `/orders/pay/verify` recomputes HMAC-SHA256, checks amount and duplicates, saves order, clears cart.
- **Dashboards:** one `/orders` endpoint filters by role. `/orders/stats` is admin-only.

## Challenges and fixes
- Preventing price tampering: totals always computed server-side.
- Sales seeing others' data in shared orders: items filtered to their own lines.
- Render free tier sleeps: first request can take ~50s.
- CORS between Vercel and Render: `CLIENT_URL` env var.

## Pending / limitations
No Razorpay webhook fallback, no pagination, no stock tracking.

## Test credentials
admin@example.com / Admin@123, sales@example.com / Sales@123, user@example.com / User@123
