import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Banner } from "../components/common/Banner";
import { Button } from "../components/common/Button";
import { ConfirmDialog } from "../components/common/ConfirmDialog";
import { EmptyState } from "../components/common/EmptyState";
import { ErrorState } from "../components/common/ErrorState";
import { PageHead } from "../components/common/PageHead";
import { ResponsiveLabel } from "../components/common/ResponsiveLabel";
import { Segmented } from "../components/common/Segmented";
import { SectionHead } from "../components/common/SectionHead";
import { Skeleton } from "../components/common/Skeleton";
import { Tag } from "../components/common/Tag";
import { CastModal } from "../components/tree/CastModal";
import {
  AppearanceFormModal, CharacterFormModal, FilmFormModal, SceneFormModal, SettingFormModal,
} from "../components/tree/forms";
import { NodeDetail, type NodeAction } from "../components/tree/NodeDetail";
import { TraversalList } from "../components/tree/TraversalList";
import { TreeView } from "../components/tree/TreeView";
import { film_service } from "../services/film_service";
import { use_async } from "../shared/hooks/use_async";
import { format_number } from "../shared/utils/formatters";
import { use_auth } from "../state/auth_context";
import { use_toast } from "../state/toast_context";
import type { Character, StoryNode } from "../types";
import type { SelectOption } from "../components/common/SelectField";

type ViewMode = "tree" | "depth" | "level";

type Dialog =
  | { type: "edit_film" }
  | { type: "delete_film" }
  | { type: "cast" }
  | { type: "setting"; node?: StoryNode }
  | { type: "scene"; setting_id: number; node?: StoryNode }
  | { type: "appearance"; scene: StoryNode; options: SelectOption[]; node?: StoryNode }
  | { type: "character"; character: Character }
  | { type: "delete_node"; node: StoryNode };

const find_path = (root: StoryNode, id: string): StoryNode[] => {
  if (root.id === id) return [root];
  for (const child of root.children) {
    const found = find_path(child, id);
    if (found.length > 0) return [root, ...found];
  }
  return [];
};

const DELETE_COPY: Record<string, { title: string; label: string; done: string; extra: string }> = {
  setting: { title: "Delete Setting", label: "Delete Setting", done: "Setting deleted.", extra: "Every scene inside it and their appearances will be deleted too." },
  scene: { title: "Delete Scene", label: "Delete Scene", done: "Scene deleted.", extra: "Its character appearances will be removed." },
  character: { title: "Remove From Scene", label: "Remove Character", done: "Character removed from scene.", extra: "The character stays in the cast." },
};

