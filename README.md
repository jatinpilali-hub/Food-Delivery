# JatPra Food Delivery System

A full-stack MERN food delivery platform with four portals.

## Portals

| Portal | Directory | Port |
|--------|-----------|------|
| Customer | `src/` | 5174 |
| Restaurant | `R/` | 5175 |
| PJ Admin | `pjadmin/` | 5176 |
| Delivery Boy | `deliveryboy/` | 5177 |
| Backend API | `backend/` | 4000 |

## Tech Stack

- **Frontend:** React + Vite
- **Backend:** Node.js + Express
- **Database:** MongoDB + Mongoose
- **Auth:** JWT
- **Payments:** Stripe
- **File Uploads:** Multer

## Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
# Fill in your values in .env
npm install
npm run dev
```

### 2. Frontend Portals
```bash
# Customer
cd src && npm install && npm run dev

# Restaurant
cd R && npm install && npm run dev

# Admin
cd pjadmin && npm install && npm run dev

# Delivery Boy
cd deliveryboy && npm install && npm run dev
```

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in your values.

> **Never commit `.env` files to version control.**
