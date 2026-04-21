const fs = require("node:fs");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..");
const filesToCheck = [
  "index.html",
  "styles.css",
  "script.js",
  "server.js",
  "README.md",
  "DEPLOYMENT.md"
];

const failures = [];

for (const relativeFile of filesToCheck) {
  const fullPath = path.join(projectRoot, relativeFile);

  if (!fs.existsSync(fullPath)) {
    failures.push(`${relativeFile}: missing required project file`);
    continue;
  }

  const content = fs.readFileSync(fullPath, "utf8");
  if (!content.trim()) {
    failures.push(`${relativeFile}: file is empty`);
  }
}

const html = fs.readFileSync(path.join(projectRoot, "index.html"), "utf8");
if (!html.includes("data-status-endpoint=\"/api/health\"")) {
  failures.push("index.html: expected backend health marker");
}

if (!html.includes("__SITE_URL__")) {
  failures.push("index.html: expected SITE_URL placeholder");
}

const script = fs.readFileSync(path.join(projectRoot, "script.js"), "utf8");
if (!script.includes("/api/contact")) {
  failures.push("script.js: expected contact API integration");
}

const server = fs.readFileSync(path.join(projectRoot, "server.js"), "utf8");
if (!server.includes("contact_messages")) {
  failures.push("server.js: expected SQLite storage");
}

if (!server.includes("SITE_URL") && !server.includes("siteUrl")) {
  failures.push("server.js: expected SITE_URL handling");
}

if (!server.includes("/admin")) {
  failures.push("server.js: expected admin view route");
}

if (failures.length > 0) {
  console.error("Lint checks failed:");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log("Lint checks passed.");
