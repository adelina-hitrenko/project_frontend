import { hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";

const initialData = JSON.parse(
  document.getElementById("initial-data").textContent,
);
hydrateRoot(
  document.getElementById("root"),
  <BrowserRouter>
    <App initialData={initialData} />
  </BrowserRouter>,
);
