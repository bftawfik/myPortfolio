import { useCallback, useEffect } from "react";
import { Outlet, useLocation } from "react-router";
import { PROFILE } from "../data/portfolio";
import type { ThemeMode } from "../fp/portfolioDomain";
import { ContactBand } from "./ContactBand";
import { Footer } from "./Footer";
import { Header } from "./Header";

export interface LayoutOutletContext {
  readonly theme: ThemeMode;
  readonly onCopyEmail: () => void;
}

interface LayoutProps {
  readonly theme: ThemeMode;
  readonly copiedText: string | null;
  readonly onThemeChange: (theme: ThemeMode) => void;
  readonly onCopyEmail: () => void;
}

export const Layout = ({
  theme,
  copiedText,
  onThemeChange,
  onCopyEmail,
}: LayoutProps) => {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname, location.hash]);

  const handleContactClick = useCallback(() => {
    document
      .getElementById("contact")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const context: LayoutOutletContext = { theme, onCopyEmail };

  return (
    <>
      <Header
        theme={theme}
        onThemeChange={onThemeChange}
        onContactClick={handleContactClick}
      />

      <main>
        <Outlet context={context} />
      </main>

      <ContactBand onCopyEmail={onCopyEmail} />
      <Footer />

      {copiedText && (
        <div className="toast" role="status" aria-live="polite">
          Copied {PROFILE.email}
        </div>
      )}
    </>
  );
};
