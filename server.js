import express from "express";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { all, one, projectDir } from "./database.js";
import auth, { currentUser, fail } from "./api/auth.js";
import content from "./api/content.js";
import visits, { todayKyiv, timeKyiv } from "./api/visits.js";

function pageData(req, pathname) {
  return {
    path: pathname,
    user: currentUser(req),
    cats: all("SELECT * FROM cats ORDER BY rowid"),
    menu: all("SELECT * FROM menu ORDER BY rowid"),
    reviews: all(
      "SELECT * FROM reviews WHERE status='approved' ORDER BY created DESC LIMIT 3",
    ),
    reviewCount: one(
      "SELECT COUNT(*) count FROM reviews WHERE status='approved'",
    ).count,
    today: todayKyiv(),
    greeting: timeKyiv(),
    night: Number(timeKyiv().slice(0, 2)) >= 20,
  };
}
const knownPage = (pathname) =>
  [
    "/",
    "/cats",
    "/menu",
    "/booking",
    "/reviews",
    "/login",
    "/account",
    "/admin",
    "/weather",
  ].includes(pathname) || /^\/cats\/[^/]+$/.test(pathname);

export async function createApp(production = false) {
  const app = express();
  const server = createServer(app);
  app.disable("x-powered-by");
  app.use(express.json({ limit: "5mb" }));
  app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (!["GET", "HEAD"].includes(req.method)) {
      const origin = req.get("origin");
      if (origin && origin !== req.protocol + "://" + req.get("host"))
        return next(
          Object.assign(new Error("Запит з іншого сайту заборонено."), {
            status: 403,
          }),
        );
      if (["POST", "PATCH", "PUT"].includes(req.method) && (!req.body || typeof req.body !== "object" || Array.isArray(req.body)))
        return next(
          Object.assign(new Error("Потрібен об’єкт JSON."), { status: 400 }),
        );
    }
    req.user = currentUser(req);
    next();
  });
  app.use("/api", auth, content, visits);
  app.get("/api/page", (req, res) => {
    const pathname = typeof req.query.path === "string" ? req.query.path : "/";
    if (!knownPage(pathname)) fail("Сторінку не знайдено.", 404);
    res.json(pageData(req, pathname));
  });
  app.use("/api", (req, res) =>
    res.status(404).json({ error: "Запит не знайдено." }),
  );

  let vite;
  if (production) {
    app.use(
      express.static(path.join(projectDir, "dist/client"), { index: false }),
    );
  } else {
    const { createServer: createViteServer } = await import("vite");
    vite = await createViteServer({
      root: projectDir,
      server: { middlewareMode: true, hmr: { server } },
      appType: "custom",
    });
    app.use(express.static(path.join(projectDir, "public"), { index: false }));
    app.use(vite.middlewares);
  }

  // спочатку сторінка формується на сервері, потім React підключає події
  app.use(async (req, res, next) => {
    if (req.method !== "GET")
      return res.status(404).send("Сторінку не знайдено.");
    try {
      const data = pageData(req, req.path);
      let template;
      let render;
      if (production) {
        template = readFileSync(
          path.join(projectDir, "dist/client/index.html"),
          "utf8",
        );
        ({ render } = await import("./dist/server/server.js"));
      } else {
        template = readFileSync(path.join(projectDir, "index.html"), "utf8");
        template = await vite.transformIndexHtml(req.originalUrl, template);
        ({ render } = await vite.ssrLoadModule("/src/server.jsx"));
      }
      const initialData = JSON.stringify(data).replaceAll("<", "\\u003c");
      const html = template
        .replace("<!--content-->", render(req.originalUrl, data))
        .replace("<!--data-->", initialData);
      const exists =
        knownPage(req.path) &&
        (!req.path.startsWith("/cats/") ||
          data.cats.some((cat) => cat.id === req.path.split("/")[2]));
      res
        .status(exists ? 200 : 404)
        .type("html")
        .set("Cache-Control", "no-store")
        .send(html);
    } catch (error) {
      vite?.ssrFixStacktrace(error);
      next(error);
    }
  });
  app.use((error, req, res, next) => {
    const status = error.status || 500;
    if (status === 500) console.error(error);
    res
      .status(status)
      .json({
        error:
          status === 413
            ? "Фото має бути до 3 МБ."
            : status === 500
              ? "Не вдалося виконати запит. Спробуй ще раз."
              : error.message,
      });
  });
  return { app, server, vite };
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const { server } = await createApp(process.argv.includes("--production"));
  const argument = (name) => process.argv[process.argv.indexOf(name) + 1];
  const port = Number(
    process.env.PORT ||
      (process.argv.includes("--port") ? argument("--port") : 5173),
  );
  const host = process.argv.includes("--host")
    ? argument("--host")
    : "127.0.0.1";
  server.on("error", (error) => {
    console.error(
      error.code === "EADDRINUSE"
        ? `Порт ${port} уже зайнятий. Закрий попередній запуск сайту.`
        : error.message,
    );
    process.exit(1);
  });
  server.listen(port, host, () =>
    console.log(
      `Муркоти: http://localhost:${port}\nДля зупинки натисни Ctrl+C.`,
    ),
  );
}
