import { Router } from "express";
import { randomUUID } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { all, one, run, photosDir } from "../database.js";
import { fail, field, requireUser } from "./auth.js";
import { slots } from "../data.js";

const router = Router();
export const todayKyiv = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Kyiv" }).format(
    new Date(),
  );
export const timeKyiv = () =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Kyiv",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date());
router.get("/bookings", (req, res) => {
  const date = req.query.date;
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date))
    fail("Вибери дату.");
  const used = all(
    "SELECT time,SUM(guests) used FROM bookings WHERE date=? AND status='confirmed' GROUP BY time",
    date,
  );
  res.json({
    slots: slots.map((time) => ({
      time,
      available: Math.max(
        0,
        12 - (used.find((s) => s.time === time)?.used || 0),
      ),
    })),
  });
});
router.post("/bookings", (req, res) => {
  const user = requireUser(req);
  const b = req.body;
  const last = new Date();
  last.setDate(last.getDate() + 60);
  if (
    typeof b.date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(b.date) ||
    !Number.isFinite(Date.parse(b.date)) ||
    new Date(b.date).toISOString().slice(0, 10) !== b.date ||
    b.date < todayKyiv() ||
    b.date > last.toISOString().slice(0, 10)
  )
    fail("Обери справжню дату протягом найближчих 60 днів.");
  if (!slots.includes(b.time)) fail("Вибери час з 10:00 до 19:00.");
  if (b.date === todayKyiv() && b.time <= timeKyiv())
    fail("Цей час уже минув. Вибери пізніший.");
  if (!Number.isInteger(b.guests) || b.guests < 1 || b.guests > 6)
    fail("Можна забронювати від 1 до 6 місць.");
  const phone = field(b.phone, 10, 20, "Телефон");
  if (!/^\+?[\d\s()-]{10,20}$/.test(phone)) fail("Перевір номер телефону.");
  const note = String(b.note || "").trim();
  if (note.length > 500) fail("Коментар задовгий.");
  if (b.rules !== true) fail("Підтвердь правила відвідування.");
  const id = randomUUID();
  // вільні місця перевіряються в тому самому запиті, який додає бронювання
  const result = run(
    "INSERT INTO bookings SELECT ?,?,?,?,?,?,?,?,'confirmed',? WHERE COALESCE((SELECT SUM(guests) FROM bookings WHERE date=? AND time=? AND status='confirmed'),0)+?<=12",
    id,
    user.id,
    user.name,
    b.date,
    b.time,
    b.guests,
    phone,
    note,
    new Date().toISOString(),
    b.date,
    b.time,
    b.guests,
  );
  if (!result.changes) fail("На цей час уже бракує місць. Обери інший.", 409);
  res.status(201).json({ ok: true, id });
});
router.delete("/bookings/:id", (req, res) => {
  const user = requireUser(req);
  const booking = one("SELECT * FROM bookings WHERE id=?", req.params.id);
  if (!booking) fail("Бронювання не знайдено.", 404);
  if (booking.user_id !== user.id && user.role !== "admin")
    fail("Це бронювання іншого гостя.", 403);
  run("UPDATE bookings SET status='cancelled' WHERE id=?", req.params.id);
  res.json({ ok: true });
});
router.get("/reviews", (req, res) => {
  const page = Math.max(1, Math.min(10000, parseInt(req.query.page) || 1));
  const { count } = one(
    "SELECT COUNT(*) count FROM reviews WHERE status='approved'",
  );
  const items = all(
    "SELECT id,name,rating,text,image,created FROM reviews WHERE status='approved' ORDER BY created DESC LIMIT 6 OFFSET ?",
    (page - 1) * 6,
  );
  res.json({ items, page, total: count, hasMore: page * 6 < count });
});
router.post("/reviews", (req, res) => {
  const user = requireUser(req);
  const r = req.body;
  const text = field(r.text, 10, 1500, "Відгук");
  if (!Number.isInteger(r.rating) || r.rating < 1 || r.rating > 5)
    fail("Оціни візит від 1 до 5.");
  if (r.image) {
    if (typeof r.image !== "string" || !r.image.startsWith("/api/photos/"))
      fail("Додай власну фотографію.");
    if (
      !one(
        "SELECT id FROM uploads WHERE id=? AND user_id=?",
        r.image.split("/").pop(),
        user.id,
      )
    )
      fail("Додай власну фотографію.");
  }
  const id = randomUUID();
  run(
    "INSERT INTO reviews VALUES(?,?,?,?,?,?,?,?)",
    id,
    user.id,
    user.name,
    r.rating,
    text,
    r.image || null,
    "pending",
    new Date().toISOString(),
  );
  res
    .status(201)
    .json({
      ok: true,
      id,
      message: "Дякуємо! Відгук з’явиться після перевірки.",
    });
});
router.patch("/reviews/:id", (req, res) => {
  requireUser(req, true);
  if (!["approved", "pending", "hidden"].includes(req.body.status))
    fail("Невідомий статус.");
  if (
    !run(
      "UPDATE reviews SET status=? WHERE id=?",
      req.body.status,
      req.params.id,
    ).changes
  )
    fail("Відгук не знайдено.", 404);
  res.json({ ok: true });
});
router.delete("/reviews/:id", (req, res) => {
  requireUser(req, true);
  run("DELETE FROM reviews WHERE id=?", req.params.id);
  res.json({ ok: true });
});
router.get("/account", (req, res) => {
  const user = requireUser(req);
  res.json({
    user,
    bookings: all(
      "SELECT * FROM bookings WHERE user_id=? ORDER BY date DESC,time DESC",
      user.id,
    ),
    reviews: all(
      "SELECT * FROM reviews WHERE user_id=? ORDER BY created DESC",
      user.id,
    ),
  });
});
router.get("/admin", (req, res) => {
  requireUser(req, true);
  res.json({
    cats: all("SELECT * FROM cats ORDER BY rowid"),
    menu: all("SELECT * FROM menu ORDER BY rowid"),
    bookings: all("SELECT * FROM bookings ORDER BY date DESC,time"),
    reviews: all("SELECT * FROM reviews ORDER BY created DESC"),
  });
});
router.post("/upload", (req, res) => {
  const user = requireUser(req);
  const data = req.body.data;
  if (typeof data !== "string" || data.length > 4200000)
    fail("Фото має бути до 3 МБ.", 413);
  const match = data.match(
    /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/,
  );
  if (!match) fail("Підтримуються лише JPG, PNG та WebP.");
  const bytes = Buffer.from(match[2], "base64");
  if (bytes.length > 3 * 1024 * 1024) fail("Фото має бути до 3 МБ.", 413);
  const formats = {
    jpeg: bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255,
    png: [137, 80, 78, 71, 13, 10, 26, 10].every((b, i) => b === bytes[i]),
    webp:
      bytes.toString("ascii", 0, 4) === "RIFF" &&
      bytes.toString("ascii", 8, 12) === "WEBP",
  };
  if (!formats[match[1]]) fail("Вміст файлу не відповідає формату зображення.");
  const id = randomUUID();
  writeFileSync(path.join(photosDir, id), bytes);
  run("INSERT INTO uploads VALUES(?,?,?)", id, user.id, "image/" + match[1]);
  res.status(201).json({ url: "/api/photos/" + id });
});
router.get("/photos/:id", (req, res) => {
  if (!/^[a-f0-9-]{36}$/.test(req.params.id)) fail("Фото не знайдено.", 404);
  const photo = one("SELECT type FROM uploads WHERE id=?", req.params.id);
  if (!photo) fail("Фото не знайдено.", 404);
  res
    .set("X-Content-Type-Options", "nosniff")
    .type(photo.type)
    .send(readFileSync(path.join(photosDir, req.params.id)));
});
export default router;
