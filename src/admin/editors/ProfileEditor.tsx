import type { ProfileData } from "../../fp/portfolioSchema";

interface ProfileEditorProps {
  readonly value: ProfileData;
  readonly onChange: (next: ProfileData) => void;
}

export const ProfileEditor = ({ value, onChange }: ProfileEditorProps) => {
  const update = <K extends keyof ProfileData>(key: K, next: ProfileData[K]) =>
    onChange({ ...value, [key]: next });

  return (
    <section className="ad-card">
      <div className="ad-card-header">
        <div>
          <h2 className="ad-card-title">Profile, Hero &amp; Impact Metrics</h2>
          <p className="ad-card-subtitle">
            Controls your navbar logo, Home hero copy, impact strip, and footer
            metadata.
          </p>
        </div>
      </div>

      <div className="ad-card-body">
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
            <span className="ad-label">Full Name</span>
            <input
              className="ad-input"
              value={value.fullName}
              onChange={(e) => update("fullName", e.target.value)}
            />
          </label>
          <label className="ad-field full">
            <span className="ad-label">Role Line (Eyebrow)</span>
            <input
              className="ad-input"
              value={value.roleLine}
              onChange={(e) => update("roleLine", e.target.value)}
            />
          </label>
          <label className="ad-field full">
            <span className="ad-label">Hero Headline</span>
            <input
              className="ad-input"
              value={value.heroHeadline}
              onChange={(e) => update("heroHeadline", e.target.value)}
            />
          </label>
          <label className="ad-field full">
            <span className="ad-label">Hero Summary</span>
            <textarea
              className="ad-textarea"
              value={value.heroSummary}
              onChange={(e) => update("heroSummary", e.target.value)}
            />
          </label>
          <label className="ad-field">
            <span className="ad-label">Location</span>
            <input
              className="ad-input"
              value={value.location}
              onChange={(e) => update("location", e.target.value)}
            />
          </label>
          <label className="ad-field">
            <span className="ad-label">Programming Since</span>
            <input
              className="ad-input"
              value={value.codingSince}
              onChange={(e) => update("codingSince", e.target.value)}
            />
          </label>
          <label className="ad-field">
            <span className="ad-label">Email</span>
            <input
              className="ad-input"
              value={value.email}
              onChange={(e) => update("email", e.target.value)}
            />
          </label>
          <label className="ad-field">
            <span className="ad-label">Phone</span>
            <input
              className="ad-input"
              value={value.phone}
              onChange={(e) => update("phone", e.target.value)}
            />
          </label>
          <label className="ad-field">
            <span className="ad-label">Resume PDF URL</span>
            <input
              className="ad-input ad-mono"
              value={value.resumeUrl}
              onChange={(e) => update("resumeUrl", e.target.value)}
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

        <div className="ad-subcard">
          <strong style={{ fontSize: "13px" }}>
            Impact Strip Slots (Home Hero)
          </strong>
          <div className="ad-field-grid">
            <label className="ad-field">
              <span className="ad-label">Team Metric</span>
              <input
                className="ad-input ad-mono"
                value={value.impactTeamMetric}
                onChange={(e) => update("impactTeamMetric", e.target.value)}
              />
            </label>
            <label className="ad-field">
              <span className="ad-label">Team Label</span>
              <input
                className="ad-input"
                value={value.impactTeamLabel}
                onChange={(e) => update("impactTeamLabel", e.target.value)}
              />
            </label>
            <label className="ad-field">
              <span className="ad-label">Systems Metric</span>
              <input
                className="ad-input ad-mono"
                value={value.impactSystemsMetric}
                onChange={(e) => update("impactSystemsMetric", e.target.value)}
              />
            </label>
            <label className="ad-field">
              <span className="ad-label">Systems Label</span>
              <input
                className="ad-input"
                value={value.impactSystemsLabel}
                onChange={(e) => update("impactSystemsLabel", e.target.value)}
              />
            </label>
          </div>
        </div>
      </div>
    </section>
  );
};
