export const USER_ROLES = ["admin", "writer", "viewer"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const FILM_STATUSES = ["draft", "pre_production", "shooting", "post_production", "released"] as const;
export const SETTING_KINDS = ["interior", "exterior", "mixed"] as const;
export const SCENE_TIMES = ["dawn", "day", "dusk", "night"] as const;
export const SCENE_STATUSES = ["planned", "shot", "edited"] as const;
export const CHARACTER_ROLES = ["lead", "supporting", "minor", "extra"] as const;

export const SHOT_TYPES = ["wide", "medium", "close_up", "over_shoulder", "aerial"] as const;
export const CAMERA_MOVES = ["static", "pan", "tilt", "dolly", "tracking", "handheld"] as const;
export const LINE_DELIVERIES = ["neutral", "happy", "sad", "angry", "fearful", "whisper", "shout"] as const;

export type NodeType = "film" | "act" | "setting" | "scene" | "shot" | "character" | "line";

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface StoryNodeData {
  id: string;
  type: NodeType;
  ref_id: number;
  title: string;
  subtitle: string;
  tag: string;
  fields: Record<string, string | number | null>;
}
