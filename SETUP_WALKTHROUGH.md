# Complete Setup & Deployment Walkthrough

Follow this step-by-step guide to get your project running locally and deployed.

## Part 1: Local Development Setup

### Step 1.1: Verify Prerequisites

Check if you have Node.js and npm installed:

```bash
node --version    # Should be v14 or higher
npm --version     # Should be v6 or higher
```

If not installed:
- Download from [nodejs.org](https://nodejs.org/)
- Install the LTS version

### Step 1.2: Navigate to Project

```bash
cd c:\Users\BHAVANA\Downloads\srm_project
```

### Step 1.3: Install Dependencies

```bash
npm install
```

This will install:
- express
- mongoose
- cors
- nodemon (dev only)

**Expected output:**
```
added 200+ packages in 30s
```

### Step 1.4: Setup Environment

Create `.env` from template:

**Windows (PowerShell):**
```powershell
Copy-Item .env.example -Destination .env
```

**Windows (CMD):**
```cmd
copy .env.example .env
```

**Mac/Linux:**
```bash
cp .env.example .env
```

**Edit `.env`:**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/srm_challenge
```

### Step 1.5: Start MongoDB

#### Option A: Local MongoDB (if installed)

**Windows (CMD as Administrator):**
```cmd
net start MongoDB
```

**Mac (with Homebrew):**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
```

#### Option B: Docker (if you prefer)

```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

#### Option C: MongoDB Atlas (Cloud)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create free account
3. Create cluster
4. Get connection string
5. Update `MONGODB_URI` in `.env`

### Step 1.6: Start the Server

**Development (with auto-reload):**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

**Expected output:**
```
╔════════════════════════════════════════════════════════════╗
║   SRM Full Stack Engineering Challenge API                 ║
║   Server running on: http://localhost:5000                   ║
║   MongoDB: mongodb://localhost:27017/srm_challenge         ║
║                                                            ║
║   Endpoints:                                               ║
║   POST   /bfhl          - Process graph data              ║
║   GET    /bfhl          - Health check                    ║
║   GET    /bfhl/history  - View processing history         ║
║   GET    /bfhl/:id      - Get specific record             ║
╚════════════════════════════════════════════════════════════╝
```

### Step 1.7: Test the Server

**In a new terminal:**

```bash
# Health check
curl http://localhost:5000/bfhl
```

**Expected response:**
```json
{
  "status": "success",
  "message": "SRM Full Stack Engineering Challenge API is running",
  "timestamp": "2026-04-24T10:30:00.000Z"
}
```

### Step 1.8: Test the API

```bash
curl -X POST http://localhost:5000/bfhl \
  -H "Content-Type: application/json" \
  -d '{
    "data": ["A->B", "B->C", "C->D"],
    "user_id": "bhavana_24042026",
    "email_id": "bhavana@srm.edu",
    "college_roll_number": "RA2311026010046"
  }'
```

**Expected response (partial):**
```json
{
  "status": "success",
  "user_id": "bhavana_24042026",
  "hierarchies": [
    {
      "root": "A",
      "tree": {
        "B": {
          "C": {
            "D": {}
          }
        }
      },
      "depth": 4,
      "has_cycle": false
    }
  ],
  "summary": {
    "total_trees": 1,
    "total_cycles": 0,
    "largest_tree_root": "A"
  }
}
```

### Step 1.9: Run Full Test Suite

See [TESTING.md](./TESTING.md) for 10+ test cases.

---

## Part 2: Prepare for Deployment

### Step 2.1: Verify Project Structure

```bash
node verify-project.js
```

**Expected output:**
```
✓ server.js
✓ models/Response.js
✓ utils/processData.js
✓ package.json
... all checks passing ...

Passed: 24/24 (100%)
✓ Project is production-ready!
```

### Step 2.2: Test Production Build

```bash
NODE_ENV=production npm start
```

Verify it starts without errors.

### Step 2.3: Initialize Git

```bash
git init
git add .
git commit -m "Initial commit: SRM Challenge Backend - Production Ready"
```

### Step 2.4: Create GitHub Repository

1. Go to [github.com/new](https://github.com/new)
2. Name it: `srm-challenge-backend`
3. Click "Create repository"
4. Copy the commands shown

### Step 2.5: Push to GitHub

```bash
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/srm-challenge-backend.git
git push -u origin main
```

Verify on GitHub that all files are pushed.

---

## Part 3: Deploy on Render.com (Recommended)

### Step 3.1: Create Render Account

1. Go to [render.com](https://render.com)
2. Click "Sign Up"
3. Choose "GitHub" for easiest setup
4. Authorize Render to access your GitHub account

### Step 3.2: Create MongoDB Atlas Database

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create account or sign in
3. Click "Create New Cluster"
4. Choose "FREE" tier
5. Select region closest to you
6. Click "Create Cluster" (wait 2-3 minutes)
7. Click "Connect"
8. Choose "Drivers"
9. Copy connection string:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/srm_challenge?retryWrites=true&w=majority
   ```
   
   Replace `username` and `password` with actual credentials.

### Step 3.3: Deploy on Render

