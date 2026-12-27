import { PROFILE } from "../data/portfolio";

const PALETTE_DOTS: readonly string[] = [
  "#1d5f9e",
  "#4893cc",
  "#0284c7",
  "#d41c22",
  "#e5921c",
];

export const Footer = () => (
  <footer className="site-footer">
    <div className="container footer-inner">
      <div className="footer-brand">
        <img
          src={PROFILE.logoPath}
          alt={PROFILE.brand}
          className="footer-logo"
        />
        <span>
          &copy; {PROFILE.copyrightYear} {PROFILE.fullName}
        </span>
      </div>

      <div className="palette-dots" aria-label="Brand color palette">
        {PALETTE_DOTS.map((hex) => (
          <span
            key={hex}
            className="dot"
            style={{ backgroundColor: hex }}
            aria-hidden="true"
          />
        ))}
        <span style={{ marginLeft: "0.25rem" }}>{PROFILE.siteLabel}</span>
      </div>
    </div>
  </footer>
);
