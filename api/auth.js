import { Router } from "express";
import {
  randomBytes,
  randomUUID,
  createHash,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { one, run } from "../database.js";

const router = Router();
const attempts = new Map();
export function fail(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  throw error;
}
export function field(value, min, max, label) {
  if (
    typeof value !== "string" ||
    value.trim().length < min ||
    value.trim().length > max
  )
    fail(`${label}: від ${min} до ${max} символів.`);
  return value.trim();
}
const digest = (value) => createHash("sha256").update(value).digest("hex");
const cookieToken = (req) =>
  (req.headers.cookie || "").match(/(?:^|;\s*)mur_session=([^;]+)/)?.[1];
export function currentUser(req) {
  const token = cookieToken(req);
  if (!token) return null;
  return (
    one(
      "SELECT u.id,u.name,u.email,u.role FROM users u JOIN sessions s ON s.user_id=u.id WHERE s.token=? AND s.expires>?",
      digest(token),
      Date.now(),
    ) || null
  );
}
export function requireUser(req, admin = false) {
  if (!req.user) fail("Спочатку увійди до свого акаунта.", 401);
  if (admin && req.user.role !== "admin")
    fail("Ця дія доступна адміністратору.", 403);
  return req.user;
}
function hashPassword(password, salt = randomBytes(16).toString("hex")) {
  return salt + ":" + scryptSync(password, salt, 64).toString("hex");
}
function checkPassword(password, saved) {
  const hash = Buffer.from(hashPassword(password, saved.split(":")[0]));
  const expected = Buffer.from(saved);
  return hash.length === expected.length && timingSafeEqual(hash, expected);
}
function startSession(user, req, res) {
  const token = randomBytes(32).toString("hex");
  run(
    "INSERT INTO sessions VALUES(?,?,?)",
    digest(token),
    user.id,
    Date.now() + 7 * 86400000,
  );
  run("DELETE FROM sessions WHERE expires < ?", Date.now());
  res.cookie("mur_session", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: req.secure,
    maxAge: 7 * 86400000,
  });
}
router.get("/auth", (req, res) => res.json({ user: req.user }));
router.post("/auth", (req, res) => {
  const data = req.body;
  if (data.action === "logout") {
    const token = cookieToken(req);
    if (token) run("DELETE FROM sessions WHERE token=?", digest(token));
    res.clearCookie("mur_session", {
      httpOnly: true,
      sameSite: "lax",
      secure: req.secure,
    });
    return res.json({ ok: true });
  }
  const email = field(data.email, 5, 150, "Email").toLowerCase();
  const password = field(data.password, 8, 128, "Пароль");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    fail("Перевір email: наприклад, name@gmail.com.");
  const previous = attempts.get(email);
  const attempt =
    previous && previous.until > Date.now()
      ? previous
      : { count: 0, until: Date.now() + 900000 };
  attempts.set(email, attempt);
  if (++attempt.count > 20)
    fail("Забагато спроб. Спробуй через 15 хвилин.", 429);
  let user;
  if (data.action === "register") {
    const name = field(data.name, 2, 60, "Ім’я");
    if (one("SELECT id FROM users WHERE email=?", email))
      fail("Цей email уже зареєстрований.", 409);
    user = { id: randomUUID(), name, email, role: "user" };
    run(
      "INSERT INTO users VALUES(?,?,?,?,?)",
      user.id,
      name,
      email,
      hashPassword(password),
      user.role,
    );
  } else if (data.action === "login") {
    user = one("SELECT * FROM users WHERE email=?", email);
    if (!user || !checkPassword(password, user.password))
      fail("Неправильний email або пароль.", 401);
    delete user.password;
  } else fail("Невідома дія.");
  startSession(user, req, res);
  res.json({ user });
});
export default router;
