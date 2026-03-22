# ShopAI — MERN E-Commerce Platform with AI Recommendations

A full-stack e-commerce platform built with MongoDB, Express.js, React.js, and Node.js, featuring JWT authentication, Stripe payments, and AI-powered product recommendations using OpenAI embeddings.

## Features
- **JWT Authentication** — Register, login, refresh tokens, role-based access (admin/customer)
- **Product Listings** — Full-text search, filters (category, price, sort), pagination
- **Shopping Cart** — Add, update, remove items, persistent per user
- **Stripe Checkout** — Secure server-side payment intent, webhook confirmation
- **Admin Dashboard** — Product CRUD, order management, user list, revenue stats, low-stock alerts
- **AI Recommendations** — OpenAI embeddings + cosine similarity; cold-start fallback to trending

## Tech Stack
| Layer | Technology |
|---|---|
| Frontend | React 18, Redux Toolkit, React Router v6, Stripe.js |
| Backend | Node.js, Express.js, JWT, bcrypt |
| Database | MongoDB (Mongoose), Redis (sessions/cache) |
| Payments | Stripe |
| AI | OpenAI text-embedding-3-small |
| DevOps | Docker, Docker Compose |

## Quick Start

### 1. Clone and install
```bash
git clone <your-repo-url>
cd ecommerce-platform
npm run install-all
```

### 2. Configure environment
```bash
cp .env.example .env
# Fill in your values in .env
```

Required values:
- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` / `JWT_REFRESH_SECRET` — random 64-char strings
- `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` / `REACT_APP_STRIPE_PUBLIC_KEY` — from Stripe Dashboard
- `OPENAI_API_KEY` — from OpenAI Platform

### 3. Run (development)
```bash
npm run dev
```
- Client: http://localhost:3000  
- Server: http://localhost:5000

### 4. Run with Docker
```bash
docker-compose up --build
```

## Project Structure
```
ecommerce-platform/
├── server/
│   ├── config/          # DB and Redis connections
│   ├── controllers/     # Route handlers
│   ├── middleware/      # JWT auth, admin guard
│   ├── models/          # Mongoose schemas (User, Product, Order, Cart)
│   ├── routes/          # Express routers
│   ├── services/ai/     # Embedding + recommendation engine
│   └── index.js         # Entry point
├── client/
│   └── src/
│       ├── components/  # Navbar, ProductCard, Filters, StarRating, Recommendations
│       ├── pages/       # Home, Products, ProductDetail, Cart, Checkout, Orders, Login, Register, Admin
│       ├── store/       # Redux slices (auth, cart, products)
│       └── services/    # Axios instance with auto token refresh
├── docker-compose.yml
└── .env.example
```

## API Endpoints

### Auth
| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| POST | /api/auth/refresh | Public |
| POST | /api/auth/logout | Auth |
| GET  | /api/auth/me | Auth |

### Products
| Method | Endpoint | Access |
|---|---|---|
| GET  | /api/products | Public |
| GET  | /api/products/:id | Public |
| GET  | /api/products/categories | Public |
| POST | /api/products/:id/reviews | Auth |

### Cart, Orders, Payments, Recommendations
| Method | Endpoint | Access |
|---|---|---|
| GET/POST/PUT/DELETE | /api/cart | Auth |
| GET/POST | /api/orders | Auth |
| POST | /api/payments/create-intent | Auth |
| POST | /api/payments/webhook | Stripe |
| GET  | /api/recommendations | Auth |

### Admin
| Method | Endpoint | Access |
|---|---|---|
| GET  | /api/admin/stats | Admin |
| POST/PUT/DELETE | /api/admin/products | Admin |
| GET/PUT | /api/admin/orders | Admin |
| GET  | /api/admin/users | Admin |

## Creating an Admin User
After registering a user, update their role directly in MongoDB:
```js
db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```

## Stripe Test Cards
- Success: `4242 4242 4242 4242`
- Declined: `4000 0000 0000 0002`
- Use any future date, any 3-digit CVC

## Stripe Webhook (local testing)
```bash
stripe listen --forward-to localhost:5000/api/payments/webhook
```
