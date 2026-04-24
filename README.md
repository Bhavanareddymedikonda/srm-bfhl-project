# SRM Full Stack Engineering Challenge - Backend API

A complete Node.js + Express REST API for processing graph and tree hierarchies with MongoDB integration.

## Features

✅ **Input Validation** - Validates edges in "X->Y" format with single uppercase letters  
✅ **Duplicate Detection** - Identifies and tracks duplicate edges  
✅ **Graph Construction** - Builds directed graphs from valid edges  
✅ **Cycle Detection** - Uses DFS to detect cycles in graphs  
✅ **Tree Building** - Constructs nested tree structures with proper hierarchy  
✅ **Depth Calculation** - Calculates maximum depth (longest root-to-leaf path)  
✅ **Multi-parent Handling** - Enforces single-parent rule for nodes  
✅ **MongoDB Integration** - Persists all results to database  
✅ **Error Handling** - Comprehensive error handling with meaningful messages  
✅ **CORS Enabled** - Cross-origin requests supported  

## Project Structure

```
srm_project/
├── server.js              # Express server and API endpoints
├── models/
│   └── Response.js        # Mongoose schema for database
├── utils/
│   └── processData.js     # Core processing logic
├── package.json           # Project dependencies
└── README.md              # This file
```

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Setup

1. **Install dependencies:**
```bash
npm install
```

2. **Create .env file (optional):**
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/srm_challenge
NODE_ENV=development
```

3. **Start MongoDB:**
```bash
# Local MongoDB
mongod

# Or use MongoDB Atlas connection string in MONGODB_URI
```

4. **Run the server:**
```bash
# Production
npm start

# Development (with auto-reload)
npm run dev
```

The server will start on `http://localhost:5000`

## API Endpoints

### 1. POST /bfhl - Process Graph Data

**Request:**
```bash
curl -X POST http://localhost:5000/bfhl \
  -H "Content-Type: application/json" \
  -d '{
    "data": ["A->B", "A->C", "B->D", "C->E"],
    "user_id": "bhavana_24042026",
    "email_id": "bhavana@srm.edu",
    "college_roll_number": "RA2311026010046"
  }'
```

**Request Body Parameters:**
- `data` (required, array): Array of edge strings
- `user_id` (optional, string): User identifier
- `email_id` (optional, string): User email
- `college_roll_number` (optional, string): College roll number

