# 🚀 Production Deployment Guide - MyBook MERN App

## Architecture

```
Frontend (Vercel SPA) ← CORS + Cookies → Backend (Render API) ← MongoDB Atlas
```

## 1. Backend - Render.com

### Environment Variables (Dashboard → Environment)

```
NODE_ENV=production
PORT= (auto by Render)

MONGODB_URI=mongodb+srv://user:pass@cluster0.mongodb.net/mybookdb?retryWrites=true&w=majority
JWT_SECRET=change-me-super-secure-jwt-secret-64-chars-long-unique-random
FRONTEND_URL=https://your-frontend.vercel.app  # UPDATE after Vercel deploy

# Email (Gmail App Password)
SMTP_SERVICE=gmail
SMTP_USER=books@example.com
SMTP_PASS=your-16-char-app-password
SMTP_FROM=MyBook Store <books@example.com>

# Cloudinary (for book images)
CLOUDINARY_CLOUD_NAME=dyourname
CLOUDINARY_API_KEY=123456789
CLOUDINARY_API_SECRET=your_secret

# AI Chatbot (pick one)
GROQ_API_KEY=gsk_...  # Free tier OK
```

### Render Settings

```
Build Command: npm install
Start Command: node server.js
Instance: Free
```

### Test

```
https://your-app.onrender.com/api/health → {success: true}
```

## 2. Frontend - Vercel.com

### Git Integration Settings

```
Framework: Vite
Root Directory: frontend
Build: npm run build
Output: dist
```

### Environment Variables

```
VITE_API_URL=https://your-render-app.onrender.com
```

### Test

```
Deploy → Visit URL → Books load + Login works
```

## 3. MongoDB Atlas Setup

```
1. Create free cluster
2. Database → mybookdb
3. Users → Create user (read/write)
4. Network → IP 0.0.0.0/0
5. Connect → Drivers → Copy URI
```

## 4. CORS Fixed ✅

Backend `server.js` allows `FRONTEND_URL` env + localhost dev fallback.

## 5. API Integration ✅

Frontend axios uses `VITE_API_URL/api/*` → Backend `/api/*` routes.

## 6. Deploy Commands (Local)

```bash
# Backend local test
cd backend && cp .env.example .env && npm i && npm run dev

# Vercel CLI
npm i -g vercel
cd frontend && vercel --prod
```

## 7. Production Checklist

- [ ] MongoDB Atlas cluster + user
- [ ] Render env vars → Redeploy
- [ ] Vercel env VITE_API_URL=render-url → Redeploy
- [ ] Backend FRONTEND_URL=vercel-url → Redeploy
- [ ] Test login/cart/books
- [ ] Custom domain (optional)

**Status:** Code 100% production-ready. Just set env vars!

Live URLs:
Backend: https://your-app.onrender.com
Frontend: https://your-app.vercel.app
