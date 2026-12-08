import { Link } from "react-router-dom";
import { useRouter } from "../navigation.jsx";
import { useEffect, useState } from "react";
import { Heading, Notice } from "../common";
import { api, send } from "../api.js";
export default function Login({ data }) {
  const router = useRouter();
  const [mode, setMode] = useState("login"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [hint, setHint] = useState("");
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    try {
      await send("/api/auth", {
        action: mode,
        email: f.get("email"),
        password: f.get("password"),
        name: f.get("name"),
      });
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(
        ["booking", "reviews"].includes(next) ? "/" + next : "/account",
      );
      router.refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (data.user)
    return (
      <div className="container section">
        <Heading title={"Привіт, " + data.user.name + "!"}>
          Ти вже увійшла / увійшов до свого акаунта.
        </Heading>
        <Link to="/account" className="button">
          Мій кабінет
        </Link>
      </div>
    );
  return (
    <div className="container auth-layout">
      <div className="auth-photo">
        <img src="/images/luna.jpg" alt="Котик чекає на знайомство" />
        <div>
          <h2>
            Твоє маленьке
            <br />
            місце спокою.
          </h2>
          <p>Збережи час для себе й пухнастої компанії.</p>
        </div>
      </div>
      <div className="auth-panel">
        <p className="eyebrow">РАДІ БАЧИТИ ТЕБЕ</p>
        <h1>{mode === "login" ? "Знову на каву?" : "Будьмо знайомі."}</h1>
        <div className="tabs">
          <button
            type="button"
            className={mode === "login" ? "active" : ""}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            Увійти
          </button>
          <button
            type="button"
            className={mode === "register" ? "active" : ""}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            Зареєструватися
          </button>
        </div>
        <form onSubmit={submit}>
          {mode === "register" && (
            <label>
              Твоє ім’я
              <input
                name="name"
                autoComplete="name"
                required
                minLength={2}
                maxLength={60}
                placeholder="Як до тебе звертатися?"
              />
            </label>
          )}
          <label>
            Email
            <input
              name="email"
              type="email"
              required
              maxLength={150}
              autoComplete="email"
              placeholder="name@gmail.com"
              onBlur={(e) =>
                setHint(
                  e.target.value && !e.target.validity.valid
                    ? "Перевір формат: name@gmail.com."
                    : "",
                )
              }
              aria-describedby="email-hint"
            />
          </label>
          <small id="email-hint" className="field-hint">
            {hint}
          </small>
          <label>
            Пароль
            <input
              name="password"
              type="password"
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              required
              minLength={8}
              maxLength={128}
              placeholder="Щонайменше 8 символів"
            />
          </label>
          <Notice message={error} error />
          <button className="button full" disabled={busy}>
            {busy
              ? "Зачекай…"
              : mode === "login"
                ? "Увійти до акаунта"
                : "Створити акаунт"}
          </button>
        </form>
        <p className="form-footnote">
          Акаунт потрібен для бронювань, відгуків та фотографій.
        </p>
      </div>
    </div>
  );
}
