import { Link } from "react-router-dom";
import { useRouter } from "../navigation.jsx";
import { useEffect, useState } from "react";
import { Heading, Paw, Notice, CafeMap } from "../common";
import { api, send } from "../api.js";
export default function Booking({ data }) {
  const router = useRouter();
  const [date, setDate] = useState(data.today),
    [guests, setGuests] = useState(2),
    [time, setTime] = useState(""),
    [slots, setSlots] = useState([]),
    [loading, setLoading] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [success, setSuccess] = useState(false);
  useEffect(() => {
    const abort = new AbortController();
    setLoading(true);
    setTime("");
    setError("");
    api("/api/bookings?date=" + date, { signal: abort.signal })
      .then((r) => setSlots(r.slots))
      .catch((e) => {
        if (e.name !== "AbortError") setError(e.message);
      })
      .finally(() => {
        if (!abort.signal.aborted) setLoading(false);
      });
    return () => abort.abort();
  }, [date]);
  const maxDate = new Date(data.today + "T12:00:00");
  maxDate.setDate(maxDate.getDate() + 60);
  async function book(e) {
    e.preventDefault();
    if (busy) return;
    if (!data.user) {
      router.push("/login?next=booking");
      return;
    }
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    try {
      await send("/api/bookings", {
        date,
        time,
        guests,
        phone: f.get("phone"),
        note: f.get("note"),
        rules: f.get("rules") === "on",
      });
      setSuccess(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="container section">
      <Heading eyebrow="ЗАЛИШ ЧАС ДЛЯ СЕБЕ" title="Твій столик уже чекає.">
        Одна година спокою, смачної кави та котячої компанії.
      </Heading>
      <div className="booking-layout">
        <div>
          {success ? (
            <div className="success-panel">
              <Paw />
              <h2>До зустрічі в «Муркоти»!</h2>
              <p>
                {date} о {time} · {guests} гостей
              </p>
              <p>Бронювання збережене. Усі деталі є у твоєму кабінеті.</p>
              <Link to="/account" className="button">
                Мої бронювання
              </Link>
            </div>
          ) : (
            <form className="panel booking-form" onSubmit={book}>
              <h2>Сплануй візит</h2>
              {!data.user && (
                <p className="inline-note">
                  Для підтвердження бронювання{" "}
                  <Link to="/login?next=booking">увійди або зареєструйся</Link>.
                </p>
              )}
              <div className="form-row">
                <label>
                  Дата візиту
                  <input
                    type="date"
                    name="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    min={data.today}
                    max={maxDate.toISOString().slice(0, 10)}
                    required
                  />
                </label>
                <label>
                  Кількість гостей
                  <select
                    value={guests}
                    name="guests"
                    onChange={(e) => {
                      setGuests(Number(e.target.value));
                      setTime("");
                    }}
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? "гість" : "гостей"}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <fieldset>
                <legend>Зручний час</legend>
                <div className="time-slots" aria-busy={loading}>
                  {loading ? (
                    <p>Перевіряємо вільні місця…</p>
                  ) : (
                    slots.map((s) => (
                      <button
                        type="button"
                        className={time === s.time ? "selected" : ""}
                        disabled={
                          s.available < guests ||
                          (date === data.today && s.time <= data.greeting)
                        }
                        aria-pressed={time === s.time}
                        title={"Вільно місць: " + s.available}
                        onClick={() => setTime(s.time)}
                        key={s.time}
                      >
                        {s.time}
                      </button>
                    ))
                  )}
                </div>
                <input
                  className="sr-only"
                  tabIndex={-1}
                  value={time}
                  readOnly
                  aria-label="Обраний час"
                />
              </fieldset>
              <label>
                Номер телефону
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+380 67 123 45 67"
                  required
                  minLength={10}
                  maxLength={20}
                />
              </label>
              <label>
                Побажання <span className="optional">необов’язково</span>
                <textarea
                  name="note"
                  rows={3}
                  maxLength={500}
                  placeholder="Наприклад, столик біля вікна"
                />
              </label>
              <label className="checkbox-line">
                <input type="checkbox" name="rules" required />Я ознайомилася /
                ознайомився з правилами відвідування.
              </label>
              <Notice message={error} error />
              <button
                className="button full"
                disabled={busy || !time || loading}
              >
                {busy ? "Зберігаємо…" : "Підтвердити бронювання"}
              </button>
              <p className="form-footnote">
                Оплата в кафе. Скасувати візит можна в особистому кабінеті.
              </p>
            </form>
          )}
        </div>
        <aside className="booking-aside">
          <div className="panel">
            <p className="eyebrow">ДОБРЕ ЗНАТИ</p>
            <h2>Трошки про візит</h2>
            <table>
              <caption className="sr-only">Умови відвідування</caption>
              <tbody>
                <tr>
                  <th scope="row">Тривалість</th>
                  <td>1 година</td>
                </tr>
                <tr>
                  <th scope="row">Вхід</th>
                  <td>150 ₴ / гість</td>
                </tr>
                <tr>
                  <th scope="row">Діти до 6 років</th>
                  <td>Безкоштовно</td>
                </tr>
                <tr>
                  <th scope="row">Працюємо</th>
                  <td>10:00–20:00</td>
                </tr>
              </tbody>
            </table>
            <p className="muted">
              Напої та десерти оплачуються окремо. Діти до 14 років — у
              супроводі дорослого.
            </p>
            <h3>Як усе відбувається</h3>
            <ol>
              <li>Обери дату, час і кількість гостей.</li>
              <li>Підтвердь бронювання у своєму акаунті.</li>
              <li>Приходь за 5 хвилин до початку й познайомся з котиками.</li>
            </ol>
          </div>
        </aside>
      </div>
      <div className="rules-block" id="rules">
        <h2>Наш спільний затишок</h2>
        <ul>
          <li>Не будимо котиків і не беремо їх на руки без дозволу.</li>
          <li>Не годуємо своєю їжею, фотографуємо без спалаху.</li>
          <li>Поважаємо тиху зону, де котики відпочивають.</li>
        </ul>
        <h3>Обери улюблений куточок</h3>
        <p>
          Натисни на зону на плані та вкажи її в побажаннях. Конкретний столик
          залежить від наявності.
        </p>
        <CafeMap />
        <div className="zone-notes">
          <p id="window-info">
            <a href="#window-info">
              <strong>Біля вікна.</strong>
            </a>{" "}
            Світлі столики для двох.
          </p>
          <p id="center-info">
            <a href="#center-info">
              <strong>У центрі.</strong>
            </a>{" "}
            Столики для компанії до шести.
          </p>
          <p id="quiet-info">
            <a href="#quiet-info">
              <strong>Тиха зона.</strong>
            </a>{" "}
            Місце відпочинку котиків без гостьових столиків.
          </p>
        </div>
      </div>
    </div>
  );
}
