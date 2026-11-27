import { useCallback, useState } from "react";
import { ApiError } from "../../services/api";
import type { FieldErrors } from "../../types";
import { UserError } from "../utils/user_error";

export const use_submit = () => {
  const [loading, set_loading] = useState(false);
  const [errors, set_errors] = useState<FieldErrors>({});
  const [message, set_message] = useState("");

  const submit = useCallback(async (action: () => Promise<void>): Promise<boolean> => {
    if (loading) return false;
    set_loading(true);
    set_errors({});
    set_message("");
    try {
      await action();
      return true;
    } catch (caught) {
      if (caught instanceof ApiError) {
        set_errors(caught.fields);
        set_message(Object.keys(caught.fields).length > 0 ? "" : caught.message);
      } else if (caught instanceof UserError) {
        set_message(caught.message);
      } else {
        set_message("Something went wrong. Try again.");
      }
      return false;
    } finally {
      set_loading(false);
    }
  }, [loading]);

  return { loading, errors, message, submit };
};
