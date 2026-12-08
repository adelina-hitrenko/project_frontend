import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes, scryptSync } from "node:crypto";
import { catSeed, menuSeed } from "./data.js";

export const projectDir = path.dirname(fileURLToPath(import.meta.url));
export const dataDir =
  process.env.MURKOTY_DATA_DIR || path.join(projectDir, "data");
export const photosDir = path.join(dataDir, "photos");
mkdirSync(photosDir, { recursive: true });
export const db = new DatabaseSync(path.join(dataDir, "cafe.sqlite"));
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user'
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS cats (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, age TEXT NOT NULL,
    personality TEXT NOT NULL, description TEXT NOT NULL,
    image TEXT NOT NULL, adoptable INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS menu (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL,
    price INTEGER NOT NULL, description TEXT NOT NULL, image TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL, name TEXT NOT NULL,
    rating INTEGER NOT NULL, text TEXT NOT NULL, image TEXT,
    status TEXT NOT NULL DEFAULT 'pending', created TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL, name TEXT NOT NULL,
    date TEXT NOT NULL, time TEXT NOT NULL, guests INTEGER NOT NULL,
    phone TEXT NOT NULL, note TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'confirmed', created TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS uploads (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL, type TEXT NOT NULL
  );
`);

export const all = (sql, ...values) => db.prepare(sql).all(...values);
export const one = (sql, ...values) => db.prepare(sql).get(...values);
export const run = (sql, ...values) => db.prepare(sql).run(...values);

// початкові записи додаються тільки при першому запуску
if (!one("SELECT id FROM users WHERE id = ?", "demo-admin")) {
  const salt = randomBytes(16).toString("hex");
  const password =
    salt + ":" + scryptSync("Murkoty2026!", salt, 64).toString("hex");
  db.exec("BEGIN");
  try {
    for (const c of catSeed)
      run(
        "INSERT OR IGNORE INTO cats VALUES(?,?,?,?,?,?,?)",
        c.id,
        c.name,
        c.age,
        c.personality,
        c.description,
        c.image,
        c.adoptable,
      );
    for (const m of menuSeed)
      run(
        "INSERT OR IGNORE INTO menu VALUES(?,?,?,?,?,?)",
        m.id,
        m.name,
        m.category,
        m.price,
        m.description,
        m.image,
      );
    run(
      "INSERT INTO users VALUES(?,?,?,?,?)",
      "demo-admin",
      "Адміністратор",
      "admin@murkoty.cafe",
      password,
      "admin",
    );
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
