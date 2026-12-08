import { useEffect, useRef, useState } from "react";
const cities = {
  Київ: [50.45, 30.52],
  Дніпро: [48.46, 35.05],
  Львів: [49.84, 24.03],
  Одеса: [46.48, 30.73],
};
function condition(code) {
  if (code === 0) return ["☀", "Сонячно"];
  if (code <= 3) return ["☁", "Хмарно"];
  if (code <= 48) return ["≋", "Туман"];
  if ((code >= 71 && code <= 77) || code === 85 || code === 86)
    return ["❄", "Сніг"];
  if (code >= 95) return ["ϟ", "Гроза"];
  return ["☂", "Дощ"];
}
export default function Weather({ full = false }) {
  const [city, setCity] = useState("Київ"),
    [weather, setWeather] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const lock = useRef(false),
    controller = useRef(null),
    mounted = useRef(true);
  async function load(coords = cities[city], label = city) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    const abort = new AbortController();
    controller.current = abort;
    const timer = setTimeout(() => abort.abort(), 12000);
    try {
      const query = new URLSearchParams({
        latitude: String(coords[0]),
        longitude: String(coords[1]),
        current: "temperature_2m,weather_code",
        daily: "temperature_2m_max,temperature_2m_min,weather_code",
        forecast_days: "5",
        timezone: "Europe/Kyiv",
      });
      const response = await fetch(
        "https://api.open-meteo.com/v1/forecast?" + query,
        { signal: abort.signal },
      );
      if (!response.ok) throw new Error("Сервіс погоди зараз недоступний.");
      const data = await response.json();
      if (
        !data.current ||
        !Array.isArray(data.daily?.time) ||
        typeof data.current.temperature_2m !== "number"
      )
        throw new Error("Сервіс повернув некоректні дані.");
      if (mounted.current) setWeather({ ...data, label });
    } catch (e) {
      if (mounted.current)
        setError(
          e.name === "AbortError"
            ? "Час очікування вичерпано. Спробуй оновити прогноз."
            : e.message === "Failed to fetch"
              ? "Не вдалося завантажити погоду. Перевір інтернет і спробуй ще."
              : e.message,
        );
    } finally {
      clearTimeout(timer);
      lock.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  useEffect(() => {
    mounted.current = true;
    load(cities.Київ, "Київ");
    return () => {
      mounted.current = false;
      controller.current?.abort();
    };
  }, []);
  const recommendation = weather
    ? weather.current.temperature_2m >= 24
      ? "Саме час для прохолодної айс-матчі."
      : weather.current.weather_code >= 51
        ? "Заходь зігрітися обліпиховим чаєм."
        : "Капучино та котяча компанія — гарний план."
    : "Твій затишок за будь-якої погоди.";
  function locate() {
    if (!navigator.geolocation) {
      setError("Цей браузер не підтримує геолокацію.");
      return;
    }
    setError("");
    navigator.geolocation.getCurrentPosition(
      (p) => load([p.coords.latitude, p.coords.longitude], "Поруч із тобою"),
      () => setError("Не вдалося визначити місце. Обери місто зі списку."),
      { timeout: 10000, maximumAge: 300000 },
    );
  }
  return (
    <section
      className={"weather " + (full ? "weather-full" : "")}
      aria-label="Прогноз погоди"
      aria-busy={busy}
    >
      <div className="weather-now">
        <span className="weather-icon" aria-hidden="true">
          {weather ? condition(weather.current.weather_code)[0] : "☁"}
        </span>
        <div>
          <span className="weather-label">
            {weather?.label || city} ·{" "}
            {weather
              ? condition(weather.current.weather_code)[1]
              : "Погода сьогодні"}
          </span>
          <strong>
            {weather ? Math.round(weather.current.temperature_2m) + "°" : "—°"}{" "}
            <span>і завжди затишно в нас</span>
          </strong>
        </div>
      </div>
      <div className="weather-advice">
        <p>{recommendation}</p>
        <a href="/menu">Знайти свій напій</a>
      </div>
      <div className="weather-controls">
        <label className="sr-only" htmlFor={"city-" + full}>
          Місто
        </label>
        <select
          id={"city-" + full}
          value={city}
          disabled={busy}
          onChange={(e) => {
            setCity(e.target.value);
            load(cities[e.target.value], e.target.value);
          }}
        >
          {Object.keys(cities).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button
          type="button"
          className="weather-refresh"
          disabled={busy}
          onClick={() => load()}
          aria-label="Оновити погоду"
        >
          {busy ? "…" : "↻"}
        </button>
        {full && (
          <button
            type="button"
            className="text-button light"
            disabled={busy}
            onClick={locate}
          >
            Моє місце
          </button>
        )}
      </div>
      {error && (
        <p className="weather-error" role="alert">
          {error} {weather && "Показано попередній прогноз."}
        </p>
      )}
      {full && weather && (
        <div className="forecast">
          {weather.daily.time.map((day, i) => (
            <article key={day}>
              <span>
                {new Date(day + "T12:00:00").toLocaleDateString("uk-UA", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}
              </span>
              <b aria-label={condition(weather.daily.weather_code[i])[1]}>
                {condition(weather.daily.weather_code[i])[0]}
              </b>
              <strong>
                {Math.round(weather.daily.temperature_2m_max[i])}°{" "}
                <small>
                  {Math.round(weather.daily.temperature_2m_min[i])}°
                </small>
              </strong>
            </article>
          ))}
        </div>
      )}
      <small className="weather-credit">
        Дані:{" "}
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
          Open-Meteo
        </a>
        {busy ? " · завантажуємо…" : ""}
      </small>
    </section>
  );
}
