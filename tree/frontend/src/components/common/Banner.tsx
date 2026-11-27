import type { ReactNode } from "react";
import { Icon } from "./Icon";

interface BannerProps {
  kind?: "info" | "success" | "warning" | "error";
  children: ReactNode;
}

const KIND_ICON = { info: "info", success: "check", warning: "alert", error: "alert" } as const;

export const Banner = ({ kind = "info", children }: BannerProps) => (
  <div className={`banner banner_${kind}`} role={kind === "error" ? "alert" : "status"}>
    <Icon name={KIND_ICON[kind]} size={18} />
    <span className="banner_text">{children}</span>
  </div>
);
