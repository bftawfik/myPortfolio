import { useCallback } from "react";
import { HashRouter, Route, Routes } from "react-router";
import { Layout } from "./components/Layout";
import { PROFILE } from "./data/portfolio";
import { useClipboard } from "./hooks/useClipboard";
import { useTheme } from "./hooks/useTheme";
import { HomePage } from "./pages/HomePage";
import { LeadershipPage } from "./pages/LeadershipPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { WorkPage } from "./pages/WorkPage";

export const App = () => {
  const { theme, setTheme } = useTheme();
  const { copiedText, copy } = useClipboard();

  const handleCopyEmail = useCallback(() => {
    copy(PROFILE.email);
  }, [copy]);

  return (
    <HashRouter>
      <Routes>
        <Route
          element={
            <Layout
              theme={theme}
              copiedText={copiedText}
              onThemeChange={setTheme}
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
    </HashRouter>
  );
};
