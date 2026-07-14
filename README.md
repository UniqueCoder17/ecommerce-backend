# E-commerce Backend (Express.js + MongoDB + Stripe)

A RESTful backend built with Express.js, Mongoose (MongoDB), and Stripe payments.

## Project Structure

```
├── config/
│   ├── db.js              # MongoDB connection
│   └── stripe.js          # Stripe client setup
├── controllers/           # Business logic per resource
├── middleware/
│   ├── asyncHandler.js    # Wraps async routes, forwards errors to next()
│   ├── ApiError.js        # Custom error class with statusCode
│   └── errorHandler.js    # 404 + centralized error handler
├── models/                # Mongoose schemas
├── routes/                # Express routers per resource
├── server.js              # App entry point
├── .env.example            # Copy to .env and fill in your values
└── package.json
```

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env` and fill in your values:

   ```bash
   cp .env.example .env
   ```

   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/ecommerce
   STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
   NODE_ENV=development
   ```

3. **Start MongoDB locally**

   Make sure `mongod` is running (default: `mongodb://127.0.0.1:27017`).

4. **Run the server**

   ```bash
   npm run dev     # with nodemon (auto-restart)
   # or
   npm start
   ```

   The API will be available at `http://localhost:5000`.

## API Endpoints

### Users
| Method | Endpoint | Description |
|---|---|---|
| POST | `/users` | Create a new user |
| GET | `/users` | Get all users |

### Products
| Method | Endpoint | Description |
|---|---|---|
| POST | `/products` | Add a product |
| GET | `/products` | Get all products |
| GET | `/products/:id` | Get a single product |
| PUT | `/products/:id` | Update a product |
| DELETE | `/products/:id` | Delete a product |

### Orders
| Method | Endpoint | Description |
|---|---|---|
| POST | `/orders` | Create a new order |
| GET | `/orders` | Get all orders |
| GET | `/orders/user/:userId` | Get orders for a user |
| PATCH | `/orders/:id` | Update order status (`pending` / `done` / `cancelled`) |

### Cart
| Method | Endpoint | Description |
|---|---|---|
| POST | `/cart` | Add a product to cart |
| GET | `/cart/:userId` | Get a user's cart |
| PATCH | `/cart/:id` | Update cart item quantity |
| DELETE | `/cart/:id` | Remove a cart item |

### Wishlist
| Method | Endpoint | Description |
|---|---|---|
| POST | `/wishlist` | Add a product to wishlist |
| GET | `/wishlist/:userId` | Get a user's wishlist |
| DELETE | `/wishlist/:id` | Remove a wishlist item |

### Payments (Stripe)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/create-payment-intent` | Create a Stripe PaymentIntent, returns `clientSecret` |
| POST | `/payments/confirm` | Verify payment succeeded with Stripe, mark order `paymentStatus: "paid"` |

## Notes on design decisions

- **Validation**: Basic required-field and ObjectId validation is done inline in controllers. `express-validator` is listed as an optional dependency if you want to add schema-level request validation later.
- **Error handling**: All controller logic is wrapped in `asyncHandler` so thrown errors (including custom `ApiError`s) are automatically forwarded to the centralized `errorHandler` middleware — no repetitive try/catch blocks.
- **Order status vs payment status**: `status` (pending/done/cancelled) tracks fulfillment; `paymentStatus` (pending/paid) tracks payment. Per the spec, a successful payment sets `paymentStatus: "paid"` but leaves `status` as `pending` until an admin/process marks it `done`.
- **Payment confirmation**: `/payments/confirm` re-verifies the PaymentIntent status directly with Stripe (rather than trusting the client) before updating the order, since a client could otherwise spoof a "success" call.
- **Cart de-duplication**: Adding a product already in the cart increases its quantity instead of creating a duplicate row.

## Example requests

**Create a payment intent**
```bash
curl -X POST http://localhost:5000/create-payment-intent \
  -H "Content-Type: application/json" \
  -d '{"amount": 1000}'
```

**Create a product**
```bash
curl -X POST http://localhost:5000/products \
  -H "Content-Type: application/json" \
  -d '{"productId":"P001","name":"Wireless Mouse","price":25.99,"stockQuantity":50}'
```
