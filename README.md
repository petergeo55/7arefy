# 7arefy (حرفي) — Service Marketplace

> A full-stack mobile app connecting customers with skilled workers in Egypt.
> Built with React Native (Expo) + Node.js + PostgreSQL + Socket.io

---

## Table of Contents
1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [Quick Start](#quick-start)
6. [Environment Setup](#environment-setup)
7. [API Reference](#api-reference)
8. [Worker Ranking](#worker-ranking)
9. [Real-time Features](#real-time-features)
10. [Demo Credentials](#demo-credentials)
11. [Deployment](#deployment)

---

## Overview

7arefy connects customers needing home services (electrical, plumbing, carpentry, painting, AC, etc.) with verified skilled workers across Egyptian cities.

**Key Features:**
- 🔐 JWT authentication (email + password) with customer, worker and admin roles
- 📍 Location-based worker discovery with Google Maps
- 🤖 Smart worker ranking (rating + distance + response time + experience)
- 💬 Real-time chat via Socket.io
- ⚡ Full booking lifecycle (pending → accepted → in progress → completed)
- ⭐ Review & rating system that feeds back into the ranking
- 🎖️ "Top Worker" badge
- 🌍 Full Arabic (RTL) + English support
- 🖥️ Admin API (stats, users, bookings, reviews) and a web dashboard design running on sample data

---

## Architecture

```
React Native app (Expo, Redux, Socket.io client, Google Maps)
        |  HTTPS / WebSocket
Node.js + Express API (auth, workers, bookings, chat, reviews, admin) + Socket.io
        |
PostgreSQL (Sequelize)
```

---

## Tech Stack

| Layer       | Technology                             |
|-------------|----------------------------------------|
| Mobile App  | React Native 0.83 + Expo 55            |
| State       | Redux Toolkit                          |
| Navigation  | React Navigation 6                     |
| Backend     | Node.js 18 + Express 4                 |
| Database    | PostgreSQL 15 + Sequelize ORM          |
| Auth        | JWT (bcryptjs)                         |
| Realtime    | Socket.io 4                            |
| Maps        | react-native-maps (Google Maps)        |
| Notifications | Expo Notifications                   |
| AI Ranking  | Custom weighted scoring algorithm      |
| Admin UI    | Vanilla HTML/JS + Chart.js             |
| Logging     | Morgan                                 |

---

## Project Structure

```
7arefy/
├── backend/
│   ├── config/config.js      # Migration settings (reads .env)
│   ├── migrations/           # Database schema
│   ├── models/index.js       # Sequelize models + associations
│   ├── src/
│   │   ├── server.js         # Express app
│   │   ├── config/           # Database connection, Socket.io events
│   │   ├── middleware/       # JWT + roles, validation, error handler
│   │   ├── routes/           # auth, users, workers, bookings, chat, reviews, categories, admin
│   │   └── utils/            # Database seeder, conversation access check
│   └── test/                 # Permission and review tests
├── frontend/
│   ├── App.js
│   └── src/
│       ├── navigation/  screens/  components/
│       ├── store/            # Redux Toolkit slices
│       ├── services/         # Axios client, Socket.io client, notifications
│       └── utils/            # Theme, Arabic + English translations
├── admin/index.html          # Admin dashboard design (sample data)
└── web/                      # Small React page that checks the API is up
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- Expo CLI (`npm install -g expo-cli`)

### 1. Clone & setup backend

```bash
cd backend
cp .env.example .env
# Edit .env with your credentials (see Environment Setup below)

npm install
npm run migrate   # Creates the tables
npm run seed      # Seeds DB with 20 workers, 10 customers, bookings, reviews
npm run dev       # Starts on http://localhost:5000
```

### 2. Verify backend
```bash
curl http://localhost:5000/health
# → {"success":true,"status":"healthy",...}

curl http://localhost:5000/api
# → lists all endpoints
```

### 3. Setup & run frontend
```bash
cd frontend
npm install
# On a physical device, create frontend/.env with your computer's IP:
# EXPO_PUBLIC_API_URL=http://192.168.1.100:5000/api
npx expo start    # Opens Expo DevTools

# Press 'a' for Android emulator
# Press 'i' for iOS simulator
# Scan QR with Expo Go app for physical device
```

### 4. Open Admin Dashboard
```bash
# Simply open the file in your browser:
open admin/index.html
# Or serve it:
npx serve admin/
```

---

## Environment Setup

### Backend `.env`
```env
# Server
PORT=5000
NODE_ENV=development

# PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=harefy_db
DB_USER=postgres
DB_PASSWORD=your_password

# JWT (use a strong 32+ char secret)
JWT_SECRET=change_this_to_a_very_long_random_secret_key
JWT_EXPIRES_IN=7d

# CORS
FRONTEND_URL=http://localhost:19006
```

### Create PostgreSQL database
```sql
CREATE DATABASE "harefy_db";
CREATE USER harafy_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE "harefy_db" TO harafy_user;
```

---

## API Reference

**Base URL:** `http://localhost:5000/api`  
**Auth:** All protected routes require `Authorization: Bearer <token>` header.

---

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | No | Register with email/password |
| POST | `/auth/login` | No | Login, returns JWT |
| GET  | `/auth/me` | Yes | Get current user profile |
| POST | `/auth/refresh` | Yes | Refresh JWT |
| POST | `/auth/logout` | Yes | Logout (clears FCM token) |
| PUT  | `/auth/fcm-token` | Yes | Update push notification token |

**Register body:**
```json
{
  "name": "Mohamed Ali",
  "name_ar": "محمد علي",
  "email": "user@example.com",
  "password": "SecurePass123",
  "phone": "01012345678",
  "role": "customer",
  "preferred_language": "ar"
}
```

---

### Workers

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET  | `/workers` | Optional | Search workers with filters |
| GET  | `/workers/recommended` | Optional | Top-3 recommendations |
| GET  | `/workers/:id` | Optional | Full worker profile + reviews |
| PUT  | `/workers/profile` | Worker | Update own profile |
| POST | `/workers/availability` | Worker | Toggle availability on/off |

**Search query params:**
```
?category_id=uuid
&lat=30.0444&lng=31.2357    # User coordinates for distance
&radius=20                   # km radius (default 20)
&min_rating=4.0
&sort=ai_score               # ai_score | rating | distance
&search=كهربائي
&page=1&limit=20
```

---

### Bookings

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/bookings` | Customer | Create booking |
| GET  | `/bookings` | Yes | Get user's bookings |
| GET  | `/bookings/:id` | Yes | Get single booking |
| PATCH | `/bookings/:id/status` | Yes | Update status |

**Status transitions:**
```
pending → accepted | rejected | cancelled
accepted → in_progress | cancelled
in_progress → completed
```
The booking's worker (or an admin) moves it forward; the customer can only cancel.

**Create booking body:**
```json
{
  "worker_id": "uuid",
  "worker_service_id": "uuid",
  "scheduled_at": "2026-04-18T10:00:00Z",
  "address": "Apt 5B, Tower 3, Nasr City",
  "latitude": 30.0626,
  "longitude": 31.3219,
  "description": "Kitchen circuit keeps tripping",
  "payment_method": "cash"
}
```

---

### Chat

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET  | `/chat/conversations` | Yes | All conversations |
| POST | `/chat/conversations` | Yes | Start/get conversation |
| GET  | `/chat/conversations/:id/messages` | Yes | Message history |

---

### Reviews

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/reviews` | Customer | Submit review (after completed booking) |
| GET  | `/reviews/worker/:id` | No | Get worker's reviews |

---

### Admin (admin role only)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/admin/stats` | Dashboard summary numbers |
| GET  | `/admin/top-workers` | Ranked workers |
| GET  | `/admin/users` | Paginated user list |
| PATCH | `/admin/users/:id/ban` | Ban/unban a user |
| PATCH | `/admin/workers/:id/verify` | Verify a worker |
| GET  | `/admin/bookings` | All bookings |
| GET  | `/admin/reviews` | Review moderation |
| DELETE | `/admin/reviews/:id` | Hide a review |

---

## Worker Ranking

A weighted score, computed on every search in `backend/src/routes/workers.js`

**Scoring formula (0–100 scale):**

| Factor | Weight | Logic |
|--------|--------|-------|
| Rating | 40% | Linear scale 0–5 stars → 0–100 pts |
| Distance | 25% | Inverted: 0 km = 100 pts, 20+ km = 0 pts |
| Response time | 20% | Inverted: 5 min = 100, 120+ min = 0 pts |
| Completed jobs | 10% | Log scale: 200+ jobs → 100 pts |
| Bonus | 5% | +60 pts if available, +40 if Top Worker badge |

Completed bookings and new reviews change a worker's score on the next search.

---

## Real-time Features (Socket.io)

**Client connects with:**
```js
io(SERVER_URL, { auth: { token: jwtToken } })
```

**Events sent by client:**
| Event | Payload | Description |
|-------|---------|-------------|
| `join_conversation` | `{ conversationId }` | Join a chat room |
| `send_message` | `{ conversationId, message }` | Send message |
| `typing_start` | `{ conversationId }` | Show typing indicator |
| `typing_stop` | `{ conversationId }` | Hide typing indicator |
| `mark_read` | `{ conversationId }` | Mark messages as read |
| `booking_status_update` | `{ bookingId }` | Worker tells the customer the booking changed |

**Events received by client:**
| Event | Description |
|-------|-------------|
| `new_message` | New chat message |
| `user_typing` | Someone is typing |
| `user_stopped_typing` | Typing stopped |
| `messages_read` | Messages marked read |
| `user_online/offline` | Presence update |
| `booking_updated` | Booking status changed |

---

## Demo Credentials

After running `npm run seed`:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@7arefy.com | Admin@1234 |
| Worker | mohamed.hassan@7arefy.com | Worker@123 |
| Worker | khalid.ahmed@7arefy.com | Worker@123 |
| Customer | sara@example.com | Customer@123 |
| Customer | nour@example.com | Customer@123 |

---

## Tests

```bash
cd backend
npm run migrate && npm test   # use an empty test database (set DB_NAME)
```

Covers booking permissions, conversation privacy and review ratings.

---

## Deployment

### Backend (AWS EC2 / Railway / Render)
```bash
NODE_ENV=production
npm start
# Use PM2 for process management:
pm2 start src/server.js --name "7arefy-api"
```

### Frontend (EAS Build)
```bash
# Install EAS CLI
npm install -g eas-cli
eas login
eas build --platform android  # APK
eas build --platform ios      # IPA
```

### Database (AWS RDS / Supabase)
- Add `dialectOptions: { ssl: { require: true } }` in `src/config/database.js` and `models/index.js`

### Admin Dashboard
- Deploy `admin/index.html` to any static host (Netlify, Vercel, S3)

---

## License

MIT — Built for the Egyptian market 🇪🇬
