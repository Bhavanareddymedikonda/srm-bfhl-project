# SRM Full Stack Engineering Challenge - Quick Reference

## ⚡ Quick Commands

### Local Development
```bash
# Install dependencies
npm install

# Start MongoDB
mongod

# Run server (development)
npm run dev

# Run server (production)
npm start

# Verify project
node verify-project.js

# Run tests
See TESTING.md
```

### Deployment
```bash
# To Render
git push origin main  # Auto-deploys if connected to Render

# To Heroku
heroku create srm-challenge-api
git push heroku main

# With Docker
docker build -t srm-challenge-api .
docker run -p 5000:5000 srm-challenge-api
```

---

## 🧪 Quick Test

```bash
# Health check
curl http://localhost:5000/bfhl

# Full test
curl -X POST http://localhost:5000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->B","B->C","C->D"]}'
```

---

## 📁 Project Structure

```
srm_project/
├── server.js              # Express app & routes
├── models/Response.js     # MongoDB schema
├── utils/processData.js   # Core logic
├── package.json           # Dependencies
├── .env.example           # Config template
├── README.md              # Main docs
├── TESTING.md             # Test cases
├── DEPLOYMENT.md          # Deploy guide
├── verify-project.js      # Verification
├── setup.sh               # Setup script
└── setup.bat              # Setup (Windows)
```

---

## 🎯 Key Features

✅ Input validation (X->Y format)
✅ Duplicate edge tracking
✅ Cycle detection (DFS)
✅ Tree building with nesting
✅ Depth calculation
✅ MongoDB persistence
✅ Error handling
✅ CORS enabled
✅ Environment config
✅ Production-ready

---

## 🔑 Environment Variables

```env
PORT=5000                          # Server port
NODE_ENV=development               # development or production
MONGODB_URI=mongodb://...          # MongoDB connection
```

---

## 📊 Response Format

```json
{
  "status": "success",
  "user_id": "bhavana_24042026",
  "email_id": "bhavana@srm.edu",
  "college_roll_number": "RA2311026010046",
  "hierarchies": [...],
  "invalid_entries": [...],
  "duplicate_edges": [...],
  "summary": {
    "total_trees": 1,
    "total_cycles": 0,
    "largest_tree_root": "A"
  },
  "database_id": "...",
  "timestamp": "2026-04-24T..."
}
```

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| "Cannot find module" | Run `npm install` |
| MongoDB connection fails | Start `mongod` or check `MONGODB_URI` |
| Port already in use | Change `PORT` in .env or kill process |
| API returns 500 error | Check server logs for details |
| Deployment timeout | Verify all environment variables set |

---

## 📞 Support

### Verify Project
```bash
node verify-project.js
```

### Check Logs
```bash
# Development
npm run dev

# Production
NODE_ENV=production npm start
```

### Test Database
```bash
# Check if MongoDB is running
mongo  # or: mongosh
```

---

## 🚀 Deployment Platforms

1. **Render.com** (Recommended)
   - Free tier: $7/month
   - Easy GitHub integration
   - Auto-deploy on git push

2. **Railway.app**
   - Free tier: $5/month
   - Quick setup
   - Includes MongoDB option

3. **Heroku**
   - Paid only now
   - From $7/month
   - Popular for Node.js

4. **Docker**
   - Self-hosted option
   - Full control
   - Scalable

---

## 📚 Complete Documentation

- [README.md](./README.md) - Full API documentation
- [TESTING.md](./TESTING.md) - Test cases and examples
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Deployment on all platforms
- [TEST_CASES.js](./TEST_CASES.js) - Detailed test scenarios

---

## ✨ Next Steps

1. **Local Testing**
   ```bash
   npm install
   npm run dev
   # Then test with TESTING.md examples
   ```

2. **Deployment**
   ```bash
   # Push to GitHub
   git add .
   git commit -m "Initial commit"
   git push origin main
   
   # Deploy to Render
   # Connect repo in Render dashboard
   ```

3. **Monitoring**
   - Monitor logs on deployment platform
   - Check MongoDB Atlas metrics
   - Set up error alerting

---

## 📋 Submission Checklist

- [ ] All files created and verified
- [ ] Dependencies installed (`npm install`)
- [ ] .env file created from .env.example
- [ ] Local server runs without errors (`npm start`)
- [ ] API endpoints work (test with curl)
- [ ] MongoDB saves data (check `database_id` in response)
- [ ] All tests pass (see TESTING.md)
- [ ] Project pushed to GitHub
- [ ] Deployed on Render/Heroku
- [ ] Deployment URL working
- [ ] Documentation complete
- [ ] .gitignore configured

---

## 🎓 Learning Resources

- [Node.js Guide](https://nodejs.org/docs/)
- [Express Docs](https://expressjs.com/)
- [MongoDB Guide](https://docs.mongodb.com/)
- [Mongoose Docs](https://mongoosejs.com/)
- [REST API Best Practices](https://restfulapi.net/)

---

**Ready to submit!** 🎉
