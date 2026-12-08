import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { RefreshContext } from "./navigation.jsx";
import Site from "./Site.jsx";
import { api } from "./api.js";

export default function App({ initialData }) {
  const location = useLocation();
  const [data, setData] = useState(initialData);
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (data.path === location.pathname && revision === 0) return;
    const controller = new AbortController();
    setLoading(true);
    setError("");
    api("/api/page?path=" + encodeURIComponent(location.pathname), {
      signal: controller.signal,
    })
      .then((result) => {
        setData(result);
        window.scrollTo(0, 0);
      })
      .catch((error) => {
        if (error.name !== "AbortError") setError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [location.pathname, revision]);
  return (
    <RefreshContext.Provider value={() => setRevision((value) => value + 1)}>
      {error && (
        <p className="notice notice-error container" role="alert">
          {error}
        </p>
      )}
      <div aria-busy={loading}>
        <Site data={data} />
      </div>
    </RefreshContext.Provider>
  );
}
