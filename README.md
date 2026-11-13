# Smart Tourism Recommendation and Reservation System — Backend API 🚀

A modular, clean-architecture REST API built with **Node.js**, **Express**, **Mongoose (MongoDB)**, and **Cohere NLP AI Engine**, developed for the Smart Tourism graduation project at the **Arab Academy for Science, Technology & Maritime Transport (AASTMT)**.

---

## 🏛️ Architecture Overview

```text
src/
├── config/             # DB & environment variables setup (env.js, db.js)
├── constants/          # Roles, HTTP status codes, booking statuses
├── middlewares/        # JWT auth, role protection, global error handling, Zod schema validation
├── modules/            # Feature-first modular business domains
│   ├── auth/           # Login, Register, Me profile
│   ├── users/          # User coordinates & profile management
│   ├── places/         # Tourist places & spatial queries (Haversine formula)
│   ├── recommendations/# Cognitive AI Engine (Cohere NLP) & Traffic evaluation
│   ├── bookings/       # Instant reservation flow
│   ├── payments/       # Payment records & transaction hashes
│   ├── tickets/        # Cryptographic QR token generation & Admin validation
│   ├── favorites/      # User favorite landmarks
│   └── reviews/        # Place ratings & tourist feedback
├── scripts/            # Database seeders (seedPlaces.js)
├── utils/              # Unified ApiResponse, ApiError, asyncHandler
├── app.js              # Express middleware pipeline & routing
└── server.js           # Entry point & DB connection
```

---

## ⚡ Deployment on Render

1. Create a free database on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Connect this repository to [Render.com](https://render.com) as a **Web Service**.
3. Set environment variables:
   * `NODE_ENV`: `production`
   * `PORT`: `5000`
   * `MONGO_URI`: `your_mongodb_atlas_connection_string`
   * `JWT_SECRET`: `your_secure_secret_key`
   * `COHERE_API_KEY`: `your_cohere_api_key`
4. Build command: `npm install`
5. Start command: `npm start`
