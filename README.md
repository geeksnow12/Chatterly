# 💬 Chatterly

A production-grade real-time chat application built with the MERN stack + Socket.IO + Redis. Built as a portfolio project demonstrating full-stack engineering across real-time systems, JWT auth, and modern React architecture.

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔐 Auth | Register, Login, Logout — Access token (memory) + Refresh token (httpOnly cookie), auto-rotation |
| 💬 Messaging | Real-time 1-to-1 chat via Socket.IO, persisted to MongoDB |
| 🟢 Presence | Online/offline status tracked in Redis with TTL heartbeats |
| ⌨️ Typing | Live typing indicators with debounce |
| ✅ Receipts | Sent → Delivered → Seen status with double-tick UI |
| 🔔 Unread | Per-conversation unread counts via Redis counters |
| 🕒 Last seen | Timestamp updated on disconnect |
| 🌙 Dark mode | System preference detection + manual toggle, persisted |
| 😀 Emoji | Full emoji picker (emoji-picker-react) |
| 🎨 Avatars | Initials-based with deterministic color per user |
| 📱 Responsive | Mobile-first sidebar/chat toggle |

---

## 🏗️ Tech Stack

```
Frontend          Backend           Infrastructure
─────────         ─────────         ──────────────
React (CRA)       Node.js           Vercel (client)
React Router v6   Express.js        Railway (server)
Tailwind CSS      Socket.IO         MongoDB Atlas
Context API       Mongoose          Upstash Redis
Axios             JWT (RS/RT)
emoji-picker-react bcryptjs
```

---

## 📁 Project Structure

```
chatterly/
├── client/                     # React frontend (CRA)
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/           # AuthLayout
│   │   │   ├── chat/           # Sidebar, ChatWindow, ChatHeader,
│   │   │   │                   # MessageList, MessageBubble, MessageInput
│   │   │   ├── layout/         # ProtectedRoute
│   │   │   └── ui/             # Avatar, TypingIndicator, MessageStatus,
│   │   │                       # ThemeToggle
│   │   ├── context/            # AuthContext, SocketContext, ThemeContext,
│   │   │                       # ChatContext
│   │   ├── hooks/              # useTyping
│   │   ├── pages/              # LoginPage, RegisterPage, ChatPage
│   │   ├── styles/             # index.css (Tailwind)
│   │   ├── utils/              # time.js helpers
│   │   ├── App.js
│   │   └── index.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
│
├── server/                     # Node.js backend
│   └── src/
│       ├── config/             # db.js, redis.js
│       ├── controllers/        # auth, user, conversation, message
│       ├── middleware/         # auth.middleware, error.middleware
│       ├── models/             # User, Conversation, Message
│       ├── routes/             # auth, user, conversation, message
│       ├── socket/             # index.js — all Socket.IO events
│       ├── utils/              # jwt.js
│       ├── app.js
│       └── index.js
│
├── package.json               # Root scripts
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free tier works)
- Upstash account (free tier works)

### 1. Clone & install

```bash
git clone https://github.com/your-username/chatterly.git
cd chatterly

# Install root dev dependencies (concurrently — needed for npm run dev)
npm install

# Install client dependencies
cd client && npm install

# Install server dependencies
cd ../server && npm install

# Then go back to root
cd ..
```

> **Shortcut:** the root package.json includes an `install:all` script that does all three steps at once:
> ```bash
> npm run install:all
> ```

### 2. Configure environment variables

**Server** — copy `server/.env.example` to `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/chatterly
ACCESS_TOKEN_SECRET=<random 32+ char string>
REFRESH_TOKEN_SECRET=<random 32+ char string>
ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
UPSTASH_REDIS_URL=rediss://default:<pass>@<host>.upstash.io:6379
CLIENT_URL=http://localhost:3000
```

**Client** — copy `client/.env.example` to `client/.env.local`:

```env
# Leave empty for dev (CRA proxy handles /api)
REACT_APP_API_URL=
REACT_APP_SOCKET_URL=
```

### 3. Run in development

```bash
# From root — runs both client and server
npm run dev

