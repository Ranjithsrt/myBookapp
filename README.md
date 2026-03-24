# MyBook Store - Production Ready Online Bookstore

A full-stack bookstore application built with **React + Vite (Frontend)** and **Express.js + MongoDB (Backend)**.

## Features

### Frontend

- ✅ React 18 with Vite
- ✅ Dark/Light mode with system preference support
- ✅ Multi-language support (EN, TA, HI, TE, ML)
- ✅ Responsive design (Tailwind CSS)
- ✅ State management (Zustand)
- ✅ Form validation (React Hook Form + Zod)
- ✅ Authentication with JWT
- ✅ Shopping cart & favorites
- ✅ Book filtering and search
- ✅ Real-time UI updates with Framer Motion

### Backend

- ✅ Express.js v5 with ESModules
- ✅ MongoDB with Mongoose
- ✅ JWT authentication in httpOnly cookies
- ✅ Password hashing with bcryptjs (12 rounds)
- ✅ Email verification with OTP
- ✅ Secure password reset
- ✅ Cloudinary integration for image uploads
- ✅ Rate limiting on critical endpoints
- ✅ Helmet.js security headers
- ✅ CORS properly configured
- ✅ Global error handling

### Admin Features

- ✅ Dashboard with analytics
- ✅ Book CRUD operations
- ✅ Order tracking and management
- ✅ Review moderation
- ✅ Coupon management
- ✅ Sales analytics with Recharts
- ✅ Monthly profit/loss reports

## Project Structure

```
myBook-App/
├── backend/
│   ├── config/              # Database and cloud configs
│   ├── controllers/         # Business logic
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API routes
│   ├── middlewares/        # Auth, validation, error handling
│   ├── utils/              # Utilities (email, tokens, validators)
│   ├── views/emails/       # Email templates
│   ├── server.js           # Entry point
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/     # Reusable components
    │   ├── pages/          # Page components
    │   ├── hooks/          # Custom hooks
    │   ├── stores/         # Zustand stores
    │   ├── utils/          # API, i18n, helpers
    │   ├── contexts/       # React contexts
    │   ├── styles/         # Global styles
    │   ├── locales/        # Translation files
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

## Installation

### Prerequisites

- Node.js 16+
- MongoDB Atlas account
- Cloudinary account
- Gmail with app password

### Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your credentials
npm install
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout
- `POST /api/auth/send-otp` - Send OTP
- `POST /api/auth/verify-otp` - Verify OTP
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Books

- `GET /api/books` - Get books with filters
- `GET /api/books/:id` - Get book details
- `POST /api/books` - Create book (admin)
- `PUT /api/books/:id` - Update book (admin)
- `DELETE /api/books/:id` - Delete book (admin)

### Orders

- `POST /api/orders` - Create order
- `GET /api/orders/my` - Get user's orders
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/status` - Update status (admin)

### Reviews

- `POST /api/reviews/:bookId` - Create review
- `GET /api/reviews/:bookId` - Get book reviews
- `PUT /api/reviews/:id` - Update review
- `DELETE /api/reviews/:id` - Delete review

### Admin

- `GET /api/admin/stats` - Dashboard stats
- `GET /api/admin/sales-analytics` - Analytics data
- `POST /api/admin/coupons` - Create coupon
- `GET /api/admin/coupons` - Get coupons

## Security Features

- ✅ JWT stored in httpOnly + Secure + SameSite=Strict cookies
- ✅ Password hashing with bcryptjs (12 rounds)
- ✅ Rate limiting (10 req/15min on auth)
- ✅ Helmet.js security headers
- ✅ CORS restricted to frontend origin
- ✅ Input validation with validator.js
- ✅ MongoDB injection prevention
- ✅ XSS protection via escape

## Environment Variables

### Backend (.env)

```
NODE_ENV=development
PORT=5000
MONGODB_URI=...
JWT_SECRET=...
CLOUDINARY_CLOUD_NAME=...
SMTP_USER=...
SMTP_PASS=...
FRONTEND_URL=http://localhost:5173
```

### Frontend

Uses Vite environment with proxy to backend at `/api`

## Deployment

### Frontend - Vercel

```bash
npm run build
vercel deploy
```

### Backend - Render

```bash
git push render main
```

## Production Checklist

- [ ] Set environment variables on hosting platforms
- [ ] Run `npm run build` for frontend
- [ ] Test all API endpoints
- [ ] Verify email sending
- [ ] Test payment flow
- [ ] Check Lighthouse scores (90+)
- [ ] Test dark/light mode switching
- [ ] Verify all languages work
- [ ] Test on mobile devices
- [ ] Set up monitoring/logging

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Create a pull request

## License

MIT
