import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Heading, Notice } from "../common";
import { api, send } from "../api.js";
import { categories } from "../../data.js";
export default function Menu({ data }) {
  const [category, setCategory] = useState("Усе меню"),
    [items, setItems] = useState(data.menu),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function filter(value) {
    if (busy) return;
    setCategory(value);
    setBusy(true);
    setError("");
    try {
      const result = await api(
        "/api/menu" +
          (value === "Усе меню"
            ? ""
            : "?category=" + encodeURIComponent(value)),
      );
      setItems(result.items);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="container section">
      <Heading eyebrow="СМАЧНЕ ПОРУЧ" title="Кава. Десерт. І трішки мур.">
        Готуємо те, що любимо самі. До напоїв є рослинне та безлактозне молоко.
      </Heading>
      <div className="tabs" role="group" aria-label="Категорії меню">
        {["Усе меню", ...categories].map((c) => (
          <button
            aria-pressed={category === c}
            className={category === c ? "active" : ""}
            disabled={busy}
            key={c}
            onClick={() => filter(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <Notice message={error} error />
      <div className="menu-grid" aria-busy={busy}>
        {items.map((m) => (
          <article className="menu-card" key={m.id}>
            <img src={m.image} alt={m.name} loading="lazy" />
            <div>
              <span className="eyebrow">{m.category}</span>
              <h2>{m.name}</h2>
              <p>{m.description}</p>
              <strong>{m.price} ₴</strong>
            </div>
          </article>
        ))}
      </div>
      {!items.length && (
        <p className="empty">У цій категорії поки немає позицій.</p>
      )}
      <div className="info-box">
        <h3>Зручне меню із собою</h3>
        <p>
          Збережи актуальні позиції та ціни у файлі, який можна відкрити в
          Excel.
        </p>
        <a href="/api/download" className="text-button" download>
          Завантажити меню CSV
        </a>
      </div>
      <details className="price-table">
        <summary>Усі ціни одним списком</summary>
        <table>
          <caption>Меню «Муркоти», ціни у гривнях</caption>
          <thead>
            <tr>
              <th scope="col">Напій або десерт</th>
              <th scope="col">Категорія</th>
              <th scope="col">Ціна</th>
            </tr>
          </thead>
          <tbody>
            {data.menu.map((m) => (
              <tr key={m.id}>
                <td>{m.name}</td>
                <td>{m.category}</td>
                <td>{m.price} ₴</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
