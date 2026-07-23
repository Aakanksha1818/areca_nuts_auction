# 🛒 ArecaBid - Online Areca Nut Auction Platform

![Status](https://img.shields.io/badge/Status-Active-brightgreen)
![License](https://img.shields.io/badge/License-MIT-blue)
![PRs Welcome](https://img.shields.io/badge/PRs-Welcome-blue)

---

**ArecaBid** is a full-stack **MERN** web application for buying and selling areca nut (supari) through real-time online auctions. It features live bidding via WebSockets, Razorpay escrow payments, auto-closing auctions, in-app notifications, dark mode, and multi-language support (English, Kannada, Hindi).

---

## Tech Stack

### Frontend
- **React 19** with Vite
- **Tailwind CSS** + Dark Mode
- **React Router v7**
- **TanStack Query** (React Query) for data fetching & caching
- **Redux Toolkit** for global state management
- **Socket.IO Client** for real-time updates
- **Razorpay Checkout** for payments

### Backend
- **Node.js** + **Express 5**
- **MongoDB** + **Mongoose**
- **Socket.IO** for real-time bidding & notifications
- **JWT** authentication with `httpOnly` cookies
- **Razorpay SDK** for payment processing & escrow
- **node-cron** for automated auction lifecycle management
- **Resend** for transactional email notifications
- **Multer** for file uploads

---

## Features

### Core
- **Real-Time Bidding** — Live bid updates via Socket.IO, all users see new bids instantly
- **Auto-Close Auctions** — Cron job automatically ends auctions when their timer expires and declares the winner
- **Razorpay Escrow Payments** — Winners pay through Razorpay; funds held in escrow until delivery is confirmed
- **In-App Notifications** — Bell icon with real-time alerts for outbids, auction wins, ending-soon warnings, and payment status
- **Email Notifications** — Transactional emails via Resend for key auction events
- **Portfolio Dashboard** — Track active bids, won auctions, and payment history

### UX
- **Dark Mode** — Toggle between light and dark themes, persisted in localStorage
- **Multi-Language (i18n)** — Full UI translation in English, Kannada, and Hindi
- **Responsive Design** — Mobile-friendly Tailwind CSS interface
- **Market Page** — Browse varieties (White Supari, Red Supari, Malabar, etc.) with live price tickers and charts

### Admin
- **Admin Dashboard** — Statistics, user management, auction moderation
- **Role-Based Access** — Protected routes for admin-only endpoints
- **Security Logging** — IP, device, browser, and geo-location tracking on login

---

## Folder Structure

```
online-auction-system/
├── client/                    # React frontend
│   ├── src/
│   │   ├── api/             # API service functions
│   │   ├── components/      # Reusable React components
│   │   ├── context/         # Theme, Language, Socket contexts
│   │   ├── layout/          # Layout components (Main, Admin, Open)
│   │   ├── pages/           # Page components
│   │   ├── routers/         # Route configurations
│   │   ├── services/        # Socket service
│   │   ├── store/           # Redux store and slices
│   │   └── utils/           # Utility functions
│   └── vite.config.js
│
└── server/                   # Express backend
    ├── config/              # Database & environment config
    ├── controllers/         # Request handlers
    ├── middleware/          # Auth & upload middleware
    ├── models/             # Mongoose schemas
    ├── routes/             # API route definitions
    ├── seeds/              # Database seed scripts
    ├── services/           # Cron, notifications, email, cloudinary
    ├── sockets/            # Socket.IO event handlers
    ├── utils/              # JWT, cookies, geo utilities
    └── server.js           # Server entry point
```

---

## Environment Variables

### Backend `server/.env`

```env
PORT=3000
ORIGIN=http://localhost:5173
MONGO_URL=mongodb://localhost:27017/arecabid
JWT_SECRET=your-jwt-secret
JWT_EXPIRES_IN=1d
RESEND_API_KEY=your-resend-api-key
RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_SECRET=your-razorpay-key-secret
```

### Frontend `client/.env`

```env
VITE_API=http://localhost:3000
VITE_AUCTION_API=http://localhost:3000/auction
```

---

## Getting Started

### Prerequisites
- **Node.js** v18+
- **MongoDB** (local or Atlas)

### 1. Clone the Repository

```bash
git clone https://github.com/Aakankshahanchate/arecabid.git
cd arecabid
```

### 2. Setup Backend

```bash
cd server
npm install
# Create .env file with the variables above
npm run dev
```

### 3. Setup Frontend

```bash
cd ../client
npm install
# Create .env file with the variables above
npm run dev
```

### 4. Seed Sample Data

```bash
# Full seed (varieties + auctions + demo user)
cd server && npm run seed

# Payment test seed (ended auction for testing payments)
cd server && npm run seed:payment-test
```

### 5. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000

---

## API Routes

### Auth (`/auth`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Login (sets httpOnly cookie) |
| POST | `/auth/signup` | Register new user |
| POST | `/auth/logout` | Logout |

### Auction (`/auction`)
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/auction/` | Get all auctions | Public |
| GET | `/auction/:id` | Get single auction | Public |
| POST | `/auction/` | Create auction | Auth |
| POST | `/auction/:id` | Place a bid | Auth |
| GET | `/auction/stats` | Dashboard stats | Auth |

### Payment (`/payment`)
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/payment/create-order` | Create Razorpay order | Auth |
| POST | `/payment/verify` | Verify payment signature | Auth |
| POST | `/payment/release/:id` | Release escrow payment | Auth |
| GET | `/payment/status/:lotId` | Get payment status | Auth |
| GET | `/payment/my-payments` | Get user's payments | Auth |

### Notification (`/notification`)
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/notification/` | Get notifications (paginated) | Auth |
| PATCH | `/notification/read/:id` | Mark as read | Auth |
| PATCH | `/notification/read-all` | Mark all as read | Auth |
| DELETE | `/notification/:id` | Delete notification | Auth |

### Admin (`/admin`)
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/admin/dashboard` | Admin statistics | Admin |
| GET | `/admin/users` | User list (paginated) | Admin |

---

## Payment Flow

```
Auction Ends → Winner Clicks "Pay Now"
    → Razorpay Order Created (escrow)
    → Payment Captured (funds held)
    → Seller Ships Product
    → Buyer Confirms Delivery → Funds Released
```

---

## Notification Types

| Type | Trigger |
|------|---------|
| `outbid` | Someone places a higher bid |
| `auction_won` | Auction ends, you are the winner |
| `auction_ended` | Your auction has ended |
| `payment_received` | Buyer paid for your listing |
| `payment_released` | Your payment was released from escrow |
| `auction_ending_soon` | Auction ending within 1 hour |

---

## License

This project is licensed under the **MIT License**.

---

## Author

Built by **[Aakanksha Hanchate](https://github.com/Aakankshahanchate)**
# areca_nuts_auction
