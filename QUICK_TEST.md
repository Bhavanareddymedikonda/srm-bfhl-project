# 🧪 Quick API Testing Guide - Step by Step

## ✅ Prerequisites

Make sure BOTH are running in separate terminals:

### Terminal 1: MongoDB
```bash
mongod
```

### Terminal 2: Express Server
```bash
npm run dev
```

Should see:
```
✓ Connected to MongoDB
Server running on: http://localhost:5000
```

---

## 🧪 Test Option 1: Simple Node.js Script (Easiest)

### Step 1: Run simple test
```bash
node test-api.js simple
```

### Step 2: View output
Will show:
- Request sent
- Response received
- Trees, depth, cycles
- Invalid entries (if any)
- Duration in ms

### Test Other Cases
```bash
node test-api.js multiple      # Multiple trees
node test-api.js cycle         # Cycle detection
node test-api.js invalid       # Invalid entries
node test-api.js duplicate     # Duplicate edges
node test-api.js complex       # Complex hierarchy
```

---

## 🧪 Test Option 2: PowerShell Script (Windows)

### Step 1: Run test
```powershell
.\test-api.ps1 -TestType simple
```

### Step 2: View response

Shows formatted JSON response with:
- Success/Error status
- Summary statistics
- Tree structures
- Invalid entries
- Duplicate edges

### Test Other Cases
```powershell
.\test-api.ps1 -TestType cycle
.\test-api.ps1 -TestType multiple
.\test-api.ps1 -TestType invalid
```

---

## 🧪 Test Option 3: curl Command (PowerShell)

### Simplest curl test
```powershell
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d '{"data":["A->B","B->C","C->D"]}'
```

### Expected output
```json
{
  "status": "success",
  "user_id": "bhavana_24042026",
  "hierarchies": [{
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
  }],
  "invalid_entries": [],
  "duplicate_edges": [],
  "summary": {
    "total_trees": 1,
    "total_cycles": 0,
    "largest_tree_root": "A"
  }
}
```

---

## 🧪 Test Option 4: Thunder Client (VS Code)

### Step 1: Install Extension
1. Open VS Code
2. Press Ctrl+Shift+X (Extensions)
3. Search "Thunder Client"
4. Click Install

### Step 2: Create Request
1. Click Thunder Client icon (left sidebar)
2. Click "New Request"
3. Select "POST" method
4. Paste URL: http://localhost:5000/bfhl

### Step 3: Add Headers
Click "Headers", add:
```
Content-Type: application/json
```

### Step 4: Add Body
Click "Body" (raw JSON):
```json
{
  "data": ["A->B", "B->C", "C->D"]
}
```

### Step 5: Send
Click blue "Send" button

View response on right side!

---

## 🧪 Test Option 5: Postman

### Step 1: Create Request
1. Open Postman
2. Click "+" for new request
3. Change method to "POST"

### Step 2: Enter Details
- **URL**: http://localhost:5000/bfhl
- **Headers**: Content-Type: application/json

### Step 3: Add Body
Select "Body" → "raw" → "JSON"

Paste:
```json
{
  "data": ["A->B", "B->C", "C->D"]
}
```

### Step 4: Send
Click "Send" button

---

## ✅ Response Checklist

When you see the response, verify it has:
- [ ] `"status": "success"`
- [ ] `"hierarchies"` array
- [ ] `"invalid_entries"` array
- [ ] `"duplicate_edges"` array
- [ ] `"summary"` object
- [ ] `"timestamp"` field
- [ ] `"database_id"` field (may be null if DB not connected)

---

## 📋 Test Cases to Run

### Test 1: Health Check
```powershell
curl http://localhost:5000/bfhl
```
**Expected**: Status success, server running

### Test 2: Simple Tree
```powershell
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d '{"data":["A->B","B->C","C->D"]}'
```
**Expected**: Single tree with depth 4, no cycles

### Test 3: Multiple Trees
```powershell
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d '{"data":["A->B","C->D","E->F"]}'
```
**Expected**: 3 trees, total_trees: 3

