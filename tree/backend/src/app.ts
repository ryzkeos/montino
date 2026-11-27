import cookie_parser from "cookie-parser";
import cors from "cors";
import express from "express";
import { error_handler, not_found_handler } from "./middleware/error_handler.js";
import { load_session } from "./middleware/auth.js";
import { auth_router } from "./routes/auth_routes.js";
import { film_router } from "./routes/film_routes.js";
import { story_router } from "./routes/story_routes.js";
import { user_router } from "./routes/user_routes.js";

export const create_app = () => {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", true);
  app.use(cors({ origin: true, credentials: true, methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"] }));
  app.use(express.json({ limit: "100kb" }));
  app.use(cookie_parser());
  app.use("/api", load_session);
  app.get("/api/health", (_req, res) => res.json({ ok: true }));
  app.use("/api/auth", auth_router);
  app.use("/api/users", user_router);
  app.use("/api/films", film_router);
  app.use("/api", story_router);
  app.use(not_found_handler);
  app.use(error_handler);
  return app;
};
