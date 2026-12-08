import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Paw, Heading } from "./common";
import Weather from "./Weather";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import Cats from "./pages/Cats";
import Booking from "./pages/Booking";
import Reviews from "./pages/Reviews";
import Login from "./pages/Login";
import Account from "./pages/Account";
import Admin from "./pages/Admin";
export default function Site({ data }) {
  const [open, setOpen] = useState(false);
  const path = data.path;
  const page = path.split("/")[1] || "home";
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      document.querySelectorAll("video").forEach((v) => v.pause());
  }, [path]);
  return (
    <div id="top" className={data.night ? "site evening" : "site"}>
      <a className="skip-link" href="#main-content">
        Перейти до вмісту
      </a>
      <header className="header">
        <div className="container nav">
          <Link to="/" className="brand" aria-label="Муркоти, головна">
            <Paw />
            <span>
              муркоти<small>КОТО-КАФЕ У КИЄВІ</small>
            </span>
          </Link>
          <button
            className="mobile-menu"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="main-nav"
          >
            {open ? "Закрити" : "Меню"}
          </button>
          <nav
            id="main-nav"
            className={open ? "nav-links open" : "nav-links"}
            aria-label="Головна навігація"
          >
            {[
              ["/cats", "Наші котики"],
              ["/menu", "Меню"],
              ["/reviews", "Відгуки"],
              ["/weather", "Погода"],
            ].map(([href, title]) => (
              <Link
                className={path.startsWith(href) ? "current" : ""}
                aria-current={path.startsWith(href) ? "page" : undefined}
                key={href}
                to={href}
              >
                {title}
              </Link>
            ))}
          </nav>
          <div className="nav-actions">
            <Link
              className="account-link"
              to={data.user ? "/account" : "/login"}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 22v-3a8 8 0 0 1 16 0v3" />
              </svg>
              <span>{data.user ? "Кабінет" : "Увійти"}</span>
            </Link>
            <Link to="/booking" className="button small">
              Забронювати
            </Link>
          </div>
        </div>
      </header>
      <main id="main-content">
        {page === "home" ? (
          <Home data={data} />
        ) : page === "cats" ? (
          <Cats data={data} />
        ) : page === "menu" ? (
          <Menu data={data} />
        ) : page === "booking" ? (
          <Booking data={data} />
        ) : page === "reviews" ? (
          <Reviews data={data} />
        ) : page === "login" ? (
          <Login data={data} />
        ) : page === "account" ? (
          <Account data={data} />
        ) : page === "admin" ? (
          <Admin data={data} />
        ) : page === "weather" ? (
          <div className="container section">
            <Heading
              eyebrow="ЗАТИШОК ЗА БУДЬ-ЯКОЇ ПОГОДИ"
              title="Що там за вікном?"
            >
              Плануй візит на найближчі п’ять днів. А ми підкажемо, чим
              зігрітися.
            </Heading>
            <Weather full />
            <div className="info-box">
              <h2>Погода змінюється. Котики чекають.</h2>
              <p>
                Обирай своє місто або дозволь визначити місце, щоб подивитися
                актуальний прогноз.
              </p>
              <Link to="/booking" className="button">
                Запланувати візит
              </Link>
            </div>
          </div>
        ) : (
          <div className="container section">
            <Heading title="Ця сторінка десь загубилася." />
            <Link to="/" className="button">
              На головну
            </Link>
          </div>
        )}
      </main>
      <footer className="footer">
        <div className="container footer-main">
          <div>
            <Link to="/" className="brand">
              <Paw />
              <span>
                муркоти<small>МАЛЕНЬКЕ МІСЦЕ ВЕЛИКОГО ЗАТИШКУ</small>
              </span>
            </Link>
            <p>Кава, котики й час для себе.</p>
          </div>
          <div>
            <h3>Заходь у гості</h3>
            <address>Київ, вул. Політехнічна, 14</address>
            <p>Щодня · 10:00–20:00</p>
            <Link to="/booking">Спланувати візит</Link>
          </div>
          <div>
            <h3>Поруч</h3>
            <Link to="/cats">Наші котики</Link>
            <Link to="/reviews">Враження гостей</Link>
            <Link to="/menu">Меню кафе</Link>
            <Link to="/admin">Адміністратору</Link>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© 2026 Муркоти · Навчальний проєкт</span>
          <span>Хитренко Аделіна · КМ-43</span>
        </div>
      </footer>
      <a className="back-top" href="#top" aria-label="Повернутися на початок">
        ⌃
      </a>
    </div>
  );
}
