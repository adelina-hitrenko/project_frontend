import { Router } from "express";
import { randomUUID } from "node:crypto";
import { all, run } from "../database.js";
import { field, fail, requireUser } from "./auth.js";
import { categories } from "../data.js";

const router = Router();
router.get("/cats", (req, res) =>
  res.json({ items: all("SELECT * FROM cats ORDER BY rowid") }),
);
router.get("/menu", (req, res) => {
  const items = req.query.category
    ? all(
        "SELECT * FROM menu WHERE category=? ORDER BY rowid",
        String(req.query.category),
      )
    : all("SELECT * FROM menu ORDER BY rowid");
  res.json({ items });
});
function saveCat(req, res) {
  requireUser(req, true);
  const c = req.body;
  const id = req.params.id || randomUUID();
  const values = [
    field(c.name, 2, 60, "Ім’я"),
    field(c.age, 1, 30, "Вік"),
    field(c.personality, 2, 80, "Характер"),
    field(c.description, 10, 1500, "Опис"),
    field(c.image, 5, 300, "Фото"),
    c.adoptable ? 1 : 0,
  ];
  if (
    !["barsik", "snizhok", "luna", "persyk", "hero"].some(
      (name) => values[4] === "/images/" + name + ".jpg",
    )
  )
    fail("Вибери фотографію з колекції сайту.");
  if (req.params.id) {
    const result = run(
      "UPDATE cats SET name=?,age=?,personality=?,description=?,image=?,adoptable=? WHERE id=?",
      ...values,
      id,
    );
    if (!result.changes) fail("Котика не знайдено.", 404);
  } else run("INSERT INTO cats VALUES(?,?,?,?,?,?,?)", id, ...values);
  res.status(req.params.id ? 200 : 201).json({ ok: true, id });
}
function saveMenu(req, res) {
  requireUser(req, true);
  const m = req.body;
  const id = req.params.id || randomUUID();
  if (!categories.includes(m.category)) fail("Вибери категорію.");
  if (!Number.isInteger(m.price) || m.price < 1 || m.price > 10000)
    fail("Ціна має бути цілим числом від 1 до 10000.");
  const image =
    m.image ||
    (m.category === "Десерти" ? "/images/dessert.jpg" : "/images/coffee.jpg");
  if (
    !["coffee", "matcha", "tea", "dessert", "brownie"].some(
      (name) => image === "/images/" + name + ".jpg",
    )
  )
    fail("Вибери фотографію з колекції сайту.");
  const values = [
    field(m.name, 2, 80, "Назва"),
    m.category,
    m.price,
    field(m.description, 5, 300, "Опис"),
    image,
  ];
  if (req.params.id) {
    const result = run(
      "UPDATE menu SET name=?,category=?,price=?,description=?,image=? WHERE id=?",
      ...values,
      id,
    );
    if (!result.changes) fail("Позицію не знайдено.", 404);
  } else run("INSERT INTO menu VALUES(?,?,?,?,?,?)", id, ...values);
  res.status(req.params.id ? 200 : 201).json({ ok: true, id });
}
router.post("/cats", saveCat);
router.patch("/cats/:id", saveCat);
router.post("/menu", saveMenu);
router.patch("/menu/:id", saveMenu);
router.delete("/cats/:id", (req, res) => {
  requireUser(req, true);
  if (!run("DELETE FROM cats WHERE id=?", req.params.id).changes)
    fail("Котика не знайдено.", 404);
  res.json({ ok: true });
});
router.delete("/menu/:id", (req, res) => {
  requireUser(req, true);
  if (!run("DELETE FROM menu WHERE id=?", req.params.id).changes)
    fail("Позицію не знайдено.", 404);
  res.json({ ok: true });
});
router.get("/download", (req, res) => {
  const menu = all(
    "SELECT name,category,price,description FROM menu ORDER BY category",
  );
  const rows = [
    ["Назва", "Категорія", "Ціна, грн", "Опис"],
    ...menu.map((m) => Object.values(m)),
  ];
  const csv =
    "\uFEFF" +
    rows
      .map((row) =>
        row
          .map((value) => '"' + String(value).replaceAll('"', '""') + '"')
          .join(";"),
      )
      .join("\r\n");
  res.type("text/csv; charset=utf-8").attachment("murkoty-menu.csv").send(csv);
});
export default router;
