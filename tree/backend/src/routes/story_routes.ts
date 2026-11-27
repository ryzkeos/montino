import { Router } from "express";
import { z } from "zod";
import { db } from "../db/connection.js";
import { can_edit, require_auth } from "../middleware/auth.js";
import { get_film_or_404, touch_film } from "../services/story_service.js";
import { CHARACTER_ROLES, SCENE_STATUSES, SCENE_TIMES, SETTING_KINDS } from "../types/index.js";
import { AppError, conflict, not_found } from "../utils/errors.js";
import {
  id_param, optional_date, optional_int, optional_text, parse_body, required_int, required_text,
} from "../utils/validation.js";

export const story_router = Router();
story_router.use(require_auth);

const pick = <const T extends readonly string[]>(values: T, label: string) =>
  z.enum(values as unknown as [T[number], ...T[number][]], { message: `Pick a valid ${label}.` });

const setting_schema = z.object({
  name: required_text("Name", 120),
  kind: pick(SETTING_KINDS, "type").default("interior"),
  address: optional_text("Place", 200),
  time_period: optional_text("Time period", 100),
  description: optional_text("Description", 1500),
});

const scene_schema = z.object({
  setting_id: required_int("Setting", 1, 1_000_000_000).optional(),
  scene_number: required_int("Scene number", 1, 9999),
  title: required_text("Title", 120),
  summary: optional_text("Summary", 2000),
  time_of_day: pick(SCENE_TIMES, "time of day").default("day"),
  duration_minutes: optional_int("Duration", 1, 600),
  shoot_date: optional_date,
  status: pick(SCENE_STATUSES, "status").default("planned"),
});

const character_schema = z.object({
  name: required_text("Name", 100),
  role_type: pick(CHARACTER_ROLES, "role").default("supporting"),
  actor_name: optional_text("Actor", 100),
  age: optional_int("Age", 0, 150),
  description: optional_text("Description", 1500),
});

const link_schema = z.object({
  character_id: required_int("Character", 1, 1_000_000_000),
  role_in_scene: optional_text("Role in scene", 100),
  notes: optional_text("Notes", 500),
});

const NOW = "strftime('%Y-%m-%dT%H:%M:%fZ','now')";

const get_setting = (id: number) => {
  const row = db.prepare("SELECT * FROM settings WHERE id = ?").get(id) as { id: number; film_id: number } | undefined;
  if (!row) throw not_found("Setting");
  return row;
};
const get_scene = (id: number) => {
  const row = db.prepare("SELECT * FROM scenes WHERE id = ?").get(id) as { id: number; film_id: number } | undefined;
  if (!row) throw not_found("Scene");
  return row;
};
const get_character = (id: number) => {
  const row = db.prepare("SELECT * FROM characters WHERE id = ?").get(id) as { id: number; film_id: number } | undefined;
  if (!row) throw not_found("Character");
  return row;
};
const get_link = (id: number) => {
  const row = db
    .prepare(
      `SELECT sc.*, s.film_id FROM scene_characters sc JOIN scenes s ON s.id = sc.scene_id WHERE sc.id = ?`
    )
    .get(id) as { id: number; film_id: number; scene_id: number } | undefined;
  if (!row) throw not_found("Appearance");
  return row;
};

const check_scene_number = (film_id: number, scene_number: number, ignore_id: number | null): void => {
  const clash = db
    .prepare("SELECT id FROM scenes WHERE film_id = ? AND scene_number = ? AND id != ?")
    .get(film_id, scene_number, ignore_id ?? 0);
  if (clash) throw conflict("This scene number is already used.", { scene_number: "This scene number is already used." });
};
const check_character_name = (film_id: number, name: string, ignore_id: number | null): void => {
  const clash = db
    .prepare("SELECT id FROM characters WHERE film_id = ? AND name = ? COLLATE NOCASE AND id != ?")
    .get(film_id, name, ignore_id ?? 0);
  if (clash) throw conflict("This character name is already used.", { name: "This character name is already used." });
};

story_router.get("/films/:film_id/settings", (req, res) => {
  const film_id = id_param(req.params.film_id);
  get_film_or_404(film_id);
  res.json({ settings: db.prepare("SELECT * FROM settings WHERE film_id = ? ORDER BY id").all(film_id) });
});

story_router.post("/films/:film_id/settings", can_edit, (req, res) => {
  const film_id = id_param(req.params.film_id);
  get_film_or_404(film_id);
  const b = parse_body(setting_schema, req.body);
  const result = db
    .prepare("INSERT INTO settings (film_id, name, kind, address, time_period, description) VALUES (?, ?, ?, ?, ?, ?)")
    .run(film_id, b.name, b.kind, b.address, b.time_period, b.description);
  touch_film(film_id);
  res.status(201).json({ setting: get_setting(Number(result.lastInsertRowid)) });
});

story_router.put("/settings/:id", can_edit, (req, res) => {
  const row = get_setting(id_param(req.params.id));
  const b = parse_body(setting_schema, req.body);
  db.prepare(`UPDATE settings SET name = ?, kind = ?, address = ?, time_period = ?, description = ?, updated_at = ${NOW} WHERE id = ?`).run(
    b.name, b.kind, b.address, b.time_period, b.description, row.id
  );
  touch_film(row.film_id);
  res.json({ setting: get_setting(row.id) });
});

story_router.delete("/settings/:id", can_edit, (req, res) => {
  const row = get_setting(id_param(req.params.id));
  db.prepare("DELETE FROM settings WHERE id = ?").run(row.id);
  touch_film(row.film_id);
  res.json({ ok: true });
});

