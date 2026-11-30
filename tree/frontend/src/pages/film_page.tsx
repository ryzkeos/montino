import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/common/button";
import { ConfirmDialog } from "../components/common/confirm_dialog";
import { EmptyState } from "../components/common/empty_state";
import { ErrorState } from "../components/common/error_state";
import { PageHead } from "../components/common/page_head";
import { ResponsiveLabel } from "../components/common/responsive_label";
import { Row } from "../components/common/row";
import { Segmented } from "../components/common/segmented";
import { SectionHead } from "../components/common/section_head";
import { Skeleton } from "../components/common/skeleton";
import { Tag } from "../components/common/tag";
import { CastModal } from "../components/tree/cast_modal";
import {
  ActFormModal, AppearanceFormModal, CharacterFormModal, FilmFormModal, LineFormModal, SceneFormModal, SettingFormModal, ShotFormModal,
} from "../components/tree/forms";
import { NodeDetail, type NodeAction } from "../components/tree/node_detail";
import { TraversalList } from "../components/tree/traversal_list";
import { TreeView } from "../components/tree/tree_view";
import { film_service } from "../services/film_service";
import { use_async } from "../shared/hooks/use_async";
import { format_number } from "../shared/utils/formatters";
import { use_auth } from "../state/auth_context";
import { use_toast } from "../state/toast_context";
import type { Character, StoryNode } from "../types";
import type { SelectOption } from "../components/common/select_field";

type ViewMode = "tree" | "depth" | "level";

