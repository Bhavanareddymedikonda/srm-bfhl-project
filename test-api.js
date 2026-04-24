#!/usr/bin/env node

/**
 * Easy API Tester for POST /bfhl
 * Run: node test-api.js
 * 
 * Usage:
 * node test-api.js simple        # Simple linear tree
 * node test-api.js multiple      # Multiple trees
 * node test-api.js cycle         # Cycle detection
 * node test-api.js invalid       # Invalid entries
 * node test-api.js duplicate     # Duplicate edges
 * node test-api.js complex       # Complex hierarchy
 */

const http = require("http");

const BASE_URL = "http://localhost:5000";

// Test cases
const tests = {
  simple: {
    name: "Simple Linear Tree",
    data: ["A->B", "B->C", "C->D"],
    description: "Single tree with 4 nodes, depth 4",
  },
  multiple: {
    name: "Multiple Trees",
    data: ["A->B", "C->D", "E->F"],
    description: "3 independent trees",
  },
  cycle: {
    name: "Cycle Detection",
    data: ["A->B", "B->C", "C->A"],
    description: "Should detect cycle, has_cycle: true",
  },
  invalid: {
    name: "Invalid Entries",
    data: ["A->B", "hello", "1->2", "AB->C", "B->C"],
    description: "Contains invalid entries that should be rejected",
  },
  duplicate: {
    name: "Duplicate Edges",
    data: ["A->B", "A->B", "B->C"],
    description: "First A->B used, second tracked in duplicate_edges",
  },
  complex: {
    name: "Complex Hierarchy",
    data: [
      "A->B",
      "A->C",
      "B->D",
      "B->E",
      "C->F",
      "X->Y",
      "X->Z",
      "Y->W",
    ],
    description: "2 trees with multiple children each",
  },
};

// Colors for console
const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
};

function log(msg, color = "reset") {
  console.log(`${colors[color]}${msg}${colors.reset}`);
}

function makeRequest(testName, testData) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      data: testData,
      user_id: "bhavana_24042026",
      email_id: "bhavana@srm.edu",
      college_roll_number: "RA2311026010046",
    });

    const options = {
      hostname: "localhost",
      port: 5000,
      path: "/bfhl",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(postData),
      },
    };

    const startTime = Date.now();
    const req = http.request(options, (res) => {
      let data = "";

      res.on("data", (chunk) => {
        data += chunk;
      });

      res.on("end", () => {
        const duration = Date.now() - startTime;
        try {
          const response = JSON.parse(data);
          resolve({ response, duration, statusCode: res.statusCode });
        } catch (e) {
          reject(new Error(`Invalid JSON response: ${e.message}`));
        }
      });
    });

    req.on("error", (error) => {
      reject(error);
    });

    req.write(postData);
    req.end();
  });
}

async function runTests() {
  const testType = process.argv[2] || "all";

  console.log("\n" + "=".repeat(60));
  log("🧪 API Testing - POST /bfhl", "blue");
  console.log("=".repeat(60) + "\n");

  if (testType === "all") {
    // Run all tests
    for (const [key, test] of Object.entries(tests)) {
      await runSingleTest(key, test);
      console.log();
    }
  } else if (tests[testType]) {
    // Run single test
    await runSingleTest(testType, tests[testType]);
  } else {
    log("❌ Unknown test type. Available tests:", "red");
    Object.keys(tests).forEach((key) => {
      console.log(`   - ${key}: ${tests[key].name}`);
    });
    process.exit(1);
  }

  console.log("=".repeat(60));
  log("✓ Testing Complete", "green");
  console.log("=".repeat(60) + "\n");
}

async function runSingleTest(testKey, testData) {
  log(`\n📋 Test: ${testData.name}`, "cyan");
  log(`Description: ${testData.description}`, "yellow");

  // Show input
  console.log("\n📤 Request Body:");
  console.log(
    JSON.stringify({ data: testData.data }, null, 2).split("\n").join("   ")
  );

  // Make request
  try {
    const { response, duration, statusCode } = await makeRequest(
      testData.name,
      testData.data
    );

    // Show response
    console.log(`\n📥 Response (${statusCode}, ${duration}ms):`);

    if (response.status === "success") {
      log("✓ Status: SUCCESS", "green");

      // Show summary
      console.log("\n📊 Summary:");
      console.log(`   Total Trees: ${response.summary.total_trees}`);
      console.log(`   Total Cycles: ${response.summary.total_cycles}`);
      console.log(
        `   Largest Tree Root: ${response.summary.largest_tree_root || "N/A"}`
      );

      // Show hierarchies
      console.log("\n🌳 Hierarchies:");
      response.hierarchies.forEach((h, i) => {
        console.log(
          `   [${i}] Root: ${h.root}, Depth: ${h.depth}, Cycle: ${h.has_cycle}`
        );
        console.log(`       Tree: ${JSON.stringify(h.tree).substring(0, 50)}...`);
      });

      // Show invalid entries
      if (response.invalid_entries.length > 0) {
        console.log(
          `\n⚠️  Invalid Entries (${response.invalid_entries.length}):`
        );
        response.invalid_entries.forEach((entry) => {
          console.log(`   - ${entry}`);
        });
      }

      // Show duplicates
      if (response.duplicate_edges.length > 0) {
        console.log(
          `\n🔄 Duplicate Edges (${response.duplicate_edges.length}):`
        );
        response.duplicate_edges.forEach((edge) => {
          console.log(`   - ${edge}`);
        });
      }

      // Show database ID
      if (response.database_id) {
        console.log(`\n💾 Database ID: ${response.database_id}`);
      } else {
        log("   (Database not connected)", "yellow");
      }
    } else {
      log(`✗ Status: ERROR - ${response.message}`, "red");
      if (response.error) {
        console.log(`   Error: ${response.error}`);
      }
    }
  } catch (error) {
    log(`✗ Request Failed: ${error.message}`, "red");
    log(
      "\n💡 Troubleshooting:",
      "yellow"
    );
    console.log(
      "   1. Make sure server is running: npm run dev"
    );
    console.log(
      "   2. Check MongoDB is running: mongod"
    );
    console.log(
      "   3. Verify server logs for errors"
    );
  }
}

// Main
runTests().catch((error) => {
  log(`Fatal Error: ${error.message}`, "red");
  process.exit(1);
});
