# API Testing Guide

## Quick Start Testing

### 1. Health Check

```bash
curl http://localhost:5000/bfhl
```

**Expected Response:**
```json
{
  "status": "success",
  "message": "SRM Full Stack Engineering Challenge API is running",
  "timestamp": "2026-04-24T10:30:00.000Z"
}
```

---

## Test Cases

### Test 1: Simple Linear Tree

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

**Expected Response:**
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
          "C": {
            "D": {}
          }
        }
      },
      "depth": 4,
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

---

### Test 2: Multiple Trees

```bash
curl -X POST http://localhost:5000/bfhl \
  -H "Content-Type: application/json" \
  -d '{
    "data": ["A->B", "C->D", "E->F"]
  }'
```

**Expected Response:**
```json
{
  "status": "success",
  "hierarchies": [
    {
      "root": "A",
      "tree": { "B": {} },
      "depth": 2,
      "has_cycle": false
    },
    {
      "root": "C",
      "tree": { "D": {} },
      "depth": 2,
      "has_cycle": false
    },
    {
      "root": "E",
      "tree": { "F": {} },
      "depth": 2,
      "has_cycle": false
    }
  ],
  "summary": {
    "total_trees": 3,
    "total_cycles": 0,
    "largest_tree_root": "A"
  }
}
```

---

### Test 3: Cycle Detection

```bash
curl -X POST http://localhost:5000/bfhl \
  -H "Content-Type: application/json" \
  -d '{
    "data": ["A->B", "B->C", "C->A"]
  }'
```

**Expected Response:**
```json
{
  "status": "success",
  "hierarchies": [
    {
      "root": "A",
      "tree": {},
      "has_cycle": true
    }
  ],
  "invalid_entries": [],
  "duplicate_edges": [],
  "summary": {
    "total_trees": 1,
    "total_cycles": 1,
    "largest_tree_root": null
  }
}
```

---

### Test 4: Invalid Entries & Duplicates

```bash
curl -X POST http://localhost:5000/bfhl \
  -H "Content-Type: application/json" \
  -d '{
    "data": [
      "A->B",
      "B->C",
      "A->B",
      "hello",
      "1->2",
      "AB->C",
      "A->A",
      "C->D"
    ]
  }'
```

**Expected Response:**
```json
{
  "status": "success",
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
  "invalid_entries": ["hello", "1->2", "AB->C", "A->A"],
  "duplicate_edges": ["A->B"],
  "summary": {
    "total_trees": 1,
    "total_cycles": 0,
    "largest_tree_root": "A"
  }
}
```

---

### Test 5: Complex Hierarchy

```bash
curl -X POST http://localhost:5000/bfhl \
  -H "Content-Type: application/json" \
  -d '{
    "data": [
      "A->B",
      "A->C",
      "B->D",
      "B->E",
      "C->F",
      "X->Y",
      "X->Z",
      "Y->W"
    ]
  }'
```

**Expected Response:**
```json
{
  "status": "success",
  "hierarchies": [
    {
      "root": "A",
      "tree": {
        "B": {
          "D": {},
          "E": {}
        },
        "C": {
          "F": {}
        }
      },
      "depth": 3,
      "has_cycle": false
    },
    {
      "root": "X",
      "tree": {
        "Y": {
          "W": {}
        },
        "Z": {}
      },
      "depth": 3,
      "has_cycle": false
    }
  ],
  "summary": {
    "total_trees": 2,
    "total_cycles": 0,
    "largest_tree_root": "A"
  }
}
```

---

### Test 6: Edge Cases - Whitespace Trimming

```bash
curl -X POST http://localhost:5000/bfhl \
  -H "Content-Type: application/json" \
  -d '{
    "data": [" A->B ", "  B->C  ", "C->D"]
  }'
```

**Expected Response:** Same as linear tree (whitespace trimmed)

---

### Test 7: Multi-parent Handling

