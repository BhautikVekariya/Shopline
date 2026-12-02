#!/usr/bin/env bash
# Run once from repo root, after creating an EMPTY GitHub repo. Edit REPO_URL.
set -e
REPO_URL="https://github.com/BhautikVekariya/shopline.git"
git init -b main
git add .gitignore README.md && git commit -m "chore: baseline repo with gitignore and README"
git remote add origin $REPO_URL && git push -u origin main

git checkout -b feature/backend-core
git add backend/package.json backend/.env.example backend/models.js && git commit -m "feat(db): add user, product, cart, wishlist, order schemas"
git add backend/middleware.js backend/routes/auth.js backend/server.js && git commit -m "feat(auth): jwt login/register with bcrypt and role guards"
git add backend/cloud.js backend/routes/products.js && git commit -m "feat(products): CRUD with ownership check and Cloudinary upload"
git add backend/routes/cart.js backend/routes/wishlist.js && git commit -m "feat: cart and wishlist endpoints"
git add backend/routes/orders.js backend/routes/users.js backend/seed.js && git commit -m "feat(payments): Razorpay order + signature verification, order dashboards"
git push -u origin feature/backend-core
# open PR + merge (needs GitHub CLI: gh auth login)
gh pr create --base main --head feature/backend-core --title "Backend core: auth, RBAC, products, cart, payments" --body "Implements all API routes."
gh pr merge --merge --delete-branch
git checkout main && git pull

git add frontend/package.json frontend/vite.config.js frontend/index.html frontend/vercel.json frontend/.env.example frontend/src/main.jsx frontend/src/api.js frontend/src/styles.css && git commit -m "chore(frontend): vite react setup and styles"
git add frontend/src/App.jsx frontend/src/pages/Auth.jsx && git commit -m "feat(frontend): app shell, role-aware nav, auth pages"
git add frontend/src/pages/Shop.jsx frontend/src/pages/CartWishlist.jsx && git commit -m "feat(frontend): product grid, filters, wishlist, cart, Razorpay checkout"
git add frontend/src/pages/Orders.jsx frontend/src/pages/Admin.jsx && git commit -m "feat(frontend): order dashboards, product manager, user admin"
git add IMPLEMENTATION_REPORT.md && git commit -m "docs: implementation report"
git push origin main
