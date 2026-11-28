import { useEffect, useState } from "react";
import {
  CAMERA_MOVE_OPTIONS, CHARACTER_ROLE_OPTIONS, FILM_STATUS_OPTIONS, LINE_DELIVERY_OPTIONS, SCENE_STATUS_OPTIONS,
  SCENE_TIME_OPTIONS, SETTING_KIND_OPTIONS, SHOT_TYPE_OPTIONS,
} from "../../config/constants";
import { film_service } from "../../services/film_service";
import { use_submit } from "../../shared/hooks/use_submit";
import { use_toast } from "../../state/toast_context";
import type { Character, Film, StoryNode } from "../../types";
import { Banner } from "../common/banner";
import { Button } from "../common/button";
import { DateField } from "../common/date_field";
import { Modal } from "../common/modal";
import { SelectField, to_options, type SelectOption } from "../common/select_field";
import { TextField } from "../common/text_field";

interface BaseProps {
  on_close: () => void;
  on_saved: () => void;
}

const text_of = (value: string | number | null | undefined): string => (value === null || value === undefined ? "" : String(value));

interface FormShellProps {
  title: string;
  form_id: string;
  on_close: () => void;
  loading: boolean;
  message: string;
  save_label?: string;
  children: React.ReactNode;
  on_submit: () => void;
}

const FormShell = ({ title, form_id, on_close, loading, message, save_label = "Save", children, on_submit }: FormShellProps) => (
  <Modal
    open
    title={title}
    on_close={on_close}
    raw_title={false}
    footer={
      <>
        <Button onClick={on_close} disabled={loading}>Cancel</Button>
        <Button variant="primary" type="submit" form={form_id} loading={loading}>{save_label}</Button>
      </>
    }
  >
    <form
      id={form_id}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        on_submit();
      }}
    >
      {children}
      {message ? <Banner kind="error">{message}</Banner> : null}
    </form>
  </Modal>
);

export const FilmFormModal = ({ film, on_close, on_saved }: BaseProps & { film?: Film }) => {
  const toast = use_toast();
  const { loading, errors, message, submit } = use_submit();
  const [values, set_values] = useState({
    title: film?.title ?? "", genre: film?.genre ?? "", director_name: film?.director_name ?? "", language: film?.language ?? "",
    runtime_minutes: text_of(film?.runtime_minutes), release_date: film?.release_date ?? "", status: film?.status ?? "draft",
    logline: film?.logline ?? "", synopsis: film?.synopsis ?? "",
  });
  const set = (key: keyof typeof values) => (value: string) => set_values((current) => ({ ...current, [key]: value }));

  const save = async () => {
    const ok = await submit(async () => {
      if (film) await film_service.update(film.id, values);
      else await film_service.create(values);
    });
    if (ok) {
      toast.push(film ? "Film updated." : "Film created.", "success");
      on_saved();
    }
  };

  return (
    <FormShell title={film ? "Edit Film" : "New Film"} form_id="film_form" on_close={on_close} loading={loading} message={message} on_submit={save}>
      <TextField label="Title" value={values.title} on_change={set("title")} error={errors.title} max_length={120} autofocus />
      <TextField label="Genre" value={values.genre} on_change={set("genre")} error={errors.genre} max_length={60} />
      <TextField label="Director" value={values.director_name} on_change={set("director_name")} error={errors.director_name} max_length={100} />
      <TextField label="Language" value={values.language} on_change={set("language")} error={errors.language} max_length={60} />
      <TextField label="Runtime in Minutes" type="number" min={1} max={1000} value={values.runtime_minutes} on_change={set("runtime_minutes")} error={errors.runtime_minutes} />
      <DateField label="Release Date" value={values.release_date} on_change={set("release_date")} error={errors.release_date} />
      <SelectField label="Status" value={values.status} on_change={set("status")} options={to_options(FILM_STATUS_OPTIONS)} error={errors.status} />
      <TextField label="Logline" multiline rows={2} value={values.logline} on_change={set("logline")} error={errors.logline} max_length={300} />
      <TextField label="Synopsis" multiline rows={5} value={values.synopsis} on_change={set("synopsis")} error={errors.synopsis} max_length={3000} />
    </FormShell>
  );
};

