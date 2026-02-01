# Examlyze Backend System

A comprehensive RESTful API backend for the Examlyze exam practice platform, featuring user authentication, exam management, progress tracking, and gamification.

## 🚀 Features

- **User Authentication**: JWT-based authentication with secure password hashing
- **Exam Management**: Complete CRUD operations for exams and questions
- **Progress Tracking**: Track user exam attempts, scores, and analytics
- **Gamification**: Points, levels, badges, and leaderboard system
- **Analytics**: Strengths/weaknesses analysis by topic
- **Search & Filtering**: Advanced exam search and filtering capabilities

## 📋 Prerequisites

- **Node.js** (v14 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn**

## 🛠️ Installation

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Copy the `.env.example` file to `.env`:

```bash
copy .env.example .env
```

Edit `.env` and configure your settings:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/examlyze
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:5000
```

### 3. Install and Start MongoDB

**Windows:**
- Download MongoDB from [mongodb.com](https://www.mongodb.com/try/download/community)
- Install and start MongoDB service
- Or use MongoDB Atlas (cloud database)

**Using MongoDB Atlas (Recommended for beginners):**
1. Create free account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster
3. Get connection string and update `MONGODB_URI` in `.env`

### 4. Seed the Database

Populate the database with sample data:

```bash
npm run seed
```

This will create:
- Sample exams (TGAT English, Math, Physics, etc.)
- Sample questions for each exam
- Test user accounts

### 5. Start the Server

**Development mode** (with auto-restart):
```bash
npm run dev
```

**Production mode**:
```bash
npm start
```

The server will start on `http://localhost:5000`

## 👤 Test Accounts

After seeding, you can use these accounts:

| Email | Password | Role |
|-------|----------|------|
| john@example.com | password123 | User |
| jane@example.com | password123 | User |
| admin@example.com | admin123 | Admin |

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (Protected)
- `PUT /api/auth/profile` - Update profile (Protected)

### Exams
- `GET /api/exams` - Get all exams (with filters)
- `GET /api/exams/search?q=keyword` - Search exams
- `GET /api/exams/featured` - Get featured exams
- `GET /api/exams/:id` - Get single exam
- `GET /api/exams/:id/questions` - Get exam questions (Protected)
- `POST /api/exams` - Create exam (Admin only)
- `PUT /api/exams/:id` - Update exam (Admin only)
- `DELETE /api/exams/:id` - Delete exam (Admin only)

### Progress
- `POST /api/progress/submit` - Submit exam answers (Protected)
- `GET /api/progress/user/:userId` - Get user progress (Protected)
- `GET /api/progress/exam/:examId` - Get exam progress (Protected)
- `GET /api/progress/analytics` - Get user analytics (Protected)

### Gamification
- `GET /api/gamification/leaderboard` - Get leaderboard
- `GET /api/gamification/badges` - Get available badges
- `GET /api/gamification/user/:userId/achievements` - Get user achievements (Protected)
- `GET /api/gamification/rank` - Get user rank (Protected)

## 🔒 Authentication

Protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

The token is automatically stored in localStorage when you login through the frontend.

## 📁 Project Structure

```
test/
├── controllers/          # Request handlers
│   ├── authController.js
│   ├── examController.js
│   ├── progressController.js
│   └── gamificationController.js
├── models/              # Database models
│   ├── User.js
│   ├── Exam.js
│   ├── Question.js
│   └── UserProgress.js
├── routes/              # API routes
│   ├── auth.js
│   ├── exams.js
│   ├── progress.js
│   └── gamification.js
├── middleware/          # Custom middleware
│   ├── auth.js
│   └── errorHandler.js
├── seeds/               # Database seeding
│   └── seedData.js
├── js/                  # Frontend JavaScript
│   └── api.js
├── *.html               # Frontend pages
├── server.js            # Main application file
├── package.json
└── .env                 # Environment variables
```

## 🧪 Testing the API

### Using the Frontend

1. Start the server: `npm run dev`
2. Open browser: `http://localhost:5000`
3. Sign up or login with test credentials
4. Browse exams, take tests, view analytics

### Using Postman or cURL

**Register a new user:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"fullName\":\"Test User\",\"email\":\"test@example.com\",\"password\":\"password123\"}"
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"john@example.com\",\"password\":\"password123\"}"
```

**Get exams:**
```bash
curl http://localhost:5000/api/exams
```

## 🎮 Gamification System

### Points System
- 10 points per correct answer
- Bonus points for high scores:
  - 90%+: +100 points
  - 80-89%: +50 points
  - 70-79%: +25 points

### Levels
- Level up every 1000 points
- Level 1: 0-999 points
- Level 2: 1000-1999 points
- And so on...

### Badges
- **Perfect Score**: Achieve 100% on an exam
- **High Achiever**: Score 90% or higher
- **First Steps**: Complete your first exam
- And more...

## 🐛 Troubleshooting

### MongoDB Connection Error
- Make sure MongoDB is running
- Check `MONGODB_URI` in `.env`
- For MongoDB Atlas, whitelist your IP address

### Port Already in Use
- Change `PORT` in `.env` to a different port
- Or stop the process using port 5000

### CORS Errors
- Make sure `CLIENT_URL` in `.env` matches your frontend URL
- Check that CORS is properly configured in `server.js`

## 📝 License

MIT

## 👥 Support

For issues or questions, please create an issue in the repository.
