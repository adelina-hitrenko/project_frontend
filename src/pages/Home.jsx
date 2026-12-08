import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Paw, CatCards } from "../common";
import { api, send } from "../api.js";
import Weather from "../Weather";
export default function Home({ data }) {
  return (
    <>
      <section className="hero container">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="short-line" /> МІСЦЕ, ДЕ ТОБІ РАДІ
          </p>
          <h1>
            Кава тепліша,
            <br />
            коли поруч
            <br />
            <em>хтось муркоче.</em>
          </h1>
          <p className="hero-text">
            Залиш метушню за дверима. У нас є смачна кава,
            <br className="desktop" /> м’які лапки й час просто побути собою.
          </p>
          <div className="hero-actions">
            <Link className="button" to="/booking">
              Забронювати столик
            </Link>
            <Link className="soft-link" to="/cats">
              Познайомитися з котиками
            </Link>
          </div>
          <div className="hero-meta">
            <span className="tiny-paw">
              <Paw />
            </span>
            <span>{data.cats.length} пухнасті резиденти</span>
            <span className="meta-divider" />
            <span>Київ, Політехнічна, 14</span>
          </div>
        </div>
        <div className="hero-picture">
          <video
            autoPlay
            muted
            loop
            playsInline
            poster="/images/hero.jpg"
            aria-label="Котики нашого кафе"
          >
            <source src="/media/cats.mp4" type="video/mp4" />
          </video>
          <button
            className="video-toggle"
            aria-label="Призупинити фонове відео"
            onClick={(e) => {
              const v = e.currentTarget.parentElement.querySelector("video");
              if (v.paused) {
                v.play();
                e.currentTarget.textContent = "Ⅱ";
                e.currentTarget.setAttribute(
                  "aria-label",
                  "Призупинити фонове відео",
                );
              } else {
                v.pause();
                e.currentTarget.textContent = "▷";
                e.currentTarget.setAttribute(
                  "aria-label",
                  "Відтворити фонове відео",
                );
              }
            }}
          >
            Ⅱ
          </button>
          <div className="hero-sticker">
            <span>♡</span>
            <p>
              Тут можна
              <br />
              <strong>сповільнитися.</strong>
            </p>
          </div>
          <span className="photo-caption">твоє місце біля вікна</span>
        </div>
      </section>
      <div className="container weather-wrap">
        <Weather />
      </div>
      <section className="section container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">МАЛЕНЬКІ ГОСПОДАРІ ВЕЛИКОГО ЗАТИШКУ</p>
            <h2>Знайомся, наші котики</h2>
          </div>
          <Link to="/cats" className="outline-button">
            Усі резиденти
          </Link>
        </div>
        <CatCards cats={data.cats.slice(0, 4)} />
        <p className="section-note">
          Вони самі обирають, коли знайомитися. А ми просто поважаємо їхній
          настрій.
        </p>
      </section>
      <section className="about-strip">
        <div className="container about-layout">
          <img
            src="/images/cafe.jpg"
            alt="Затишний інтер’єр кав’ярні з рослинами"
            loading="lazy"
          />
          <div>
            <p className="eyebrow">БІЛЬШЕ, НІЖ ПРОСТО КАВ’ЯРНЯ</p>
            <h2>
              Маленька пауза.
              <br />
              Велике мур.
            </h2>
            <p>
              «Муркоти» — місце для неквапливих розмов, улюбленого напою та
              знайомства з котиками. Частина наших резидентів шукає дім.
              Можливо, саме тут почнеться ваша дружба.
            </p>
            <ul className="values">
              <li>Котики під наглядом ветеринара</li>
              <li>Рослинне та безлактозне молоко</li>
              <li>Тиха зона для відпочинку котиків</li>
            </ul>
            <Link className="text-button" to="/booking">
              Як спланувати візит
            </Link>
          </div>
        </div>
      </section>
      <section className="section container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ЩОСЬ СМАЧНЕ ДО ОБІЙМІВ</p>
            <h2>Твоя наступна улюблена кава</h2>
          </div>
          <Link className="outline-button" to="/menu">
            Переглянути меню
          </Link>
        </div>
        <div className="home-menu">
          <img
            src="/images/coffee.jpg"
            alt="Капучино з малюнком на молочній пінці"
            loading="lazy"
          />
          <div>
            {data.menu.slice(0, 3).map((m) => (
              <div className="menu-line" key={m.id}>
                <div>
                  <h3>{m.name}</h3>
                  <p>{m.description}</p>
                </div>
                <strong>{m.price} ₴</strong>
              </div>
            ))}
            <p className="muted">
              До кожного напою — безкоштовна порція муркотіння.
            </p>
          </div>
        </div>
      </section>
      <section className="visit-banner container">
        <Paw />
        <div>
          <h2>На каву й до котиків?</h2>
          <p>Обери зручний час, а затишок ми вже підготували.</p>
        </div>
        <Link className="button warm" to="/booking">
          Запланувати візит
        </Link>
      </section>
    </>
  );
}
