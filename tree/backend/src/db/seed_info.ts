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
  release_date?: string; characters: CharacterSpec[]; acts: ActSpec[];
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
  {
    title: "Last Train to Baler", genre: "Romance", director: "Carla Mendoza", language: "Filipino", runtime: 112, status: "released", release_date: "2025-06-14",
    logline: "Two strangers share a long train ride to the sea and a year of letters after it.",
    synopsis: "Nora misses her bus and takes the overnight train to Baler. Ben sits in the seat next to hers. By morning they have shared a meal, an argument and a promise to write.",
    characters: [
      { name: "Nora Villaflor", role: "lead", actor: "Gina Alcantara", age: 28, description: "A midwife who always arrives a minute late." },
      { name: "Ben Aguirre", role: "lead", actor: "Miguel Torres", age: 30, description: "A surf teacher who rides the train home every month." },
      { name: "Aling Pasing", role: "supporting", actor: "Lorna Dizon", age: 66, description: "A snack vendor who knows every passenger." },
    ],
    acts: [
      { number: 1, title: "The Platform", summary: "Nora misses her bus and meets Ben on the train.", settings: [
        { name: "Manila Station", kind: "exterior", place: "Tutuban", period: "Present day", description: "A busy platform at dusk with a waiting crowd.", scenes: [
          { number: 1, title: "Almost Late", summary: "Nora runs to catch the last train.", time: "dusk", minutes: 4, date: "2025-02-03", status: "edited", shots: [
            { number: 1, type: "wide", move: "tracking", seconds: 18, description: "Nora weaves through the crowd as the whistle blows.", cast: [{ name: "Nora Villaflor", action: "Runs with her bag held high.", lines: [{ text: "Wait! Please wait!", delivery: "shout" }] }] },
          ] },
        ] },
        { name: "Night Train Car", kind: "interior", place: "Northbound line", period: "Present day", description: "Wooden seats, yellow lights and a rocking floor.", scenes: [
          { number: 2, title: "Seat 14", summary: "Nora finds her seat taken by a stranger.", time: "night", minutes: 7, date: "2025-02-05", status: "edited", shots: [
            { number: 1, type: "medium", move: "static", seconds: 26, description: "Nora and Ben argue over the window seat.", cast: [
              { name: "Nora Villaflor", action: "Holds up her ticket.", lines: [{ text: "This says fourteen. That is my window.", delivery: "angry" }] },
              { name: "Ben Aguirre", action: "Checks his own ticket and laughs.", lines: [{ text: "Then we have the same fourteen.", delivery: "happy" }] },
            ] },
          ] },
        ] },
      ] },
      { number: 2, title: "The Shore", summary: "The train arrives and they decide to write.", settings: [
        { name: "Baler Shore", kind: "exterior", place: "Sabang Beach", period: "Present day", description: "A grey morning sea with slow waves.", scenes: [
          { number: 3, title: "First Wave", summary: "Ben teaches Nora to stand on a board.", time: "dawn", minutes: 8, date: "2025-02-09", status: "edited", shots: [
            { number: 1, type: "aerial", move: "pan", seconds: 30, description: "The shoreline from above with two small figures.", cast: [
              { name: "Ben Aguirre", action: "Holds the board steady.", lines: [{ text: "Do not look at the wave. Look at me.", delivery: "neutral" }] },
              { name: "Nora Villaflor", action: "Stands and falls laughing.", lines: [{ text: "I will write to you about this.", delivery: "happy" }] },
            ] },
          ] },
        ] },
      ] },
    ],
  },
  {
    title: "The Midnight Archive", genre: "Mystery", director: "Paolo Dizon", language: "English", runtime: 101, status: "post_production",
    logline: "A night librarian finds a file that describes tomorrow's crime.",
    synopsis: "Iris works the last shift at a city archive. A sealed folder holds a report dated one day ahead. She has until closing to decide who to tell.",
    characters: [
      { name: "Iris Valdez", role: "lead", actor: "Tess Domingo", age: 35, description: "A careful librarian who trusts paper more than people." },
      { name: "Det. Cruz", role: "supporting", actor: "Ramon Lim", age: 48, description: "A detective who does not believe her." },
      { name: "Mr. Ocampo", role: "minor", actor: "Edgar Ramos", age: 70, description: "The archive's night guard." },
    ],
    acts: [
      { number: 1, title: "The Folder", summary: "Iris finds the report.", settings: [
        { name: "Reading Room", kind: "interior", place: "City Archive", period: "Present day", description: "Long tables and green lamps under a high ceiling.", scenes: [
          { number: 1, title: "Dated Tomorrow", summary: "Iris opens a folder that should be empty.", time: "night", minutes: 6, date: "2026-09-02", status: "edited", shots: [
            { number: 1, type: "close_up", move: "static", seconds: 16, description: "Iris reads the date on the first page.", cast: [{ name: "Iris Valdez", action: "Turns the page slowly.", lines: [{ text: "This cannot be right. It has not happened yet.", delivery: "fearful" }] }] },
            { number: 2, type: "medium", move: "dolly", seconds: 20, description: "Mr. Ocampo walks in with a flashlight.", cast: [{ name: "Mr. Ocampo", action: "Stops at the door.", lines: [{ text: "Miss Iris, who are you talking to?", delivery: "neutral" }] }] },
          ] },
        ] },
      ] },
      { number: 2, title: "The Warning", summary: "Iris tries to stop what the report describes.", settings: [
        { name: "Police Station", kind: "interior", place: "Precinct 3", period: "Present day", description: "A quiet desk room before dawn.", scenes: [
          { number: 2, title: "Nobody Listens", summary: "The detective reads the pages and shrugs.", time: "dawn", minutes: 9, date: "2026-09-04", status: "shot", shots: [
            { number: 1, type: "over_shoulder", move: "static", seconds: 24, description: "Over the detective's shoulder as Iris pleads.", cast: [
              { name: "Iris Valdez", action: "Pushes the folder across the desk.", lines: [{ text: "Read the last page. It has your name.", delivery: "whisper" }] },
              { name: "Det. Cruz", action: "Leans back and sighs.", lines: [{ text: "Go home and sleep, Miss Valdez.", delivery: "neutral" }] },
            ] },
          ] },
        ] },
      ] },
    ],
  },
  {
    title: "Barrio Beats", genre: "Comedy", director: "Joy Fernandez", language: "Filipino", runtime: 98, status: "released", release_date: "2024-12-20",
    logline: "A karaoke rivalry between two streets turns into one big town concert.",
    synopsis: "Two neighboring streets fight over who sings best at the fiesta. A power cut forces them to share one microphone and one stage.",
    characters: [
      { name: "Tonyo Lacson", role: "lead", actor: "Bong Salazar", age: 41, description: "A tricycle driver who sings in every wedding." },
      { name: "Mayet Ong", role: "lead", actor: "Rowena Chua", age: 39, description: "A bakery owner with the loudest voice in the barrio." },
      { name: "Kap. Nilo", role: "supporting", actor: "Dindo Pascual", age: 58, description: "The barangay captain who only wants peace." },
    ],
    acts: [
      { number: 1, title: "The Rivalry", summary: "Two streets start a singing feud.", settings: [
        { name: "Karaoke Corner", kind: "exterior", place: "Calle Uno", period: "Fiesta week", description: "A plastic table, a screen and a long extension cord.", scenes: [
          { number: 1, title: "Too Loud", summary: "Mayet complains about the late night singing.", time: "night", minutes: 5, date: "2024-08-12", status: "edited", shots: [
            { number: 1, type: "medium", move: "handheld", seconds: 18, description: "Mayet storms up to the karaoke table.", cast: [
              { name: "Mayet Ong", action: "Slaps her slippers on the table.", lines: [{ text: "Tonyo, even the roosters want to sleep!", delivery: "angry" }] },
              { name: "Tonyo Lacson", action: "Keeps singing into the mic.", lines: [{ text: "Then they can join the chorus.", delivery: "happy" }] },
            ] },
          ] },
        ] },
      ] },
      { number: 2, title: "The Blackout", summary: "A power cut ends the feud.", settings: [
        { name: "Fiesta Stage", kind: "exterior", place: "Barangay Plaza", period: "Fiesta night", description: "A wooden stage with colored bulbs and bunting.", scenes: [
          { number: 2, title: "One Microphone", summary: "The lights fail and the two rivals share a single battery mic.", time: "night", minutes: 10, date: "2024-08-16", status: "edited", shots: [
            { number: 1, type: "wide", move: "pan", seconds: 28, description: "The plaza goes dark and phone lights rise.", cast: [
              { name: "Kap. Nilo", action: "Climbs the stage with a flashlight.", lines: [{ text: "Please, no more fighting. Just sing together.", delivery: "shout" }] },
              { name: "Mayet Ong", action: "Hands over the microphone.", lines: [{ text: "You start. I will do the high part.", delivery: "happy" }] },
            ] },
          ] },
        ] },
      ] },
    ],
  },
  {
    title: "Paper Boats", genre: "Animation", director: "Ria Bautista", language: "English", runtime: 84, status: "draft",
    logline: "A girl follows her paper boat down a flooded street to find where the water goes.",
    synopsis: "After a storm, Lani folds a boat and sets it on the street river. Each corner shows a new neighbor and a new way the town is changing.",
    characters: [
      { name: "Lani", role: "lead", actor: "", age: 9, description: "A curious girl with a yellow raincoat." },
      { name: "Mang Berto", role: "supporting", actor: "", age: 60, description: "A fisherman who mends nets on his porch." },
    ],
    acts: [
      { number: 1, title: "The Launch", summary: "Lani sends her boat into the flood.", settings: [
        { name: "Flooded Street", kind: "exterior", place: "Riverside lane", period: "After the storm", description: "Knee deep water, floating leaves and grey clouds.", scenes: [
          { number: 1, title: "Little Boat", summary: "Lani folds a boat from her school notes.", time: "day", minutes: 3, date: "", status: "planned", shots: [
            { number: 1, type: "close_up", move: "static", seconds: 12, description: "Small hands fold the last crease.", cast: [{ name: "Lani", action: "Sets the boat on the water.", lines: [{ text: "Go on. Show me where it all goes.", delivery: "whisper" }] }] },
          ] },
        ] },
      ] },
      { number: 2, title: "The Corner", summary: "The boat meets the fisherman.", settings: [
        { name: "Berto's Porch", kind: "mixed", place: "End of the lane", period: "After the storm", description: "A wooden porch with nets and a rusty radio.", scenes: [
          { number: 2, title: "Net and Boat", summary: "Mang Berto catches the boat in his net.", time: "dusk", minutes: 5, date: "", status: "planned", shots: [
            { number: 1, type: "medium", move: "static", seconds: 20, description: "The boat tangles in the net as Berto looks down.", cast: [
              { name: "Mang Berto", action: "Lifts the boat carefully.", lines: [{ text: "Someone sent you a long way, little one.", delivery: "happy" }] },
              { name: "Lani", action: "Runs up out of breath.", lines: [{ text: "That is mine! Please do not tear it.", delivery: "fearful" }] },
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
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(spec.title, spec.genre, spec.logline, spec.synopsis, spec.director, spec.language, spec.runtime, spec.release_date ?? "", spec.status, admin_id).lastInsertRowid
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
