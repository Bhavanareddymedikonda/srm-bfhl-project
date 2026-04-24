# Deployment Guide

## Local Development

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start MongoDB
```bash
# macOS (via Homebrew)
brew services start mongodb-community

# Windows (if installed)
net start MongoDB

# Linux
sudo systemctl start mongod

# Or run in Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### Step 3: Create .env
```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/srm_challenge
```

### Step 4: Run Server
```bash
# Production
npm start

# Development (with auto-reload)
npm run dev
```

### Step 5: Test API
```bash
curl http://localhost:5000/bfhl
```

---

## Deployment on Render.com

### Step 1: Create Render Account
1. Go to [render.com](https://render.com)
2. Sign up with GitHub account (recommended)

### Step 2: Create MongoDB Database (MongoDB Atlas)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create new cluster
3. Create database user with strong password
4. Whitelist your Render IP (0.0.0.0/0 for testing, restricted later)
5. Copy connection string:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/srm_challenge?retryWrites=true&w=majority
   ```

### Step 3: Push to GitHub

```bash
# Initialize git repo
git init
git add .
git commit -m "Initial commit: SRM Challenge Backend"
git branch -M main
git remote add origin https://github.com/yourusername/srm-challenge.git
git push -u origin main
```

### Step 4: Deploy on Render

1. **Go to Dashboard** → Click "New +" → Select "Web Service"
2. **Connect GitHub Repository**
   - Select your repository
   - Authorize Render to access GitHub
3. **Configure Service**
   - **Name**: `srm-challenge-api` (or any name)
   - **Environment**: `Node`
   - **Region**: Select closest to your location
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. **Set Environment Variables**
   - Click "Environment"
   - Add:
     ```
     PORT = 5000
     NODE_ENV = production
     MONGODB_URI = mongodb+srv://username:password@cluster.mongodb.net/srm_challenge?retryWrites=true&w=majority
     ```
5. **Click Deploy**

### Step 5: Verify Deployment

Once deployment completes, you'll get a URL like:
```
https://srm-challenge-api.onrender.com
```

Test it:
```bash
curl https://srm-challenge-api.onrender.com/bfhl
```

---

## Deployment on Heroku

### Step 1: Install Heroku CLI
```bash
npm install -g heroku
```

### Step 2: Create Heroku App
```bash
heroku create srm-challenge-api
```

### Step 3: Set Environment Variables
```bash
heroku config:set MONGODB_URI="mongodb+srv://username:password@cluster.mongodb.net/srm_challenge"
heroku config:set NODE_ENV=production
```

### Step 4: Deploy
```bash
# Push to Heroku
git push heroku main

# View logs
heroku logs --tail
```

### Step 5: Test
```bash
curl https://srm-challenge-api.herokuapp.com/bfhl
```

---

## Deployment on Railway.app

### Step 1: Create Account
1. Go to [railway.app](https://railway.app)
2. Sign up with GitHub

### Step 2: Create New Project
1. Click "Create New Project"
2. Select "Deploy from GitHub repo"
3. Select your repository

### Step 3: Add MongoDB
1. Click "Add Service"
2. Select "MongoDB"
3. Click "Create"

### Step 4: Set Environment Variables
1. Go to your Web Service
2. Click "Variables"
3. Add:
   ```
   MONGODB_URI = (automatically added by MongoDB service)
   NODE_ENV = production
   ```

### Step 5: Deploy
Railway auto-deploys on git push

---

## Deployment with Docker

### Step 1: Create Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --only=production

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
```

### Step 2: Build Image
```bash
docker build -t srm-challenge-api .
```

### Step 3: Run Container
```bash
docker run -p 5000:5000 \
  -e MONGODB_URI="mongodb://mongo:27017/srm_challenge" \
  -e PORT=5000 \
  srm-challenge-api
```

### Step 4: Docker Compose (with MongoDB)
```yaml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "5000:5000"
    environment:
      MONGODB_URI: mongodb://mongo:27017/srm_challenge
      NODE_ENV: development
    depends_on:
      - mongo

  mongo:
    image: mongo:latest
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

volumes:
  mongo_data:
```

Run with:
```bash
docker-compose up
```

---

## Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use strong MongoDB password
- [ ] Enable MongoDB IP whitelist (not 0.0.0.0/0 in production)
- [ ] Set secure CORS origins (not `*`)
- [ ] Add request rate limiting
- [ ] Enable HTTPS/SSL (automatically on Render/Heroku)
- [ ] Monitor error logs
- [ ] Set up alerting
- [ ] Regular database backups
- [ ] Use environment variables for all secrets
- [ ] Test all endpoints after deployment
- [ ] Monitor server uptime and performance

---

## Monitoring

### View Logs on Render
```
Dashboard → Service → Logs
```

### View Logs on Heroku
```bash
heroku logs --tail
```

### Monitor Response Times
Use the dashboard of your deployment platform

### Monitor Database
MongoDB Atlas provides:
- Query monitoring
- Performance advisor
- Backup management
- Activity feed

---

## Troubleshooting Deployment

### Issue: "Cannot connect to MongoDB"
- Check MONGODB_URI environment variable
- Verify MongoDB Atlas IP whitelist includes deployment IP
- Test connection string locally

### Issue: "Port already in use"
- Deployment platforms assign PORT automatically
- Ensure app uses `process.env.PORT`
- Use `PORT=3000 npm start` to override

### Issue: "Build fails"
- Check build logs for errors
- Verify `package.json` scripts are correct
- Ensure all dependencies are in `package.json`

### Issue: "Timeout errors"
- Check database connection pool size
- Increase request timeout
- Monitor MongoDB query performance

### Issue: "Application crashes on startup"
- Check application logs
- Verify all environment variables are set
- Test locally with same environment

---

## Scaling

As traffic increases:

1. **Database**: MongoDB Atlas auto-scales
2. **API Server**: 
   - Render: Upgrade plan for more resources
   - Heroku: Use Dyno scaling
   - Railway: Upgrade service tier

---

## Security Best Practices

1. **Never commit .env file**
   - Add to `.gitignore`
   - Use platform environment variables

2. **Rotate secrets regularly**
   - Change MongoDB password quarterly
   - Update API keys if applicable

3. **Enable request validation**
   - Input sanitization ✓ (already done)
   - Error handling ✓ (already done)

4. **Use HTTPS only**
   - Automatically enabled on Render/Heroku

5. **Monitor access logs**
   - Check for unusual patterns
   - Alert on errors

---

## Backup Strategy

1. **Database Backups**: MongoDB Atlas handles automatically
2. **Code**: Use Git version control
3. **Restore**: 
   - Database: MongoDB Atlas backup restore
   - Code: `git clone` or deploy from GitHub

---

## Cost Estimates

| Platform | Free Tier | Paid Tier |
|----------|-----------|-----------|
| Render | $7/month | From $12/month |
| Heroku | Deprecated | From $7/month |
| Railway | $5/month | From $5/month |
| MongoDB Atlas | 512MB storage | $9/month+ |

**Recommended**: Render.com + MongoDB Atlas Free Tier (total ~$15/month)
