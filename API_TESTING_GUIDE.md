# POST /bfhl API Testing Guide

## ✅ Server Verification

Your server.js is correctly configured:
- ✓ express.json() middleware enabled (line 28)
- ✓ CORS enabled (line 25)
- ✓ POST /bfhl route implemented (line 69)
- ✓ Error handling with try-catch
- ✓ Input validation for 'data' field

---

## 📋 Test Setup Prerequisites

Before testing, ensure:
1. Server is running: `npm run dev`
2. MongoDB is running: `mongod`
3. Both should show success messages in console

Check with:
```bash
curl http://localhost:5000/bfhl
```

Expected response:
```json
{
  "status": "success",
  "message": "SRM Full Stack Engineering Challenge API is running",
  "timestamp": "2026-04-24T..."
}
```

---

## 🧪 Method 1: curl Command (PowerShell)

### Issue with Previous Command
Your previous curl had escaping issues. Here's the correct syntax:

### Option A: Using Single Quotes (Recommended for PowerShell)

```powershell
$body = @{
    data = @("A->B", "A->C", "B->D")
} | ConvertTo-Json

curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d $body
```

### Option B: Inline JSON (Simpler)

```powershell
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d '{"data":["A->B","A->C","B->D"]}'
```

**Note:** In PowerShell, use backtick (`) for line continuation, not backslash (\)

### Option C: From File (Easiest)

1. Create `test.json`:
```json
{
  "data": ["A->B", "A->C", "B->D"],
  "user_id": "bhavana_24042026",
  "email_id": "bhavana@srm.edu",
  "college_roll_number": "RA2311026010046"
}
```

2. Run test:
```powershell
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d (Get-Content test.json -Raw)
```

---

## 🧪 Method 2: Thunder Client (VS Code)

### Step 1: Install Thunder Client Extension
1. Open VS Code
2. Click Extensions (Ctrl+Shift+X)
3. Search "Thunder Client"
4. Click Install

### Step 2: Create Request

1. Click Thunder Client icon (left sidebar)
2. Click "New Request"
3. Configure:

| Field | Value |
|-------|-------|
| Method | POST |
| URL | http://localhost:5000/bfhl |
| Auth | None |

### Step 3: Add Headers
Click "Headers" tab, add:
```
Content-Type: application/json
```

### Step 4: Add Body
Click "Body" tab, select "JSON", paste:
```json
{
  "data": ["A->B", "A->C", "B->D"],
  "user_id": "bhavana_24042026",
  "email_id": "bhavana@srm.edu",
  "college_roll_number": "RA2311026010046"
}
```

### Step 5: Send Request
Click "Send" button (blue arrow)

**Result:** Response appears in right panel

---

## 🧪 Method 3: Postman (if installed)

### Step 1: Create Request
1. Open Postman
2. Click "+" for new request
3. Select "POST" method

### Step 2: Enter URL
```
http://localhost:5000/bfhl
```

### Step 3: Set Headers
- Key: Content-Type
- Value: application/json

### Step 4: Add Body
Select "Body" → "raw" → "JSON"

Paste:
```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

### Step 5: Send
Click "Send" button

---

## 📊 Expected Response Structure

### Success Response (200 OK)

```json
{
  "status": "success",
  "user_id": "bhavana_24042026",
  "email_id": "bhavana@srm.edu",
  "college_roll_number": "RA2311026010046",
  "hierarchies": [
    {
      "root": "A",
      "tree": {
        "B": {
          "D": {}
        },
        "C": {}
      },
      "depth": 3,
      "has_cycle": false
    }
  ],
  "invalid_entries": [],
  "duplicate_edges": [],
  "summary": {
    "total_trees": 1,
    "total_cycles": 0,
    "largest_tree_root": "A"
  },
  "database_id": "507f1f77bcf86cd799439011",
  "timestamp": "2026-04-24T10:30:00.000Z"
}
```

### Response Field Explanations

**hierarchies** - Array of tree structures
- `root`: Root node of tree
- `tree`: Nested JSON showing tree structure
- `depth`: Maximum depth (nodes in longest path)
- `has_cycle`: Whether cycle detected

**invalid_entries** - Array of invalid input entries
- Examples: "hello", "1->2", "AB->C", "A->A"

**duplicate_edges** - Array of duplicate edges
- Only duplicate edges tracked (first occurrence used)
- Example: ["A->B"] if "A->B" appears twice

**summary** - Overall statistics
- `total_trees`: Number of independent trees
- `total_cycles`: Number of cycles detected
- `largest_tree_root`: Root of largest tree

---

## 🧪 Test Cases

### Test 1: Simple Linear Tree

**Request:**
```json
{
  "data": ["A->B", "B->C", "C->D"]
}
```

**Expected:**
```json
{
  "status": "success",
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

### Test 2: Multiple Trees

**Request:**
```json
{
  "data": ["A->B", "C->D", "E->F"]
}
```

**Expected:**
- 3 hierarchies (one for each tree)
- summary.total_trees: 3
- summary.largest_tree_root: "A" (lexicographic smallest)

### Test 3: Invalid Entries

**Request:**
```json
{
  "data": ["A->B", "hello", "1->2", "B->C"]
}
```

**Expected:**
- invalid_entries: ["hello", "1->2"]
- Valid edges create tree: A->B->C

### Test 4: Duplicate Edges

**Request:**
```json
{
  "data": ["A->B", "A->B", "B->C"]
}
```

**Expected:**
- duplicate_edges: ["A->B"]
- Tree: A->B->C (first duplicate used)

### Test 5: Cycle Detection

**Request:**
```json
{
  "data": ["A->B", "B->C", "C->A"]
}
```

**Expected:**
```json
{
  "hierarchies": [{
    "root": "A",
    "tree": {},
    "has_cycle": true
  }],
  "summary": {
    "total_trees": 1,
    "total_cycles": 1
  }
}
```

---

## ❌ Error Responses

### Missing 'data' field (400 Bad Request)

**Request:**
```json
{}
```

**Response:**
```json
{
  "status": "error",
  "message": "Missing required field: 'data'"
}
```

### Invalid data type (400 Bad Request)

**Request:**
```json
{
  "data": "not an array"
}
```

**Response:**
```json
{
  "status": "error",
  "message": "'data' must be an array"
}
```

### Server error (500 Internal Server Error)

**Response:**
```json
{
  "status": "error",
  "message": "Internal server error",
  "error": "error details (if NODE_ENV=development)"
}
```

---

## 🔧 Debugging Guide

### Issue 1: curl: (7) Failed to connect to localhost port 5000

**Solution:**
```bash
# Check if server is running
npm run dev

# Should see:
# ✓ Connected to MongoDB
# Server running on: http://localhost:5000
```

### Issue 2: 400 Bad Request - 'data' must be an array

**Problem:** JSON parsing failed

**Solution:**
- Ensure JSON is valid (use JSONLint.com)
- Check Content-Type header is "application/json"
- Verify data field is array: `"data": [...]`

### Issue 3: 500 Internal Server Error

**Solutions:**
1. Check server logs for error message
2. Verify MongoDB is running: `mongod`
3. Check express.json() middleware (should be there)
4. Try simpler data: `{"data":["A->B"]}`

### Issue 4: Connection refused

**Solution:**
```bash
# Verify server is listening on port 5000
netstat -ano | findstr :5000  # Windows

# Or use:
lsof -i :5000  # Mac/Linux

# Kill process if needed:
taskkill /PID <PID> /F  # Windows
```

---

## ✅ PowerShell curl Commands (Working)

### Simple Test
```powershell
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d '{"data":["A->B","B->C"]}'
```

### With Variables
```powershell
$url = "http://localhost:5000/bfhl"
$headers = @{"Content-Type"="application/json"}
$body = '{"data":["A->B","B->C","C->D"]}'

curl -X POST $url -Headers $headers -Body $body
```

### Using Invoke-WebRequest (PowerShell native)
```powershell
$uri = "http://localhost:5000/bfhl"
$body = @{data = @("A->B", "B->C", "C->D")} | ConvertTo-Json

Invoke-WebRequest -Uri $uri `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body $body
```

---

## 📝 Complete Test Workflow

### Step 1: Verify Server Running
```bash
curl http://localhost:5000/bfhl
# Should return health check response
```

### Step 2: Test Simple Request
```powershell
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d '{"data":["A->B","B->C"]}'
```

### Step 3: Test With Custom Fields
```powershell
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d '{"data":["A->B","A->C","B->D"],"user_id":"test123"}'
```

### Step 4: Test Error Cases
```powershell
# Missing data field
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d '{}'

# Invalid data type
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d '{"data":"not array"}'
```

### Step 5: Check Response Format
Verify response contains:
- [ ] status field
- [ ] hierarchies array
- [ ] invalid_entries array
- [ ] duplicate_edges array
- [ ] summary object
- [ ] timestamp

---

## 💾 Save Test Files

### test-valid.json
```json
{
  "data": ["A->B", "A->C", "B->D"],
  "user_id": "bhavana_24042026",
  "email_id": "bhavana@srm.edu",
  "college_roll_number": "RA2311026010046"
}
```

### test-invalid.json
```json
{
  "data": ["A->B", "hello", "1->2", "B->C"]
}
```

### test-cycle.json
```json
{
  "data": ["A->B", "B->C", "C->A"]
}
```

**Run test:**
```powershell
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d (Get-Content test-valid.json -Raw)
```

---

## 🎯 Quick Reference

| Tool | Command |
|------|---------|
| **curl** | `curl -X POST http://localhost:5000/bfhl -H "Content-Type: application/json" -d '{"data":["A->B"]}'` |
| **Thunder Client** | Install in VS Code, create POST request |
| **Postman** | POST to http://localhost:5000/bfhl with JSON body |
| **Node fetch** | `fetch('http://localhost:5000/bfhl', {method:'POST', headers:{...}, body:JSON.stringify({...})})` |

---

**All methods should work correctly now!** ✅
