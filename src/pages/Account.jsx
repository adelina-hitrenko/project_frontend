import { Link } from "react-router-dom";
import { useRouter } from "../navigation.jsx";
import { useEffect, useState } from "react";
import { Heading, Notice, ReviewCard } from "../common";
import { api, send } from "../api.js";
export default function Account({ data }) {
  const router = useRouter();
  const [records, setRecords] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState("");
  async function refresh() {
    try {
      setRecords(await api("/api/account"));
    } catch (e) {
      setError(e.message);
    }
  }
  useEffect(() => {
    if (data.user) refresh();
  }, [data.user?.id]);
  async function cancel(id) {
    setBusy(id);
    setError("");
    try {
      await api("/api/bookings/" + id, { method: "DELETE" });
      await refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  }
  async function logout() {
    setBusy("logout");
    try {
      await send("/api/auth", { action: "logout" });
      router.push("/");
      router.refresh();
    } catch (e) {
      setError(e.message);
      setBusy("");
    }
  }
  if (!data.user)
    return (
      <div className="container section">
        <Heading title="Твій затишний кабінет">
          Увійди, щоб переглянути бронювання та відгуки.
        </Heading>
        <Link className="button" to="/login">
          Увійти
        </Link>
      </div>
    );
  return (
    <div className="container section">
      <div className="section-heading">
        <Heading
          eyebrow="ОСОБИСТИЙ КАБІНЕТ"
          title={"Привіт, " + data.user.name + "!"}
        >
          {data.user.email}
        </Heading>
        <button className="outline-button" onClick={logout} disabled={!!busy}>
          Вийти
        </button>
      </div>
      <Notice message={error} error />
      {data.user.role === "admin" && (
        <div className="info-box">
          <h3>Керування кафе</h3>
          <p>
            Ти можеш оновлювати меню, додавати котиків і перевіряти відгуки.
          </p>
          <Link to="/admin" className="text-button">
            Відкрити адмінпанель
          </Link>
        </div>
      )}
      <h2>Мої бронювання</h2>
      {!records && !error && <p role="status">Завантажуємо…</p>}
      {records?.bookings.length === 0 && (
        <div className="empty">
          <p>Тут з’являться твої заплановані візити.</p>
          <Link className="button" to="/booking">
            Забронювати столик
          </Link>
        </div>
      )}
      <div className="booking-cards">
        {records?.bookings.map((b) => (
          <article className="panel" key={b.id}>
            <span
              className={
                "pill " + (b.status === "cancelled" ? "cancelled" : "")
              }
            >
              {b.status === "confirmed" ? "Підтверджено" : "Скасовано"}
            </span>
            <h3>
              {b.date} · {b.time}
            </h3>
            <p>
              {b.guests} гостей · {b.phone}
            </p>
            {b.note && <p>{b.note}</p>}
            {b.status === "confirmed" && (
              <button
                className="text-button danger"
                disabled={!!busy}
                onClick={() => cancel(b.id)}
              >
                {busy === b.id ? "Скасовуємо…" : "Скасувати бронювання"}
              </button>
            )}
          </article>
        ))}
      </div>
      <h2 className="spaced">Мої відгуки</h2>
      {records?.reviews.length === 0 && (
        <p className="muted">Ти ще не залишала / не залишав відгуків.</p>
      )}
      {records?.reviews.map((r) => (
        <div key={r.id} className="my-review">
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
        </div>
      ))}
    </div>
  );
}
