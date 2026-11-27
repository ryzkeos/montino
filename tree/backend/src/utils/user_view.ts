export interface UserRow {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at: string;
  is_active?: number;
  avatar_updated_at: string | null;
}

export const USER_COLUMNS = "id, name, email, role, is_active, created_at, avatar_updated_at";

export const to_user_view = (row: UserRow) => {
  const { avatar_updated_at, ...rest } = row;
  return {
    ...rest,
    avatar_url: avatar_updated_at ? `/auth/avatar/${row.id}?v=${encodeURIComponent(avatar_updated_at)}` : null,
  };
};