type Dialog =
  | { type: "edit_film" }
  | { type: "delete_film" }
  | { type: "cast" }
  | { type: "act"; node?: StoryNode }
  | { type: "setting"; act_id: number; node?: StoryNode }
  | { type: "scene"; setting_id: number; node?: StoryNode }
  | { type: "shot"; scene_id: number; node?: StoryNode }
  | { type: "appearance"; shot: StoryNode; options: SelectOption[]; node?: StoryNode }
  | { type: "line"; appearance_id: number; node?: StoryNode }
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
  act: { title: "Delete Act", label: "Delete Act", done: "Act deleted.", extra: "Every setting, scene, shot, and line inside it will be deleted too." },
  setting: { title: "Delete Setting", label: "Delete Setting", done: "Setting deleted.", extra: "Every scene, shot, and line inside it will be deleted too." },
  scene: { title: "Delete Scene", label: "Delete Scene", done: "Scene deleted.", extra: "Its shots and lines will be deleted too." },
  shot: { title: "Delete Shot", label: "Delete Shot", done: "Shot deleted.", extra: "Its characters and lines will be removed." },
  character: { title: "Remove From Shot", label: "Remove Character", done: "Character removed from shot.", extra: "Their lines in this shot are deleted. The character stays in the cast." },
  line: { title: "Delete Line", label: "Delete Line", done: "Line deleted.", extra: "" },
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
    const parent = path[path.length - 2];
    if (action === "edit_film") set_dialog({ type: "edit_film" });
    else if (action === "delete_film") set_dialog({ type: "delete_film" });
    else if (action === "cast") set_dialog({ type: "cast" });
    else if (action === "add_act") set_dialog({ type: "act" });
    else if (action === "edit_act") set_dialog({ type: "act", node: selected });
    else if (action === "add_setting") set_dialog({ type: "setting", act_id: selected.ref_id });
    else if (action === "edit_setting") set_dialog({ type: "setting", act_id: Number(selected.fields.act_id), node: selected });
    else if (action === "add_scene") set_dialog({ type: "scene", setting_id: selected.ref_id });
    else if (action === "edit_scene") set_dialog({ type: "scene", setting_id: Number(selected.fields.setting_id), node: selected });
    else if (action === "add_shot") set_dialog({ type: "shot", scene_id: selected.ref_id });
    else if (action === "edit_shot") set_dialog({ type: "shot", scene_id: Number(selected.fields.scene_id), node: selected });
    else if (action === "add_line") set_dialog({ type: "line", appearance_id: selected.ref_id });
    else if (action === "edit_line") set_dialog({ type: "line", appearance_id: Number(selected.fields.appearance_id), node: selected });
    else if (["delete_act", "delete_setting", "delete_scene", "delete_shot", "remove_appearance", "delete_line"].includes(action)) set_dialog({ type: "delete_node", node: selected });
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
      if (parent) set_dialog({ type: "appearance", shot: parent, options: [], node: selected });
    } else if (action === "add_appearance") {
      try {
        const cast = await film_service.characters(film_id);
        const used = new Set(selected.children.map((child) => Number(child.fields.character_id)));
        const options = cast.characters.filter((c) => !used.has(c.id)).map((c) => ({ value: String(c.id), label: c.name }));
        if (options.length === 0) {
          toast.push("Every character is already in this shot. Add a new character in Cast.", "info");
          set_dialog({ type: "cast" });
        } else {
          set_dialog({ type: "appearance", shot: selected, options });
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
    if (node.type === "act") await film_service.remove_act(node.ref_id);
    else if (node.type === "setting") await film_service.remove_setting(node.ref_id);
    else if (node.type === "scene") await film_service.remove_scene(node.ref_id);
    else if (node.type === "shot") await film_service.remove_shot(node.ref_id);
    else if (node.type === "line") await film_service.remove_line(node.ref_id);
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
  const scene_settings = root.children.flatMap((act) => act.children.map((setting) => ({ value: String(setting.ref_id), label: setting.title })));
  const tiles = [
    { label: "Total Nodes", short: "Nodes", value: stats.total_nodes },
    { label: "Levels", short: "Levels", value: stats.height },
    { label: "Acts", short: "Acts", value: stats.by_type.act },
    { label: "Scenes", short: "Scenes", value: stats.by_type.scene },
    { label: "Shots", short: "Shots", value: stats.by_type.shot },
  ];

  return (
    <>
      <PageHead title={film.title} raw_title tag={<Tag value={film.status} />} subtitle={film.logline || undefined} actions={back} />
      <Row justify="around" as="ul" label="Tree Statistics" className="stat_row">
        {tiles.map((tile) => (
          <li key={tile.label} className="stat_tile">
            <span className="stat_tile_value">{format_number(tile.value)}</span>
            <span className="stat_tile_label"><ResponsiveLabel long={tile.label} short={tile.short} /></span>
          </li>
        ))}
      </Row>
      <Row justify="center" wrap className="film_grid">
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
            <EmptyState title="No Acts Yet" body={can_edit ? "Select the film and add the first act." : "A writer or admin can add acts."} icon="layers" />
          ) : null}
        </section>
        <section className="card" aria-label="Node Details">
          <SectionHead title="Details" />
          <NodeDetail node={selected} film={film} path={path.map((node) => node.title)} can_edit={can_edit} on_action={(action) => void on_action(action)} />
        </section>
      </Row>

      {dialog?.type === "edit_film" ? <FilmFormModal film={film} on_close={close} on_saved={saved} /> : null}
      {dialog?.type === "cast" ? <CastModal film_id={film_id} can_edit={can_edit} on_close={close} on_changed={story.reload} /> : null}
      {dialog?.type === "act" ? <ActFormModal film_id={film_id} node={dialog.node} on_close={close} on_saved={saved} /> : null}
      {dialog?.type === "setting" ? <SettingFormModal act_id={dialog.act_id} node={dialog.node} on_close={close} on_saved={saved} /> : null}
      {dialog?.type === "scene" ? (
        <SceneFormModal film_id={film_id} setting_id={dialog.setting_id} settings={scene_settings} node={dialog.node} on_close={close} on_saved={saved} />
      ) : null}
      {dialog?.type === "shot" ? <ShotFormModal scene_id={dialog.scene_id} node={dialog.node} on_close={close} on_saved={saved} /> : null}
      {dialog?.type === "appearance" ? (
        <AppearanceFormModal shot_id={dialog.shot.ref_id} options={dialog.options} node={dialog.node} on_close={close} on_saved={saved} />
      ) : null}
      {dialog?.type === "line" ? <LineFormModal appearance_id={dialog.appearance_id} node={dialog.node} on_close={close} on_saved={saved} /> : null}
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
