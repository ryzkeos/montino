import { Router } from "express";
import { z } from "zod";
import { db } from "../db/connection.js";
import { can_edit, require_auth } from "../middleware/auth.js";
import { build_story_tree } from "../services/story_service.js";
import { FILM_STATUSES } from "../types/index.js";
import { not_found } from "../utils/errors.js";
import { id_param, optional_date, optional_int, optional_text, parse_body, required_text } from "../utils/validation.js";

export const film_router = Router();
film_router.use(require_auth);

const film_schema = z.object({
  title: required_text("Title", 120),
  genre: optional_text("Genre", 60),
  logline: optional_text("Logline", 300),
  synopsis: optional_text("Synopsis", 3000),
  director_name: optional_text("Director", 100),
  language: optional_text("Language", 60),
  runtime_minutes: optional_int("Runtime", 1, 1000),
  release_date: optional_date,
  status: z.enum(FILM_STATUSES, { message: "Pick a valid status." }).default("draft"),
});

const film_select = `
  SELECT f.*, u.name AS created_by_name,
    (SELECT COUNT(*) FROM acts WHERE film_id = f.id) AS act_count,
    (SELECT COUNT(*) FROM settings WHERE film_id = f.id) AS setting_count,
    (SELECT COUNT(*) FROM scenes WHERE film_id = f.id) AS scene_count,
    (SELECT COUNT(*) FROM shots WHERE film_id = f.id) AS shot_count,
    (SELECT COUNT(*) FROM characters WHERE film_id = f.id) AS character_count
  FROM films f LEFT JOIN users u ON u.id = f.created_by`;

const load_film = (id: number) => {
  const film = db.prepare(`${film_select} WHERE f.id = ?`).get(id);
  if (!film) throw not_found("Film");
  return film;
};

film_router.get("/", (_req, res) => {
  res.json({ films: db.prepare(`${film_select} ORDER BY f.updated_at DESC, f.id DESC`).all() });
});

film_router.post("/", can_edit, (req, res) => {
  const b = parse_body(film_schema, req.body);
  const result = db
    .prepare(
      `INSERT INTO films (title, genre, logline, synopsis, director_name, language, runtime_minutes, release_date, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(b.title, b.genre, b.logline, b.synopsis, b.director_name, b.language, b.runtime_minutes, b.release_date, b.status, req.user!.id);
  res.status(201).json({ film: load_film(Number(result.lastInsertRowid)) });
});

film_router.get("/:id", (req, res) => {
  res.json({ film: load_film(id_param(req.params.id)) });
});

film_router.put("/:id", can_edit, (req, res) => {
  const id = id_param(req.params.id);
  load_film(id);
  const b = parse_body(film_schema, req.body);
  db.prepare(
    `UPDATE films SET title = ?, genre = ?, logline = ?, synopsis = ?, director_name = ?, language = ?,
       runtime_minutes = ?, release_date = ?, status = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?`
  ).run(b.title, b.genre, b.logline, b.synopsis, b.director_name, b.language, b.runtime_minutes, b.release_date, b.status, id);
  res.json({ film: load_film(id) });
});

film_router.delete("/:id", can_edit, (req, res) => {
  const id = id_param(req.params.id);
  load_film(id);
  db.prepare("DELETE FROM films WHERE id = ?").run(id);
  res.json({ ok: true });
});

film_router.get("/:id/tree", (req, res) => {
  res.json(build_story_tree(id_param(req.params.id)));
});

film_router.get("/:id/characters", (req, res) => {
  const id = id_param(req.params.id);
  load_film(id);
  res.json({ characters: db.prepare("SELECT * FROM characters WHERE film_id = ? ORDER BY name COLLATE NOCASE").all(id) });
});
