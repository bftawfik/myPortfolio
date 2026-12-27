import { lazy, Suspense } from "react";
import { HashRouter, Navigate, Route, Routes } from "react-router";
import { useTheme } from "./hooks/useTheme";

// Admin is included only during local dev OR explicit `build:admin` builds
// (`VITE_ENABLE_ADMIN=true`). Standard public `npm run build` statically
// replaces this with null and tree-shakes src/admin/* completely out of dist/.
const ADMIN_ENABLED =
  import.meta.env.DEV || import.meta.env.VITE_ENABLE_ADMIN === "true";

// Online admin builds (.pages.dev) serve Admin exclusively and tree-shake all
// public portfolio pages (Home, Work, Leadership, Layout, NotFound) out of dist/.
const ONLINE_ADMIN_ONLY =
  !import.meta.env.DEV && import.meta.env.VITE_ENABLE_ADMIN === "true";

const AdminPage = ADMIN_ENABLED
  ? lazy(() =>
      import("./admin/AdminPage").then((module) => ({
        default: module.AdminPage,
      })),
    )
  : null;

const PublicRoutes = ONLINE_ADMIN_ONLY
  ? null
  : lazy(() =>
      import("./PublicRoutes").then((module) => ({
        default: module.PublicRoutes,
      })),
    );

export const App = () => {
  const { theme, setTheme } = useTheme();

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

  const adminElement = AdminPage ? (
    <Suspense
      fallback={
        <div className="container section-pad">
          <p className="body-muted">Loading admin editor…</p>
        </div>
      }
    >
      <AdminPage theme={theme} onThemeChange={setTheme} />
    </Suspense>
  ) : null;

  return (
    <HashRouter>
      {PublicRoutes && (
        <Suspense
          fallback={
            <div className="container section-pad">
              <p className="body-muted">Loading portfolio…</p>
            </div>
          }
        >
          <PublicRoutes
            theme={theme}
            onThemeChange={setTheme}
            adminElement={adminElement}
          />
        </Suspense>
      )}
    </HashRouter>
  );
};