```bash
curl -X POST http://localhost:5000/bfhl \
  -H "Content-Type: application/json" \
  -d '{
    "data": ["A->B", "C->B", "B->D"]
  }'
```

**Expected Response:**
```json
{
  "hierarchies": [
    {
      "root": "A",
      "tree": {
        "B": {
          "D": {}
        }
      },
      "depth": 3,
      "has_cycle": false
    },
    {
      "root": "C",
      "tree": {},
      "depth": 1,
      "has_cycle": false
    }
  ],
  "summary": {
    "total_trees": 2,
    "total_cycles": 0,
    "largest_tree_root": "A"
  }
}
```

---

## Error Cases

### Missing Required Field

```bash
curl -X POST http://localhost:5000/bfhl \
  -H "Content-Type: application/json" \
  -d '{}'
```

**Expected Response (400):**
```json
{
  "status": "error",
  "message": "Missing required field: 'data'"
}
```

---

### Invalid Data Type

```bash
curl -X POST http://localhost:5000/bfhl \
  -H "Content-Type: application/json" \
  -d '{
    "data": "not an array"
  }'
```

**Expected Response (400):**
```json
{
  "status": "error",
  "message": "'data' must be an array"
}
```

---

## Additional Endpoints

### Get History

```bash
curl "http://localhost:5000/bfhl/history?user_id=bhavana_24042026&limit=10&skip=0"
```

### Get Specific Record

```bash
curl "http://localhost:5000/bfhl/507f1f77bcf86cd799439011"
```

---

## Using Postman

### Setup Collection

1. **Create New Collection**: "SRM Challenge"
2. **Create Request**: POST /bfhl
   - **URL**: `http://localhost:5000/bfhl`
   - **Method**: POST
   - **Headers**: `Content-Type: application/json`
   - **Body** (raw):
     ```json
     {
       "data": ["A->B", "B->C", "C->D"],
       "user_id": "bhavana_24042026",
       "email_id": "bhavana@srm.edu",
       "college_roll_number": "RA2311026010046"
     }
     ```

3. **Create Request**: GET /bfhl
   - **URL**: `http://localhost:5000/bfhl`
   - **Method**: GET

---

## Using Python Requests

```python
import requests
import json

BASE_URL = "http://localhost:5000"

# Test simple tree
data = {
    "data": ["A->B", "B->C", "C->D"],
    "user_id": "bhavana_24042026",
    "email_id": "bhavana@srm.edu",
    "college_roll_number": "RA2311026010046"
}

response = requests.post(f"{BASE_URL}/bfhl", json=data)
print(json.dumps(response.json(), indent=2))

# Health check
response = requests.get(f"{BASE_URL}/bfhl")
print(response.json())
```

---

## Performance Testing

### Load Test (using Apache Bench)

```bash
# Prepare test data
cat > test.json << 'EOF'
{
  "data": ["A->B", "B->C", "C->D", "D->E", "E->F"]
}
EOF

# Run 100 requests with concurrency of 10
ab -n 100 -c 10 -p test.json -T application/json http://localhost:5000/bfhl
```

---

## Debugging

### Enable Debug Logging

```bash
NODE_ENV=development npm run dev
```

### Check Server Status

```bash
curl -v http://localhost:5000/bfhl
```

### Monitor MongoDB Connection

```bash
# Check if server can connect
curl -X POST http://localhost:5000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->B"]}'
```

Look for `database_id` in response - if it's `null`, check MongoDB connection.

---

## Response Validation Checklist

- [ ] `status` is "success" or "error"
- [ ] `user_id` matches request (or default)
- [ ] `hierarchies` is an array
- [ ] `invalid_entries` is an array
- [ ] `duplicate_edges` is an array
- [ ] `summary` object contains all required fields
- [ ] `database_id` is present (or null if no DB)
- [ ] `timestamp` is ISO 8601 format
- [ ] All root nodes are unique
- [ ] Trees are properly nested JSON
- [ ] Depth values are correct
- [ ] Cycle detection working
