import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
export function Paw({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="currentColor"
      aria-hidden="true"
    >
      <ellipse cx="13" cy="15" rx="5" ry="7" transform="rotate(-25 13 15)" />
      <ellipse cx="25" cy="10" rx="5" ry="7" />
      <ellipse cx="36" cy="16" rx="5" ry="7" transform="rotate(25 36 16)" />
      <ellipse cx="7" cy="27" rx="4" ry="6" transform="rotate(-30 7 27)" />
      <path d="M14 30c4-13 17-13 21 0 8 15-11 7-12 8-13 6-18 0-9-8Z" />
    </svg>
  );
}

export function Notice({ message, error = false }) {
  return message ? (
    <p
      className={"notice " + (error ? "notice-error" : "")}
      role={error ? "alert" : "status"}
    >
      {message}
    </p>
  ) : null;
}

export function Heading({ eyebrow, title, children }) {
  return (
    <div className="page-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  );
}

export function CatCards({ cats }) {
  return (
    <div className="cat-grid">
      {cats.map((cat) => (
        <article className="cat-card" key={cat.id}>
          <Link to={"/cats/" + cat.id} className="cat-photo">
            <img src={cat.image} alt={"Котик " + cat.name} loading="lazy" />
            {!!cat.adoptable && <span className="cat-tag">Шукаю родину ♡</span>}
          </Link>
          <div className="cat-description">
            <div>
              <h3>
                <Link to={"/cats/" + cat.id}>{cat.name}</Link>
              </h3>
              <span>{cat.age}</span>
            </div>
            <p>{cat.personality}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

export function ReviewCard({ review }) {
  return (
    <article className="review-card">
      <div className="review-author">
        <span className="avatar">{review.name.slice(0, 1)}</span>
        <div>
          <strong>{review.name}</strong>
          <small>{new Date(review.created).toLocaleDateString("uk-UA")}</small>
        </div>
        <span className="stars" aria-label={review.rating + " з 5"}>
          {"★".repeat(review.rating)}
        </span>
      </div>
      <p>{review.text}</p>
      {review.image && (
        <img
          className="review-image"
          src={review.image}
          alt={"Фото з візиту: " + review.name}
          loading="lazy"
        />
      )}
    </article>
  );
}

export function CafeMap() {
  const image = useRef(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const observer = new ResizeObserver(() =>
      setScale(image.current.clientWidth / 800),
    );
    observer.observe(image.current);
    return () => observer.disconnect();
  }, []);
  const zones = [
    ["window-info", "Столики біля вікна", [0, 0, 260, 300]],
    ["center-info", "Центральні столики", [260, 0, 530, 300]],
    ["quiet-info", "Тиха зона котиків", [530, 0, 800, 300]],
  ];
  return (
    <>
      <img
        ref={image}
        className="cafe-map"
        src="/images/cafe-plan.svg"
        alt="План кафе: біля вікна ліворуч, центральні столики посередині, тиха зона котиків праворуч"
        width="800"
        height="300"
        useMap="#cafe-zones"
      />
      <map name="cafe-zones">
        {zones.map(([id, name, coords]) => (
          <area
            key={id}
            shape="rect"
            coords={coords.map((n) => Math.round(n * scale)).join(",")}
            href={"#" + id}
            alt={name}
          />
        ))}
      </map>
    </>
  );
}