**Success Response (200):**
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
        "C": {
          "E": {}
        }
      },
      "depth": 3,
      "has_cycle": false
    }
  ],
  "invalid_entries": ["hello", "1->2"],
  "duplicate_edges": ["A->B"],
  "summary": {
    "total_trees": 1,
    "total_cycles": 0,
    "largest_tree_root": "A"
  },
  "database_id": "507f1f77bcf86cd799439011",
  "timestamp": "2026-04-24T10:30:00.000Z"
}
```

### 2. GET /bfhl - Health Check

**Request:**
```bash
curl http://localhost:5000/bfhl
```

**Response:**
```json
{
  "status": "success",
  "message": "SRM Full Stack Engineering Challenge API is running",
  "timestamp": "2026-04-24T10:30:00.000Z"
}
```

### 3. GET /bfhl/history - Retrieve Processing History

**Request:**
```bash
curl "http://localhost:5000/bfhl/history?user_id=bhavana_24042026&limit=10&skip=0"
```

**Query Parameters:**
- `user_id` (optional): Filter by user
- `limit` (optional, default: 10): Number of records
- `skip` (optional, default: 0): Pagination offset

**Response:**
```json
{
  "status": "success",
  "total": 5,
  "limit": 10,
  "skip": 0,
  "records": [
    { /* response object */ }
  ]
}
```

### 4. GET /bfhl/:id - Retrieve Specific Record

**Request:**
```bash
curl http://localhost:5000/bfhl/507f1f77bcf86cd799439011
```

**Response:**
```json
{
  "status": "success",
  "record": {
    /* full response object */
  }
}
```

## Validation Rules

### Edge Format Validation
- **Valid:** "A->B", "Z->X", "M->N"
- **Invalid:**
  - "hello" - not in X->Y format
  - "1->2" - not uppercase letters
  - "AB->C" - multi-character
  - "A-B" - missing arrow
  - "A->A" - self-loop
  - Empty strings

### Processing Logic

1. **Input Validation**
   - Trims whitespace before validation
   - Rejects non-uppercase letters or non-single-character nodes
   - Rejects self-loops (A->A)

2. **Duplicate Handling**
   - First occurrence is included in graph
   - Remaining duplicates stored in `duplicate_edges` array
   - Each duplicate tracked only once

3. **Multi-parent Rule**
   - If node has multiple incoming edges, only first is kept
   - Other edges ignored (not counted as duplicates)

4. **Cycle Detection**
   - Uses DFS with color marking (white, gray, black)
   - If cycle detected: `has_cycle: true`, `tree: {}`
   - If no cycle: `has_cycle: false`, tree structure built

5. **Tree Building**
   - Creates nested JSON structure
   - Respects multi-parent constraints
   - Example: `{ "A": { "B": { "D": {} }, "C": {} } }`

6. **Depth Calculation**
   - Counts nodes in longest root-to-leaf path
   - Example: A->B->D has depth 3

7. **Summary**
   - `total_trees`: Count of all hierarchies
   - `total_cycles`: Count of cycles detected
   - `largest_tree_root`: Root of tree with most nodes (lexicographically smallest if tie)

## Example Scenarios

### Scenario 1: Simple Linear Tree
```json
{
  "data": ["A->B", "B->C", "C->D"]
}
```
**Response:**
```json
{
  "hierarchies": [{
    "root": "A",
    "tree": { "B": { "C": { "D": {} } } },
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

### Scenario 2: Multiple Trees
```json
{
  "data": ["A->B", "C->D", "E->F"]
}
```
**Response:** 3 independent trees (A, C, E as roots)

### Scenario 3: Cycle Detection
```json
{
  "data": ["A->B", "B->C", "C->A"]
}
```
**Response:**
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

### Scenario 4: Invalid and Duplicate Entries
```json
{
  "data": ["A->B", "B->C", "A->B", "hello", "1->2"]
}
```
**Response:**
```json
{
  "hierarchies": [{
    "root": "A",
    "tree": { "B": { "C": {} } },
    "depth": 3,
    "has_cycle": false
  }],
  "invalid_entries": ["hello", "1->2"],
  "duplicate_edges": ["A->B"],
  "summary": {
    "total_trees": 1,
    "total_cycles": 0,
    "largest_tree_root": "A"
  }
}
```

## Database Schema

### Response Document
```javascript
{
  _id: ObjectId,
  user_id: String (indexed),
  email_id: String,
  college_roll_number: String,
  hierarchies: [{
    root: String,
    tree: Object,
    depth: Number (optional),
    has_cycle: Boolean
  }],
  invalid_entries: [String],
  duplicate_edges: [String],
  summary: {
    total_trees: Number,
    total_cycles: Number,
    largest_tree_root: String
  },
  created_at: Date (indexed),
  updated_at: Date
}
```

## Error Handling

### Error Response Examples

**Missing data field:**
```json
{
  "status": "error",
  "message": "Missing required field: 'data'"
}
```

**Invalid data type:**
```json
{
  "status": "error",
  "message": "'data' must be an array"
}
```

**Server error:**
```json
{
  "status": "error",
  "message": "Internal server error"
}
```

## Performance Considerations

- **Algorithm Complexity:**
  - Input validation: O(n)
  - Graph construction: O(n)
  - DFS cycle detection: O(V + E)
  - Tree building: O(V + E)
  - Depth calculation: O(n)
  - Overall: O(n) where n is total input size

- **Scalability:**
  - Efficiently handles up to 50+ nodes
  - MongoDB indexes on user_id and created_at for fast queries
  - Connection pooling for database efficiency
  - Graceful error handling prevents crashes

## Development

### Install dev dependencies:
```bash
npm install --save-dev nodemon
```

### Run with auto-reload:
```bash
npm run dev
```

### Environment Variables (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/srm_challenge
NODE_ENV=development
```

## Testing

Test the API using curl, Postman, or any HTTP client.

### Test file download
```bash
# Save test cases
curl -X POST http://localhost:5000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->B","B->C"]}' > response.json
```

## Production Deployment

### Environment Setup
```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/srm_challenge
```

### Docker (Optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### PM2 (Process Management)
```bash
npm install -g pm2
pm2 start server.js --name "srm-api"
pm2 save
```

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongod`
- Check connection string in .env
- Verify network connectivity for Atlas
- Check MongoDB user permissions

### Port Already in Use
```bash
# Change PORT in .env or
lsof -i :5000  # Find process using port
kill -9 <PID>   # Kill process
```

### CORS Issues
- CORS is enabled for all origins
- Modify `cors()` configuration in server.js if needed

## Author
SRM Challenge Submission

## License
MIT
