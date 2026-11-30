export type UserRole = "admin" | "writer" | "viewer";
export type NodeType = "film" | "act" | "setting" | "scene" | "shot" | "character" | "line";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
  avatar_url: string | null;
}

export interface ManagedUser extends User {
  is_active: number;
}

export interface Film {
  id: number;
  title: string;
  genre: string;
  logline: string;
  synopsis: string;
  director_name: string;
  language: string;
  runtime_minutes: number | null;
  release_date: string;
  status: string;
  created_by_name: string | null;
  created_at: string;
  updated_at: string;
  act_count: number;
  setting_count: number;
  scene_count: number;
  shot_count: number;
  character_count: number;
}

export interface Character {
  id: number;
  film_id: number;
  name: string;
  role_type: string;
  actor_name: string;
  age: number | null;
  description: string;
}

export interface StoryNode {
  id: string;
  type: NodeType;
  ref_id: number;
  title: string;
  subtitle: string;
  tag: string;
  fields: Record<string, string | number | null>;
  children: StoryNode[];
}

export interface TraversalItem {
  id: string;
  type: NodeType;
  title: string;
  depth: number;
}

export interface TreeStats {
  total_nodes: number;
  height: number;
  by_type: Record<NodeType, number>;
}

export interface TreeResponse {
  tree: StoryNode;
  stats: TreeStats;
  traversal: { depth_first: TraversalItem[]; breadth_first: TraversalItem[] };
}

export type FieldErrors = Record<string, string>;
