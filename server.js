const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { URL } = require("node:url");
const { DatabaseSync } = require("node:sqlite");

const host = process.env.HOST || "0.0.0.0";
const port = Number(process.env.PORT || 8000);
const projectRoot = __dirname;
const dbDirectory = path.join(projectRoot, "data");
const dbPath = path.join(dbDirectory, "portfolio.db");
const sqlPath = path.join(projectRoot, "db", "init.sql");
const databaseUrl = process.env.DATABASE_URL || "";
const siteUrl = (process.env.SITE_URL || "").replace(/\/+$/, "");
const contentTypes = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "application/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".svg", "image/svg+xml"],
  [".txt", "text/plain; charset=utf-8"],
  [".xml", "application/xml; charset=utf-8"],
  [".webmanifest", "application/manifest+json; charset=utf-8"]
]);
const templateExtensions = new Set([".html", ".xml", ".txt", ".webmanifest"]);

function createSqliteStore() {
  fs.mkdirSync(dbDirectory, { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec(fs.readFileSync(sqlPath, "utf8"));

  const insertMessage = db.prepare(`
    INSERT INTO contact_messages (name, email, message)
    VALUES (?, ?, ?)
  `);

  const countMessages = db.prepare("SELECT COUNT(*) AS total FROM contact_messages");
  const recentMessages = db.prepare(`
    SELECT id, name, email, message, created_at
    FROM contact_messages
    ORDER BY id DESC
    LIMIT ?
  `);

  return {
    engine: "sqlite",
    async getMessageCount() {
      const row = countMessages.get();
      return row.total;
    },
    async saveMessage(name, email, message) {
      const result = insertMessage.run(name, email, message);
      return Number(result.lastInsertRowid);
    },
    async getRecentMessages(limit = 20) {
      return recentMessages.all(limit);
    }
  };
}

async function createPostgresStore() {
  let Client;

  try {
    ({ Client } = require("pg"));
  } catch {
    throw new Error("PostgreSQL mode requires the 'pg' package. Add it before using DATABASE_URL.");
  }

  const client = new Client({
    connectionString: databaseUrl,
    ssl: databaseUrl.includes("render.com") ? { rejectUnauthorized: false } : undefined
  });

  await client.connect();
  await client.query(`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  return {
    engine: "postgres",
    async getMessageCount() {
      const result = await client.query("SELECT COUNT(*)::int AS total FROM contact_messages");
      return result.rows[0].total;
    },
    async saveMessage(name, email, message) {
      const result = await client.query(
        `
          INSERT INTO contact_messages (name, email, message)
          VALUES ($1, $2, $3)
          RETURNING id
        `,
        [name, email, message]
      );
      return result.rows[0].id;
    },
    async getRecentMessages(limit = 20) {
      const result = await client.query(
        `
          SELECT id, name, email, message, created_at
          FROM contact_messages
          ORDER BY id DESC
          LIMIT $1
        `,
        [limit]
      );
      return result.rows;
    }
  };
}

async function createStore() {
  if (databaseUrl) {
    return createPostgresStore();
  }

  return createSqliteStore();
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8"
  });
  response.end(JSON.stringify(payload));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;"
    };

    return entities[character];
  });
}

function renderAdminPage(messages, engine) {
  const messageCards = messages.length
    ? messages.map((entry) => `
        <article class="message-card">
          <div class="message-head">
            <div>
              <h2>${escapeHtml(entry.name)}</h2>
              <p>${escapeHtml(entry.email)}</p>
            </div>
            <span>#${escapeHtml(entry.id)}</span>
          </div>
          <p class="message-body">${escapeHtml(entry.message)}</p>
          <p class="message-time">${escapeHtml(entry.created_at)}</p>
        </article>
      `).join("")
    : "<p class=\"empty-state\">No messages have been submitted yet.</p>";

  return `<!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin View | Student Portfolio</title>
    <style>
      :root {
        --bg: #0f1419;
        --surface: #161d24;
        --surface-strong: #1d2630;
        --text: #eef2f6;
        --muted: #9ba8b5;
        --accent: #de6439;
        --line: rgba(255, 255, 255, 0.1);
      }

      * { box-sizing: border-box; }

      body {
        margin: 0;
        font-family: Arial, sans-serif;
        background: linear-gradient(180deg, #10151b 0%, #0b1015 100%);
        color: var(--text);
      }

      main {
        width: min(100% - 2rem, 960px);
        margin: 0 auto;
        padding: 2rem 0 4rem;
      }

      .hero, .message-card {
        border: 1px solid var(--line);
        border-radius: 20px;
        background: var(--surface);
        box-shadow: 0 16px 48px rgba(0, 0, 0, 0.22);
      }

      .hero {
        padding: 1.5rem;
        margin-bottom: 1.25rem;
      }

      h1, h2 { margin: 0; }

      .hero p, .message-head p, .message-time, .meta-chip {
        color: var(--muted);
      }

      .hero-top, .message-head {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        align-items: start;
      }

      .meta-strip {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
        margin-top: 1rem;
      }

      .meta-chip {
        padding: 0.7rem 0.9rem;
        background: var(--surface-strong);
        border: 1px solid var(--line);
        border-radius: 999px;
      }

      .message-list {
        display: grid;
        gap: 1rem;
      }

      .message-card {
        padding: 1.25rem;
      }

      .message-head span {
        padding: 0.4rem 0.65rem;
        border-radius: 999px;
        background: rgba(222, 100, 57, 0.14);
        color: #ffb79d;
      }

      .message-body {
        margin: 1rem 0;
        line-height: 1.6;
        white-space: pre-wrap;
      }

      .message-time {
        margin: 0;
        font-size: 0.92rem;
      }

      .empty-state {
        padding: 2rem;
        border: 1px dashed var(--line);
        border-radius: 18px;
        text-align: center;
        color: var(--muted);
      }
    </style>
  </head>
  <body>
    <main>
      <section class="hero">
        <div class="hero-top">
          <div>
            <h1>Admin View</h1>
            <p>Submitted contact messages for the student portfolio.</p>
          </div>
          <a href="${escapeHtml(applySiteUrl("__SITE_URL__/"))}" style="color:#ffb79d;text-decoration:none;">Open site</a>
        </div>
        <div class="meta-strip">
          <span class="meta-chip">Database: ${escapeHtml(engine)}</span>
          <span class="meta-chip">Messages: ${escapeHtml(messages.length)}</span>
          <span class="meta-chip">Path: /admin</span>
        </div>
      </section>
      <section class="message-list">${messageCards}</section>
    </main>
  </body>
  </html>`;
}

function sendFile(response, filePath) {
  const normalized = path.normalize(filePath);

  if (!normalized.startsWith(projectRoot)) {
    sendJson(response, 403, { error: "Forbidden" });
    return;
  }

  fs.readFile(normalized, "utf8", (error, content) => {
    if (error) {
      const notFoundPath = path.join(projectRoot, "404.html");
      fs.readFile(notFoundPath, "utf8", (fallbackError, fallbackContent) => {
        if (fallbackError) {
          sendJson(response, 404, { error: "File not found" });
          return;
        }

        response.writeHead(404, {
          "Content-Type": "text/html; charset=utf-8"
        });
        response.end(applySiteUrl(fallbackContent));
      });
      return;
    }

    const extension = path.extname(normalized).toLowerCase();
    const body = templateExtensions.has(extension) ? applySiteUrl(content) : content;
    response.writeHead(200, {
      "Content-Type": contentTypes.get(extension) || "application/octet-stream"
    });
    response.end(body);
  });
}

function applySiteUrl(content) {
  const fallbackUrl = `http://127.0.0.1:${port}`;
  return content.replaceAll("__SITE_URL__", siteUrl || fallbackUrl);
}

function parseRequestBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";

    request.on("data", (chunk) => {
      body += chunk;

      if (body.length > 1_000_000) {
        reject(new Error("Payload too large"));
        request.destroy();
      }
    });

    request.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });

    request.on("error", reject);
  });
}