1. Go to [render.com/dashboard](https://render.com/dashboard)
2. Click "New +" → "Web Service"
3. Select your GitHub repository
4. Fill in details:
   - **Name**: `srm-challenge-api`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Click "Advanced" and add environment variables:
   - **Key**: `MONGODB_URI`
   - **Value**: Your MongoDB Atlas connection string
   
   Add another:
   - **Key**: `NODE_ENV`
   - **Value**: `production`

6. Click "Create Web Service"
7. Wait for deployment (3-5 minutes)

### Step 3.4: Verify Deployment

Once deployed, you'll see a URL like:
```
https://srm-challenge-api.onrender.com
```

Test it:
```bash
curl https://srm-challenge-api.onrender.com/bfhl
```

**Expected response:**
```json
{
  "status": "success",
  "message": "SRM Full Stack Engineering Challenge API is running",
  "timestamp": "..."
}
```

### Step 3.5: Test Deployed API

```bash
curl -X POST https://srm-challenge-api.onrender.com/bfhl \
  -H "Content-Type: application/json" \
  -d '{
    "data": ["A->B", "B->C", "C->D"]
  }'
```

Should work exactly like local!

---

## Part 4: Alternative Deployments

### Option A: Heroku

```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create srm-challenge-api

# Set environment variables
heroku config:set MONGODB_URI="mongodb+srv://..."
heroku config:set NODE_ENV=production

# Deploy
git push heroku main

# View app
heroku open

# Check logs
heroku logs --tail
```

### Option B: Railway.app

1. Go to [railway.app](https://railway.app)
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Add MongoDB service
5. Set environment variables
6. Done! (auto-deploys)

### Option C: Docker (Self-hosted)

```bash
# Build image
docker build -t srm-challenge-api .

# Run locally
docker run -p 5000:5000 \
  -e MONGODB_URI="mongodb://mongo:27017/srm_challenge" \
  srm-challenge-api

# Or with docker-compose
docker-compose up
```

---

## Part 5: Final Verification

### Verify Local
```bash
npm run dev
# In another terminal:
curl http://localhost:5000/bfhl
# Should return success
```

### Verify Remote
```bash
curl https://your-deployed-url.com/bfhl
# Should return success
```

### Verify Database
```bash
# Check if data is saved (look for "database_id" in response)
curl -X POST http://localhost:5000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->B","B->C"]}'
# Should include "database_id": "..." (not null)
```

### Run Full Test Suite
```bash
# See TESTING.md for all test cases
# Run each example with curl or Postman
```

---

## Troubleshooting

### Issue: "Cannot connect to MongoDB"

**Solution:**
```bash
# Check if local MongoDB is running
# Windows: net start MongoDB
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod

# Or use MongoDB Atlas connection string in .env
```

### Issue: "Port 5000 already in use"

**Solution:**
```bash
# Use different port in .env
PORT=3000 npm start

# Or find and kill the process
# Windows: netstat -ano | findstr :5000
# Mac/Linux: lsof -i :5000 | kill -9 <PID>
```

### Issue: "Deployment fails after git push"

**Solution:**
- Check Render build logs
- Verify all environment variables are set
- Ensure MongoDB connection string is correct
- Try `git push origin main` again

### Issue: "API returns 500 error"

**Solution:**
```bash
# Check server logs
NODE_ENV=development npm run dev

# Look for error messages
# Common issues:
# - MongoDB not running
# - Invalid MongoDB connection string
# - Missing environment variables
```

---

## Next Steps After Deployment

### 1. Share Your API
```
Local: http://localhost:5000/bfhl
Deployed: https://srm-challenge-api.onrender.com/bfhl
```

### 2. Monitor Performance
- Check deployment platform dashboard
- Monitor MongoDB Atlas metrics
- Set up alerts for errors

### 3. Improve (Optional)
- Add request rate limiting
- Add logging service
- Add automated tests
- Add CI/CD pipeline

### 4. Scale
- Upgrade deployment plan as traffic grows
- MongoDB Atlas handles growth automatically
- Add caching if needed

---

## Files You Have

| File | Purpose |
|------|---------|
| `server.js` | Express server & routes |
| `models/Response.js` | Database schema |
| `utils/processData.js` | Core algorithm |
| `package.json` | Dependencies & scripts |
| `.env.example` | Config template |
| `README.md` | API documentation |
| `TESTING.md` | Test cases & examples |
| `DEPLOYMENT.md` | Detailed deployment guide |
| `QUICK_REFERENCE.md` | Command reference |
| `.gitignore` | Git ignore file |
| `verify-project.js` | Verification script |
| `setup.sh` / `setup.bat` | Automated setup |

---

## Success Checklist ✅

- [ ] Local server runs: `npm run dev`
- [ ] Health check works: `curl http://localhost:5000/bfhl`
- [ ] API works: POST request returns data
- [ ] MongoDB saves data: `database_id` is not null
- [ ] Project pushed to GitHub
- [ ] Deployed on Render/Heroku
- [ ] Remote API works: `curl https://your-url/bfhl`
- [ ] All tests pass: See TESTING.md
- [ ] Documentation complete
- [ ] Ready to submit! 🎉

---

## Support

If issues arise:
1. Check QUICK_REFERENCE.md for common commands
2. See TESTING.md for test examples
3. Check DEPLOYMENT.md for platform-specific help
4. Look at server logs: `npm run dev`
5. Verify .env configuration
6. Test locally before deployment

---

**You're all set! Your SRM Challenge Backend is production-ready.** 🚀
