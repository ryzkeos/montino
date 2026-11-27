import { useState } from "react";
import { ApiError } from "../../services/api";
import { Banner } from "./Banner";
import { Button } from "./Button";
import { Modal } from "./Modal";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirm_label: string;
  on_confirm: () => Promise<void>;
  on_cancel: () => void;
  danger?: boolean;
}

export const ConfirmDialog = ({ open, title, message, confirm_label, on_confirm, on_cancel, danger = true }: ConfirmDialogProps) => {
  const [loading, set_loading] = useState(false);
  const [error, set_error] = useState("");

  const run = async () => {
    if (loading) return;
    set_loading(true);
    set_error("");
    try {
      await on_confirm();
    } catch (caught) {
      set_error(caught instanceof ApiError ? caught.message : "This action failed. Try again.");
    } finally {
      set_loading(false);
    }
  };

  const cancel = () => {
    if (loading) return;
    set_error("");
    on_cancel();
  };

  return (
    <Modal
      open={open}
      title={title}
      on_close={cancel}
      footer={
        <>
          <Button grow onClick={cancel} disabled={loading}>Cancel</Button>
          <Button grow variant={danger ? "danger" : "primary"} loading={loading} onClick={run}>{confirm_label}</Button>
        </>
      }
    >
      <p className="confirm_message">{message}</p>
      {error ? <Banner kind="error">{error}</Banner> : null}
    </Modal>
  );
};
