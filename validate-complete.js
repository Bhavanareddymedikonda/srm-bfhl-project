#!/usr/bin/env node

/**
 * End-to-End Validation Script
 * Tests all components of the SRM Challenge Backend
 * Run: node validate-complete.js
 */

const http = require("http");
const path = require("path");
const fs = require("fs");

const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
};

let testsPassed = 0;
let testsFailed = 0;

function log(message) {
  console.log(message);
}

function success(message) {
  console.log(`${colors.green}✓${colors.reset} ${message}`);
  testsPassed++;
}

function error(message) {
  console.log(`${colors.red}✗${colors.reset} ${message}`);
  testsFailed++;
}

function info(message) {
  console.log(`${colors.cyan}ℹ${colors.reset} ${message}`);
}

function section(title) {
  console.log(`\n${colors.blue}${title}${colors.reset}`);
  console.log(`${colors.blue}${"=".repeat(50)}${colors.reset}\n`);
}

// Test if server is running
function testServerConnection(callback) {
  const options = {
    hostname: "localhost",
    port: 5000,
    path: "/bfhl",
    method: "GET",
  };

  const req = http.request(options, (res) => {
    let data = "";
    res.on("data", (chunk) => {
      data += chunk;
    });
    res.on("end", () => {
      try {
        const response = JSON.parse(data);
        if (response.status === "success") {
          success("Server is running and responding");
          callback(true);
        } else {
          error("Server returned unexpected response");
          callback(false);
        }
      } catch (e) {
        error("Invalid JSON response from server");
        callback(false);
      }
    });
  });

  req.on("error", (error) => {
    error(
      `Cannot connect to server (${error.message}). Is it running on port 5000?`
    );
    callback(false);
  });

  req.end();
}

