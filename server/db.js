const Database = require("libsql");
const path = require("path");
const fs = require("fs");

const remoteUrl = String(process.env.TURSO_DATABASE_URL || "").trim();
const authToken = String(process.env.TURSO_AUTH_TOKEN || "").trim();
const useTurso = Boolean(remoteUrl || authToken);

if (useTurso && (!remoteUrl || !authToken)) {
  throw new Error("TURSO_DATABASE_URL and TURSO_AUTH_TOKEN must both be set. Do not paste the token into source code.");
}

let raw;
if (useTurso) {
  // libsql's synchronous API is compatible with the existing node:sqlite
  // calls in this application and connects directly to the remote Turso DB.
  raw = new Database(remoteUrl, { authToken, timeout: 10000, readYourWrites: true });
  console.log("Database: connected to remote Turso/libSQL");
} else {
  // Local development remains file-based when Turso credentials are absent.
  const dir = process.env.DATA_DIR || path.join(__dirname, "..", "data");
  fs.mkdirSync(dir, { recursive: true });
  raw = new Database(path.join(dir, "shop.db"));
  console.log("Database: using local SQLite file");
}

// WAL is a local SQLite setting; Turso/libSQL manages remote storage itself.
if (!useTurso) raw.exec("PRAGMA journal_mode = WAL;");
raw.exec("PRAGMA foreign_keys = ON;");

function normalise(value) {
  if (typeof value === "bigint") return Number(value);
  if (Array.isArray(value)) return value.map(normalise);
  if (value && typeof value === "object") {
    const out = {};
    for (const [key, item] of Object.entries(value)) out[key] = normalise(item);
    return out;
  }
  return value;
}

/* Preserve the existing synchronous database interface used by server.js,
   auth.js and seed.js. The libsql package supports local files and remote
   libSQL/Turso URLs through the same better-sqlite3-compatible API. */
const db = {
  exec: (sql) => raw.exec(sql),
  prepare: (sql) => {
    const stmt = raw.prepare(sql);
    return {
      get: (...args) => normalise(stmt.get(...args)),
      all: (...args) => normalise(stmt.all(...args)),
      run: (...args) => {
        const result = stmt.run(...args);
        return {
          changes: Number(result.changes || 0),
          lastInsertRowid: result.lastInsertRowid == null ? undefined : Number(result.lastInsertRowid)
        };
      }
    };
  },
  transaction: (fn) => raw.transaction((...args) => fn(...args))
};

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  pass_hash TEXT NOT NULL,
  is_admin INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tag TEXT NOT NULL,
  art TEXT NOT NULL,
  description TEXT NOT NULL,
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS variants (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  grams INTEGER NOT NULL,
  price INTEGER NOT NULL,
  in_stock INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS addresses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL, phone TEXT NOT NULL,
  line1 TEXT NOT NULL, line2 TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL, state TEXT NOT NULL, pincode TEXT NOT NULL,
  is_default INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  access_token TEXT NOT NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  email TEXT NOT NULL,
  name TEXT NOT NULL, phone TEXT NOT NULL,
  line1 TEXT NOT NULL, line2 TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL, state TEXT NOT NULL, pincode TEXT NOT NULL,
  subtotal INTEGER NOT NULL, shipping INTEGER NOT NULL, total INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_payment',
  pay_attempt INTEGER NOT NULL DEFAULT 0,
  cf_ref TEXT,
  cf_payment_id TEXT,
  tracking TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  paid_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_cfref ON orders(cf_ref);
CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  variant_id TEXT NOT NULL,
  name TEXT NOT NULL, label TEXT NOT NULL,
  price INTEGER NOT NULL, grams INTEGER NOT NULL, qty INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '',
  product TEXT NOT NULL, kg INTEGER NOT NULL, city TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`);

/* ---------- Catalogue and application migrations ---------- */
function addCol(table, col, def) {
  const existing = db.prepare("PRAGMA table_info(" + table + ")").all();
  if (!existing.some((c) => c.name === col)) db.exec("ALTER TABLE " + table + " ADD COLUMN " + col + " " + def);
}
addCol("products", "image", "TEXT NOT NULL DEFAULT ''");
addCol("products", "slug", "TEXT NOT NULL DEFAULT ''");
addCol("products", "category", "TEXT NOT NULL DEFAULT ''");
addCol("products", "mode", "TEXT NOT NULL DEFAULT 'buy'");
addCol("products", "tagline", "TEXT NOT NULL DEFAULT ''");
addCol("products", "moq_kg", "INTEGER NOT NULL DEFAULT 0");
db.exec("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '')");
addCol("orders", "pay_method", "TEXT NOT NULL DEFAULT 'online'");
addCol("enquiries", "business_type", "TEXT NOT NULL DEFAULT ''");
addCol("enquiries", "gstin", "TEXT NOT NULL DEFAULT ''");
addCol("enquiries", "state", "TEXT NOT NULL DEFAULT ''");
addCol("enquiries", "country", "TEXT NOT NULL DEFAULT 'India'");
addCol("orders", "discount", "INTEGER NOT NULL DEFAULT 0");
addCol("orders", "coupon", "TEXT NOT NULL DEFAULT ''");
db.exec(`
CREATE TABLE IF NOT EXISTS coupons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL,
  value INTEGER NOT NULL,
  min_subtotal INTEGER NOT NULL DEFAULT 0,
  max_discount INTEGER NOT NULL DEFAULT 0,
  usage_limit INTEGER NOT NULL DEFAULT 0,
  used INTEGER NOT NULL DEFAULT 0,
  expires_on TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS slabs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  min_subtotal INTEGER NOT NULL UNIQUE,
  percent INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS categories (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  art TEXT NOT NULL DEFAULT '',
  blurb TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  sort INTEGER NOT NULL DEFAULT 0
);
`);

require("./seed")(db);

module.exports = db;
