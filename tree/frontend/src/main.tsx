import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./app";
import { AuthProvider } from "./state/auth_context";
import { ThemeProvider } from "./state/theme_context";
import { ToastProvider } from "./state/toast_context";
import "./styles/tokens.css";
import "./styles/base.css";
import "./components/common/common.css";
import "./components/common/picker.css";
import "./layouts/layout.css";
import "./components/tree/tree.css";
import "./pages/pages.css";

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>
);