# Or separately:
cd server && npm run dev    # http://localhost:5000
cd client && npm start      # http://localhost:3000
```

---

## ☁️ Deployment

### Upstash Redis (free)
1. Go to [console.upstash.com](https://console.upstash.com)
2. Create a new Redis database → Global
3. Copy the **Redis URL** (starts with `rediss://`) to `UPSTASH_REDIS_URL`

### MongoDB Atlas (free)
1. Create a free M0 cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a DB user and whitelist `0.0.0.0/0` (or Railway IPs)
3. Copy the connection string to `MONGO_URI`

### Backend → Railway
1. Push code to GitHub
2. New project → Deploy from GitHub → select the repo
3. Set root directory to `/server`
4. Add all env vars from `.env.example`
5. Railway auto-detects Node.js and runs `npm start`

### Frontend → Vercel
1. New project → Import from GitHub
2. Set root directory to `/client`
3. Add env vars:
   - `REACT_APP_API_URL` = `https://your-app.railway.app/api`
   - `REACT_APP_SOCKET_URL` = `https://your-app.railway.app`
4. Deploy — `vercel.json` handles SPA routing

---

## 🔌 Socket.IO Event Reference

| Event (client → server) | Payload | Description |
|---|---|---|
| `conversation:join` | `{ conversationId }` | Join a chat room |
| `conversation:leave` | `{ conversationId }` | Leave a chat room |
| `message:send` | `{ conversationId, text }` | Send a message |
| `message:seen` | `{ conversationId, messageId }` | Mark messages as seen |
| `typing:start` | `{ conversationId }` | Start typing indicator |
| `typing:stop` | `{ conversationId }` | Stop typing indicator |
| `heartbeat` | — | Keep online status alive |

| Event (server → client) | Payload | Description |
|---|---|---|
| `message:new` | `Message` | New incoming message |
| `message:seen` | `{ conversationId, userId, messageId }` | Messages marked seen |
| `messages:delivered` | `{ conversationId, userId }` | Messages delivered |
| `typing:start` | `{ conversationId, userId, username }` | Remote user typing |
| `typing:stop` | `{ conversationId, userId }` | Remote user stopped |
| `user:online` | `{ userId }` | User came online |
| `user:offline` | `{ userId, lastSeen }` | User went offline |
| `unread:increment` | `{ conversationId, message }` | New unread message |

---

## 🔐 Auth Flow

```
Register/Login
     │
     ▼
Server creates:
  - accessToken  (15min, JWT, stored in React memory)
  - refreshToken (7d,   JWT, stored in httpOnly cookie)
     │
     ▼
Client stores accessToken in AuthContext
Axios attaches it as: Authorization: Bearer <token>
     │
     ▼
Token expires → Axios 401 interceptor fires
     │
     ▼
POST /api/auth/refresh (sends cookie automatically)
     │
     ▼
Server validates cookie, rotates both tokens
New accessToken returned → retry original request
```

---

## 🎨 Design Tokens

| Token | Dark | Light | Usage |
|---|---|---|---|
| Primary | `#6c63ff` | `#6c63ff` | Buttons, sent bubbles, accents |
| Background | `#0f1117` | `#f4f6fb` | App background |
| Surface | `#1a1d27` | `#ffffff` | Cards, sidebar |
| Elevated | `#22263a` | `#f9fafb` | Inputs, hover states |
| Online | `#22c55e` | `#16a34a` | Online status dot |
| Typing | `#a78bfa` | `#7c3aed` | Typing indicator |
| Unread | `#ef4444` | `#dc2626` | Unread badge |
| Delivered | `#60a5fa` | `#3b82f6` | Double tick (grey) |
| Seen | `#6c63ff` | `#6c63ff` | Double tick (purple) |

