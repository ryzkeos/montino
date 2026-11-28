import { useState } from "react";
import { film_service } from "../../services/film_service";
import { use_async } from "../../shared/hooks/use_async";
import { format_text_value } from "../../shared/utils/formatters";
import { use_toast } from "../../state/toast_context";
import type { Character } from "../../types";
import { Button } from "../common/Button";
import { ConfirmDialog } from "../common/ConfirmDialog";
import { EmptyState } from "../common/EmptyState";
import { ErrorState } from "../common/ErrorState";
import { IconButton } from "../common/IconButton";
import { Modal } from "../common/Modal";
import { Row } from "../common/Row";
import { Skeleton } from "../common/Skeleton";
import { TableWrapper } from "../common/TableWrapper";
import { Tag } from "../common/Tag";
import { CharacterFormModal } from "./forms";

interface CastModalProps {
  film_id: number;
  can_edit: boolean;
  on_close: () => void;
  on_changed: () => void;
}

export const CastModal = ({ film_id, can_edit, on_close, on_changed }: CastModalProps) => {
  const toast = use_toast();
  const cast = use_async((signal) => film_service.characters(film_id, signal), [film_id]);
  const [form, set_form] = useState<{ character?: Character } | null>(null);
  const [removing, set_removing] = useState<Character | null>(null);

  const characters = cast.data?.characters ?? [];

  return (
    <>
      <Modal
        open
        wide
        title="Cast"
        on_close={on_close}
        footer={
          <>
            {can_edit ? <Button icon="plus" onClick={() => set_form({})}>Add Character</Button> : null}
            <Button variant="primary" onClick={on_close}>Done</Button>
          </>
        }
      >
        {cast.status === "loading" ? <Skeleton lines={4} height="2.5rem" /> : null}
        {cast.status === "error" ? <ErrorState message={cast.error?.message ?? ""} on_retry={cast.reload} /> : null}
        {cast.status === "success" && characters.length === 0 ? (
          <EmptyState title="No Characters Yet" body="Add the first character, then place them in scenes." icon="user" />
        ) : null}
        {cast.status === "success" && characters.length > 0 ? (
          <TableWrapper label="Film Cast" min_width="38rem">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Role</th>
                <th scope="col">Actor</th>
                <th scope="col">Age</th>
                {can_edit ? <th scope="col">Actions</th> : null}
              </tr>
            </thead>
            <tbody>
              {characters.map((character) => (
                <tr key={character.id}>
                  <td title={character.name}>{character.name}</td>
                  <td><Tag value={character.role_type} /></td>
                  <td title={character.actor_name}>{format_text_value(character.actor_name)}</td>
                  <td>{format_text_value(character.age)}</td>
                  {can_edit ? (
                    <td>
                      <Row justify="center">
                        <IconButton icon="edit" label={`Edit ${character.name}`} onClick={() => set_form({ character })} />
                        <IconButton icon="trash" label={`Delete ${character.name}`} danger onClick={() => set_removing(character)} />
                      </Row>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </TableWrapper>
        ) : null}
      </Modal>
      {form ? (
        <CharacterFormModal
          film_id={film_id}
          character={form.character}
          on_close={() => set_form(null)}
          on_saved={() => {
            set_form(null);
            cast.reload();
            on_changed();
          }}
        />
      ) : null}
      <ConfirmDialog
        open={removing !== null}
        title="Delete Character"
        message={`Delete ${removing?.name ?? "this character"} and remove them from every scene? This cannot be undone.`}
        confirm_label="Delete Character"
        on_cancel={() => set_removing(null)}
        on_confirm={async () => {
          if (!removing) return;
          await film_service.remove_character(removing.id);
          toast.push("Character deleted.", "success");
          set_removing(null);
          cast.reload();
          on_changed();
        }}
      />
    </>
  );
};
