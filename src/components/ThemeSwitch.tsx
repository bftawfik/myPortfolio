import type { ThemeMode } from "../fp/portfolioDomain";

interface ThemeSwitchProps {
  readonly theme: ThemeMode;
  readonly onChange: (theme: ThemeMode) => void;
}

export const ThemeSwitch = ({ theme, onChange }: ThemeSwitchProps) => (
  <div className="theme-switch" role="group" aria-label="Color theme">
    <button
      id="theme-btn-dark"
      type="button"
      className="theme-opt"
      aria-pressed={theme === "dark"}
      aria-label="Dark theme"
      title="Dark theme"
      onClick={() => onChange("dark")}
    >
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
      <span className="theme-label">Dark</span>
    </button>

    <button
      id="theme-btn-light"
      type="button"
      className="theme-opt"
      aria-pressed={theme === "light"}
      aria-label="Light theme"
      title="Light theme"
      onClick={() => onChange("light")}
    >
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
      <span className="theme-label">Light</span>
    </button>
  </div>
);
