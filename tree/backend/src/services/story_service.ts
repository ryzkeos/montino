import { db } from "../db/connection.js";
import { StoryTree, TreeNode } from "../structures/story_tree.js";
import { not_found } from "../utils/errors.js";

interface FilmRow { id: number; title: string; genre: string; status: string; director_name: string; runtime_minutes: number | null }
interface ActRow { id: number; act_number: number; title: string; summary: string }
interface SettingRow { id: number; act_id: number; name: string; kind: string; address: string; time_period: string; description: string }
interface SceneRow {
  id: number; setting_id: number; scene_number: number; title: string; summary: string;
  time_of_day: string; duration_minutes: number | null; shoot_date: string; status: string;
}
interface ShotRow { id: number; scene_id: number; shot_number: number; shot_type: string; camera_movement: string; duration_seconds: number | null; description: string }
interface LinkRow {
  id: number; shot_id: number; character_id: number; action: string; notes: string;
  name: string; role_type: string; actor_name: string; age: number | null; description: string;
}
interface LineRow { id: number; shot_character_id: number; text: string; delivery: string }

export const get_film_or_404 = (film_id: number): FilmRow => {
  const film = db
    .prepare("SELECT id, title, genre, status, director_name, runtime_minutes FROM films WHERE id = ?")
    .get(film_id) as FilmRow | undefined;
  if (!film) throw not_found("Film");
  return film;
};

export const touch_film = (film_id: number): void => {
  db.prepare("UPDATE films SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?").run(film_id);
};

const words = (value: string): string => {
  const text = value.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const build_story_tree = (film_id: number) => {
  const film = get_film_or_404(film_id);
  const acts = db.prepare("SELECT * FROM acts WHERE film_id = ? ORDER BY act_number").all(film_id) as ActRow[];
  const settings = db.prepare("SELECT * FROM settings WHERE film_id = ? ORDER BY id").all(film_id) as SettingRow[];
  const scenes = db.prepare("SELECT * FROM scenes WHERE film_id = ? ORDER BY scene_number").all(film_id) as SceneRow[];
  const shots = db.prepare("SELECT * FROM shots WHERE film_id = ? ORDER BY shot_number").all(film_id) as ShotRow[];
  const links = db
    .prepare(
      `SELECT sc.id, sc.shot_id, sc.character_id, sc.action, sc.notes,
              c.name, c.role_type, c.actor_name, c.age, c.description
       FROM shot_characters sc
       JOIN characters c ON c.id = sc.character_id
       JOIN shots sh ON sh.id = sc.shot_id
       WHERE sh.film_id = ? ORDER BY sc.id`
    )
    .all(film_id) as LinkRow[];
  const lines = db
    .prepare(
      `SELECT l.id, l.shot_character_id, l.text, l.delivery
       FROM lines l
       JOIN shot_characters sc ON sc.id = l.shot_character_id
       JOIN shots sh ON sh.id = sc.shot_id
       WHERE sh.film_id = ? ORDER BY l.id`
    )
    .all(film_id) as LineRow[];

  const tree = new StoryTree({
    id: `film-${film.id}`, type: "film", ref_id: film.id, title: film.title,
    subtitle: film.genre, tag: film.status,
    fields: { director_name: film.director_name, runtime_minutes: film.runtime_minutes },
  });

  const act_nodes = new Map<number, TreeNode>();
  for (const act of acts) {
    act_nodes.set(
      act.id,
      tree.root.add_child(
        new TreeNode({
          id: `act-${act.id}`, type: "act", ref_id: act.id, title: `Act ${act.act_number}: ${act.title}`,
          subtitle: "", tag: `act_${act.act_number}`, fields: { act_number: act.act_number, summary: act.summary },
        })
      )
    );
  }

  const setting_nodes = new Map<number, TreeNode>();
  for (const setting of settings) {
    const parent = act_nodes.get(setting.act_id);
    if (!parent) continue;
    setting_nodes.set(
      setting.id,
      parent.add_child(
        new TreeNode({
          id: `setting-${setting.id}`, type: "setting", ref_id: setting.id, title: setting.name,
          subtitle: setting.time_period, tag: setting.kind,
          fields: { address: setting.address, description: setting.description, act_id: setting.act_id },
        })
      )
    );
  }

  const scene_nodes = new Map<number, TreeNode>();
  for (const scene of scenes) {
    const parent = setting_nodes.get(scene.setting_id);
    if (!parent) continue;
    scene_nodes.set(
      scene.id,
      parent.add_child(
        new TreeNode({
          id: `scene-${scene.id}`, type: "scene", ref_id: scene.id, title: `Scene ${scene.scene_number}: ${scene.title}`,
          subtitle: scene.time_of_day, tag: scene.status,
          fields: {
            scene_number: scene.scene_number, summary: scene.summary, time_of_day: scene.time_of_day,
            duration_minutes: scene.duration_minutes, shoot_date: scene.shoot_date, setting_id: scene.setting_id,
          },
        })
      )
    );
  }

  const shot_nodes = new Map<number, TreeNode>();
  for (const shot of shots) {
    const parent = scene_nodes.get(shot.scene_id);
    if (!parent) continue;
    shot_nodes.set(
      shot.id,
      parent.add_child(
        new TreeNode({
          id: `shot-${shot.id}`, type: "shot", ref_id: shot.id, title: `Shot ${shot.shot_number}: ${words(shot.shot_type)}`,
          subtitle: shot.camera_movement, tag: shot.shot_type,
          fields: {
            shot_number: shot.shot_number, shot_type: shot.shot_type, camera_movement: shot.camera_movement,
            duration_seconds: shot.duration_seconds, description: shot.description, scene_id: shot.scene_id,
          },
        })
      )
    );
  }

  const link_nodes = new Map<number, TreeNode>();
  for (const link of links) {
    const parent = shot_nodes.get(link.shot_id);
    if (!parent) continue;
    link_nodes.set(
      link.id,
      parent.add_child(
        new TreeNode({
          id: `character-${link.id}`, type: "character", ref_id: link.id, title: link.name,
          subtitle: link.action || link.actor_name, tag: link.role_type,
          fields: {
            character_id: link.character_id, shot_id: link.shot_id, action: link.action, notes: link.notes,
            actor_name: link.actor_name, age: link.age, description: link.description,
          },
        })
      )
    );
  }

  for (const line of lines) {
    const parent = link_nodes.get(line.shot_character_id);
    if (!parent) continue;
    parent.add_child(
      new TreeNode({
        id: `line-${line.id}`, type: "line", ref_id: line.id, title: line.text,
        subtitle: parent.data.title, tag: line.delivery,
        fields: { text: line.text, delivery: line.delivery, character_name: parent.data.title, appearance_id: line.shot_character_id },
      })
    );
  }

  const total = tree.count();
  return {
    tree: tree.to_json(),
    stats: { total_nodes: total, height: tree.height(), by_type: tree.count_by_type() },
    traversal: { depth_first: tree.depth_first(), breadth_first: tree.breadth_first() },
  };
};
