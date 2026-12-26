import { lazy, Suspense, useCallback } from "react";
import { HashRouter, Route, Routes } from "react-router";
import { Layout } from "./components/Layout";
import { PROFILE } from "./data/portfolio";
import { useClipboard } from "./hooks/useClipboard";
import { useTheme } from "./hooks/useTheme";
import { HomePage } from "./pages/HomePage";
import { LeadershipPage } from "./pages/LeadershipPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { WorkPage } from "./pages/WorkPage";

// Dev-only admin route: statically replaced with null in production builds so
// Vite completely tree-shakes src/admin/* out of dist/.
const AdminPage = import.meta.env.DEV
  ? lazy(() =>
      import("./admin/AdminPage").then((module) => ({
        default: module.AdminPage,
      })),
    )
  : null;

export const App = () => {
  const { theme, setTheme } = useTheme();
  const { copiedText, copy } = useClipboard();

  const handleCopyEmail = useCallback(() => {
    copy(PROFILE.email);
  }, [copy]);

  return (
    <HashRouter>
      <Routes>
        {AdminPage && (
          <Route
            path="admin"
            element={
              <Suspense
                fallback={
                  <div className="container section-pad">
                    <p className="body-muted">Loading admin editor…</p>
                  </div>
                }
              >
                <AdminPage theme={theme} onThemeChange={setTheme} />
              </Suspense>
            }
          />
        )}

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
