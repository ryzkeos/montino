import { db } from "./connection.js";
import { bootstrap_database } from "./bootstrap.js";

bootstrap_database();

const existing = db.prepare("SELECT COUNT(*) AS total FROM films").get() as { total: number };
if (existing.total > 0) {
  console.log("films already exist, seed skipped.");
  process.exit(0);
}

const admin = db.prepare("SELECT id FROM users WHERE role = 'admin' ORDER BY id LIMIT 1").get() as { id: number } | undefined;

const run = db.transaction(() => {
  const film_id = Number(
    db
      .prepare(
        `INSERT INTO films (title, genre, logline, synopsis, director_name, language, runtime_minutes, release_date, status, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        "The Last Lighthouse", "Drama",
        "A keeper's daughter returns home to save the lighthouse from closing.",
        "Mara comes back to her island town after ten years. She finds the lighthouse set to close and her father silent about why. Old friends and old secrets decide if the light stays on.",
        "Elena Cruz", "English", 108, "", "pre_production", admin?.id ?? null
      ).lastInsertRowid
  );

  const add_setting = db.prepare("INSERT INTO settings (film_id, name, kind, address, time_period, description) VALUES (?, ?, ?, ?, ?, ?)");
  const tower = Number(add_setting.run(film_id, "Lighthouse Tower", "interior", "Punta Bato Island", "Present day", "A narrow stone tower with a spiral stair and a lamp room at the top.").lastInsertRowid);
  const harbor = Number(add_setting.run(film_id, "Harbor Town", "exterior", "Barrio Dalampasigan", "Present day", "A small fishing harbor with a market, boats, and a ferry pier.").lastInsertRowid);

  const add_scene = db.prepare(
    "INSERT INTO scenes (film_id, setting_id, scene_number, title, summary, time_of_day, duration_minutes, shoot_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );
  const scene_1 = Number(add_scene.run(film_id, harbor, 1, "Ferry Arrival", "Mara steps off the ferry and sees the town again.", "dawn", 4, "2026-12-10", "planned").lastInsertRowid);
  const scene_2 = Number(add_scene.run(film_id, harbor, 2, "Market Reunion", "Mara meets her old friend Elias at the fish market.", "day", 6, "2026-12-10", "planned").lastInsertRowid);
  const scene_3 = Number(add_scene.run(film_id, tower, 3, "The Lamp Room", "Father and daughter face each other beside the cold lamp.", "night", 9, "2026-12-12", "planned").lastInsertRowid);

  const add_character = db.prepare("INSERT INTO characters (film_id, name, role_type, actor_name, age, description) VALUES (?, ?, ?, ?, ?, ?)");
  const mara = Number(add_character.run(film_id, "Mara Santos", "lead", "Liza Ramos", 32, "A marine engineer who left home and still feels guilty.").lastInsertRowid);
  const elias = Number(add_character.run(film_id, "Elias Dela Cruz", "supporting", "Paolo Reyes", 34, "A fisherman and Mara's childhood friend.").lastInsertRowid);
  const tomas = Number(add_character.run(film_id, "Tomas Santos", "lead", "Ricardo Alonzo", 63, "The lighthouse keeper and Mara's father.").lastInsertRowid);

  const link = db.prepare("INSERT INTO scene_characters (scene_id, character_id, role_in_scene, notes) VALUES (?, ?, ?, ?)");
  link.run(scene_1, mara, "Returning daughter", "No dialogue. Long close shot on her face.");
  link.run(scene_2, mara, "Old friend", "");
  link.run(scene_2, elias, "Fish seller", "Greets Mara with a joke.");
  link.run(scene_3, mara, "Daughter", "");
  link.run(scene_3, tomas, "Keeper", "Reveals why the light must close.");
});

run();
console.log("demo film created: The Last Lighthouse (11 nodes).");
