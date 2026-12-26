import { Link, NavLink } from "react-router";
import { PROFILE } from "../data/portfolio";
import { joinClasses } from "../fp/composition";
import type { ThemeMode } from "../fp/portfolioDomain";
import { ThemeSwitch } from "./ThemeSwitch";

const ADMIN_ENABLED =
  import.meta.env.DEV || import.meta.env.VITE_ENABLE_ADMIN === "true";

interface HeaderProps {
  readonly theme: ThemeMode;
  readonly onThemeChange: (theme: ThemeMode) => void;
  readonly onContactClick: () => void;
}

const navLinkClass = ({ isActive }: { isActive: boolean }): string =>
  joinClasses("nav-link", isActive && "active");

export const Header = ({
  theme,
  onThemeChange,
  onContactClick,
}: HeaderProps) => (
  <>
    <div className="brand-bar" aria-hidden="true" />
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="logo-link" aria-label={`${PROFILE.brand} Home`}>
          <img
            src={PROFILE.logoPath}
            alt={`${PROFILE.brand} logo`}
            className="logo-img"
          />
        </Link>

        <nav className="nav" aria-label="Primary">
          <NavLink id="nav-home" to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink id="nav-work" to="/work" className={navLinkClass}>
            Work
          </NavLink>
          <NavLink id="nav-leadership" to="/leadership" className={navLinkClass}>
            Leadership
          </NavLink>
          {ADMIN_ENABLED && (
            <NavLink
              id="nav-admin"
              to="/admin"
              className={({ isActive }) =>
                joinClasses("nav-link", "text-amber", isActive && "active")
              }
            >
              Admin
            </NavLink>
          )}

          <ThemeSwitch theme={theme} onChange={onThemeChange} />

          <button
            id="nav-contact-btn"
            type="button"
            className="btn btn-sm btn-secondary header-contact"
            onClick={onContactClick}
          >
            Contact
          </button>
        </nav>
      </div>
    </header>
  </>
);