export const SettingFormModal = ({ act_id, node, on_close, on_saved }: BaseProps & { act_id: number; node?: StoryNode }) => {
  const toast = use_toast();
  const { loading, errors, message, submit } = use_submit();
  const [values, set_values] = useState({
    name: node?.title ?? "", kind: node?.tag ?? "interior", address: text_of(node?.fields.address),
    time_period: node?.subtitle ?? "", description: text_of(node?.fields.description),
  });
  const set = (key: keyof typeof values) => (value: string) => set_values((current) => ({ ...current, [key]: value }));

  const save = async () => {
    const ok = await submit(async () => {
      if (node) await film_service.update_setting(node.ref_id, values);
      else await film_service.add_setting(act_id, values);
    });
    if (ok) {
      toast.push(node ? "Setting updated." : "Setting added.", "success");
      on_saved();
    }
  };

  return (
    <FormShell title={node ? "Edit Setting" : "Add Setting"} form_id="setting_form" on_close={on_close} loading={loading} message={message} on_submit={save}>
      <TextField label="Name" value={values.name} on_change={set("name")} error={errors.name} max_length={120} autofocus />
      <SelectField label="Type" value={values.kind} on_change={set("kind")} options={to_options(SETTING_KIND_OPTIONS)} error={errors.kind} />
      <TextField label="Place" value={values.address} on_change={set("address")} error={errors.address} max_length={200} />
      <TextField label="Time Period" value={values.time_period} on_change={set("time_period")} error={errors.time_period} max_length={100} />
      <TextField label="Description" multiline rows={4} value={values.description} on_change={set("description")} error={errors.description} max_length={1500} />
    </FormShell>
  );
};

interface SceneFormProps extends BaseProps {
  film_id: number;
  setting_id: number;
  settings: SelectOption[];
  node?: StoryNode;
}

export const SceneFormModal = ({ film_id, setting_id, settings, node, on_close, on_saved }: SceneFormProps) => {
  const toast = use_toast();
  const { loading, errors, message, submit } = use_submit();
  const [values, set_values] = useState({
    setting_id: String(setting_id),
    scene_number: text_of(node?.fields.scene_number),
    title: node ? node.title.replace(/^Scene \d+:\s*/, "") : "",
    summary: text_of(node?.fields.summary),
    time_of_day: text_of(node?.fields.time_of_day) || "day",
    duration_minutes: text_of(node?.fields.duration_minutes),
    shoot_date: text_of(node?.fields.shoot_date),
    status: node?.tag ?? "planned",
  });
  const set = (key: keyof typeof values) => (value: string) => set_values((current) => ({ ...current, [key]: value }));

  useEffect(() => {
    if (node) return;
    film_service.next_scene_number(film_id).then((result) => set_values((current) => (current.scene_number ? current : { ...current, scene_number: String(result.next) }))).catch(() => undefined);
  }, [film_id, node]);

  const save = async () => {
    const ok = await submit(async () => {
      if (node) await film_service.update_scene(node.ref_id, values);
      else await film_service.add_scene(Number(values.setting_id), values);
    });
    if (ok) {
      toast.push(node ? "Scene updated." : "Scene added.", "success");
      on_saved();
    }
  };

  return (
    <FormShell title={node ? "Edit Scene" : "Add Scene"} form_id="scene_form" on_close={on_close} loading={loading} message={message} on_submit={save}>
      <TextField label="Scene Number" type="number" min={1} max={9999} value={values.scene_number} on_change={set("scene_number")} error={errors.scene_number} autofocus />
      <TextField label="Title" value={values.title} on_change={set("title")} error={errors.title} max_length={120} />
      <SelectField label="Setting" value={values.setting_id} on_change={set("setting_id")} options={settings} error={errors.setting_id} disabled={!node} raw_labels />
      <SelectField label="Time of Day" value={values.time_of_day} on_change={set("time_of_day")} options={to_options(SCENE_TIME_OPTIONS)} error={errors.time_of_day} />
      <TextField label="Duration in Minutes" type="number" min={1} max={600} value={values.duration_minutes} on_change={set("duration_minutes")} error={errors.duration_minutes} />
      <DateField label="Shoot Date" value={values.shoot_date} on_change={set("shoot_date")} error={errors.shoot_date} />
      <SelectField label="Status" value={values.status} on_change={set("status")} options={to_options(SCENE_STATUS_OPTIONS)} error={errors.status} />
      <TextField label="Summary" multiline rows={4} value={values.summary} on_change={set("summary")} error={errors.summary} max_length={2000} />
    </FormShell>
  );
};

