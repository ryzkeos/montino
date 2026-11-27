import { db } from "./connection.js";
import { bootstrap_database } from "./bootstrap.js";

bootstrap_database();

interface CastSpec { name: string; role_in_scene: string; notes?: string }
interface SceneSpec { number: number; title: string; summary: string; time: string; minutes: number; date: string; status: string; cast: CastSpec[] }
interface SettingSpec { name: string; kind: string; place: string; period: string; description: string; scenes: SceneSpec[] }
interface CharacterSpec { name: string; role: string; actor: string; age: number; description: string }
interface FilmSpec {
  title: string; genre: string; logline: string; synopsis: string; director: string; language: string; runtime: number; status: string;
  characters: CharacterSpec[]; settings: SettingSpec[];
}

const FILMS: FilmSpec[] = [
  {
    title: "The Last Lighthouse", genre: "Drama", director: "Elena Cruz", language: "English", runtime: 108, status: "pre_production",
    logline: "A keeper's daughter returns home to save the lighthouse from closing.",
    synopsis: "Mara comes back to her island town after ten years. She finds the lighthouse set to close and her father silent about why. Old friends and old secrets decide if the light stays on.",
    characters: [
      { name: "Mara Santos", role: "lead", actor: "Liza Ramos", age: 32, description: "A marine engineer who left home and still feels guilty." },
      { name: "Elias Dela Cruz", role: "supporting", actor: "Paolo Reyes", age: 34, description: "A fisherman and Mara's childhood friend." },
      { name: "Tomas Santos", role: "lead", actor: "Ricardo Alonzo", age: 63, description: "The lighthouse keeper and Mara's father." },
    ],
    settings: [
      { name: "Harbor Town", kind: "exterior", place: "Barrio Dalampasigan", period: "Present day", description: "A small fishing harbor with a market, boats, and a ferry pier.", scenes: [
        { number: 1, title: "Ferry Arrival", summary: "Mara steps off the ferry and sees the town again.", time: "dawn", minutes: 4, date: "2026-12-10", status: "planned", cast: [{ name: "Mara Santos", role_in_scene: "Returning daughter", notes: "No dialogue. Long close shot on her face." }] },
        { number: 2, title: "Market Reunion", summary: "Mara meets her old friend Elias at the fish market.", time: "day", minutes: 6, date: "2026-12-10", status: "planned", cast: [{ name: "Mara Santos", role_in_scene: "Old friend" }, { name: "Elias Dela Cruz", role_in_scene: "Fish seller", notes: "Greets Mara with a joke." }] },
      ] },
      { name: "Lighthouse Tower", kind: "interior", place: "Punta Bato Island", period: "Present day", description: "A narrow stone tower with a spiral stair and a lamp room at the top.", scenes: [
        { number: 3, title: "The Lamp Room", summary: "Father and daughter face each other beside the cold lamp.", time: "night", minutes: 9, date: "2026-12-12", status: "planned", cast: [{ name: "Mara Santos", role_in_scene: "Daughter" }, { name: "Tomas Santos", role_in_scene: "Keeper", notes: "Reveals why the light must close." }] },
      ] },
    ],
  },
  {
    title: "Dust and Neon", genre: "Thriller", director: "Marco Villanueva", language: "Filipino", runtime: 96, status: "shooting",
    logline: "A night courier has until sunrise to deliver a package that someone will kill for.",
    synopsis: "Rico takes one last delivery across the city. The package links a corrupt official to a missing witness. Each stop on his route brings a new danger and a new choice.",
    characters: [
      { name: "Rico Bautista", role: "lead", actor: "Jun Mercado", age: 29, description: "A night courier with debts and a short temper." },
      { name: "Lia Navarro", role: "lead", actor: "Ana Soriano", age: 27, description: "A journalist who needs the package." },
      { name: "Chief Ramos", role: "supporting", actor: "Dante Lopez", age: 55, description: "A police chief hiding something." },
      { name: "Boy Tindero", role: "minor", actor: "Kiko Santos", age: 15, description: "A street vendor who sees everything." },
    ],
    settings: [
      { name: "Night Market", kind: "exterior", place: "Divisoria District", period: "Present day", description: "Crowded stalls under neon signs and string lights.", scenes: [
        { number: 1, title: "The Handoff", summary: "Rico receives the package from a nervous stranger.", time: "night", minutes: 5, date: "2026-12-02", status: "shot", cast: [{ name: "Rico Bautista", role_in_scene: "Courier" }, { name: "Boy Tindero", role_in_scene: "Witness" }] },
        { number: 2, title: "Wrong Turn", summary: "Rico is followed through the stalls and loses the crowd.", time: "night", minutes: 7, date: "2026-12-03", status: "shot", cast: [{ name: "Rico Bautista", role_in_scene: "Hunted" }] },
      ] },
      { name: "Rooftop Garden", kind: "exterior", place: "Quezon Avenue", period: "Present day", description: "A quiet rooftop above a shuttered clinic.", scenes: [
        { number: 3, title: "The Offer", summary: "Lia asks Rico to give her the package and trust her.", time: "dusk", minutes: 6, date: "2026-12-05", status: "planned", cast: [{ name: "Rico Bautista", role_in_scene: "Doubtful" }, { name: "Lia Navarro", role_in_scene: "Reporter" }] },
      ] },
      { name: "Precinct Office", kind: "interior", place: "Station 7", period: "Present day", description: "A tired office with flickering lights and stacked files.", scenes: [
        { number: 4, title: "The Chief's Warning", summary: "Chief Ramos tells Rico to forget the package.", time: "day", minutes: 8, date: "2026-12-08", status: "planned", cast: [{ name: "Chief Ramos", role_in_scene: "Threat" }, { name: "Rico Bautista", role_in_scene: "Cornered" }] },
      ] },
    ],
  },
  {
    title: "Summer of Wings", genre: "Family", director: "Grace Aquino", language: "English", runtime: 92, status: "draft",
    logline: "Two cousins build a kite to win the town festival and mend their families.",
    synopsis: "Nina and Jomar spend a summer at their grandmother's farm. A kite contest gives them a goal. Building it teaches them to share, forgive, and listen.",
    characters: [
      { name: "Nina Reyes", role: "lead", actor: "Bea Castillo", age: 12, description: "A curious girl who loves to design things." },
      { name: "Jomar Reyes", role: "lead", actor: "Luis Tan", age: 13, description: "Her cousin, careful and shy." },
      { name: "Lola Ising", role: "supporting", actor: "Remedios Garcia", age: 74, description: "Their grandmother and the farm's heart." },
    ],
    settings: [
      { name: "Grandmother's Farm", kind: "mixed", place: "Tarlac Province", period: "Summer", description: "A wide yard, a mango tree, and a wooden porch.", scenes: [
        { number: 1, title: "Arrival", summary: "The cousins meet again and argue over the spare room.", time: "day", minutes: 5, date: "", status: "planned", cast: [{ name: "Nina Reyes", role_in_scene: "Eager cousin" }, { name: "Jomar Reyes", role_in_scene: "Shy cousin" }, { name: "Lola Ising", role_in_scene: "Host" }] },
        { number: 2, title: "The Kite Plan", summary: "Lola shows them her old kite book and the contest poster.", time: "dusk", minutes: 6, date: "", status: "planned", cast: [{ name: "Lola Ising", role_in_scene: "Guide" }, { name: "Nina Reyes", role_in_scene: "Designer" }] },
      ] },
      { name: "Rice Field", kind: "exterior", place: "Behind the farm", period: "Summer", description: "Open fields with steady wind.", scenes: [
        { number: 3, title: "First Flight", summary: "The first kite fails, and the cousins blame each other.", time: "day", minutes: 7, date: "", status: "planned", cast: [{ name: "Nina Reyes", role_in_scene: "Frustrated" }, { name: "Jomar Reyes", role_in_scene: "Hurt" }] },
      ] },
      { name: "Town Plaza", kind: "exterior", place: "Poblacion", period: "Festival day", description: "A plaza full of banners and kites.", scenes: [
        { number: 4, title: "The Festival", summary: "Their kite rises and the families cheer together.", time: "day", minutes: 8, date: "", status: "planned", cast: [{ name: "Nina Reyes", role_in_scene: "Flyer" }, { name: "Jomar Reyes", role_in_scene: "Flyer" }, { name: "Lola Ising", role_in_scene: "Proud grandmother" }] },
      ] },
    ],
  },
];

