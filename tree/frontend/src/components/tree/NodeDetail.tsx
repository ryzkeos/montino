import { NODE_TYPE_ICON, NODE_TYPE_LABEL } from "../../config/constants";
import { humanize } from "../../shared/utils/format_text";
import { format_date, format_minutes, format_text_value } from "../../shared/utils/formatters";
import type { Film, StoryNode } from "../../types";
import { Button } from "../common/Button";
import { Icon } from "../common/Icon";
import { IconButton } from "../common/IconButton";
import { Marquee } from "../common/Marquee";
import { Tag } from "../common/Tag";

export type NodeAction =
  | "add_setting" | "cast" | "edit_film" | "delete_film"
  | "add_scene" | "edit_setting" | "delete_setting"
  | "add_appearance" | "edit_scene" | "delete_scene"
  | "edit_appearance" | "edit_character" | "remove_appearance";

interface Row {
  label: string;
  value: string;
  long?: boolean;
}

interface NodeDetailProps {
  node: StoryNode;
  film: Film;
  path: string[];
  can_edit: boolean;
  on_action: (action: NodeAction) => void;
}

const build_rows = (node: StoryNode, film: Film): Row[] => {
  const f = node.fields;
  if (node.type === "film") {
    return [
      { label: "Genre", value: format_text_value(film.genre) },
      { label: "Director", value: format_text_value(film.director_name) },
      { label: "Language", value: format_text_value(film.language) },
      { label: "Runtime", value: format_minutes(film.runtime_minutes) },
      { label: "Release Date", value: format_date(film.release_date) },
      { label: "Logline", value: format_text_value(film.logline), long: true },
      { label: "Synopsis", value: format_text_value(film.synopsis), long: true },
    ];
  }
  if (node.type === "setting") {
    return [
      { label: "Type", value: humanize(node.tag) },
      { label: "Place", value: format_text_value(f.address) },
      { label: "Time Period", value: format_text_value(node.subtitle) },
      { label: "Scenes", value: String(node.children.length) },
      { label: "Description", value: format_text_value(f.description), long: true },
    ];
  }
  if (node.type === "scene") {
    return [
      { label: "Scene Number", value: format_text_value(f.scene_number) },
      { label: "Time of Day", value: humanize(String(f.time_of_day ?? "")) },
      { label: "Duration", value: format_minutes(typeof f.duration_minutes === "number" ? f.duration_minutes : null) },
      { label: "Shoot Date", value: format_date(String(f.shoot_date ?? "")) },
      { label: "Characters", value: String(node.children.length) },
      { label: "Summary", value: format_text_value(f.summary), long: true },
    ];
  }
  return [
    { label: "Actor", value: format_text_value(f.actor_name) },
    { label: "Age", value: format_text_value(f.age) },
    { label: "Role in Scene", value: format_text_value(f.role_in_scene) },
    { label: "Notes", value: format_text_value(f.notes), long: true },
    { label: "Description", value: format_text_value(f.description), long: true },
  ];
};

export const NodeDetail = ({ node, film, path, can_edit, on_action }: NodeDetailProps) => {
  const rows = build_rows(node, film);
  return (
    <div className="node_detail">
      <div className="node_detail_head">
        <span className={`node_detail_icon tree_row_icon_${node.type}`}><Icon name={NODE_TYPE_ICON[node.type]} size={22} /></span>
        <div className="node_detail_heading">
          <p className="node_detail_type">{NODE_TYPE_LABEL[node.type]}</p>
          <h2 className="node_detail_title"><Marquee text={node.title} /></h2>
        </div>
        <Tag value={node.tag} />
      </div>
      {path.length > 1 ? <p className="node_detail_path" title={path.join(" / ")}>{path.join(" / ")}</p> : null}
      <dl className="node_detail_list">
        {rows.map((row) => (
          <div key={row.label} className={`node_detail_row${row.long ? " node_detail_row_long" : ""}`}>
            <dt>{row.label}</dt>
            <dd title={row.long ? undefined : row.value}>{row.long ? row.value : <Marquee text={row.value} />}</dd>
          </div>
        ))}
      </dl>
      {can_edit ? (
        <div className="node_actions">
          {node.type === "film" ? (
            <>
              <Button grow variant="primary" icon="plus" short_label="Setting" onClick={() => on_action("add_setting")}>Add Setting</Button>
              <Button grow icon="users" onClick={() => on_action("cast")}>Cast</Button>
              <IconButton icon="edit" label="Edit Film" onClick={() => on_action("edit_film")} />
              <IconButton icon="trash" label="Delete Film" danger onClick={() => on_action("delete_film")} />
            </>
          ) : null}
          {node.type === "setting" ? (
            <>
              <Button grow variant="primary" icon="plus" short_label="Scene" onClick={() => on_action("add_scene")}>Add Scene</Button>
              <IconButton icon="edit" label="Edit Setting" onClick={() => on_action("edit_setting")} />
              <IconButton icon="trash" label="Delete Setting" danger onClick={() => on_action("delete_setting")} />
            </>
          ) : null}
          {node.type === "scene" ? (
            <>
              <Button grow variant="primary" icon="plus" short_label="Character" onClick={() => on_action("add_appearance")}>Add Character</Button>
              <IconButton icon="edit" label="Edit Scene" onClick={() => on_action("edit_scene")} />
              <IconButton icon="trash" label="Delete Scene" danger onClick={() => on_action("delete_scene")} />
            </>
          ) : null}
          {node.type === "character" ? (
            <>
              <Button grow variant="primary" icon="edit" short_label="Appearance" onClick={() => on_action("edit_appearance")}>Edit Appearance</Button>
              <Button grow icon="user" short_label="Character" onClick={() => on_action("edit_character")}>Edit Character</Button>
              <IconButton icon="trash" label="Remove From Scene" danger onClick={() => on_action("remove_appearance")} />
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
