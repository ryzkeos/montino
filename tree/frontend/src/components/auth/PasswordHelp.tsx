import { PASSWORD_HINTS } from "../../config/constants";
import { Button } from "../common/Button";
import { Modal } from "../common/Modal";

export const PasswordHelp = ({ open, on_close }: { open: boolean; on_close: () => void }) => (
  <Modal open={open} title="Password Help" on_close={on_close} footer={<Button grow variant="primary" onClick={on_close}>Got It</Button>}>
    <ul className="plain_list password_help_list">
      {PASSWORD_HINTS.map((hint) => (
        <li key={hint}>{hint}</li>
      ))}
    </ul>
  </Modal>
);