const admin = db.prepare("SELECT id FROM users WHERE role = 'admin' ORDER BY id LIMIT 1").get() as { id: number } | undefined;

const insert_film = db.transaction((spec: FilmSpec) => {
  const film_id = Number(
    db
      .prepare(
        `INSERT INTO films (title, genre, logline, synopsis, director_name, language, runtime_minutes, release_date, status, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, '', ?, ?)`
      )
      .run(spec.title, spec.genre, spec.logline, spec.synopsis, spec.director, spec.language, spec.runtime, spec.status, admin?.id ?? null).lastInsertRowid
  );
  const character_ids = new Map<string, number>();
  for (const c of spec.characters) {
    const id = Number(
      db.prepare("INSERT INTO characters (film_id, name, role_type, actor_name, age, description) VALUES (?, ?, ?, ?, ?, ?)").run(film_id, c.name, c.role, c.actor, c.age, c.description).lastInsertRowid
    );
    character_ids.set(c.name, id);
  }
  let nodes = 1;
  for (const s of spec.settings) {
    const setting_id = Number(
      db.prepare("INSERT INTO settings (film_id, name, kind, address, time_period, description) VALUES (?, ?, ?, ?, ?, ?)").run(film_id, s.name, s.kind, s.place, s.period, s.description).lastInsertRowid
    );
    nodes += 1;
    for (const sc of s.scenes) {
      const scene_id = Number(
        db
          .prepare("INSERT INTO scenes (film_id, setting_id, scene_number, title, summary, time_of_day, duration_minutes, shoot_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
          .run(film_id, setting_id, sc.number, sc.title, sc.summary, sc.time, sc.minutes, sc.date, sc.status).lastInsertRowid
      );
      nodes += 1;
      for (const member of sc.cast) {
        db.prepare("INSERT INTO scene_characters (scene_id, character_id, role_in_scene, notes) VALUES (?, ?, ?, ?)").run(scene_id, character_ids.get(member.name), member.role_in_scene, member.notes ?? "");
        nodes += 1;
      }
    }
  }
  return nodes;
});

for (const spec of FILMS) {
  const exists = db.prepare("SELECT id FROM films WHERE title = ?").get(spec.title);
  if (exists) {
    console.log(`${spec.title}: already exists, skipped.`);
    continue;
  }
  console.log(`${spec.title}: created with ${insert_film(spec)} nodes.`);
}
