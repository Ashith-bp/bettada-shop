const fs = require("fs");
const os = require("os");
const path = require("path");

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "malnad18-db-smoke-"));
process.env.DATA_DIR = tempDir;
delete process.env.TURSO_DATABASE_URL;
delete process.env.TURSO_AUTH_TOKEN;

try {
  const db = require("../server/db");
  const products = db.prepare("SELECT COUNT(*) AS count FROM products").get().count;
  const categories = db.prepare("SELECT COUNT(*) AS count FROM categories").get().count;
  if (!products || !categories) throw new Error("Catalogue seed did not populate products and categories.");

  const tx = db.transaction(() => {
    const user = db.prepare(
      "INSERT INTO users (name,email,phone,pass_hash) VALUES (?,?,?,?)"
    ).run("Smoke Test", "smoke@example.invalid", "9999999999", "test-hash");
    db.prepare(
      "INSERT INTO addresses (user_id,name,phone,line1,city,state,pincode) VALUES (?,?,?,?,?,?,?)"
    ).run(user.lastInsertRowid, "Smoke Test", "9999999999", "Test Road", "Bengaluru", "Karnataka", "560001");
  });
  tx();

  const saved = db.prepare("SELECT COUNT(*) AS count FROM addresses a JOIN users u ON u.id=a.user_id WHERE u.email=?")
    .get("smoke@example.invalid").count;
  if (saved !== 1) throw new Error("Database transaction smoke test failed.");

  console.log("Database smoke test passed: schema, catalogue seed, inserts and transaction.");
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}
