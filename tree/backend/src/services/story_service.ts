import { db } from "../db/connection.js";
import { MIN_TREE_NODES } from "../config/env.js";
import { StoryTree, TreeNode } from "../structures/story_tree.js";
import { not_found } from "../utils/errors.js";

interface FilmRow { id: number; title: string; genre: string; status: string; director_name: string; runtime_minutes: number | null }
interface SettingRow { id: number; name: string; kind: string; address: string; time_period: string; description: string }
interface SceneRow {
  id: number; setting_id: number; scene_number: number; title: string; summary: string;
  time_of_day: string; duration_minutes: number | null; shoot_date: string; status: string;
}
interface LinkRow {
  id: number; scene_id: number; character_id: number; role_in_scene: string; notes: string;
  name: string; role_type: string; actor_name: string; age: number | null; description: string;
}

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

export const build_story_tree = (film_id: number) => {
  const film = get_film_or_404(film_id);
  const settings = db.prepare("SELECT * FROM settings WHERE film_id = ? ORDER BY id").all(film_id) as SettingRow[];
  const scenes = db.prepare("SELECT * FROM scenes WHERE film_id = ? ORDER BY scene_number").all(film_id) as SceneRow[];
  const links = db
    .prepare(
      `SELECT sc.id, sc.scene_id, sc.character_id, sc.role_in_scene, sc.notes,
              c.name, c.role_type, c.actor_name, c.age, c.description
       FROM scene_characters sc
       JOIN characters c ON c.id = sc.character_id
       JOIN scenes s ON s.id = sc.scene_id
       WHERE s.film_id = ? ORDER BY sc.id`
    )
    .all(film_id) as LinkRow[];

  const tree = new StoryTree({
    id: `film-${film.id}`, type: "film", ref_id: film.id, title: film.title,
    subtitle: film.genre, tag: film.status,
    fields: { director_name: film.director_name, runtime_minutes: film.runtime_minutes },
  });

  const setting_nodes = new Map<number, TreeNode>();
  for (const setting of settings) {
    const node = tree.root.add_child(
      new TreeNode({
        id: `setting-${setting.id}`, type: "setting", ref_id: setting.id, title: setting.name,
        subtitle: setting.time_period, tag: setting.kind,
        fields: { address: setting.address, description: setting.description },
      })
    );
    setting_nodes.set(setting.id, node);
  }

  const scene_nodes = new Map<number, TreeNode>();
  for (const scene of scenes) {
    const parent = setting_nodes.get(scene.setting_id);
    if (!parent) continue;
    const node = parent.add_child(
      new TreeNode({
        id: `scene-${scene.id}`, type: "scene", ref_id: scene.id, title: `Scene ${scene.scene_number}: ${scene.title}`,
        subtitle: scene.time_of_day, tag: scene.status,
        fields: {
          scene_number: scene.scene_number, summary: scene.summary, time_of_day: scene.time_of_day,
          duration_minutes: scene.duration_minutes, shoot_date: scene.shoot_date, setting_id: scene.setting_id,
        },
      })
    );
    scene_nodes.set(scene.id, node);
  }

  for (const link of links) {
    const parent = scene_nodes.get(link.scene_id);
    if (!parent) continue;
    parent.add_child(
      new TreeNode({
        id: `character-${link.id}`, type: "character", ref_id: link.id, title: link.name,
        subtitle: link.role_in_scene || link.actor_name, tag: link.role_type,
        fields: {
          character_id: link.character_id, scene_id: link.scene_id, role_in_scene: link.role_in_scene,
          notes: link.notes, actor_name: link.actor_name, age: link.age, description: link.description,
        },
      })
    );
  }

  const total = tree.count();
  return {
    tree: tree.to_json(),
    stats: {
      total_nodes: total,
      height: tree.height(),
      by_type: tree.count_by_type(),
      minimum_nodes: MIN_TREE_NODES,
      meets_minimum: total >= MIN_TREE_NODES,
    },
    traversal: { depth_first: tree.depth_first(), breadth_first: tree.breadth_first() },
  };
};
