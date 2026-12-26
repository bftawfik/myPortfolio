import type { CSSProperties } from "react";
import { CONTACT_LINKS, PROFILE } from "../data/portfolio";

interface ContactBandProps {
  readonly onCopyEmail: () => void;
}

export const ContactBand = ({ onCopyEmail }: ContactBandProps) => (
  <section id="contact" className="contact-section">
    <div className="container section-pad">
      <div className="split-12 split-12-even">
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <p className="eyebrow text-blue">Contact</p>
          <h2 className="section-title">
            Let&rsquo;s talk engineering, teams &amp; delivery
            <span className="text-sky">.</span>
          </h2>
          <p className="body-muted" style={{ maxWidth: "28rem" }}>
            {PROFILE.location}. Open to engineering leadership conversations,
            architecture reviews, and advisory work.
          </p>
          <div className="actions-row">
            <a id="contact-email-link" href={PROFILE.emailHref} className="btn btn-primary">
              Email me
            </a>
            <button
              id="contact-copy-email"
              type="button"
              className="btn btn-secondary"
              onClick={onCopyEmail}
            >
              {PROFILE.email}
            </button>
            <a
              id="contact-resume-link"
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber"
              style={{
                fontSize: "0.75rem",
                fontWeight: 600,
                textDecoration: "underline",
                textUnderlineOffset: "4px",
              }}
            >
              Resume PDF (update rec.) ↗
            </a>
          </div>
        </div>

        <div className="contact-links-grid">
          {CONTACT_LINKS.map((item) => (
            <a
              key={item.id}
              id={`contact-link-${item.id}`}
              href={item.href}
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noopener noreferrer" : undefined}
              className="contact-link"
              style={{ "--link-accent": item.accentVar } as CSSProperties}
            >
              <span>{item.label}</span>
              <span
                style={{
                  color: "var(--pf-muted)",
                  fontSize: item.secondaryText ? "0.75rem" : undefined,
                }}
              >
                {item.secondaryText ?? "↗"}
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  </section>
);
