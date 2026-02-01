# Quick Start Guide - Examlyze Backend

## ✅ Step 1: Dependencies Installed
Your Node.js dependencies are already installed!

## 🗄️ Step 2: Set Up MongoDB

You have two options:

### Option A: MongoDB Atlas (Cloud - Recommended for Quick Start)

1. Go to [mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register)
2. Create a free account
3. Create a free cluster (M0)
4. Click "Connect" → "Connect your application"
5. Copy the connection string
6. Open `.env` file and update:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/examlyze?retryWrites=true&w=majority
   ```
7. Replace `username` and `password` with your credentials

### Option B: Install MongoDB Locally

1. Download MongoDB Community Server from [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)
2. Install MongoDB
3. Start MongoDB service:
   - Windows: MongoDB should start automatically as a service
   - Or run: `net start MongoDB`
4. The default connection string in `.env` should work:
   ```
   MONGODB_URI=mongodb://localhost:27017/examlyze
   ```

## 🌱 Step 3: Seed the Database

Once MongoDB is set up, run:

```bash
npm run seed
```

This creates sample exams, questions, and test users.

## 🚀 Step 4: Start the Server

```bash
npm run dev
```

The server will start on http://localhost:5000

## 🧪 Step 5: Test the Application

1. Open your browser to http://localhost:5000
2. Click "Sign up" or use test credentials:
   - Email: `john@example.com`
   - Password: `password123`
3. Browse exams, take a test, and see your analytics!

## 📝 Test Credentials

| Email | Password | Role |
|-------|----------|------|
| john@example.com | password123 | User |
| jane@example.com | password123 | User |
| admin@example.com | admin123 | Admin |

## ❓ Troubleshooting

### "MongoDB connection error"
- Make sure MongoDB is running (if local)
- Check your connection string in `.env`
- For Atlas: whitelist your IP address in Network Access

### "Port 5000 already in use"
- Change PORT in `.env` to 3000 or another available port

### "Cannot find module"
- Run `npm install` again

## 🎉 You're All Set!

Your backend is ready to use. The frontend pages (login.html, signup.html, search.html, etc.) are already integrated with the API.

## 📚 Next Steps

- Read `README.md` for full API documentation
- Explore the API endpoints at http://localhost:5000/api
- Check `/api/health` to verify the server is running
- View the leaderboard at `/api/gamification/leaderboard`