export const CharacterFormModal = ({ film_id, character, on_close, on_saved }: BaseProps & { film_id: number; character?: Character }) => {
  const toast = use_toast();
  const { loading, errors, message, submit } = use_submit();
  const [values, set_values] = useState({
    name: character?.name ?? "", role_type: character?.role_type ?? "supporting", actor_name: character?.actor_name ?? "",
    age: text_of(character?.age), description: character?.description ?? "",
  });
  const set = (key: keyof typeof values) => (value: string) => set_values((current) => ({ ...current, [key]: value }));

  const save = async () => {
    const ok = await submit(async () => {
      if (character) await film_service.update_character(character.id, values);
      else await film_service.add_character(film_id, values);
    });
    if (ok) {
      toast.push(character ? "Character updated." : "Character added.", "success");
      on_saved();
    }
  };

  return (
    <FormShell title={character ? "Edit Character" : "Add Character"} form_id="character_form" on_close={on_close} loading={loading} message={message} on_submit={save}>
      <TextField label="Name" value={values.name} on_change={set("name")} error={errors.name} max_length={100} autofocus />
      <SelectField label="Role" value={values.role_type} on_change={set("role_type")} options={to_options(CHARACTER_ROLE_OPTIONS)} error={errors.role_type} />
      <TextField label="Actor" value={values.actor_name} on_change={set("actor_name")} error={errors.actor_name} max_length={100} />
      <TextField label="Age" type="number" min={0} max={150} value={values.age} on_change={set("age")} error={errors.age} />
      <TextField label="Description" multiline rows={4} value={values.description} on_change={set("description")} error={errors.description} max_length={1500} />
    </FormShell>
  );
};

interface AppearanceFormProps extends BaseProps {
  shot_id: number;
  options: SelectOption[];
  node?: StoryNode;
}

export const AppearanceFormModal = ({ shot_id, options, node, on_close, on_saved }: AppearanceFormProps) => {
  const toast = use_toast();
  const { loading, errors, message, submit } = use_submit();
  const [values, set_values] = useState({
    character_id: node ? text_of(node.fields.character_id) : options[0]?.value ?? "",
    action: text_of(node?.fields.action),
    notes: text_of(node?.fields.notes),
  });
  const set = (key: keyof typeof values) => (value: string) => set_values((current) => ({ ...current, [key]: value }));

  const save = async () => {
    const ok = await submit(async () => {
      if (node) await film_service.update_appearance(node.ref_id, { action: values.action, notes: values.notes });
      else await film_service.add_appearance(shot_id, values);
    });
    if (ok) {
      toast.push(node ? "Appearance updated." : "Character added to shot.", "success");
      on_saved();
    }
  };

  return (
    <FormShell title={node ? "Edit Appearance" : "Add Character to Shot"} form_id="appearance_form" on_close={on_close} loading={loading} message={message} on_submit={save}>
      <SelectField
        label="Character"
        value={values.character_id}
        on_change={set("character_id")}
        options={node ? [{ value: values.character_id, label: node.title }] : options}
        error={errors.character_id}
        disabled={Boolean(node)}
        raw_labels
      />
      <TextField label="Action" value={values.action} on_change={set("action")} error={errors.action} max_length={300} autofocus />
      <TextField label="Notes" multiline rows={3} value={values.notes} on_change={set("notes")} error={errors.notes} max_length={500} />
    </FormShell>
  );
};

export const ActFormModal = ({ film_id, node, on_close, on_saved }: BaseProps & { film_id: number; node?: StoryNode }) => {
  const toast = use_toast();
  const { loading, errors, message, submit } = use_submit();
  const [values, set_values] = useState({
    act_number: text_of(node?.fields.act_number),
    title: node ? node.title.replace(/^Act \d+:\s*/, "") : "",
    summary: text_of(node?.fields.summary),
  });
  const set = (key: keyof typeof values) => (value: string) => set_values((current) => ({ ...current, [key]: value }));

  useEffect(() => {
    if (node) return;
    film_service.next_act_number(film_id).then((result) => set_values((current) => (current.act_number ? current : { ...current, act_number: String(result.next) }))).catch(() => undefined);
  }, [film_id, node]);

  const save = async () => {
    const ok = await submit(async () => {
      if (node) await film_service.update_act(node.ref_id, values);
      else await film_service.add_act(film_id, values);
    });
    if (ok) {
      toast.push(node ? "Act updated." : "Act added.", "success");
      on_saved();
    }
  };

  return (
    <FormShell title={node ? "Edit Act" : "Add Act"} form_id="act_form" on_close={on_close} loading={loading} message={message} on_submit={save}>
      <TextField label="Act Number" type="number" min={1} max={20} value={values.act_number} on_change={set("act_number")} error={errors.act_number} autofocus />
      <TextField label="Title" value={values.title} on_change={set("title")} error={errors.title} max_length={120} />
      <TextField label="Summary" multiline rows={4} value={values.summary} on_change={set("summary")} error={errors.summary} max_length={1500} />
    </FormShell>
  );
};

