import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Heading, Paw, Notice, ReviewCard } from "../common";
import { api, send } from "../api.js";
export default function Reviews({ data }) {
  const [items, setItems] = useState(data.reviews),
    [page, setPage] = useState(0),
    [hasMore, setHasMore] = useState(data.reviewCount > data.reviews.length),
    [loading, setLoading] = useState(false),
    [busy, setBusy] = useState(false),
    [photo, setPhoto] = useState(""),
    [uploading, setUploading] = useState(false),
    [rating, setRating] = useState(5),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");
  useEffect(() => {
    let alive = true;
    api("/api/reviews?page=1")
      .then((r) => {
        if (alive) {
          setItems(r.items);
          setPage(1);
          setHasMore(r.hasMore);
        }
      })
      .catch((e) => {
        if (alive) setError(e.message);
      });
    return () => {
      alive = false;
    };
  }, []);
  async function more() {
    if (loading) return;
    setLoading(true);
    try {
      const r = await api("/api/reviews?page=" + (page + 1));
      setItems((prev) => [
        ...prev,
        ...r.items.filter((i) => !prev.some((x) => x.id === i.id)),
      ]);
      setPage(r.page);
      setHasMore(r.hasMore);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  async function upload(e) {
    const file = e.target.files[0];
    setPhoto("");
    setError("");
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setError("Фото має бути до 3 МБ.");
      e.target.value = "";
      return;
    }
    setUploading(true);
    try {
      const data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const r = await send("/api/upload", { data });
      setPhoto(r.url);
    } catch (e) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  }
  async function submit(e) {
    e.preventDefault();
    if (busy || uploading) return;
    setBusy(true);
    setError("");
    const form = e.currentTarget;
    try {
      const r = await send("/api/reviews", {
        text: new FormData(form).get("text"),
        rating,
        image: photo,
      });
      setMessage(r.message);
      form.reset();
      setPhoto("");
      setRating(5);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="container section">
      <Heading
        eyebrow="ТЕПЛІ СЛОВА ПІСЛЯ ВІЗИТУ"
        title="У кожного — своя історія мур."
      >
        Поділися враженнями або подивись, як провели час інші гості.
      </Heading>
      <div className="reviews-layout">
        <div>
          <div className="reviews-list">
            {items.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
            {!items.length && (
              <div className="empty">
                <Paw />
                <h2>Тут буде перша історія.</h2>
                <p>Залиш відгук після візиту — нам буде приємно.</p>
              </div>
            )}
          </div>
          {hasMore && (
            <button
              className="outline-button"
              disabled={loading}
              onClick={more}
            >
              {loading ? "Завантажуємо…" : "Ще відгуки"}
            </button>
          )}
        </div>
        <aside className="panel review-form">
          <h2>Як пройшов твій візит?</h2>
          {data.user ? (
            <form onSubmit={submit}>
              <fieldset>
                <legend>Твоя оцінка</legend>
                <div className="rating-input">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <label key={n}>
                      <input
                        type="radio"
                        name="rating"
                        value={n}
                        checked={rating === n}
                        onChange={() => setRating(n)}
                      />
                      <span
                        className={n <= rating ? "filled" : ""}
                        aria-hidden="true"
                      >
                        ★
                      </span>
                      <span className="sr-only">{n} з 5</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <label>
                Твоя історія
                <textarea
                  name="text"
                  rows={5}
                  minLength={10}
                  maxLength={1500}
                  required
                  placeholder="Що тобі запам’яталося?"
                />
              </label>
              <label className="file-label">
                Додати фото{" "}
                <span className="optional">JPG, PNG, WebP · до 3 МБ</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploading || busy}
                  onChange={upload}
                />
              </label>
              {uploading && <p role="status">Завантажуємо фото…</p>}
              {photo && (
                <img
                  className="upload-preview"
                  src={photo}
                  alt="Фото, додане до відгуку"
                />
              )}
              <Notice message={message} />
              <button className="button full" disabled={busy || uploading}>
                {busy ? "Надсилаємо…" : "Залишити відгук"}
              </button>
              <p className="form-footnote">
                Відгуки та фотографії з’являються після перевірки.
              </p>
            </form>
          ) : (
            <>
              <p>
                Увійди до акаунта, щоб залишити відгук і додати фото з котиками.
              </p>
              <Link to="/login?next=reviews" className="button">
                Увійти
              </Link>
            </>
          )}
          <Notice message={error} error />
        </aside>
      </div>
    </div>
  );
}
