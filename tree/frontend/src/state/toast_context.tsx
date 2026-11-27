import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { Icon } from "../components/common/Icon";
import { format_text } from "../shared/utils/format_text";

type ToastKind = "success" | "error" | "info";
interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
}

interface ToastApi {
  push: (message: string, kind?: ToastKind) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [items, set_items] = useState<ToastItem[]>([]);
  const counter = useRef(0);

  const push = useCallback((message: string, kind: ToastKind = "info") => {
    counter.current += 1;
    const id = counter.current;
    set_items((current) => [...current.slice(-2), { id, message, kind }]);
    window.setTimeout(() => set_items((current) => current.filter((item) => item.id !== id)), kind === "error" ? 7000 : 4000);
  }, []);

  const api = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="toast_region">
        {items.map((item) => (
          <div key={item.id} className={`toast toast_${item.kind}`} role={item.kind === "error" ? "alert" : "status"}>
            <Icon name={item.kind === "success" ? "check" : item.kind === "error" ? "alert" : "info"} size={18} />
            <span className="toast_text">{format_text(item.message)}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const use_toast = (): ToastApi => {
  const context = useContext(ToastContext);
  if (!context) throw new Error("use_toast needs ToastProvider");
  return context;
};