export const ShotFormModal = ({ scene_id, node, on_close, on_saved }: BaseProps & { scene_id: number; node?: StoryNode }) => {
  const toast = use_toast();
  const { loading, errors, message, submit } = use_submit();
  const [values, set_values] = useState({
    shot_number: text_of(node?.fields.shot_number),
    shot_type: text_of(node?.fields.shot_type) || "medium",
    camera_movement: text_of(node?.fields.camera_movement) || "static",
    duration_seconds: text_of(node?.fields.duration_seconds),
    description: text_of(node?.fields.description),
  });
  const set = (key: keyof typeof values) => (value: string) => set_values((current) => ({ ...current, [key]: value }));

  useEffect(() => {
    if (node) return;
    film_service.next_shot_number(scene_id).then((result) => set_values((current) => (current.shot_number ? current : { ...current, shot_number: String(result.next) }))).catch(() => undefined);
  }, [scene_id, node]);

  const save = async () => {
    const ok = await submit(async () => {
      if (node) await film_service.update_shot(node.ref_id, values);
      else await film_service.add_shot(scene_id, values);
    });
    if (ok) {
      toast.push(node ? "Shot updated." : "Shot added.", "success");
      on_saved();
    }
  };

  return (
    <FormShell title={node ? "Edit Shot" : "Add Shot"} form_id="shot_form" on_close={on_close} loading={loading} message={message} on_submit={save}>
      <TextField label="Shot Number" type="number" min={1} max={999} value={values.shot_number} on_change={set("shot_number")} error={errors.shot_number} autofocus />
      <SelectField label="Shot Type" value={values.shot_type} on_change={set("shot_type")} options={to_options(SHOT_TYPE_OPTIONS)} error={errors.shot_type} />
      <SelectField label="Camera Movement" value={values.camera_movement} on_change={set("camera_movement")} options={to_options(CAMERA_MOVE_OPTIONS)} error={errors.camera_movement} />
      <TextField label="Duration in Seconds" type="number" min={1} max={3600} value={values.duration_seconds} on_change={set("duration_seconds")} error={errors.duration_seconds} />
      <TextField label="Description" multiline rows={3} value={values.description} on_change={set("description")} error={errors.description} max_length={1000} />
    </FormShell>
  );
};

export const LineFormModal = ({ appearance_id, node, on_close, on_saved }: BaseProps & { appearance_id: number; node?: StoryNode }) => {
  const toast = use_toast();
  const { loading, errors, message, submit } = use_submit();
  const [values, set_values] = useState({ text: node ? text_of(node.fields.text) : "", delivery: node ? text_of(node.fields.delivery) : "neutral" });
  const set = (key: keyof typeof values) => (value: string) => set_values((current) => ({ ...current, [key]: value }));

  const save = async () => {
    const ok = await submit(async () => {
      if (node) await film_service.update_line(node.ref_id, values);
      else await film_service.add_line(appearance_id, values);
    });
    if (ok) {
      toast.push(node ? "Line updated." : "Line added.", "success");
      on_saved();
    }
  };

  return (
    <FormShell title={node ? "Edit Line" : "Add Line"} form_id="line_form" on_close={on_close} loading={loading} message={message} on_submit={save}>
      <TextField label="Line" multiline rows={3} value={values.text} on_change={set("text")} error={errors.text} max_length={500} autofocus />
      <SelectField label="Delivery" value={values.delivery} on_change={set("delivery")} options={to_options(LINE_DELIVERY_OPTIONS)} error={errors.delivery} />
    </FormShell>
  );
};
