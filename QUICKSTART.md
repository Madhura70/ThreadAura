# ThreadPro - Quick Start Guide

## 🚀 Starting the Application

### 1. Start Docker Services (PostgreSQL & Redis)
```bash
cd infra
docker compose up -d
```

### 2. Start Backend Server
```bash
cd packages/backend
npm run dev
```

### 3. Start Frontend Server
```bash
cd packages/frontend
npm run dev
```

### 4. Access the Application
- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:4000

## 📦 Database Setup (First Time Only)

### Apply Migrations
```bash
cd packages/backend
npx prisma migrate deploy
```

### Seed Products
```bash
cd packages/backend
node scripts/seed-products.js
```

## 🛑 Stopping the Application

### Stop Docker Services
```bash
cd infra
docker compose down
```

### Stop Dev Servers
Press `Ctrl+C` in each terminal running the dev servers.

## 🔑 Environment Variables

Make sure these files exist:
- `packages/backend/.env` - Backend configuration
- `packages/frontend/.env.local` - Frontend configuration

## 📝 Key Features

✅ Modern landing page with hero section
✅ 8 pre-seeded products (T-Shirt, Hoodie, Cap, etc.)
✅ Design studio with Fabric.js
✅ Stripe payment integration
✅ Email notifications
✅ Admin dashboard
✅ Order tracking
✅ User authentication
✅ Address management

## 🎨 Admin Access

To create an admin user, update the user's role in the database:
```sql
UPDATE "User" SET role = 'admin' WHERE email = 'your-email@example.com';
```

## 📚 Documentation

- **Walkthrough**: `.gemini/antigravity/brain/.../walkthrough.md`
- **Task List**: `.gemini/antigravity/brain/.../task.md`

## 🐛 Troubleshooting

### Port Already in Use
If ports 3001, 4000, 5433, or 6379 are in use:
1. Stop other services using those ports
2. Or change ports in `.env` files

### Database Connection Issues
1. Make sure Docker is running: `docker ps`
2. Check PostgreSQL is accessible: `docker logs infra-postgres-1`
3. Verify connection string in `packages/backend/.env`

### Products Not Showing
Run the seed script:
```bash
cd packages/backend
node scripts/seed-products.js
```

## 🎯 Next Steps

1. Create an account at http://localhost:3001/signup
2. Browse products at http://localhost:3001/products
3. Customize a product and add to cart
4. Complete checkout with Stripe test cards
5. Track your order at http://localhost:3001/orders

Enjoy building with ThreadPro! 🎉
