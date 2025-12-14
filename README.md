# ThreadPro (ThreadAura) - Custom Embroidery Platform MVP

A minimal viable product for a custom embroidery platform allowing users to browse products, design custom embroidery, and place orders.

## Features

- 🎨 **Product Catalog**: Browse embroidery products
- ✏️ **Design Studio**: Create custom designs using Fabric.js
  - Add text
  - Upload images
  - Interactive canvas
- 💰 **Dynamic Pricing**: Automatic price calculation based on design complexity
- 🛒 **Shopping Cart**: Add designed items to cart
- 📦 **Order Management**: Complete checkout and order processing
- ⚙️ **Background Worker**: Async order processing with BullMQ

## Tech Stack

### Frontend
- Next.js 16 (App Router)
- React 19
- TypeScript
- Fabric.js (design canvas)
- Zustand (state management)
- Tailwind CSS 4
- Axios

### Backend
- Node.js + Express
- TypeScript
- Prisma ORM
- PostgreSQL
- Redis
- BullMQ (job queue)

### Infrastructure
- Docker & Docker Compose
- PostgreSQL 15
- Redis 7

## Project Structure

```
threadpro/
├── infra/
│   └── docker-compose.yml
└── packages/
    ├── backend/
    │   ├── prisma/
    │   │   ├── schema.prisma
    │   │   └── seed.ts
    │   └── src/
    │       ├── server.ts
    │       ├── worker.ts
    │       └── services/
    │           └── priceCalculator.ts
    └── frontend/
        └── src/
            ├── app/
            │   ├── page.tsx (home)
            │   ├── products/
            │   ├── cart/
            │   └── checkout/
            ├── components/
            │   ├── Studio.tsx
            │   └── Navigation.tsx
            ├── store/
            │   ├── useCartStore.ts
            │   └── useDesignStore.ts
            └── lib/
                └── api.ts
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- Docker and Docker Compose (for database & Redis)
- npm or yarn

### Option 1: Docker Compose (Recommended)

1. **Clone the repository**
   ```bash
   cd threadpro
   ```

2. **Start all services with Docker**
   ```bash
   cd infra
   docker compose up -d
   ```

   This will start:
   - PostgreSQL on port 5432
   - Redis on port 6379
   - Backend API on port 4000
   - Frontend on port 3000
   - Background worker

3. **Run database migrations**
   ```bash
   cd packages/backend
   npx prisma migrate dev
   ```

4. **Seed the database**
   ```bash
   npm run seed
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:4000/api/health

### Option 2: Local Development (Without Full Docker)

1. **Start PostgreSQL and Redis with Docker**
   ```bash
   cd infra
   docker compose up -d postgres redis
   ```

2. **Backend Setup**
   ```bash
   cd packages/backend
   
   # Install dependencies
   npm install
   
   # Copy environment file
   cp .env.example .env
   
   # Generate Prisma client
   npx prisma generate
   
   # Run migrations
   npx prisma migrate dev
   
   # Seed database
   npm run seed
   
   # Start development server
   npm run dev
   ```

3. **Worker Setup** (in a new terminal)
   ```bash
   cd packages/backend
   npm run worker
   ```

4. **Frontend Setup** (in a new terminal)
   ```bash
   cd packages/frontend
   
   # Install dependencies
   npm install
   
   # Start development server
   npm run dev
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:4000/api/health

## Environment Variables

### Backend (.env)
```env
DATABASE_URL="postgresql://user:password@localhost:5432/threadaura"
REDIS_HOST="localhost"
REDIS_PORT="6379"
PORT=4000
```

### Frontend
Set in docker-compose.yml or create `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

## API Endpoints

### Products
- `GET /api/products` - List all products
- `GET /api/products/:id` - Get product by ID

### Designs
- `POST /api/designs/validate` - Validate design data
- `POST /api/designs/calculate-price` - Calculate price for design
- `POST /api/designs` - Save design

### Orders
- `POST /api/orders/create` - Create new order
- `GET /api/orders/:orderId` - Get order details

## User Flow

1. **Browse Products** → Navigate to /products
2. **Select Product** → Click "Customize" 
3. **Design** → Use Studio to add text/images
4. **Save & Add to Cart** → Design is priced and added to cart
5. **Checkout** → Fill in order details
6. **Place Order** → Order is created and queued for processing

## Database Schema

- **Product**: Base product catalog
- **Design**: Fabric.js canvas data + preview
- **Order**: Customer orders with status
- **OrderItem**: Line items linking products and designs
- **OrderStatusHistory**: Order status audit trail

## Development Notes

- Frontend uses Next.js App Router with Client Components for interactive features
- Fabric.js is loaded client-side only (SSR disabled)
- Cart state persists in localStorage via Zustand
- Price calculation includes base price + complexity multipliers
- BullMQ worker simulates order processing async

## Testing

### Manual Testing Checklist
- [ ] View products list
- [ ] Open product design studio
- [ ] Add text to canvas
- [ ] Upload image to canvas
- [ ] Save design and verify price calculation
- [ ] Verify design added to cart
- [ ] View cart with design preview
- [ ] Complete checkout form
- [ ] Verify order creation
- [ ] Check backend logs for worker processing

### Backend Tests
```bash
cd packages/backend
npm test
```

## Future Enhancements

- User authentication
- Payment integration (Stripe)
- Real embroidery file generation
- Advanced design tools
- Order tracking dashboard
- Admin panel
- Email notifications

## License

MIT

## Support

For issues or questions, please open a GitHub issue.
