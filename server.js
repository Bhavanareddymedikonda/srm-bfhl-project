/**
 * SRM Full Stack Engineering Challenge - Node.js + Express Backend
 * REST API for processing graph/tree hierarchies
 *
 * Endpoints:
 * POST /bfhl - Process input data and return hierarchies
 * GET /bfhl - Health check (optional)
 */

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const { processData } = require("./utils/processData");
const Response = require("./models/Response");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/srm_challenge";

// ============================================================================
// Middleware
// ============================================================================

// Enable CORS for all routes
app.use(cors());

// Parse JSON body
app.use(express.json({ limit: "10mb" }));

// Parse URL-encoded body
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// ============================================================================
// Database Connection
// ============================================================================

/**
 * Connect to MongoDB with retry logic
 */
async function connectDatabase() {
  try {
    await mongoose.connect(MONGODB_URI, {
      maxPoolSize: 10,
      minPoolSize: 5,
      retryWrites: true,
      w: "majority",
    });
    console.log("✓ Connected to MongoDB");
  } catch (error) {
    console.error("✗ MongoDB connection failed:", error.message);
    // Retry after 5 seconds
    setTimeout(connectDatabase, 5000);
  }
}

// ============================================================================
// Routes
// ============================================================================

/**
 * GET /bfhl - Health check endpoint
 */
app.get("/bfhl", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "SRM Full Stack Engineering Challenge API is running",
    timestamp: new Date().toISOString(),
  });
});

/**
 * POST /bfhl - Main endpoint to process graph/tree data
 * 
 * Request body:
 * {
 *   "data": ["A->B", "A->C", "B->D", ...],
 *   "user_id": "bhavana_ddmmyyyy",        // Optional, uses default if not provided
 *   "email_id": "your_email@example.com", // Optional
 *   "college_roll_number": "ROLL_NUMBER"  // Optional
 * }
 * 
 * Response:
 * {
 *   "status": "success",
 *   "user_id": "bhavana_ddmmyyyy",
 *   "email_id": "your_email@example.com",
 *   "college_roll_number": "ROLL_NUMBER",
 *   "hierarchies": [...],
 *   "invalid_entries": [...],
 *   "duplicate_edges": [...],
 *   "summary": {...},
 *   "database_id": "MongoDB document ID"
 * }
 */
app.post("/bfhl", async (req, res) => {
  try {
    // Extract and validate request data
    const { data, user_id, email_id, college_roll_number } = req.body;

    // Validate required fields
    if (!data) {
      return res.status(400).json({
        status: "error",
        message: "Missing required field: 'data'",
      });
    }

    if (!Array.isArray(data)) {
      return res.status(400).json({
        status: "error",
        message: "'data' must be an array",
      });
    }

    // Use defaults if not provided
    const userId = user_id || "bhavana_24042026";
    const emailId = email_id || "bhavana@srm.edu";
    const rollNumber = college_roll_number || "RA2311026010046";

    // Process the input data
    const result = processData(data);

    // Prepare response object
    const responseObject = {
      user_id: userId,
      email_id: emailId,
      college_roll_number: rollNumber,
      hierarchies: result.hierarchies,
      invalid_entries: result.invalid_entries,
      duplicate_edges: result.duplicate_edges,
      summary: result.summary,
    };

    // Save to MongoDB
    let savedResponse = null;
    try {
      const dbRecord = new Response(responseObject);
      savedResponse = await dbRecord.save();
    } catch (dbError) {
      console.error("Database save error:", dbError.message);
      // Continue without database save if connection fails
    }

    // Return response
    return res.status(200).json({
      status: "success",
      ...responseObject,
      database_id: savedResponse ? savedResponse._id : null,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Request processing error:", error);
    return res.status(500).json({
      status: "error",
      message: "Internal server error",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

/**
 * POST /bfhl/history - Retrieve processing history (optional)
 * Query params:
 * - user_id: Filter by user ID
 * - limit: Number of records (default: 10)
 * - skip: Pagination offset (default: 0)
 */
app.get("/bfhl/history", async (req, res) => {
  try {
    const { user_id, limit = 10, skip = 0 } = req.query;

    const query = {};
    if (user_id) {
      query.user_id = user_id;
    }

    const records = await Response.find(query)
      .sort({ created_at: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Response.countDocuments(query);

    return res.status(200).json({
      status: "success",
      total,
      limit: parseInt(limit),
      skip: parseInt(skip),
      records,
    });
  } catch (error) {
    console.error("History retrieval error:", error);
    return res.status(500).json({
      status: "error",
      message: "Failed to retrieve history",
    });
  }
});

/**
 * GET /bfhl/:id - Retrieve specific response by MongoDB ID (optional)
 */
app.get("/bfhl/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: "error",
        message: "Invalid record ID format",
      });
    }

    const record = await Response.findById(id);

    if (!record) {
      return res.status(404).json({
        status: "error",
        message: "Record not found",
      });
    }

    return res.status(200).json({
      status: "success",
      record,
    });
  } catch (error) {
    console.error("Record retrieval error:", error);
    return res.status(500).json({
      status: "error",
      message: "Failed to retrieve record",
    });
  }
});

/**
 * Error handling middleware
 */
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    status: "error",
    message: "An unexpected error occurred",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

/**
 * 404 handler
 */
app.use((req, res) => {
  res.status(404).json({
    status: "error",
    message: "Endpoint not found",
    path: req.path,
  });
});

// ============================================================================
// Server Startup
// ============================================================================

/**
 * Start the server
 */
async function startServer() {
  try {
    // Connect to database
    await connectDatabase();

    // Start listening
    app.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════════════════════════╗
║   SRM Full Stack Engineering Challenge API                 ║
║   Server running on: http://localhost:${PORT}                   ║
║   MongoDB: ${MONGODB_URI}║
║                                                            ║
║   Endpoints:                                               ║
║   POST   /bfhl          - Process graph data              ║
║   GET    /bfhl          - Health check                    ║
║   GET    /bfhl/history  - View processing history         ║
║   GET    /bfhl/:id      - Get specific record             ║
╚════════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

// Start the server if not in test mode
if (require.main === module) {
  startServer();
}

// Handle graceful shutdown
process.on("SIGINT", async () => {
  console.log("\nShutting down gracefully...");
  await mongoose.connection.close();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("\nServer terminating...");
  await mongoose.connection.close();
  process.exit(0);
});

module.exports = app;