### Test 4: Invalid Data
```powershell
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d '{"data":["A->B","hello","1->2"]}'
```
**Expected**: invalid_entries contains "hello" and "1->2"

### Test 5: Cycle Detection
```powershell
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d '{"data":["A->B","B->C","C->A"]}'
```
**Expected**: has_cycle: true, tree is empty, total_cycles: 1

---

## 🔴 If Tests Fail

### Issue: Connection refused
```
Error: Cannot connect to localhost:5000
```

**Fix:**
1. Check server is running: `npm run dev`
2. Check MongoDB: `mongod`
3. Wait 5 seconds for startup

### Issue: Invalid JSON
```json
{"status": "error", "message": "'data' must be an array"}
```

**Fix:**
- Ensure data is array: `"data": [...]`
- Not string: ~~`"data": "A->B"`~~

### Issue: 500 Server Error
```json
{"status": "error", "message": "Internal server error"}
```

**Fix:**
1. Check server logs
2. Verify MongoDB running
3. Try simpler test: `{"data":["A->B"]}`

### Issue: 400 Bad Request
```json
{"status": "error", "message": "Missing required field: 'data'"}
```

**Fix:**
- Add data field: `"data": ["A->B"]`
- Don't send empty body: `{}`

---

## 🎯 What to Test

### Basic Functionality ✓
- [ ] Health check works (GET /bfhl)
- [ ] Simple tree builds correctly
- [ ] Depth calculated correctly
- [ ] Multiple trees handled
- [ ] Response has all required fields

### Validation ✓
- [ ] Valid edges accepted: "A->B"
- [ ] Invalid format rejected: "AB->C"
- [ ] Numbers rejected: "1->2"
- [ ] Self-loops rejected: "A->A"
- [ ] Whitespace trimmed: " A->B "

### Data Processing ✓
- [ ] Duplicates tracked: ["A->B"] appears twice
- [ ] Cycles detected: ["A->B", "B->A"]
- [ ] Multiple roots found: ["A->B", "C->D"]
- [ ] Tree nesting works: { "A": { "B": {} } }

### Error Handling ✓
- [ ] Missing data field → 400
- [ ] Invalid data type → 400
- [ ] Malformed JSON → 400
- [ ] Server error → 500

---

## 📊 Expected Response Examples

### Success - Simple Tree
```json
{
  "status": "success",
  "hierarchies": [{
    "root": "A",
    "tree": { "B": { "C": { "D": {} } } },
    "depth": 4,
    "has_cycle": false
  }],
  "invalid_entries": [],
  "duplicate_edges": [],
  "summary": { "total_trees": 1, "total_cycles": 0, "largest_tree_root": "A" }
}
```

### Success - Cycle Detected
```json
{
  "status": "success",
  "hierarchies": [{
    "root": "A",
    "tree": {},
    "has_cycle": true
  }],
  "summary": { "total_trees": 1, "total_cycles": 1, "largest_tree_root": null }
}
```

### Error - Missing Data
```json
{
  "status": "error",
  "message": "Missing required field: 'data'"
}
```

---

## ⚡ Quick Commands Reference

| Action | Command |
|--------|---------|
| Check health | `curl http://localhost:5000/bfhl` |
| Run test | `node test-api.js simple` |
| Test PowerShell | `.\test-api.ps1 -TestType simple` |
| Simple curl | `curl -X POST http://localhost:5000/bfhl -H "Content-Type: application/json" -d '{"data":["A->B"]}'` |

---

## 🎯 Next Steps

1. **Run health check**
   ```powershell
   curl http://localhost:5000/bfhl
   ```

2. **Run simple test**
   ```bash
   node test-api.js simple
   ```

3. **Run cycle test**
   ```bash
   node test-api.js cycle
   ```

4. **Run all tests**
   ```bash
   node test-api.js all
   ```

5. **Use Thunder Client** (easiest in VS Code)
   - Install extension
   - Create POST request
   - Send and view response

---

## ✅ You're Ready!

Choose your preferred testing method and start testing your API now! 🚀

**Recommended:** Start with `node test-api.js simple`
