import type { ProfileData } from "../../fp/portfolioSchema";

interface HeaderFooterEditorProps {
  readonly value: ProfileData;
  readonly onChange: (next: ProfileData) => void;
}

const FIXED_NAV_LABELS: readonly string[] = [
  "Home",
  "Work",
  "Leadership",
  "Contact",
];

const PALETTE_DOTS: readonly string[] = [
  "#1d5f9e",
  "#4893cc",
  "#0284c7",
  "#d41c22",
  "#e5921c",
];

export const HeaderFooterEditor = ({
  value,
  onChange,
}: HeaderFooterEditorProps) => {
  const update = <K extends keyof ProfileData>(key: K, next: ProfileData[K]) =>
    onChange({ ...value, [key]: next });

  return (
    <section className="ad-card">
      <div className="ad-card-header">
        <div>
          <h2 className="ad-card-title">Header &amp; Footer</h2>
          <p className="ad-card-subtitle">
            Controls the shared site chrome shown at the top and bottom of every
            public portfolio page. Stored inside{" "}
            <span className="ad-mono">profile</span> in{" "}
            <span className="ad-mono">portfolio.json</span> for full backwards
            compatibility.
          </p>
        </div>
      </div>

      <div className="ad-card-body">
        <div className="ad-subcard">
          <div className="ad-subcard-head">
            <strong style={{ fontSize: "13px" }}>Header</strong>
            <span className="ad-muted" style={{ fontSize: "12px" }}>
              Top navbar across all public pages
            </span>
          </div>

          <div className="ad-field-grid">
            <label className="ad-field">
              <span className="ad-label">Brand Wordmark</span>
              <input
                className="ad-input"
                value={value.brand}
                onChange={(e) => update("brand", e.target.value)}
              />
            </label>
            <label className="ad-field">
              <span className="ad-label">Logo Path</span>
              <input
                className="ad-input ad-mono"
                value={value.logoPath}
                onChange={(e) => update("logoPath", e.target.value)}
              />
            </label>
          </div>

          <div className="ad-chrome-meta">
            <span className="ad-label">Navigation links (fixed in code)</span>
            <div className="ad-chrome-pills">
              {FIXED_NAV_LABELS.map((label) => (
                <span key={label} className="ad-chrome-pill">
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div className="ad-chrome-preview" aria-label="Header logo preview">
            <img
              src={value.logoPath}
              alt={`${value.brand} logo preview`}
              style={{ height: "28px", borderRadius: "4px" }}
            />
            <span className="ad-muted" style={{ fontSize: "12px" }}>
              {value.brand}
            </span>
          </div>
        </div>

        <div className="ad-subcard">
          <div className="ad-subcard-head">
            <strong style={{ fontSize: "13px" }}>Footer</strong>
            <span className="ad-muted" style={{ fontSize: "12px" }}>
              Bottom bar across all public pages
            </span>
          </div>

          <div className="ad-field-grid">
            <label className="ad-field">
              <span className="ad-label">Site Label</span>
              <input
                className="ad-input ad-mono"
                value={value.siteLabel}
                onChange={(e) => update("siteLabel", e.target.value)}
              />
            </label>
            <label className="ad-field">
              <span className="ad-label">Copyright Year</span>
              <input
                type="number"
                className="ad-input ad-mono"
                value={value.copyrightYear}
                onChange={(e) =>
                  update("copyrightYear", Number(e.target.value) || 2026)
                }
              />
            </label>
          </div>

          <div className="ad-chrome-meta">
            <span className="ad-label">
              Brand palette dots (fixed in code)
            </span>
            <div className="ad-chrome-pills">
              {PALETTE_DOTS.map((hex) => (
                <span key={hex} className="ad-chrome-pill">
                  <span
                    className="ad-chrome-dot"
                    style={{ backgroundColor: hex }}
                    aria-hidden="true"
                  />
                  <span className="ad-mono">{hex}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="ad-chrome-preview ad-chrome-preview-split">
            <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "12px" }}>
              <img
                src={value.logoPath}
                alt={value.brand}
                style={{ height: "20px", borderRadius: "3px" }}
              />
              <span>
                &copy; {value.copyrightYear} {value.fullName}
              </span>
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "12px" }} className="ad-muted">
              {PALETTE_DOTS.map((hex) => (
                <span
                  key={hex}
                  className="ad-chrome-dot"
                  style={{ backgroundColor: hex }}
                  aria-hidden="true"
                />
              ))}
              <span>{value.siteLabel}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
