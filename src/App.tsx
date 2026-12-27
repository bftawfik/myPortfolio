import { lazy, Suspense, useCallback } from "react";
import { HashRouter, Navigate, Route, Routes } from "react-router";
import { Layout } from "./components/Layout";
import { PROFILE } from "./data/portfolio";
import { useClipboard } from "./hooks/useClipboard";
import { useTheme } from "./hooks/useTheme";
import { HomePage } from "./pages/HomePage";
import { LeadershipPage } from "./pages/LeadershipPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { WorkPage } from "./pages/WorkPage";

// Admin is included only during local dev OR explicit `build:admin` builds
// (`VITE_ENABLE_ADMIN=true`). Standard public `npm run build` statically
// replaces this with null and tree-shakes src/admin/* completely out of dist/.
const ADMIN_ENABLED =
  import.meta.env.DEV || import.meta.env.VITE_ENABLE_ADMIN === "true";

// Online admin builds (.pages.dev) serve Admin exclusively and redirect "/" to
// "/admin". Public portfolio pages live on GitHub Pages (.github.io).
const ONLINE_ADMIN_ONLY =
  !import.meta.env.DEV && import.meta.env.VITE_ENABLE_ADMIN === "true";

const AdminPage = ADMIN_ENABLED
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

  if (ONLINE_ADMIN_ONLY && AdminPage) {
    return (
      <HashRouter>
        <Routes>
          <Route
            path="/admin"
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
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </HashRouter>
    );
  }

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
