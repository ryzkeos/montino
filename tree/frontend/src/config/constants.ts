import type { NodeType } from "../types";

export const APP_NAME = "Film Directory";
export const THEME_KEY = "film_directory_theme";

export const FILM_STATUS_OPTIONS = ["draft", "pre_production", "shooting", "post_production", "released"];
export const SETTING_KIND_OPTIONS = ["interior", "exterior", "mixed"];
export const SCENE_TIME_OPTIONS = ["dawn", "day", "dusk", "night"];
export const SCENE_STATUS_OPTIONS = ["planned", "shot", "edited"];
export const SHOT_TYPE_OPTIONS = ["wide", "medium", "close_up", "over_shoulder", "aerial"];
export const CAMERA_MOVE_OPTIONS = ["static", "pan", "tilt", "dolly", "tracking", "handheld"];
export const LINE_DELIVERY_OPTIONS = ["neutral", "happy", "sad", "angry", "fearful", "whisper", "shout"];
export const CHARACTER_ROLE_OPTIONS = ["lead", "supporting", "minor", "extra"];
export const USER_ROLE_OPTIONS = ["admin", "writer", "viewer"];

export const NODE_TYPE_LABEL: Record<NodeType, string> = {
  film: "Film",
  act: "Act",
  setting: "Setting",
  scene: "Scene",
  shot: "Shot",
  character: "Character",
  line: "Line",
};

export const NODE_TYPE_ICON: Record<NodeType, string> = {
  film: "film",
  act: "layers",
  setting: "map_pin",
  scene: "clapper",
  shot: "camera",
  character: "user",
  line: "message",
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
