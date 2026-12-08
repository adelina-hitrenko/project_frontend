import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Heading, CatCards } from "../common";
import { api, send } from "../api.js";
export default function Cats({ data }) {
  const [only, setOnly] = useState(false);
  const id = data.path.split("/")[2];
  const cat = id && data.cats.find((c) => c.id === id);
  if (id)
    return (
      <div className="container section">
        {cat ? (
          <>
            <Link to="/cats" className="text-button">
              Усі котики
            </Link>
            <div className="profile">
              <img src={cat.image} alt={cat.name} />
              <div>
                <p className="eyebrow">{cat.personality}</p>
                <h1>{cat.name}</h1>
                <span className="pill">{cat.age}</span>
                <p>{cat.description}</p>
                {!!cat.adoptable && (
                  <div className="info-box">
                    <h3>Шукаю свою людину ♡</h3>
                    <p>
                      Приходь познайомитися. Про відповідальне прилаштування
                      розповість адміністратор під час візиту.
                    </p>
                  </div>
                )}
                <Link className="button" to="/booking">
                  Прийти в гості
                </Link>
              </div>
            </div>
          </>
        ) : (
          <Heading title="Котика не знайдено">
            Переглянь список наших резидентів.
          </Heading>
        )}
      </div>
    );
  return (
    <div className="container section">
      <Heading
        eyebrow="НАША ПУХНАСТА КОМАНДА"
        title="У кожного — свій характер."
      >
        Хтось любить ігри, хтось — тишу. Тут котики завжди можуть бути собою.
      </Heading>
      <label className="checkbox-line filter">
        <input
          type="checkbox"
          checked={only}
          onChange={(e) => setOnly(e.target.checked)}
        />
        Показати котиків, які шукають родину
      </label>
      <CatCards cats={data.cats.filter((c) => !only || c.adoptable)} />
      <div className="rules-block">
        <h2>Знайомимося дбайливо</h2>
        <ul>
          <li>
            Дай котику підійти першим. Не буди його й не бери на руки без
            дозволу.
          </li>
          <li>
            Людська їжа — для людей. Для котиків у нас є спеціальний раціон.
          </li>
          <li>Фотографуй без спалаху та говори неголосно.</li>
          <li>Приходь без своїх тварин: так нашим резидентам спокійніше.</li>
        </ul>
      </div>
    </div>
  );
}
