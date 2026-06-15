#!/usr/bin/env node

import fs from "fs";
import path from "path";

const projectName = process.argv[2] || "my-app";
const root = projectName;

// Helper to write a file, creating parent dirs as needed
function writeFile(filePath, content) {
  const fullPath = path.join(root, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content);
}

// Helper to create an empty directory
function makeDir(dirPath) {
  fs.mkdirSync(path.join(root, dirPath), { recursive: true });
}

// ── package.json ─────────────────────────────────────────────────────────────
const packageJson = {
  name: projectName,
  version: "1.0.0",
  description: "",
  main: "index.js",
  type: "module",
  scripts: {
    start: "node bin/www",
    dev: "nodemon bin/www",
    test: 'echo "Error: no test specified" && exit 1',
  },
  keywords: [],
  author: "",
  license: "ISC",
  dependencies: {
    "body-parser": "^2.2.2",
    "cookie-parser": "^1.4.6",
    cors: "^2.8.6",
    dotenv: "^17.4.2",
    morgan: "^1.10.0",
    mongoose: "^9.4.1",
    express: "^5.2.1",
    joi: "^17.13.3",
  },
  devDependencies: {
    nodemon: "^3.1.14",
  },
};

writeFile("package.json", JSON.stringify(packageJson, null, 2));

// ── .env ─────────────────────────────────────────────────────────────────────
writeFile(
  ".env",
  `# Database
MONGODB_URI=mongodb://localhost:27017/
PORT=5000
NODE_ENV=development

CORS_ORIGINS=http://localhost:3000,http://localhost:3001
`
);

// ── .gitignore ────────────────────────────────────────────────────────────────
writeFile(
  ".gitignore",
  `node_modules/
.env
`
);

// ── app.js ───────────────────────────────────────────────────────────────────
writeFile(
  "app.js",
  `import { config } from "dotenv";
config();

import express from "express";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { readFileSync } from "fs";

const pkg = JSON.parse(readFileSync("./package.json", "utf8"));

const app = express();

app.use(morgan("dev"));
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(cookieParser());

const allowedOrigins = process.env.CORS_ORIGINS?.split(",").filter(Boolean) || [
  "http://localhost:3000",
];

const corsOptions =
  process.env.NODE_ENV === "development"
    ? { origin: true, credentials: true }
    : { origin: allowedOrigins, credentials: true };

console.log("🌐 CORS Configuration:");
console.log("   NODE_ENV:", process.env.NODE_ENV);
console.log(
  "   Mode:",
  process.env.NODE_ENV === "development" ? "ALLOW ALL" : "RESTRICTED"
);
if (process.env.NODE_ENV !== "development") {
  console.log("   Allowed Origins:", allowedOrigins);
}

app.use(cors(corsOptions));

/* import your Routes below here */

app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: \`Welcome to \${pkg.name} API\`,
    data: {
      version: pkg.version,
      endpoints: {},
    },
  });
});

/* Keep all routes after health route */

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Endpoint not found",
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

export default app;
`
);

// ── bin/www ───────────────────────────────────────────────────────────────────
writeFile(
  "bin/www",
  `import { config } from "dotenv";
config();

import app from "../app.js";
import http from "http";
import { connectToDatabase } from "../src/db/database.js";

const port = normalizePort(process.env.PORT || "5000");
app.set("port", port);

const server = http.createServer(app);

const startServer = async () => {
  try {
    await connectToDatabase();
    server.listen(port, "0.0.0.0");
    server.on("error", onError);
    server.on("listening", onListening);
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

function normalizePort(val) {
  const port = parseInt(val, 10);
  if (isNaN(port)) return val;
  if (port >= 0) return port;
  return false;
}

function onError(error) {
  if (error.syscall !== "listen") throw error;
  const bind = typeof port === "string" ? "Pipe " + port : "Port " + port;
  switch (error.code) {
    case "EACCES":
      console.error(bind + " requires elevated privileges");
      process.exit(1);
    case "EADDRINUSE":
      console.error(bind + " is already in use");
      process.exit(1);
    default:
      throw error;
  }
}

function onListening() {
  const addr = server.address();
  const bind = typeof addr === "string" ? "pipe " + addr : "port " + addr.port;
  console.log(\`🚀 Server running on \${bind}\`);
}
`
);

// ── src/db/ ───────────────────────────────────────────────────────────────────
writeFile(
  "src/db/constants.js",
  `export const DB_NAME = "${projectName}";\n`
);

writeFile(
  "src/db/database.js",
  `import mongoose from "mongoose";
import { DB_NAME } from "./constants.js";

export const connectToDatabase = async () => {
  try {
    const baseUri = process.env.MONGODB_URI.replace(/\\/$/, "");
    const uri = \`\${baseUri}/\${DB_NAME}\`;
    await mongoose.connect(uri, { retryWrites: false });
    console.log(\`✅ Database connected: \${DB_NAME}\`);
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
};
`
);

// ── empty src directories ─────────────────────────────────────────────────────
for (const dir of [
  "src/config",
  "src/controllers",
  "src/middleware",
  "src/modal",
  "src/routes",
  "src/services",
  "src/utils",
]) {
  makeDir(dir);
  // drop a .gitkeep so the folder is tracked by git
  writeFile(`${dir}/.gitkeep`, "");
}

console.log(`✅ Project created: ${projectName}`);
console.log(`\nNext steps:`);
console.log(`  1. cd ${projectName}`);
console.log(`  2. npm install`);
console.log(`  3. npm run dev`);
