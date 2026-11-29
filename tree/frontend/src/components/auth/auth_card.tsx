import type { ReactNode } from "react";
import { AuthBackdrop } from "./auth_backdrop";
import { Logo } from "../common/logo";
import { APP_NAME } from "../../config/constants";
import { format_text } from "../../shared/utils/format_text";

interface AuthCardProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

export const AuthCard = ({ title, subtitle, children, footer }: AuthCardProps) => (
  <main className="auth_page">
    <AuthBackdrop />
    <section className="auth_card" aria-labelledby="auth_title">
      <span className="auth_card_logo"><Logo size={64} /></span>
      <h1 id="auth_title" className="auth_card_title">{title === APP_NAME ? APP_NAME : format_text(title)}</h1>
      <p className="auth_card_subtitle">{format_text(subtitle)}</p>
      {children}
      <p className="auth_card_footer">{footer}</p>
    </section>
  </main>
);
