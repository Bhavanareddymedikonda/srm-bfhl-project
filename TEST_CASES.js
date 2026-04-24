/**
 * Test cases for the SRM Full Stack Engineering Challenge API
 * Use these to test the /bfhl endpoint
 * 
 * Run server first: npm start or npm run dev
 * Then use curl, Postman, or any HTTP client to send these requests
 */

// ============================================================================
// Test Case 1: Simple Linear Tree (No Issues)
// ============================================================================
// POST http://localhost:5000/bfhl
{
  "data": ["A->B", "B->C", "C->D"],
  "user_id": "bhavana_24042026",
  "email_id": "bhavana@srm.edu",
  "college_roll_number": "RA2311026010046"
}

// Expected: Single tree with depth 4, no cycles, no invalid entries
// Response includes:
// - hierarchies: [{ root: "A", tree: {...}, depth: 4, has_cycle: false }]
// - invalid_entries: []
// - duplicate_edges: []
// - summary: { total_trees: 1, total_cycles: 0, largest_tree_root: "A" }

// ============================================================================
// Test Case 2: Multiple Trees
// ============================================================================
// POST http://localhost:5000/bfhl
{
  "data": ["A->B", "C->D", "E->F"],
  "user_id": "test_user_1"
}

// Expected: Three independent trees (A, C, E as roots)
// Response includes:
// - hierarchies: 3 entries
// - summary: { total_trees: 3, total_cycles: 0, largest_tree_root: "A" }

// ============================================================================
// Test Case 3: Cycle Detection
// ============================================================================
// POST http://localhost:5000/bfhl
{
  "data": ["A->B", "B->C", "C->A"],
  "user_id": "test_cycle"
}

// Expected: Cycle detected in tree with root A
// Response includes:
// - hierarchies: [{ root: "A", tree: {}, has_cycle: true }]
// - summary: { total_trees: 1, total_cycles: 1, largest_tree_root: null }

// ============================================================================
// Test Case 4: Invalid Entries & Duplicates
// ============================================================================
// POST http://localhost:5000/bfhl
{
  "data": [
    "A->B",
    "B->C",
    "A->B",      // duplicate
    "hello",     // invalid format
    "1->2",      // invalid (numbers)
    "AB->C",     // invalid (multi-char)
    "A->A",      // invalid (self-loop)
    "C->D"
  ],
  "user_id": "test_validation"
}

// Expected:
// - Valid edges: A->B, B->C, C->D (first A->B used)
// - invalid_entries: ["hello", "1->2", "AB->C", "A->A"]
// - duplicate_edges: ["A->B"]
// - Tree: A with children B,C and B->D and C->D (but multi-parent rule)
// - Actually: A->B->C->D since each node gets one parent

// ============================================================================
// Test Case 5: Complex Hierarchy with Multiple Roots
// ============================================================================
// POST http://localhost:5000/bfhl
{
  "data": [
    "A->B",
    "A->C",
    "B->D",
    "B->E",
    "C->F",
    "X->Y",
    "X->Z",
    "Y->W"
  ],
  "user_id": "test_complex"
}

// Expected: Two trees
// Tree 1: A (root) with children B,C; B with D,E; C with F
// Tree 2: X (root) with children Y,Z; Y with W
// - summary: { total_trees: 2, total_cycles: 0, largest_tree_root: "A" or "X" }

// ============================================================================
// Test Case 6: Multi-parent Handling
// ============================================================================
// POST http://localhost:5000/bfhl
{
  "data": [
    "A->B",
    "C->B",  // B already has parent A, so C->B is ignored (not duplicate)
    "B->D"
  ],
  "user_id": "test_multiparent"
}

// Expected: Two trees
// Tree 1: A->B->D
// Tree 2: C (standalone, no children since C->B ignored)
// - invalid_entries: []
// - duplicate_edges: []
// - hierarchies: 2 entries

// ============================================================================
// Test Case 7: Empty and Edge Cases
// ============================================================================
// POST http://localhost:5000/bfhl
{
  "data": [" ", "  ", ""]  // whitespace only
}

// Expected:
// - All invalid (after trim, empty strings)
// - invalid_entries: [" ", "  ", ""]
// - hierarchies: []
// - summary: { total_trees: 0, total_cycles: 0, largest_tree_root: null }

// ============================================================================
// Test Case 8: Single Node Trees (via edges only)
// ============================================================================
// POST http://localhost:5000/bfhl
{
  "data": ["A->B", "C->D", "E->F", "G->H"]
}

// Expected: 4 trees, each with depth 2
// - summary: { total_trees: 4, total_cycles: 0, largest_tree_root: "A" (first alphabetically) }

// ============================================================================
// Test Case 9: Complex Cycle with Multiple Paths
// ============================================================================
// POST http://localhost:5000/bfhl
{
  "data": [
    "A->B",
    "A->C",
    "B->D",
    "C->D",
    "D->A"  // Creates cycle
  ]
}

// Expected: Cycle detected
// - hierarchies: [{ root: "A", tree: {}, has_cycle: true }]
// - summary: { total_cycles: 1 }

// ============================================================================
// Test Case 10: Whitespace Trimming
// ============================================================================
// POST http://localhost:5000/bfhl
{
  "data": [
    " A->B ",
    "  B->C  ",
    "C->D"
  ]
}

// Expected:
// - All edges valid after trimming
// - One tree: A->B->C->D with depth 4
// - invalid_entries: []
// - duplicate_edges: []

// ============================================================================
// CURL Examples
// ============================================================================

// Test Case 1 with curl:
/*
curl -X POST http://localhost:5000/bfhl \
  -H "Content-Type: application/json" \
  -d '{
    "data": ["A->B", "B->C", "C->D"],
    "user_id": "bhavana_24042026",
    "email_id": "bhavana@srm.edu",
    "college_roll_number": "RA2311026010046"
  }'
*/

// Test cycle detection with curl:
/*
curl -X POST http://localhost:5000/bfhl \
  -H "Content-Type: application/json" \
  -d '{
    "data": ["A->B", "B->C", "C->A"]
  }'
*/

// Health check:
/*
curl http://localhost:5000/bfhl
*/

// Get history:
/*
curl "http://localhost:5000/bfhl/history?user_id=bhavana_24042026&limit=5"
*/

// ============================================================================
// Expected Response Structure
// ============================================================================

/*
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
*/

// ============================================================================
// Postman Collection Setup
// ============================================================================

/*
1. Create new Collection: "SRM Challenge"
2. Create new Request: "POST /bfhl"
   - URL: http://localhost:5000/bfhl
   - Method: POST
   - Headers: Content-Type: application/json
   - Body (raw JSON):
     {
       "data": ["A->B", "B->C", "C->D"],
       "user_id": "bhavana_24042026",
       "email_id": "bhavana@srm.edu",
       "college_roll_number": "RA2311026010046"
     }

3. Create new Request: "GET /bfhl (Health)"
   - URL: http://localhost:5000/bfhl
   - Method: GET

4. Create new Request: "GET /history"
   - URL: http://localhost:5000/bfhl/history?user_id=bhavana_24042026&limit=10
   - Method: GET
*/
