import { useCallback, type ReactNode } from "react";
import { Route, Routes } from "react-router";
import { Layout } from "./components/Layout";
import { PROFILE } from "./data/portfolio";
import { useClipboard } from "./hooks/useClipboard";
import type { ThemeMode } from "./fp/portfolioDomain";
import { HomePage } from "./pages/HomePage";
import { LeadershipPage } from "./pages/LeadershipPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { WorkPage } from "./pages/WorkPage";

interface PublicRoutesProps {
  readonly theme: ThemeMode;
  readonly onThemeChange: (theme: ThemeMode) => void;
  readonly adminElement: ReactNode | null;
}

export const PublicRoutes = ({
  theme,
  onThemeChange,
  adminElement,
}: PublicRoutesProps) => {
  const { copiedText, copy } = useClipboard();

  const handleCopyEmail = useCallback(() => {
    copy(PROFILE.email);
  }, [copy]);

  return (
    <Routes>
      {adminElement && <Route path="admin" element={adminElement} />}
      <Route
        element={
          <Layout
            theme={theme}
            copiedText={copiedText}
            onThemeChange={onThemeChange}
            onCopyEmail={handleCopyEmail}
          />
        }
      >
        <Route index element={<HomePage />} />
        <Route path="work" element={<WorkPage />} />
        <Route path="leadership" element={<LeadershipPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
};
