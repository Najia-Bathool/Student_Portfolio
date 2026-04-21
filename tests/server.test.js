const test = require("node:test");
const assert = require("node:assert/strict");

process.env.PORT = "8123";

const { createServer } = require("../server");

let server;

test.before(() => new Promise((resolve) => {
  createServer().then((createdServer) => {
    server = createdServer;
    server.listen(8123, "127.0.0.1", resolve);
  });
}));

test.after(() => new Promise((resolve, reject) => {
  server.close((error) => {
    if (error) {
      reject(error);
      return;
    }

    resolve();
  });
}));

test("GET /api/health returns backend status", async () => {
  const response = await fetch("http://127.0.0.1:8123/api/health");
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.status, "ok");
  assert.equal(body.database, "sqlite");
});

test("POST /api/contact saves a valid message", async () => {
  const response = await fetch("http://127.0.0.1:8123/api/contact", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name: "Najia Bathool",
      email: "najiabathool@example.com",
      message: "Testing the workflow setup."
    })
  });
  const body = await response.json();

  assert.equal(response.status, 201);
  assert.equal(body.success, true);
  assert.match(body.message, /saved/i);
});

test("POST /api/contact rejects invalid input", async () => {
  const response = await fetch("http://127.0.0.1:8123/api/contact", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name: "",
      email: "not-an-email",
      message: ""
    })
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.ok(body.error);
});

test("GET /api/admin/messages returns stored messages", async () => {
  const response = await fetch("http://127.0.0.1:8123/api/admin/messages");
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.status, "ok");
  assert.ok(Array.isArray(body.messages));
});

test("GET /admin returns html admin view", async () => {
  const response = await fetch("http://127.0.0.1:8123/admin");
  const body = await response.text();

  assert.equal(response.status, 200);
  assert.match(body, /Admin View/);
  assert.match(body, /Submitted contact messages/);
});
