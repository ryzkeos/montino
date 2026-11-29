import { hash_password } from "../utils/security.js";
import { db } from "./connection.js";
import { seed_admin } from "./seed_admin.js";

const DEMO_PASSWORD = "demo777";

const DEMO_USERS = [
  { name: "Maria Santos", email: "writer@local.com", role: "writer" },
  { name: "Joel Reyes", email: "viewer@local.com", role: "viewer" },
];

interface LineSpec { text: string; delivery?: string }
interface CastSpec { name: string; action: string; notes?: string; lines?: LineSpec[] }
interface ShotSpec { number: number; type: string; move: string; seconds: number; description: string; cast: CastSpec[] }
interface SceneSpec { number: number; title: string; summary: string; time: string; minutes: number; date: string; status: string; shots: ShotSpec[] }
interface SettingSpec { name: string; kind: string; place: string; period: string; description: string; scenes: SceneSpec[] }
interface ActSpec { number: number; title: string; summary: string; settings: SettingSpec[] }
interface CharacterSpec { name: string; role: string; actor: string; age: number; description: string }
interface FilmSpec {
  title: string; genre: string; logline: string; synopsis: string; director: string; language: string; runtime: number; status: string;
  characters: CharacterSpec[]; acts: ActSpec[];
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
    acts: [
      { number: 1, title: "The Return", summary: "Mara comes home and learns the lighthouse will close.", settings: [
        { name: "Harbor Town", kind: "exterior", place: "Barrio Dalampasigan", period: "Present day", description: "A small fishing harbor with a market, boats, and a ferry pier.", scenes: [
          { number: 1, title: "Ferry Arrival", summary: "Mara steps off the ferry and sees the town again.", time: "dawn", minutes: 4, date: "2026-12-10", status: "planned", shots: [
            { number: 1, type: "wide", move: "static", seconds: 12, description: "The ferry docks in pale morning light.", cast: [{ name: "Mara Santos", action: "Walks down the ramp with one bag." }] },
            { number: 2, type: "close_up", move: "static", seconds: 8, description: "Mara looks up at the far lighthouse.", cast: [{ name: "Mara Santos", action: "Stops and stares.", lines: [{ text: "It is still standing.", delivery: "whisper" }] }] },
          ] },
          { number: 2, title: "Market Reunion", summary: "Mara meets her old friend Elias at the fish market.", time: "day", minutes: 6, date: "2026-12-10", status: "planned", shots: [
            { number: 1, type: "medium", move: "handheld", seconds: 20, description: "Mara walks between the stalls and hears her name.", cast: [
              { name: "Elias Dela Cruz", action: "Waves a fish over his head.", lines: [{ text: "Mara Santos! Did the city finally throw you out?", delivery: "happy" }] },
              { name: "Mara Santos", action: "Laughs for the first time.", lines: [{ text: "Hello, Elias. You still sell the same fish.", delivery: "happy" }] },
            ] },
          ] },
        ] },
      ] },
      { number: 2, title: "The Secret", summary: "Father and daughter face why the light must close.", settings: [
        { name: "Lighthouse Tower", kind: "interior", place: "Punta Bato Island", period: "Present day", description: "A narrow stone tower with a spiral stair and a lamp room at the top.", scenes: [
          { number: 3, title: "The Lamp Room", summary: "Father and daughter face each other beside the cold lamp.", time: "night", minutes: 9, date: "2026-12-12", status: "planned", shots: [
            { number: 1, type: "over_shoulder", move: "dolly", seconds: 30, description: "Mara confronts her father over his shoulder.", cast: [
              { name: "Mara Santos", action: "Climbs the last step.", lines: [{ text: "Why did you not tell me they were closing it?", delivery: "angry" }] },
              { name: "Tomas Santos", action: "Does not turn around.", lines: [{ text: "Because you would have come back.", delivery: "sad" }] },
            ] },
          ] },
        ] },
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
    acts: [
      { number: 1, title: "The Package", summary: "Rico takes the delivery and is chased.", settings: [
        { name: "Night Market", kind: "exterior", place: "Divisoria District", period: "Present day", description: "Crowded stalls under neon signs and string lights.", scenes: [
          { number: 1, title: "The Handoff", summary: "Rico receives the package from a nervous stranger.", time: "night", minutes: 5, date: "2026-12-02", status: "shot", shots: [
            { number: 1, type: "medium", move: "static", seconds: 15, description: "A stranger presses a taped box into Rico's hands.", cast: [
              { name: "Rico Bautista", action: "Checks the address and frowns.", lines: [{ text: "This is not on my route.", delivery: "neutral" }] },
              { name: "Boy Tindero", action: "Watches from behind a fruit stall.", lines: [{ text: "Kuya, do not open it.", delivery: "whisper" }] },
            ] },
          ] },
          { number: 2, title: "Wrong Turn", summary: "Rico is followed through the stalls and loses the crowd.", time: "night", minutes: 7, date: "2026-12-03", status: "shot", shots: [
            { number: 1, type: "wide", move: "tracking", seconds: 25, description: "Rico weaves through the crowd while two men close in.", cast: [{ name: "Rico Bautista", action: "Runs and drops his helmet.", lines: [{ text: "Move! Please, move!", delivery: "shout" }] }] },
          ] },
        ] },
      ] },
      { number: 2, title: "The Turn", summary: "Rico must choose who to trust.", settings: [
        { name: "Rooftop Garden", kind: "exterior", place: "Quezon Avenue", period: "Present day", description: "A quiet rooftop above a shuttered clinic.", scenes: [
          { number: 3, title: "The Offer", summary: "Lia asks Rico to give her the package and trust her.", time: "dusk", minutes: 6, date: "2026-12-05", status: "planned", shots: [
            { number: 1, type: "close_up", move: "static", seconds: 18, description: "Lia's face in the last orange light.", cast: [
              { name: "Lia Navarro", action: "Holds out her hand.", lines: [{ text: "Give it to me, and I will keep you out of it.", delivery: "neutral" }] },
              { name: "Rico Bautista", action: "Steps back.", lines: [{ text: "Everyone says that.", delivery: "angry" }] },
            ] },
          ] },
        ] },
        { name: "Precinct Office", kind: "interior", place: "Station 7", period: "Present day", description: "A tired office with flickering lights and stacked files.", scenes: [
          { number: 4, title: "The Chief's Warning", summary: "Chief Ramos tells Rico to forget the package.", time: "day", minutes: 8, date: "2026-12-08", status: "planned", shots: [
            { number: 1, type: "over_shoulder", move: "pan", seconds: 22, description: "The chief leans over his desk toward Rico.", cast: [
              { name: "Chief Ramos", action: "Closes the blinds slowly.", lines: [{ text: "Some boxes stay closed, son.", delivery: "whisper" }] },
              { name: "Rico Bautista", action: "Grips the strap of his bag.", lines: [{ text: "And if I already know what is inside?", delivery: "fearful" }] },
            ] },
          ] },
        ] },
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
    acts: [
      { number: 1, title: "The Plan", summary: "The cousins meet and decide to build a kite.", settings: [
        { name: "Grandmother's Farm", kind: "mixed", place: "Tarlac Province", period: "Summer", description: "A wide yard, a mango tree, and a wooden porch.", scenes: [
          { number: 1, title: "Arrival", summary: "The cousins meet again and argue over the spare room.", time: "day", minutes: 5, date: "", status: "planned", shots: [
            { number: 1, type: "medium", move: "static", seconds: 15, description: "Two bags land on the porch at the same time.", cast: [
              { name: "Nina Reyes", action: "Drops her bag first.", lines: [{ text: "I am taking the room with the window.", delivery: "happy" }] },
              { name: "Jomar Reyes", action: "Folds his arms.", lines: [{ text: "That is my room every summer.", delivery: "sad" }] },
            ] },
          ] },
          { number: 2, title: "The Kite Plan", summary: "Lola shows them her old kite book and the contest poster.", time: "dusk", minutes: 6, date: "", status: "planned", shots: [
            { number: 1, type: "close_up", move: "static", seconds: 14, description: "Lola's hands turn a worn page of kite drawings.", cast: [
              { name: "Lola Ising", action: "Opens the old book.", lines: [{ text: "A kite is easy. Wanting to fly it together is the hard part.", delivery: "neutral" }] },
            ] },
          ] },
        ] },
      ] },
      { number: 2, title: "The Fall", summary: "The first kite fails and the cousins fight.", settings: [
        { name: "Rice Field", kind: "exterior", place: "Behind the farm", period: "Summer", description: "Open fields with steady wind.", scenes: [
          { number: 3, title: "First Flight", summary: "The first kite fails, and the cousins blame each other.", time: "day", minutes: 7, date: "", status: "planned", shots: [
            { number: 1, type: "wide", move: "tracking", seconds: 24, description: "The kite lifts, spins, and crashes in the field.", cast: [
              { name: "Nina Reyes", action: "Throws down the string.", lines: [{ text: "You held it wrong!", delivery: "angry" }] },
              { name: "Jomar Reyes", action: "Walks away slowly.", lines: [{ text: "You never listen to anyone.", delivery: "sad" }] },
            ] },
          ] },
        ] },
      ] },
      { number: 3, title: "The Flight", summary: "They repair the kite and fly it at the festival.", settings: [
        { name: "Town Plaza", kind: "exterior", place: "Poblacion", period: "Festival day", description: "A plaza full of banners and kites.", scenes: [
          { number: 4, title: "The Festival", summary: "Their kite rises and the families cheer together.", time: "day", minutes: 8, date: "", status: "planned", shots: [
            { number: 1, type: "aerial", move: "pan", seconds: 28, description: "The plaza from above as one kite rises over the rest.", cast: [
              { name: "Nina Reyes", action: "Lets out the string.", lines: [{ text: "Now, Jomar! Pull!", delivery: "shout" }] },
              { name: "Jomar Reyes", action: "Pulls and smiles.", lines: [{ text: "I have got it. We have got it.", delivery: "happy" }] },
            ] },
          ] },
        ] },
      ] },
    ],
  },
];

const insert_film = db.transaction((spec: FilmSpec, admin_id: number) => {
  const film_id = Number(
    db
      .prepare(
        `INSERT INTO films (title, genre, logline, synopsis, director_name, language, runtime_minutes, release_date, status, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, '', ?, ?)`
      )
      .run(spec.title, spec.genre, spec.logline, spec.synopsis, spec.director, spec.language, spec.runtime, spec.status, admin_id).lastInsertRowid
  );
  const character_ids = new Map<string, number>();
  for (const c of spec.characters) {
    const id = Number(
      db.prepare("INSERT INTO characters (film_id, name, role_type, actor_name, age, description) VALUES (?, ?, ?, ?, ?, ?)").run(film_id, c.name, c.role, c.actor, c.age, c.description).lastInsertRowid
    );
    character_ids.set(c.name, id);
  }
  let nodes = 1;
  for (const act of spec.acts) {
    const act_id = Number(db.prepare("INSERT INTO acts (film_id, act_number, title, summary) VALUES (?, ?, ?, ?)").run(film_id, act.number, act.title, act.summary).lastInsertRowid);
    nodes += 1;
    for (const s of act.settings) {
      const setting_id = Number(
        db.prepare("INSERT INTO settings (film_id, act_id, name, kind, address, time_period, description) VALUES (?, ?, ?, ?, ?, ?, ?)").run(film_id, act_id, s.name, s.kind, s.place, s.period, s.description).lastInsertRowid
      );
      nodes += 1;
      for (const sc of s.scenes) {
        const scene_id = Number(
          db
            .prepare("INSERT INTO scenes (film_id, setting_id, scene_number, title, summary, time_of_day, duration_minutes, shoot_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
            .run(film_id, setting_id, sc.number, sc.title, sc.summary, sc.time, sc.minutes, sc.date, sc.status).lastInsertRowid
        );
        nodes += 1;
        for (const shot of sc.shots) {
          const shot_id = Number(
            db
              .prepare("INSERT INTO shots (film_id, scene_id, shot_number, shot_type, camera_movement, duration_seconds, description) VALUES (?, ?, ?, ?, ?, ?, ?)")
              .run(film_id, scene_id, shot.number, shot.type, shot.move, shot.seconds, shot.description).lastInsertRowid
          );
          nodes += 1;
          for (const member of shot.cast) {
            const link_id = Number(
              db.prepare("INSERT INTO shot_characters (shot_id, character_id, action, notes) VALUES (?, ?, ?, ?)").run(shot_id, character_ids.get(member.name), member.action, member.notes ?? "").lastInsertRowid
            );
            nodes += 1;
            for (const line of member.lines ?? []) {
              db.prepare("INSERT INTO lines (shot_character_id, text, delivery) VALUES (?, ?, ?)").run(link_id, line.text, line.delivery ?? "neutral");
              nodes += 1;
            }
          }
        }
      }
    }
  }
  return nodes;
});

export const seed_info = (): void => {
  const admin = seed_admin();

  let users_added = 0;
  for (const demo of DEMO_USERS) {
    if (db.prepare("SELECT id FROM users WHERE email = ?").get(demo.email)) continue;
    db.prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)").run(demo.name, demo.email, hash_password(DEMO_PASSWORD), demo.role);
    users_added += 1;
  }

  let films_added = 0;
  for (const spec of FILMS) {
    if (db.prepare("SELECT id FROM films WHERE title = ?").get(spec.title)) {
      console.log(`${spec.title}: already exists, skipped.`);
      continue;
    }
    console.log(`${spec.title}: created with ${insert_film(spec, admin.id)} nodes.`);
    films_added += 1;
  }

  console.log(`demo data added: ${films_added} films and ${users_added} users.`);
  console.log(`writer login: writer@local.com with password ${DEMO_PASSWORD}`);
  console.log(`viewer login: viewer@local.com with password ${DEMO_PASSWORD}`);
  console.log(`admin login: ${admin.email} with password ${admin.password}`);
};