export const FilmPage = () => {
  const film_id = Number(useParams().film_id);
  const navigate = useNavigate();
  const toast = use_toast();
  const { can_edit } = use_auth();
  const story = use_async(
    async (signal) => {
      const [film, tree] = await Promise.all([film_service.get(film_id, signal), film_service.tree(film_id, signal)]);
      return { film: film.film, ...tree };
    },
    [film_id]
  );
  const [selected_id, set_selected_id] = useState(`film-${film_id}`);
  const [view, set_view] = useState<ViewMode>("tree");
  const [dialog, set_dialog] = useState<Dialog | null>(null);

  const data = story.data;
  const root = data?.tree;

  useEffect(() => {
    set_selected_id(`film-${film_id}`);
  }, [film_id]);

  const path = useMemo(() => (root ? find_path(root, selected_id) : []), [root, selected_id]);

  useEffect(() => {
    if (root && path.length === 0) set_selected_id(root.id);
  }, [root, path.length]);

  const selected = path[path.length - 1] ?? root ?? null;

  const close = () => set_dialog(null);
  const saved = () => {
    set_dialog(null);
    story.reload();
  };

  const on_action = async (action: NodeAction) => {
    if (!selected || !root) return;
    if (action === "edit_film") set_dialog({ type: "edit_film" });
    else if (action === "delete_film") set_dialog({ type: "delete_film" });
    else if (action === "cast") set_dialog({ type: "cast" });
    else if (action === "add_setting") set_dialog({ type: "setting" });
    else if (action === "edit_setting") set_dialog({ type: "setting", node: selected });
    else if (action === "add_scene") set_dialog({ type: "scene", setting_id: selected.ref_id });
    else if (action === "edit_scene") set_dialog({ type: "scene", setting_id: Number(selected.fields.setting_id), node: selected });
    else if (action === "delete_setting" || action === "delete_scene" || action === "remove_appearance") set_dialog({ type: "delete_node", node: selected });
    else if (action === "edit_character") {
      set_dialog({
        type: "character",
        character: {
          id: Number(selected.fields.character_id), film_id, name: selected.title, role_type: selected.tag,
          actor_name: String(selected.fields.actor_name ?? ""),
          age: typeof selected.fields.age === "number" ? selected.fields.age : null,
          description: String(selected.fields.description ?? ""),
        },
      });
    } else if (action === "edit_appearance") {
      const scene = path[path.length - 2];
      if (scene) set_dialog({ type: "appearance", scene, options: [], node: selected });
    } else if (action === "add_appearance") {
      try {
        const cast = await film_service.characters(film_id);
        const used = new Set(selected.children.map((child) => Number(child.fields.character_id)));
        const options = cast.characters.filter((c) => !used.has(c.id)).map((c) => ({ value: String(c.id), label: c.name }));
        if (options.length === 0) {
          toast.push("Every character is already in this scene. Add a new character in Cast.", "info");
          set_dialog({ type: "cast" });
        } else {
          set_dialog({ type: "appearance", scene: selected, options });
        }
      } catch {
        toast.push("Could not load the cast. Try again.", "error");
      }
    }
  };

  const confirm_delete = async () => {
    if (!dialog) return;
    if (dialog.type === "delete_film") {
      await film_service.remove(film_id);
      toast.push("Film deleted.", "success");
      navigate("/");
      return;
    }
    if (dialog.type !== "delete_node") return;
    const { node } = dialog;
    if (node.type === "setting") await film_service.remove_setting(node.ref_id);
    else if (node.type === "scene") await film_service.remove_scene(node.ref_id);
    else await film_service.remove_appearance(node.ref_id);
    toast.push(DELETE_COPY[node.type].done, "success");
    set_dialog(null);
    story.reload();
  };

  const back = <Button variant="text" icon="chevron_left" icon_only_on_mobile onClick={() => navigate("/")}>Back</Button>;

  if (story.status === "loading" && !data) {
    return (
      <>
        <PageHead title="Loading Film" actions={back} />
        <section className="card"><Skeleton lines={6} height="2.5rem" /></section>
      </>
    );
  }
  if (story.status === "error" && !data) {
    return (
      <>
        <PageHead title="Film" actions={back} />
        <section className="card"><ErrorState message={story.error?.message ?? ""} on_retry={story.reload} /></section>
      </>
    );
  }
  if (!data || !root || !selected) return null;

  const { film, stats, traversal } = data;
  const delete_copy = dialog?.type === "delete_node" ? DELETE_COPY[dialog.node.type] : null;
  const scene_settings = root.children.map((setting) => ({ value: String(setting.ref_id), label: setting.title }));
  const tiles = [
    { label: "Total Nodes", short: "Nodes", value: stats.total_nodes },
    { label: "Levels", short: "Levels", value: stats.height },
    { label: "Settings", short: "Settings", value: stats.by_type.setting },
    { label: "Scenes", short: "Scenes", value: stats.by_type.scene },
    { label: "Characters", short: "Cast", value: stats.by_type.character },
  ];

  return (
    <>
      <PageHead title={film.title} raw_title tag={<Tag value={film.status} />} subtitle={film.logline || undefined} actions={back} />
      <ul className="stat_row plain_list" aria-label="Tree Statistics">
        {tiles.map((tile) => (
          <li key={tile.label} className="stat_tile">
            <span className="stat_tile_value">{format_number(tile.value)}</span>
            <span className="stat_tile_label"><ResponsiveLabel long={tile.label} short={tile.short} /></span>
          </li>
        ))}
      </ul>
      <Banner kind={stats.meets_minimum ? "success" : "warning"}>
        {stats.meets_minimum
          ? `This tree has ${stats.total_nodes} nodes and meets the minimum of ${stats.minimum_nodes}.`
          : `This tree has ${stats.total_nodes} nodes. Add ${stats.minimum_nodes - stats.total_nodes} more to reach the minimum of ${stats.minimum_nodes}.`}
      </Banner>
      <div className="film_grid">
        <section className="card" aria-label="Story Structure">
          <SectionHead title="Story Structure" note={`${stats.total_nodes} Nodes`} />
          <Segmented<ViewMode>
            label="Tree View Mode"
            value={view}
            on_change={set_view}
            options={[
              { value: "tree", label: "Tree", short: "Tree", icon: "tree" },
              { value: "depth", label: "Depth First", short: "Depth", icon: "list" },
              { value: "level", label: "Level Order", short: "Level", icon: "list" },
            ]}
          />
          <div className="film_grid_scroll">
            {view === "tree" ? <TreeView root={root} selected_id={selected.id} on_select={set_selected_id} /> : null}
            {view === "depth" ? <TraversalList items={traversal.depth_first} selected_id={selected.id} on_select={set_selected_id} /> : null}
            {view === "level" ? <TraversalList items={traversal.breadth_first} selected_id={selected.id} on_select={set_selected_id} /> : null}
          </div>
          {root.children.length === 0 ? (
            <EmptyState title="No Settings Yet" body={can_edit ? "Select the film and add the first setting." : "A writer or admin can add settings."} icon="map_pin" />
          ) : null}
        </section>
        <section className="card" aria-label="Node Details">
          <SectionHead title="Details" />
          <NodeDetail node={selected} film={film} path={path.map((node) => node.title)} can_edit={can_edit} on_action={(action) => void on_action(action)} />
        </section>
      </div>

      {dialog?.type === "edit_film" ? <FilmFormModal film={film} on_close={close} on_saved={saved} /> : null}
      {dialog?.type === "cast" ? <CastModal film_id={film_id} can_edit={can_edit} on_close={close} on_changed={story.reload} /> : null}
      {dialog?.type === "setting" ? <SettingFormModal film_id={film_id} node={dialog.node} on_close={close} on_saved={saved} /> : null}
      {dialog?.type === "scene" ? (
        <SceneFormModal film_id={film_id} setting_id={dialog.setting_id} settings={scene_settings} node={dialog.node} on_close={close} on_saved={saved} />
      ) : null}
      {dialog?.type === "appearance" ? (
        <AppearanceFormModal scene_id={dialog.scene.ref_id} options={dialog.options} node={dialog.node} on_close={close} on_saved={saved} />
      ) : null}
      {dialog?.type === "character" ? <CharacterFormModal film_id={film_id} character={dialog.character} on_close={close} on_saved={saved} /> : null}
      <ConfirmDialog
        open={dialog?.type === "delete_film" || dialog?.type === "delete_node"}
        title={dialog?.type === "delete_film" ? "Delete Film" : delete_copy?.title ?? "Delete"}
        message={
          dialog?.type === "delete_film"
            ? `Delete ${film.title} with all its settings, scenes, and characters? This cannot be undone.`
            : dialog?.type === "delete_node"
              ? `${dialog.node.title}: ${delete_copy?.extra ?? ""} This cannot be undone.`
              : ""
        }
        confirm_label={dialog?.type === "delete_film" ? "Delete Film" : delete_copy?.label ?? "Delete"}
        on_cancel={close}
        on_confirm={confirm_delete}
      />
    </>
  );
};
