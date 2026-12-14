# MarketHub

A multi-vendor e-commerce marketplace built with the MERN stack. Buyers shop, sellers list and manage products, and admins moderate the platform. The project focuses on correctness and security: prices are calculated on the server, stock is reserved atomically, and sellers must be approved before listing.

Live demo: _coming soon_
Source: https://github.com/muhammadsajjad381/e-commerce

## Project status

| Area | Status |
|------|--------|
| Frontend UI (storefront, seller dashboard, admin panel) | Complete |
| Backend API (auth, products, orders) | Built and tested with Thunder Client |
| Frontend to backend integration | In progress (authentication first, then products and orders) |
| Online payments (Stripe, JazzCash, Easypaisa) | Planned |
| Image upload to cloud storage, reviews, email notifications | Planned |
| Automated tests and deployment | Planned |

Until the integration is finished, the storefront still keeps cart, wishlist, products and orders in the browser (localStorage). Accounts and sessions are served by the real API and stored in MongoDB Atlas.

## Features

**Buyers**
- Browse products with search, category pages, price, condition and rating filters, and sorting
- Product detail page with an image gallery and quantity selector
- Cart and wishlist with live counters in the navbar
- Checkout with validation, multiple payment options and an order confirmation page
- Order history with status filters, order details and cancellation

**Sellers**
- Registration with a shop name and an admin approval step
- Dashboard with product, sales, revenue and low-stock statistics
- Add, edit and delete products, with client-side image compression

**Admins**
- Overview with revenue, order counts and an order status breakdown
- Order management with an enforced status workflow (processing, shipped, delivered, cancelled)
- Product moderation and a per-seller performance summary
- Seller approval and rejection through the API

## Tech stack

**Frontend:** React, Vite, Redux Toolkit, React Router, Tailwind CSS, Axios, React Icons

**Backend:** Node.js, Express 5, MongoDB Atlas, Mongoose, Zod, JSON Web Tokens, bcryptjs, Helmet, express-rate-limit, Pino

## Architecture and security highlights

- **Layered backend:** routes, controllers, services and models are separate, so business rules stay out of HTTP code
- **Sessions:** short-lived JWT access tokens and random refresh tokens stored as hashes in the database, rotated on every use and deleted on logout. Both are sent in httpOnly cookies
- **Passwords:** hashed with bcrypt (12 rounds) and never returned by the API
- **Role-based access control:** buyer, seller and admin roles are enforced on the server, and ownership is checked before a seller can edit a product
- **Strict request validation:** every request is validated with Zod, and unknown fields are rejected, which blocks attempts such as sending `role: "admin"` or a custom price
- **Server-side pricing:** order totals are always calculated from database prices, never from values sent by the browser
- **Atomic stock reservation:** stock is checked and reduced in a single database operation, so two buyers cannot purchase the last item, and a failed order returns any stock it reserved
- **Order snapshots:** each order stores the product title, price and image at purchase time, so later product edits never change order history
- **Status workflow:** orders can only move through allowed transitions, with a history of who changed what and when
- **Operational basics:** configuration validated at startup, structured logging, security headers, CORS limited to the frontend, rate limiting on auth routes, a health endpoint and graceful shutdown

## Project structure

```
e-commerce/
  Server_side/
    src/
      config/          environment, database, logger, categories, order rules
      middleware/      authenticate, authorize, validate, error handler
      modules/
        auth/          register, login, refresh, logout
        users/         seller approval (admin)
        products/      catalog, search, filters, pagination
        orders/        order creation, status workflow
      utils/           ApiError, token helpers
      app.js
      server.js
    scripts/
      seedAdmin.js
  User_side/
    src/
      api/             Axios client
      components/      Navbar, Footer, ProductCard, SearchBar, drawers
      pages/           storefront pages, seller/ and admin/ dashboards
      store/           Redux slices (auth, cart, wishlist, orders, products)
      data/            starter products and categories
  docs/
    screenshots/
  README.md
```

## Getting started

### Prerequisites

- Node.js 20 or newer
- A MongoDB Atlas cluster (free tier is enough) or a local MongoDB

### 1. Clone

```
git clone https://github.com/muhammadsajjad381/e-commerce.git
cd e-commerce
```

### 2. Backend

```
cd Server_side
npm install
cp .env.example .env
```

On Windows PowerShell use `Copy-Item .env.example .env`.

Fill in `.env`:

