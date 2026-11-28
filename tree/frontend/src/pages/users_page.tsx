import { useState } from "react";
import { Avatar } from "../components/common/avatar";
import { Button } from "../components/common/button";
import { EmptyState } from "../components/common/empty_state";
import { ErrorState } from "../components/common/error_state";
import { Icon } from "../components/common/icon";
import { PageHead } from "../components/common/page_head";
import { Skeleton } from "../components/common/skeleton";
import { TableWrapper } from "../components/common/table_wrapper";
import { Tag } from "../components/common/tag";
import { USER_ROLE_OPTIONS } from "../config/constants";
import { ApiError } from "../services/api";
import { auth_service } from "../services/auth_service";
import { use_async } from "../shared/hooks/use_async";
import { humanize } from "../shared/utils/format_text";
import { format_date } from "../shared/utils/formatters";
import { use_auth } from "../state/auth_context";
import { use_toast } from "../state/toast_context";
import type { ManagedUser } from "../types";

export const UsersPage = () => {
  const { user: me } = use_auth();
  const toast = use_toast();
  const users = use_async((signal) => auth_service.list_users(signal), []);
  const [busy_id, set_busy_id] = useState<number | null>(null);

  const change = async (target: ManagedUser, role: string, is_active: boolean) => {
    set_busy_id(target.id);
    try {
      await auth_service.update_user(target.id, role, is_active);
      toast.push("User updated.", "success");
      users.reload();
    } catch (caught) {
      toast.push(caught instanceof ApiError ? caught.message : "Could not update this user. Try again.", "error");
    } finally {
      set_busy_id(null);
    }
  };

  const list = users.data?.users ?? [];

  return (
    <>
      <PageHead title="Users" subtitle="Manage roles and access." />
      <section className="card" aria-label="User List">
        {users.status === "loading" ? <Skeleton lines={5} height="2.75rem" /> : null}
        {users.status === "error" ? <ErrorState message={users.error?.message ?? ""} on_retry={users.reload} /> : null}
        {users.status === "success" && list.length === 0 ? <EmptyState title="No Users" icon="users" /> : null}
        {users.status === "success" && list.length > 0 ? (
          <TableWrapper label="Users" min_width="46rem">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Email</th>
                <th scope="col">Role</th>
                <th scope="col">Status</th>
                <th scope="col">Joined</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((row) => {
                const is_me = row.id === me?.id;
                const active = row.is_active === 1;
                return (
                  <tr key={row.id}>
                    <td title={row.name}><span className="user_cell"><Avatar name={row.name} src={row.avatar_url} size="sm" />{row.name}</span></td>
                    <td data-align="left" title={row.email}>{row.email}</td>
                    <td>
                      <span className="role_select" title={is_me ? "You cannot change your own role." : undefined}>
                        <Tag value={row.role} />
                        <Icon name="chevron_down" size={16} />
                        <select
                          aria-label={`Role for ${row.name}`}
                          value={row.role}
                          disabled={is_me || busy_id === row.id}
                          onChange={(event) => void change(row, event.target.value, active)}
                        >
                          {USER_ROLE_OPTIONS.map((role) => (
                            <option key={role} value={role}>{humanize(role)}</option>
                          ))}
                        </select>
                      </span>
                    </td>
                    <td><span className={`tag ${active ? "tag_success" : "tag_neutral"}`}><Icon name={active ? "check" : "close"} size={14} />{active ? "Active" : "Disabled"}</span></td>
                    <td>{format_date(row.created_at)}</td>
                    <td>
                      <Button
                        variant={active ? "danger" : "secondary"}
                        disabled={is_me}
                        title={is_me ? "You cannot disable your own account." : undefined}
                        loading={busy_id === row.id}
                        onClick={() => void change(row, row.role, !active)}
                      >
                        {active ? "Disable" : "Enable"}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrapper>
        ) : null}
      </section>
    </>
  );
};
