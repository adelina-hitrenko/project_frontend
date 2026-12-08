import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Heading, Notice, ReviewCard } from "../common";
import { api, send } from "../api.js";
import { categories } from "../../data.js";
export default function Admin({ data }) {
  const [records, setRecords] = useState(null),
    [tab, setTab] = useState("bookings"),
    [editing, setEditing] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");
  async function refresh() {
    try {
      setRecords(await api("/api/admin"));
    } catch (e) {
      setError(e.message);
    }
  }
  useEffect(() => {
    if (data.user?.role === "admin") refresh();
  }, [data.user?.role]);
  async function act(url, method, body) {
    if (busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await api(url, {
        method,
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      await refresh();
      setEditing(null);
      setMessage("Зміни збережено.");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function edit(type, item = {}) {
    setEditing({ type, ...item });
    setMessage("");
    setError("");
  }
  async function save(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const values = Object.fromEntries(f.entries());
    if (editing.type === "menu") values.price = Number(values.price);
    else values.adoptable = f.get("adoptable") === "on";
    await act(
      "/api/" + editing.type + (editing.id ? "/" + editing.id : ""),
      editing.id ? "PATCH" : "POST",
      values,
    );
  }
  if (data.user?.role !== "admin")
    return (
      <div className="container section">
        <Heading title="Панель адміністратора">
          Ця сторінка доступна працівникам кафе.
        </Heading>
        <Link to="/login" className="button">
          Увійти
        </Link>
      </div>
    );
  return (
    <div className="container section">
      <Heading eyebrow="МУРКОТИ · КЕРУВАННЯ" title="Усе кафе під рукою.">
        Оновлюй контент і переглядай нові візити.
      </Heading>
      <div className="tabs">
        {[
          ["bookings", "Бронювання"],
          ["cats", "Котики"],
          ["menu", "Меню"],
          ["reviews", "Відгуки"],
        ].map(([key, label]) => (
          <button
            key={key}
            className={tab === key ? "active" : ""}
            onClick={() => {
              setTab(key);
              setEditing(null);
              setMessage("");
            }}
          >
            {label}
            {key === "reviews" &&
            records?.reviews.filter((r) => r.status === "pending").length
              ? " (" +
                records.reviews.filter((r) => r.status === "pending").length +
                ")"
              : ""}
          </button>
        ))}
      </div>
      <Notice message={error} error />
      <Notice message={message} />
      {!records && !error && <p>Завантажуємо…</p>}
      {["cats", "menu"].includes(tab) && (
        <button className="button" disabled={busy} onClick={() => edit(tab)}>
          {tab === "cats" ? "Додати котика" : "Додати позицію"}
        </button>
      )}
      {editing && (
        <form
          className="panel admin-form"
          key={editing.type + (editing.id || "new")}
          onSubmit={save}
        >
          <h2>{editing.id ? "Редагування" : "Новий запис"}</h2>
          <label>
            {editing.type === "cats" ? "Ім’я" : "Назва"}
            <input
              name="name"
              required
              minLength={2}
              maxLength={60}
              defaultValue={editing.name}
            />
          </label>
          {editing.type === "cats" ? (
            <>
              <div className="form-row">
                <label>
                  Вік
                  <input
                    name="age"
                    required
                    maxLength={30}
                    defaultValue={editing.age}
                  />
                </label>
                <label>
                  Характер
                  <input
                    name="personality"
                    required
                    minLength={2}
                    maxLength={80}
                    defaultValue={editing.personality}
                  />
                </label>
              </div>
              <label>
                Фотографія
                <select
                  name="image"
                  defaultValue={editing.image || "/images/barsik.jpg"}
                >
                  {["barsik", "snizhok", "luna", "persyk", "hero"].map((n) => (
                    <option key={n} value={"/images/" + n + ".jpg"}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
              <label className="checkbox-line">
                <input
                  type="checkbox"
                  name="adoptable"
                  defaultChecked={!!editing.adoptable}
                />
                Шукає родину
              </label>
            </>
          ) : (
            <div className="form-row">
              <label>
                Категорія
                <select
                  name="category"
                  defaultValue={editing.category || "Кава"}
                >
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label>
                Ціна, грн
                <input
                  type="number"
                  name="price"
                  min={1}
                  max={10000}
                  step={1}
                  required
                  defaultValue={editing.price}
                />
              </label>
            </div>
          )}
          {editing.type === "menu" && (
            <label>
              Фотографія
              <select
                name="image"
                defaultValue={editing.image || "/images/coffee.jpg"}
              >
                {[
                  ["coffee", "Кава"],
                  ["matcha", "Матча"],
                  ["tea", "Чай"],
                  ["dessert", "Чизкейк"],
                  ["brownie", "Шоколадний десерт"],
                ].map(([key, title]) => (
                  <option key={key} value={"/images/" + key + ".jpg"}>
                    {title}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            Опис
            <textarea
              name="description"
              required
              minLength={editing.type === "cats" ? 10 : 5}
              maxLength={editing.type === "cats" ? 1500 : 300}
              defaultValue={editing.description}
            />
          </label>
          <div className="action-row">
            <button className="button" disabled={busy}>
              {busy ? "Зберігаємо…" : "Зберегти"}
            </button>
            <button
              type="button"
              className="outline-button"
              onClick={() => setEditing(null)}
            >
              Закрити
            </button>
          </div>
        </form>
      )}
      {records && ["cats", "menu"].includes(tab) && (
        <div className="admin-list">
          {records[tab].map((item) => (
            <article className="admin-item" key={item.id}>
              <img src={item.image} alt={item.name} />
              <div>
                <h3>{item.name}</h3>
                <p>
                  {tab === "cats"
                    ? item.personality
                    : item.category + " · " + item.price + " ₴"}
                </p>
              </div>
              <div className="action-row">
                <button
                  className="text-button"
                  disabled={busy}
                  onClick={() => edit(tab, item)}
                >
                  Змінити
                </button>
                <button
                  className="text-button danger"
                  disabled={busy}
                  onClick={() => {
                    if (window.confirm("Видалити «" + item.name + "»?"))
                      act("/api/" + tab + "/" + item.id, "DELETE");
                  }}
                >
                  Видалити
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
      {records && tab === "reviews" && (
        <div className="admin-list">
          {!records.reviews.length && (
            <p className="empty">Відгуків поки немає.</p>
          )}
          {records.reviews.map((r) => (
            <article className="panel" key={r.id}>
              <span className="pill">
                {
                  {
                    pending: "Очікує перевірки",
                    approved: "Опубліковано",
                    hidden: "Приховано",
                  }[r.status]
                }
              </span>
              <ReviewCard review={r} />
              <div className="action-row">
                <button
                  className="text-button"
                  disabled={busy || r.status === "approved"}
                  onClick={() =>
                    act("/api/reviews/" + r.id, "PATCH", { status: "approved" })
                  }
                >
                  Опублікувати
                </button>
                <button
                  className="text-button"
                  disabled={busy || r.status === "hidden"}
                  onClick={() =>
                    act("/api/reviews/" + r.id, "PATCH", { status: "hidden" })
                  }
                >
                  Приховати
                </button>
                <button
                  className="text-button danger"
                  disabled={busy}
                  onClick={() => {
                    if (window.confirm("Видалити відгук?"))
                      act("/api/reviews/" + r.id, "DELETE");
                  }}
                >
                  Видалити
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
      {records && tab === "bookings" && (
        <div className="table-scroll">
          <table>
            <caption>Бронювання гостей</caption>
            <thead>
              <tr>
                <th>Дата / час</th>
                <th>Гість</th>
                <th>Місця</th>
                <th>Телефон / побажання</th>
                <th>Статус</th>
                <th>Дія</th>
              </tr>
            </thead>
            <tbody>
              {records.bookings.map((b) => (
                <tr key={b.id}>
                  <td>
                    {b.date}
                    <br />
                    {b.time}
                  </td>
                  <td>{b.name}</td>
                  <td>{b.guests}</td>
                  <td>
                    {b.phone}
                    <br />
                    {b.note}
                  </td>
                  <td>
                    {b.status === "confirmed" ? "Підтверджено" : "Скасовано"}
                  </td>
                  <td>
                    {b.status === "confirmed" && (
                      <button
                        className="text-button danger"
                        disabled={busy}
                        onClick={() => act("/api/bookings/" + b.id, "DELETE")}
                      >
                        Скасувати
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!records.bookings.length && (
            <p className="empty">Нові бронювання з’являться тут.</p>
          )}
        </div>
      )}
    </div>
  );
}