function validateContact(payload) {
  const name = String(payload.name || "").trim();
  const email = String(payload.email || "").trim();
  const message = String(payload.message || "").trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!name || !email || !message) {
    return { error: "Name, email, and message are required." };
  }

  if (!emailPattern.test(email)) {
    return { error: "Please provide a valid email address." };
  }

  return { name, email, message };
}

async function createServer() {
  const store = await createStore();

  return http.createServer(async (request, response) => {
    const requestUrl = new URL(
      request.url || "/",
      `http://${request.headers.host || `${host}:${port}`}`
    );
    const pathname = decodeURIComponent(requestUrl.pathname);

    if (request.method === "GET" && pathname === "/api/health") {
      const totalMessages = await store.getMessageCount();
      sendJson(response, 200, {
        status: "ok",
        database: store.engine,
        totalMessages
      });
      return;
    }

    if (request.method === "GET" && pathname === "/api/admin/messages") {
      const messages = await store.getRecentMessages();
      sendJson(response, 200, {
        status: "ok",
        database: store.engine,
        totalMessages: messages.length,
        messages
      });
      return;
    }

    if (request.method === "GET" && pathname === "/admin") {
      const messages = await store.getRecentMessages();
      response.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8"
      });
      response.end(renderAdminPage(messages, store.engine));
      return;
    }

    if (request.method === "POST" && pathname === "/api/contact") {
      try {
        const body = await parseRequestBody(request);
        const result = validateContact(body);

        if (result.error) {
          sendJson(response, 400, { error: result.error });
          return;
        }

        const insertId = await store.saveMessage(result.name, result.email, result.message);
        sendJson(response, 201, {
          success: true,
          id: insertId,
          message: `Thanks, ${result.name}. Your message has been saved.`
        });
      } catch (error) {
        sendJson(response, error.message === "Payload too large" ? 413 : 400, {
          error: error.message || "Unable to save the message."
        });
      }
      return;
    }

    if (request.method !== "GET") {
      sendJson(response, 405, { error: "Method not allowed" });
      return;
    }

    const filePath = pathname === "/"
      ? path.join(projectRoot, "index.html")
      : path.join(projectRoot, pathname);

    sendFile(response, filePath);
  });
}

async function startServer() {
  const server = await createServer();

  return new Promise((resolve) => {
    server.listen(port, host, () => {
      console.log(`Portfolio server running at http://${host}:${port}`);
      resolve(server);
    });
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error(error.message || error);
    process.exit(1);
  });
}

module.exports = {
  createServer,
  dbPath
};
