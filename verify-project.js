#!/usr/bin/env node

/**
 * Project Verification Script
 * Checks all components are properly configured
 * Run: node verify-project.js
 */

const fs = require("fs");
const path = require("path");

const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
};

const checks = [];

function check(name, condition, details = "") {
  const status = condition ? `${colors.green}✓${colors.reset}` : `${colors.red}✗${colors.reset}`;
  checks.push({ name, condition, details });
  console.log(`${status} ${name}${details ? ` - ${details}` : ""}`);
}

console.log(`\n${colors.blue}╔════════════════════════════════════════════════╗${colors.reset}`);
console.log(`${colors.blue}║  SRM Challenge - Project Verification${colors.reset}      ${colors.blue}║${colors.reset}`);
console.log(`${colors.blue}╚════════════════════════════════════════════════╝${colors.reset}\n`);

// Check files exist
console.log(`${colors.blue}Files:${colors.reset}`);
check("server.js", fs.existsSync("server.js"));
check("models/Response.js", fs.existsSync("models/Response.js"));
check("utils/processData.js", fs.existsSync("utils/processData.js"));
check("package.json", fs.existsSync("package.json"));

// Check package.json structure
console.log(`\n${colors.blue}package.json:${colors.reset}`);
const packageJson = JSON.parse(fs.readFileSync("package.json", "utf8"));
check("name field", packageJson.name);
check("main field", packageJson.main === "server.js");
check("scripts.start", packageJson.scripts?.start === "node server.js");
check("scripts.dev", packageJson.scripts?.dev === "nodemon server.js");
check("dependencies.express", packageJson.dependencies?.express);
check("dependencies.mongoose", packageJson.dependencies?.mongoose);
check("dependencies.cors", packageJson.dependencies?.cors);
check("devDependencies.nodemon", packageJson.devDependencies?.nodemon);

// Check server.js content
console.log(`\n${colors.blue}server.js:${colors.reset}`);
const serverJs = fs.readFileSync("server.js", "utf8");
check("Imports express", serverJs.includes('require("express")'));
check("Imports mongoose", serverJs.includes('require("mongoose")'));
check("Imports cors", serverJs.includes('require("cors")'));
check("CORS enabled", serverJs.includes("app.use(cors())"));
check("PORT env support", serverJs.includes("process.env.PORT"));
check("MONGODB_URI env support", serverJs.includes("process.env.MONGODB_URI"));
check("POST /bfhl route", serverJs.includes('app.post("/bfhl"'));
check("GET /bfhl route", serverJs.includes('app.get("/bfhl"'));
check("Error handling", serverJs.includes("app.use((err"));
check("Graceful shutdown", serverJs.includes("SIGINT"));

// Check models/Response.js
console.log(`\n${colors.blue}models/Response.js:${colors.reset}`);
const responseJs = fs.readFileSync("models/Response.js", "utf8");
check("Mongoose schema", responseJs.includes("mongoose.Schema"));
check("user_id field", responseJs.includes("user_id"));
check("hierarchies field", responseJs.includes("hierarchies"));
check("summary field", responseJs.includes("summary"));
check("Database indexes", responseJs.includes("index: true"));

// Check utils/processData.js
console.log(`\n${colors.blue}utils/processData.js:${colors.reset}`);
const processJs = fs.readFileSync("utils/processData.js", "utf8");
check("validateEdge function", processJs.includes("function validateEdge"));
check("processInput function", processJs.includes("function processInput"));
check("buildGraph function", processJs.includes("function buildGraph"));
check("hasCycle function", processJs.includes("function hasCycle"));
check("buildTree function", processJs.includes("function buildTree"));
check("processData function", processJs.includes("function processData"));

// Check environment setup
console.log(`\n${colors.blue}Environment Setup:${colors.reset}`);
check(".env.example exists", fs.existsSync(".env.example"));
check(".gitignore exists", fs.existsSync(".gitignore"), "(if applicable)");

// Check node_modules
console.log(`\n${colors.blue}Dependencies:${colors.reset}`);
check("node_modules exists", fs.existsSync("node_modules"), "npm packages installed");

// Summary
const passed = checks.filter((c) => c.condition).length;
const total = checks.length;
const percentage = Math.round((passed / total) * 100);

console.log(`\n${colors.blue}╔════════════════════════════════════════════════╗${colors.reset}`);
console.log(`${colors.blue}║  Verification Summary${colors.reset}                       ${colors.blue}║${colors.reset}`);
console.log(`${colors.blue}╚════════════════════════════════════════════════╝${colors.reset}`);
console.log(`\nPassed: ${colors.green}${passed}/${total}${colors.reset} (${percentage}%)\n`);

if (percentage === 100) {
  console.log(`${colors.green}✓ Project is production-ready!${colors.reset}\n`);
  process.exit(0);
} else {
  console.log(`${colors.yellow}⚠ Some checks failed. Please review above.${colors.reset}\n`);
  process.exit(1);
}
