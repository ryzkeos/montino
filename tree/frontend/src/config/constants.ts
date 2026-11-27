import type { NodeType } from "../types";

export const APP_NAME = "Storyroot";
export const THEME_KEY = "storyroot_theme";
export const MIN_TREE_NODES = 7;

export const FILM_STATUS_OPTIONS = ["draft", "pre_production", "shooting", "post_production", "released"];
export const SETTING_KIND_OPTIONS = ["interior", "exterior", "mixed"];
export const SCENE_TIME_OPTIONS = ["dawn", "day", "dusk", "night"];
export const SCENE_STATUS_OPTIONS = ["planned", "shot", "edited"];
export const CHARACTER_ROLE_OPTIONS = ["lead", "supporting", "minor", "extra"];
export const USER_ROLE_OPTIONS = ["admin", "writer", "viewer"];

export const NODE_TYPE_LABEL: Record<NodeType, string> = {
  film: "Film",
  setting: "Setting",
  scene: "Scene",
  character: "Character",
};

export const NODE_TYPE_ICON: Record<NodeType, string> = {
  film: "film",
  setting: "map_pin",
  scene: "clapper",
  character: "user",
};

export const TAG_KIND: Record<string, "neutral" | "info" | "warning" | "success"> = {
  draft: "neutral", pre_production: "info", shooting: "warning", post_production: "info", released: "success",
  planned: "neutral", shot: "info", edited: "success",
  interior: "neutral", exterior: "neutral", mixed: "neutral",
  lead: "info", supporting: "neutral", minor: "neutral", extra: "neutral",
  admin: "info", writer: "neutral", viewer: "neutral",
};

export const PASSWORD_HINTS = [
  "Use at least 8 characters.",
  "Include at least one letter.",
  "Include at least one number.",
  "Use 72 characters or less.",
];
