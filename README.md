# ShopAlpha — CodeAlpha E-Commerce Store

A full-stack e-commerce web application built for the **CodeAlpha Full-Stack Development Internship**. It demonstrates RESTful API design, MongoDB database integration with Mongoose, JWT user authentication, and a clean responsive storefront built with plain HTML, CSS, JavaScript, and Tailwind CSS (CDN).

## Features

- **User Registration & Login**: Password hashing with `bcryptjs` and stateless JWT authentication (`POST /api/auth/register`, `POST /api/auth/login`).
- **Product Listings**: 24 seeded sample products across 8 categories (`Audio`, `Peripherals`, `Accessories`, `Lifestyle`, `Bags`, `Wearables`, `Gaming`, `Smart Home`) stored in MongoDB with search, category filters, ratings, badges, and stock tracking.
- **Product Details Page**: Dedicated single-product view with full description, live stock count, quantity selector, and "Add to Cart" action.
- **Shopping Cart (`localStorage`)**: Persistent client-side cart supporting item quantity updates, item removal, live navbar badge count, and order summary calculation.
- **Order Processing**: Authenticated checkout (`POST /api/orders`) with server-side price calculation, atomic stock decrement, order creation in MongoDB, cart clearing, and an order confirmation page.

## Tech Stack

- **Backend**: Node.js, Express.js, Mongoose (MongoDB), JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `dotenv`, `cors`
- **Frontend**: Plain HTML5, CSS3, Vanilla JavaScript, Tailwind CSS via CDN

## Folder Structure

```text
CodeAlpha_E-Commerce/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection helper
│   ├── data/
│   │   └── products.js        # 8 sample products
│   ├── middleware/
│   │   └── auth.js            # JWT verification middleware
│   ├── models/
│   │   ├── Order.js           # Order schema
│   │   ├── Product.js         # Product schema
│   │   └── User.js            # User schema with password hashing
│   ├── routes/
│   │   ├── authRoutes.js      # /api/auth/register, /api/auth/login, /api/auth/me
│   │   ├── orderRoutes.js     # /api/orders
│   │   └── productRoutes.js   # /api/products, /api/products/:id
│   ├── seed.js                # Database seeder (auto-seeds on empty DB or via CLI)
│   └── server.js              # Express server & static frontend hosting
├── frontend/
│   ├── css/
│   │   └── styles.css
│   ├── images/                # Product SVG illustrations
│   ├── js/
│   │   ├── api.js             # API client & auth state helpers
│   │   ├── auth.js            # Login & registration form handlers
│   │   ├── cart.js            # localStorage cart & navbar renderer
│   │   ├── cart-page.js       # Cart management & checkout flow
│   │   ├── home.js            # Product catalog, search & filtering
│   │   ├── order-success.js   # Order confirmation summary
│   │   └── product.js         # Single product details page
│   ├── cart.html
│   ├── index.html
│   ├── login.html
│   ├── order-success.html
│   ├── product.html
│   └── register.html
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Setup & Installation

### Prerequisites

- **Node.js** (v18+ recommended)
- **MongoDB** (local MongoDB instance or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

### 1. Clone the repository

```bash
git clone https://github.com/Loknath998/CodeAlpha_E-Commerce.git
cd CodeAlpha_E-Commerce
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy `.env.example` to `.env` and update values if needed:

```bash
cp .env.example .env
```

`.env` example:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/codealpha_ecommerce
JWT_SECRET=replace_with_a_secure_random_secret
```

### 4. Seed sample products (optional)

The server automatically seeds the 8 sample products on startup if the `products` collection is empty. To reset and re-seed manually:

```bash
npm run seed
```

### 5. Run the application

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

Open your browser at:

- **Storefront**: `http://localhost:5000`
- **API Health Check**: `http://localhost:5000/api/health`

## REST API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Public | Login with `email` and `password`, returns JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Get current authenticated user |
| `GET` | `/api/products` | Public | List all products (supports `?search=` and `?category=`) |
| `GET` | `/api/products/:id` | Public | Get single product details by ID |
| `POST` | `/api/orders` | Bearer JWT | Create an order from cart items and decrement stock |
| `GET` | `/api/orders` | Bearer JWT | List orders placed by the logged-in user |
