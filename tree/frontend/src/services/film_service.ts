import type { Character, Film, TreeResponse } from "../types";
import { api_request } from "./api";

type Payload = Record<string, unknown>;

export const film_service = {
  list: (signal?: AbortSignal) => api_request<{ films: Film[] }>("/films", { signal }),
  get: (id: number, signal?: AbortSignal) => api_request<{ film: Film }>(`/films/${id}`, { signal }),
  create: (body: Payload) => api_request<{ film: Film }>("/films", { method: "POST", body }),
  update: (id: number, body: Payload) => api_request<{ film: Film }>(`/films/${id}`, { method: "PUT", body }),
  remove: (id: number) => api_request<{ ok: true }>(`/films/${id}`, { method: "DELETE" }),
  tree: (id: number, signal?: AbortSignal) => api_request<TreeResponse>(`/films/${id}/tree`, { signal }),
  characters: (id: number, signal?: AbortSignal) => api_request<{ characters: Character[] }>(`/films/${id}/characters`, { signal }),
  next_scene_number: (id: number) => api_request<{ next: number }>(`/films/${id}/next_scene_number`),
  next_act_number: (id: number) => api_request<{ next: number }>(`/films/${id}/next_act_number`),
  next_shot_number: (scene_id: number) => api_request<{ next: number }>(`/scenes/${scene_id}/next_shot_number`),

  add_act: (film_id: number, body: Payload) => api_request(`/films/${film_id}/acts`, { method: "POST", body }),
  update_act: (id: number, body: Payload) => api_request(`/acts/${id}`, { method: "PUT", body }),
  remove_act: (id: number) => api_request(`/acts/${id}`, { method: "DELETE" }),

  add_setting: (act_id: number, body: Payload) => api_request(`/acts/${act_id}/settings`, { method: "POST", body }),
  update_setting: (id: number, body: Payload) => api_request(`/settings/${id}`, { method: "PUT", body }),
  remove_setting: (id: number) => api_request(`/settings/${id}`, { method: "DELETE" }),

  add_scene: (setting_id: number, body: Payload) => api_request(`/settings/${setting_id}/scenes`, { method: "POST", body }),
  update_scene: (id: number, body: Payload) => api_request(`/scenes/${id}`, { method: "PUT", body }),
  remove_scene: (id: number) => api_request(`/scenes/${id}`, { method: "DELETE" }),

  add_shot: (scene_id: number, body: Payload) => api_request(`/scenes/${scene_id}/shots`, { method: "POST", body }),
  update_shot: (id: number, body: Payload) => api_request(`/shots/${id}`, { method: "PUT", body }),
  remove_shot: (id: number) => api_request(`/shots/${id}`, { method: "DELETE" }),

  add_line: (appearance_id: number, body: Payload) => api_request(`/appearances/${appearance_id}/lines`, { method: "POST", body }),
  update_line: (id: number, body: Payload) => api_request(`/lines/${id}`, { method: "PUT", body }),
  remove_line: (id: number) => api_request(`/lines/${id}`, { method: "DELETE" }),

  add_character: (film_id: number, body: Payload) => api_request(`/films/${film_id}/characters`, { method: "POST", body }),
  update_character: (id: number, body: Payload) => api_request(`/characters/${id}`, { method: "PUT", body }),
  remove_character: (id: number) => api_request(`/characters/${id}`, { method: "DELETE" }),

  add_appearance: (shot_id: number, body: Payload) => api_request(`/shots/${shot_id}/characters`, { method: "POST", body }),
  update_appearance: (id: number, body: Payload) => api_request(`/appearances/${id}`, { method: "PUT", body }),
  remove_appearance: (id: number) => api_request(`/appearances/${id}`, { method: "DELETE" }),
};