```
NODE_ENV=development
PORT=5000
MONGO_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
JWT_ACCESS_SECRET=a_random_string_of_at_least_32_characters
ACCESS_TOKEN_TTL_MINUTES=15
REFRESH_TOKEN_TTL_DAYS=7
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=a_strong_password
```

Generate a secret with:

```
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Create the first admin account (in a second terminal) and start the server:

```
npm run seed:admin
npm run dev
```

The API runs on `http://localhost:5000`. Check `http://localhost:5000/api/v1/health`, which should report `"database": "connected"`.

### 3. Frontend

```
cd User_side
npm install
npm run dev
```

The app runs on `http://localhost:5173`. To point it at a different API, set `VITE_API_URL` in a `.env` file inside `User_side`.

## API overview

Base URL: `/api/v1`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/health` | Public | Server and database status |
| POST | `/auth/register` | Public | Create a buyer or seller account |
| POST | `/auth/login` | Public | Log in and receive session cookies |
| POST | `/auth/refresh` | Public (cookie) | Rotate the session tokens |
| POST | `/auth/logout` | Public (cookie) | End the session |
| GET | `/auth/me` | Logged in | Current user |
| GET | `/products` | Public | Search, filter, sort and paginate products |
| GET | `/products/:id` | Public | Single product |
| GET | `/products/mine` | Seller | The seller's own products |
| POST | `/products` | Approved seller | Create a product |
| PATCH | `/products/:id` | Owner or admin | Update a product |
| DELETE | `/products/:id` | Owner or admin | Soft-delete a product |
| GET | `/users/sellers` | Admin | List sellers, filter by approval status |
| PATCH | `/users/:id/seller-status` | Admin | Approve or reject a seller |
| POST | `/orders` | Logged in | Place an order (server-side pricing and stock reservation) |
| GET | `/orders/mine` | Logged in | The buyer's orders |
| GET | `/orders/seller` | Seller | Order lines that belong to the seller |
| GET | `/orders` | Admin | All orders with filters and pagination |
| GET | `/orders/:id` | Owner or admin | Single order |
| PATCH | `/orders/:id/cancel` | Owner or admin | Cancel an order and restock items |
| PATCH | `/orders/:id/status` | Admin | Move an order to the next status |

Product list query parameters: `q`, `category`, `subcategory`, `condition`, `minPrice`, `maxPrice`, `minRating`, `seller`, `sort` (newest, price-low, price-high, rating, relevance), `page`, `limit`.

## Screenshots

### Application

| Home | Product page |
|------|--------------|
| ![Home](docs/screenshots/app/home.png) | ![Product](docs/screenshots/app/product-detail.png) |

| Seller dashboard | Admin panel |
|------------------|-------------|
| ![Seller dashboard](docs/screenshots/app/seller-dashboard.png) | ![Admin panel](docs/screenshots/app/admin-panel.png) |

### API testing (Thunder Client)

| Scenario | Result |
|----------|--------|
| Register a buyer (password never returned) | ![Register](docs/screenshots/api/01-register-201.png) |
| Duplicate email is rejected | ![Duplicate](docs/screenshots/api/02-register-duplicate-409.png) |
| Login sets httpOnly cookies | ![Login](docs/screenshots/api/03-login-200.png) |

### Database

Users are stored in MongoDB Atlas with bcrypt-hashed passwords.

![Atlas users collection](docs/screenshots/database/atlas-users-collection.png)

## Roadmap

- [x] Storefront, seller dashboard and admin panel (frontend)
- [x] Authentication, role-based access and seller approval (API)
- [x] Products API with search, filters and pagination
- [x] Orders API with server-side pricing and atomic stock reservation
- [ ] Connect the frontend to the API (auth, then products, then orders)
- [ ] Payments with Stripe, then JazzCash and Easypaisa, confirmed by signed webhooks
- [ ] Image upload to cloud storage
- [ ] Product reviews and ratings
- [ ] Email notifications
- [ ] Automated API tests and CI
- [ ] Deployment (Vercel, Render, MongoDB Atlas)

## Known limitations

- A server crash between reserving stock and saving an order can leave that stock reserved. Running on a MongoDB replica set with transactions would make this fully atomic.
- Online payment methods are selectable at checkout but not yet connected to a payment gateway.

## Author

Muhammad Sajjad
Email: muhammadsajjad1328@gmail.com
GitHub: https://github.com/muhammadsajjad381

## License

This project is built for learning and portfolio purposes.