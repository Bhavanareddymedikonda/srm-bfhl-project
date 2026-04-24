# 🚀 Copy & Paste Ready Test Commands

## MAKE SURE THESE ARE RUNNING FIRST:

### Terminal 1 (MongoDB):
```
mongod
```

### Terminal 2 (Express Server):
```
npm run dev
```

---

## ✅ RUN THESE COMMANDS IN TERMINAL 3 (PowerShell)

### Test 1: Health Check (Verify Server)
```powershell
curl http://localhost:5000/bfhl
```

**Expected:** Returns success message, server is responding

---

### Test 2: Simple Tree (Copy & Paste This)
```powershell
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d '{"data":["A->B","B->C","C->D"]}'
```

**Expected:** JSON response with 1 tree, depth 4, no cycles

---

### Test 3: Multiple Trees
```powershell
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d '{"data":["A->B","C->D","E->F"]}'
```

**Expected:** JSON response with 3 trees

---

### Test 4: Cycle Detection
```powershell
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d '{"data":["A->B","B->C","C->A"]}'
```

**Expected:** has_cycle: true, total_cycles: 1

---

### Test 5: Invalid Entries
```powershell
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d '{"data":["A->B","hello","1->2","B->C"]}'
```

**Expected:** invalid_entries contains "hello" and "1->2"

---

### Test 6: Duplicate Edges
```powershell
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d '{"data":["A->B","A->B","B->C"]}'
```

**Expected:** duplicate_edges contains "A->B"

---

### Test 7: Complex Hierarchy
```powershell
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d '{"data":["A->B","A->C","B->D","B->E","C->F","X->Y","X->Z","Y->W"]}'
```

**Expected:** 2 trees, multiple children

---

### Test 8: Missing Data Field (Error Test)
```powershell
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d '{}'
```

**Expected:** Error message about missing 'data' field

---

### Test 9: With User Info
```powershell
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d '{"data":["A->B","B->C"],"user_id":"test_user","email_id":"test@test.com"}'
```

**Expected:** Response includes your custom user_id and email_id

---

## OR USE NODE.JS SCRIPT (Easiest):

### Run Default Test
```bash
node test-api.js simple
```

### Run Specific Test
```bash
node test-api.js cycle
node test-api.js multiple
node test-api.js invalid
node test-api.js duplicate
node test-api.js complex
```

### Run All Tests
```bash
node test-api.js all
```

---

## OR USE POWERSHELL SCRIPT:

```powershell
.\test-api.ps1 -TestType simple
.\test-api.ps1 -TestType cycle
.\test-api.ps1 -TestType multiple
```

---

## NEXT: USE THUNDER CLIENT (Easiest in VS Code)

1. Install "Thunder Client" extension in VS Code
2. Click Thunder Client icon (left sidebar)
3. Click "New Request"
4. Set method to: POST
5. Set URL to: http://localhost:5000/bfhl
6. Add header: Content-Type: application/json
7. Add body (raw JSON):
```json
{
  "data": ["A->B", "B->C", "C->D"]
}
```
8. Click Send button
9. View response on right side!

---

## THEN: VERIFY YOUR API

After running tests, check that you see:
- ✓ status: "success"
- ✓ hierarchies array
- ✓ invalid_entries array
- ✓ duplicate_edges array
- ✓ summary object with total_trees and total_cycles
- ✓ timestamp
- ✓ database_id (if MongoDB connected)

---

## IF SOMETHING FAILS:

### Error: Connection refused
→ Server not running: `npm run dev`

### Error: Invalid JSON
→ Check JSON syntax: use online JSON validator

### Error: 'data' must be an array
→ Ensure data is array: `"data": ["A->B"]`

### Error: 500 Server Error
→ Check server logs: look in terminal running npm run dev

### Error: MongoDB connection failed
→ Start MongoDB: `mongod`

---

## COPY THESE FILES FOR TESTING:

### Save as test-simple.json:
```json
{
  "data": ["A->B", "B->C", "C->D"]
}
```

Use with:
```powershell
curl -X POST http://localhost:5000/bfhl `
  -H "Content-Type: application/json" `
  -d (Get-Content test-simple.json -Raw)
```

---

## YOUR API IS WORKING IF:

1. Health check returns: `{ "status": "success", ... }`
2. Simple test returns tree with depth 4
3. Cycle test shows: `"has_cycle": true`
4. Invalid test shows: `"invalid_entries": ["hello", "1->2", ...]`
5. Response includes all required fields

---

**START HERE:** Pick ONE test and run it now!

Recommended: `node test-api.js simple`

🚀