story_router.post("/settings/:id/scenes", can_edit, (req, res) => {
  const setting = get_setting(id_param(req.params.id));
  const b = parse_body(scene_schema, req.body);
  check_scene_number(setting.film_id, b.scene_number, null);
  const result = db
    .prepare(
      `INSERT INTO scenes (film_id, setting_id, scene_number, title, summary, time_of_day, duration_minutes, shoot_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(setting.film_id, setting.id, b.scene_number, b.title, b.summary, b.time_of_day, b.duration_minutes, b.shoot_date, b.status);
  touch_film(setting.film_id);
  res.status(201).json({ scene: get_scene(Number(result.lastInsertRowid)) });
});

story_router.get("/films/:film_id/next_scene_number", (req, res) => {
  const film_id = id_param(req.params.film_id);
  get_film_or_404(film_id);
  const row = db.prepare("SELECT COALESCE(MAX(scene_number), 0) + 1 AS next FROM scenes WHERE film_id = ?").get(film_id) as { next: number };
  res.json({ next: row.next });
});

story_router.put("/scenes/:id", can_edit, (req, res) => {
  const scene = get_scene(id_param(req.params.id));
  const b = parse_body(scene_schema, req.body);
  check_scene_number(scene.film_id, b.scene_number, scene.id);
  let setting_id = (scene as unknown as { setting_id: number }).setting_id;
  if (b.setting_id !== undefined) {
    const target = get_setting(b.setting_id);
    if (target.film_id !== scene.film_id) {
      throw new AppError(400, "validation_error", "Check the highlighted fields and try again.", {
        setting_id: "Pick a setting from this film.",
      });
    }
    setting_id = target.id;
  }
  db.prepare(
    `UPDATE scenes SET setting_id = ?, scene_number = ?, title = ?, summary = ?, time_of_day = ?, duration_minutes = ?,
       shoot_date = ?, status = ?, updated_at = ${NOW} WHERE id = ?`
  ).run(setting_id, b.scene_number, b.title, b.summary, b.time_of_day, b.duration_minutes, b.shoot_date, b.status, scene.id);
  touch_film(scene.film_id);
  res.json({ scene: get_scene(scene.id) });
});

story_router.delete("/scenes/:id", can_edit, (req, res) => {
  const scene = get_scene(id_param(req.params.id));
  db.prepare("DELETE FROM scenes WHERE id = ?").run(scene.id);
  touch_film(scene.film_id);
  res.json({ ok: true });
});

story_router.post("/films/:film_id/characters", can_edit, (req, res) => {
  const film_id = id_param(req.params.film_id);
  get_film_or_404(film_id);
  const b = parse_body(character_schema, req.body);
  check_character_name(film_id, b.name, null);
  const result = db
    .prepare("INSERT INTO characters (film_id, name, role_type, actor_name, age, description) VALUES (?, ?, ?, ?, ?, ?)")
    .run(film_id, b.name, b.role_type, b.actor_name, b.age, b.description);
  touch_film(film_id);
  res.status(201).json({ character: get_character(Number(result.lastInsertRowid)) });
});

story_router.put("/characters/:id", can_edit, (req, res) => {
  const row = get_character(id_param(req.params.id));
  const b = parse_body(character_schema, req.body);
  check_character_name(row.film_id, b.name, row.id);
  db.prepare(
    `UPDATE characters SET name = ?, role_type = ?, actor_name = ?, age = ?, description = ?, updated_at = ${NOW} WHERE id = ?`
  ).run(b.name, b.role_type, b.actor_name, b.age, b.description, row.id);
  touch_film(row.film_id);
  res.json({ character: get_character(row.id) });
});

story_router.delete("/characters/:id", can_edit, (req, res) => {
  const row = get_character(id_param(req.params.id));
  db.prepare("DELETE FROM characters WHERE id = ?").run(row.id);
  touch_film(row.film_id);
  res.json({ ok: true });
});

story_router.post("/scenes/:id/characters", can_edit, (req, res) => {
  const scene = get_scene(id_param(req.params.id));
  const b = parse_body(link_schema, req.body);
  const character = get_character(b.character_id);
  if (character.film_id !== scene.film_id) {
    throw new AppError(400, "validation_error", "Check the highlighted fields and try again.", {
      character_id: "Pick a character from this film.",
    });
  }
  const clash = db.prepare("SELECT id FROM scene_characters WHERE scene_id = ? AND character_id = ?").get(scene.id, character.id);
  if (clash) throw conflict("This character is already in the scene.", { character_id: "This character is already in the scene." });
  const result = db
    .prepare("INSERT INTO scene_characters (scene_id, character_id, role_in_scene, notes) VALUES (?, ?, ?, ?)")
    .run(scene.id, character.id, b.role_in_scene, b.notes);
  touch_film(scene.film_id);
  res.status(201).json({ appearance: get_link(Number(result.lastInsertRowid)) });
});

story_router.put("/appearances/:id", can_edit, (req, res) => {
  const link = get_link(id_param(req.params.id));
  const b = parse_body(link_schema.omit({ character_id: true }), req.body);
  db.prepare("UPDATE scene_characters SET role_in_scene = ?, notes = ? WHERE id = ?").run(b.role_in_scene, b.notes, link.id);
  touch_film(link.film_id);
  res.json({ appearance: get_link(link.id) });
});

story_router.delete("/appearances/:id", can_edit, (req, res) => {
  const link = get_link(id_param(req.params.id));
  db.prepare("DELETE FROM scene_characters WHERE id = ?").run(link.id);
  touch_film(link.film_id);
  res.json({ ok: true });
});
