import type { ManagedUser, User } from "../types";
import { api_request } from "./api";

export const auth_service = {
  me: (signal?: AbortSignal) => api_request<{ user: User }>("/auth/me", { signal }),
  login: (email: string, password: string) => api_request<{ user: User }>("/auth/login", { method: "POST", body: { email, password } }),
  signup: (name: string, email: string, password: string) =>
    api_request<{ user: User }>("/auth/signup", { method: "POST", body: { name, email, password } }),
  logout: () => api_request<{ ok: true }>("/auth/logout", { method: "POST" }),
  update_profile: (name: string, email: string, current_password: string) =>
    api_request<{ user: User }>("/auth/me", { method: "PUT", body: { name, email, current_password } }),
  change_password: (current_password: string, new_password: string) =>
    api_request<{ ok: true }>("/auth/password", { method: "PUT", body: { current_password, new_password } }),
  upload_avatar: (image: string) => api_request<{ user: User }>("/auth/avatar", { method: "PUT", body: { image } }),
  remove_avatar: () => api_request<{ user: User }>("/auth/avatar", { method: "DELETE" }),
  list_users: (signal?: AbortSignal) => api_request<{ users: ManagedUser[] }>("/users", { signal }),
  update_user: (id: number, role: string, is_active: boolean) =>
    api_request<{ user: ManagedUser }>(`/users/${id}`, { method: "PUT", body: { role, is_active } }),
};