// Test POST request to /bfhl
function testPostRequest(callback) {
  const postData = JSON.stringify({
    data: ["A->B", "B->C", "C->D"],
    user_id: "test_user",
    email_id: "test@example.com",
    college_roll_number: "TEST001",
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

  const req = http.request(options, (res) => {
    let data = "";
    res.on("data", (chunk) => {
      data += chunk;
    });
    res.on("end", () => {
      try {
        const response = JSON.parse(data);

        // Validate response structure
        const checks = [
          { name: "status", value: response.status === "success" },
          { name: "hierarchies array", value: Array.isArray(response.hierarchies) },
          {
            name: "invalid_entries array",
            value: Array.isArray(response.invalid_entries),
          },
          {
            name: "duplicate_edges array",
            value: Array.isArray(response.duplicate_edges),
          },
          { name: "summary object", value: response.summary !== undefined },
          {
            name: "summary.total_trees",
            value: response.summary?.total_trees !== undefined,
          },
          {
            name: "summary.total_cycles",
            value: response.summary?.total_cycles !== undefined,
          },
          {
            name: "timestamp",
            value: response.timestamp !== undefined,
          },
        ];

        let allValid = true;
        for (const check of checks) {
          if (check.value) {
            success(`Response has valid: ${check.name}`);
          } else {
            error(`Response missing or invalid: ${check.name}`);
            allValid = false;
          }
        }

        // Check tree structure
        if (response.hierarchies.length > 0) {
          const firstHierarchy = response.hierarchies[0];
          if (
            firstHierarchy.root &&
            firstHierarchy.tree &&
            firstHierarchy.depth !== undefined &&
            firstHierarchy.has_cycle !== undefined
          ) {
            success("Tree structure is valid");
          } else {
            error("Tree structure is incomplete");
            allValid = false;
          }
        }

        callback(allValid);
      } catch (e) {
        error(`Failed to parse POST response: ${e.message}`);
        callback(false);
      }
    });
  });

  req.on("error", (error) => {
    error(`POST request failed: ${error.message}`);
    callback(false);
  });

  req.write(postData);
  req.end();
}

// Test cycle detection
function testCycleDetection(callback) {
  const postData = JSON.stringify({
    data: ["A->B", "B->C", "C->A"],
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

  const req = http.request(options, (res) => {
    let data = "";
    res.on("data", (chunk) => {
      data += chunk;
    });
    res.on("end", () => {
      try {
        const response = JSON.parse(data);
        const hasCycle = response.hierarchies[0]?.has_cycle;
        const cycleCount = response.summary?.total_cycles;

        if (hasCycle === true && cycleCount === 1) {
          success("Cycle detection working correctly");
          callback(true);
        } else {
          error(
            `Cycle detection failed: has_cycle=${hasCycle}, total_cycles=${cycleCount}`
          );
          callback(false);
        }
      } catch (e) {
        error(`Cycle detection test failed: ${e.message}`);
        callback(false);
      }
    });
  });

  req.on("error", (error) => {
    error(`Cycle detection request failed: ${error.message}`);
    callback(false);
  });

  req.write(postData);
  req.end();
}

// Test invalid entries
function testInvalidEntries(callback) {
  const postData = JSON.stringify({
    data: ["A->B", "hello", "1->2", "AB->C"],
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

  const req = http.request(options, (res) => {
    let data = "";
    res.on("data", (chunk) => {
      data += chunk;
    });
    res.on("end", () => {
      try {
        const response = JSON.parse(data);
        const invalidCount = response.invalid_entries?.length || 0;

        if (invalidCount >= 3) {
          success(`Invalid entry detection working: ${invalidCount} invalid entries`);
          callback(true);
        } else {
          error(
            `Invalid entry detection failed: found ${invalidCount}, expected >=3`
          );
          callback(false);
        }
      } catch (e) {
        error(`Invalid entry test failed: ${e.message}`);
        callback(false);
      }
    });
  });

  req.on("error", (error) => {
    error(`Invalid entry request failed: ${error.message}`);
    callback(false);
  });

  req.write(postData);
  req.end();
}

// Main validation flow
async function runValidation() {
  console.log(`\n${colors.blue}╔════════════════════════════════════════════════╗${colors.reset}`);
  console.log(
    `${colors.blue}║  SRM Challenge - Complete Validation${colors.reset}       ${colors.blue}║${colors.reset}`
  );
  console.log(`${colors.blue}╚════════════════════════════════════════════════╝${colors.reset}\n`);

  // Check files
  section("1. File Structure Verification");
  const filesToCheck = [
    "server.js",
    "models/Response.js",
    "utils/processData.js",
    "package.json",
    ".env.example",
  ];

  for (const file of filesToCheck) {
    if (fs.existsSync(file)) {
      success(`File exists: ${file}`);
    } else {
      error(`File missing: ${file}`);
    }
  }

  // Check dependencies
  section("2. Dependencies Check");
  const packageJson = JSON.parse(fs.readFileSync("package.json", "utf8"));

  const deps = ["express", "mongoose", "cors"];
  for (const dep of deps) {
    if (packageJson.dependencies[dep]) {
      success(`Dependency installed: ${dep}`);
    } else {
      error(`Dependency missing: ${dep}`);
    }
  }

  if (packageJson.devDependencies["nodemon"]) {
    success("Dev dependency installed: nodemon");
  } else {
    error("Dev dependency missing: nodemon");
  }

  // Check scripts
  section("3. Package Scripts Check");
  if (packageJson.scripts?.start === "node server.js") {
    success("npm start script configured");
  } else {
    error("npm start script not configured correctly");
  }

  if (packageJson.scripts?.dev === "nodemon server.js") {
    success("npm run dev script configured");
  } else {
    error("npm run dev script not configured correctly");
  }

  // Check server configuration
  section("4. Server Configuration Check");
  const serverJs = fs.readFileSync("server.js", "utf8");

  if (serverJs.includes('require("express")')) {
    success("Express imported");
  } else {
    error("Express import missing");
  }

  if (serverJs.includes('require("mongoose")')) {
    success("Mongoose imported");
  } else {
    error("Mongoose import missing");
  }

  if (serverJs.includes('require("cors")')) {
    success("CORS imported");
  } else {
    error("CORS import missing");
  }

  if (serverJs.includes("process.env.PORT")) {
    success("PORT from environment variable");
  } else {
    error("PORT not using environment variable");
  }

  if (serverJs.includes('app.use(cors())')) {
    success("CORS middleware enabled");
  } else {
    error("CORS middleware not enabled");
  }

  // Check API endpoints
  section("5. API Endpoints Check");
  if (serverJs.includes('app.get("/bfhl"')) {
    success("GET /bfhl endpoint implemented");
  } else {
    error("GET /bfhl endpoint missing");
  }

  if (serverJs.includes('app.post("/bfhl"')) {
    success("POST /bfhl endpoint implemented");
  } else {
    error("POST /bfhl endpoint missing");
  }

  // Check error handling
  section("6. Error Handling Check");
  if (serverJs.includes("try {") && serverJs.includes("catch (error)")) {
    success("Try-catch error handling implemented");
  } else {
    error("Try-catch error handling missing");
  }

  if (serverJs.includes("app.use((err")) {
    success("Error middleware implemented");
  } else {
    error("Error middleware missing");
  }

  // Check database schema
  section("7. Database Schema Check");
  const responseJs = fs.readFileSync("models/Response.js", "utf8");

  if (responseJs.includes("mongoose.Schema")) {
    success("Mongoose schema defined");
  } else {
    error("Mongoose schema missing");
  }

  if (responseJs.includes("user_id")) {
    success("user_id field in schema");
  } else {
    error("user_id field missing");
  }

  if (responseJs.includes("hierarchies")) {
    success("hierarchies field in schema");
  } else {
    error("hierarchies field missing");
  }

  // Check algorithm
  section("8. Algorithm Implementation Check");
  const processJs = fs.readFileSync("utils/processData.js", "utf8");

  const functions = [
    "validateEdge",
    "processInput",
    "buildGraph",
    "hasCycle",
    "buildTree",
    "calculateDepth",
  ];

  for (const func of functions) {
    if (processJs.includes(`function ${func}`)) {
      success(`Function implemented: ${func}`);
    } else {
      error(`Function missing: ${func}`);
    }
  }

  // Runtime tests
  section("9. Runtime Tests");
  info("Attempting to connect to server on localhost:5000...");
  info("Make sure the server is running: npm run dev");

  await new Promise((resolve) => {
    setTimeout(() => {
      testServerConnection((connected) => {
        if (connected) {
          // Run additional tests
          testPostRequest((valid) => {
            testCycleDetection((cycleWorks) => {
              testInvalidEntries((invalidWorks) => {
                resolve();
              });
            });
          });
        } else {
          info("Skipping runtime tests - server not running");
          resolve();
        }
      });
    }, 500);
  });

  // Summary
  section("Summary");

  const total = testsPassed + testsFailed;
  const percentage = total > 0 ? Math.round((testsPassed / total) * 100) : 0;

  console.log(`Total Checks: ${total}`);
  console.log(`${colors.green}Passed: ${testsPassed}${colors.reset}`);
  console.log(`${colors.red}Failed: ${testsFailed}${colors.reset}`);
  console.log(`Success Rate: ${percentage}%\n`);

  if (testsFailed === 0) {
    console.log(
      `${colors.green}╔════════════════════════════════════════════════╗${colors.reset}`
    );
    console.log(
      `${colors.green}║  ✓ All Validations Passed!                    ║${colors.reset}`
    );
    console.log(
      `${colors.green}║  Your project is production-ready!             ║${colors.reset}`
    );
    console.log(
      `${colors.green}╚════════════════════════════════════════════════╝${colors.reset}\n`
    );
    process.exit(0);
  } else {
    console.log(
      `${colors.yellow}⚠ Some checks failed. Please review above.${colors.reset}\n`
    );
    process.exit(1);
  }
}

// Run validation
runValidation().catch((error) => {
  console.error(`Validation error: ${error.message}`);
  process.exit(1);
});
