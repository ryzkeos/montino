import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "../../services/api";

export type AsyncStatus = "loading" | "error" | "success";

export interface AsyncState<T> {
  status: AsyncStatus;
  data: T | null;
  error: ApiError | null;
  reload: () => void;
}

export const use_async = <T,>(loader: (signal: AbortSignal) => Promise<T>, deps: unknown[]): AsyncState<T> => {
  const [status, set_status] = useState<AsyncStatus>("loading");
  const [data, set_data] = useState<T | null>(null);
  const [error, set_error] = useState<ApiError | null>(null);
  const [version, set_version] = useState(0);
  const loader_ref = useRef(loader);
  loader_ref.current = loader;

  useEffect(() => {
    const controller = new AbortController();
    set_status((current) => (current === "success" && version > 0 ? current : "loading"));
    loader_ref
      .current(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        set_data(result);
        set_error(null);
        set_status("success");
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        set_error(caught instanceof ApiError ? caught : new ApiError("Something went wrong. Try again."));
        set_status("error");
      });
    return () => controller.abort();
  }, [...deps, version]);

  const reload = useCallback(() => set_version((value) => value + 1), []);
  return { status, data, error, reload };
};
