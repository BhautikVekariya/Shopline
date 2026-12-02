# Shopline: Role-Based E-Commerce Platform

Full-stack e-commerce app with Admin / Sales Person / User roles, enforced on the backend.

**Live Frontend:** https://YOUR-APP.vercel.app  
**Live Backend:** https://YOUR-API.onrender.com

## Stack
| Layer | Tech |
|---|---|
| Frontend | React 18 + Vite, React Router, Axios (Vercel) |
| Backend | Node.js + Express, JWT, bcrypt (Render) |
| Database | MongoDB Atlas (Mongoose) |
| Services | Cloudinary (images), Razorpay (test payments) |

## Setup
```bash
git clone <repo> && cd <repo>
# backend
cd backend && cp .env.example .env   # fill values
npm install && npm run seed && npm run dev
# frontend (new terminal)
cd frontend && cp .env.example .env
npm install && npm run dev
```
Frontend: http://localhost:5173, Backend: http://localhost:5000

## Environment variables
`backend/.env.example`: PORT, MONGO_URI, JWT_SECRET, CLIENT_URL, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET  
`frontend/.env.example`: VITE_API_URL

## Test credentials (created by `npm run seed`)
| Role | Email | Password |
|---|---|---|
| Admin | admin@example.com | Admin@123 |
| Sales Person | sales@example.com | Sales@123 |
| User | user@example.com | User@123 |

Razorpay test card: `4111 1111 1111 1111`, any future expiry, any CVV.

## Screenshots
![Shop](screenshots/shop.png) ![Cart](screenshots/cart.png) ![Dashboard](screenshots/admin.png)

## Feature Completion Summary
| Feature | Implementation Summary |
|---|---|
| Authentication | JWT (7d) + bcrypt hashing. Public signup always creates role `user`. |
| Role-Based Access | `auth` + `allow(...roles)` middleware on every protected route (403 on violation). Role is read from DB, not from the token. |
| Product CRUD | Public list/search/filter (keyword, category, price range). Create/update/delete: admin any, sales only own (ownership check on server). |
| Cloudinary | Image streamed from memory to Cloudinary; only `secure_url` saved in DB. |
| Wishlist | Add/remove per user, heart toggle on cards, wishlist page. |
| Cart | Add, change quantity, remove, header count badge. Server-side cart. |
| Razorpay | Backend creates order from DB prices; `/pay/verify` checks HMAC signature + amount, then saves order and clears cart. |
| Order history | User: own. Sales: orders containing their products (only their lines). Admin: all + status update + stats. |
| Admin users | List users, change roles, delete users. |
| Deployment | Backend on Render, frontend on Vercel. |

**Assumptions / limitations:** Signup only creates users (admin promotes). Only role `user` can use cart, wishlist and checkout. Orders are created after payment verification (no webhook fallback if the browser closes mid-payment).

## Deploy
**Render (backend):** New Web Service, root `backend`, build `npm install`, start `npm start`, add all env vars. Set `CLIENT_URL` to the Vercel URL. Run `npm run seed` once locally with the Atlas `MONGO_URI`.  
**Vercel (frontend):** Import repo, root `frontend`, framework Vite, env `VITE_API_URL=https://YOUR-API.onrender.com/api`.
