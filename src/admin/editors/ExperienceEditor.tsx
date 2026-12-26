import {
  appendItem,
  moveItem,
  removeAt,
  replaceAt,
  type ExperienceRoleData,
} from "../../fp/portfolioSchema";

interface ExperienceEditorProps {
  readonly items: readonly ExperienceRoleData[];
  readonly onChange: (next: readonly ExperienceRoleData[]) => void;
}

const createRole = (): ExperienceRoleData => ({
  id: `role-${Date.now().toString(36)}`,
  role: "New Role Title",
  period: "[Year – Year]",
  context: "[Company] · Cairo, Egypt",
  dotColor: "#38bdf8",
  bullets: ["[Key impact or scope]"],
});

export const ExperienceEditor = ({
  items,
  onChange,
}: ExperienceEditorProps) => {
  const patch = (index: number, partial: Partial<ExperienceRoleData>) =>
    onChange(replaceAt(items, index, (item) => ({ ...item, ...partial })));

  return (
    <section className="ad-card">
      <div className="ad-card-header">
        <div>
          <h2 className="ad-card-title">Experience Timeline</h2>
          <p className="ad-card-subtitle">
            Reverse-chronological roles with editable bullet lists and company
            placeholders.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-primary"
          onClick={() => onChange([createRole(), ...items])}
        >
          + Add Role
        </button>
      </div>

      <div className="ad-card-body">
        {items.map((role, index) => (
          <div key={role.id} className="ad-subcard">
            <div className="ad-subcard-head">
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span
                  style={{
                    width: "10px",
                    height: "10px",
                    borderRadius: "50%",
                    backgroundColor: role.dotColor,
                  }}
                />
                <strong style={{ fontSize: "13.5px" }}>{role.role}</strong>
              </div>
              <div style={{ display: "flex", gap: "6px" }}>
                <button
                  type="button"
                  className="btn btn-secondary ad-btn-icon"
                  disabled={index === 0}
                  onClick={() => onChange(moveItem(items, index, -1))}
                  aria-label="Move role up"
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="btn btn-secondary ad-btn-icon"
                  disabled={index === items.length - 1}
                  onClick={() => onChange(moveItem(items, index, 1))}
                  aria-label="Move role down"
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="btn btn-sm ad-btn-danger"
                  onClick={() => onChange(removeAt(items, index))}
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="ad-field-grid-3">
              <label className="ad-field">
                <span className="ad-label">Role Title</span>
                <input
                  className="ad-input"
                  value={role.role}
                  onChange={(e) => patch(index, { role: e.target.value })}
                />
              </label>
              <label className="ad-field">
                <span className="ad-label">Period</span>
                <input
                  className="ad-input ad-mono"
                  value={role.period}
                  onChange={(e) => patch(index, { period: e.target.value })}
                />
              </label>
              <label className="ad-field">
                <span className="ad-label">Company / Context</span>
                <input
                  className="ad-input"
                  value={role.context}
                  onChange={(e) => patch(index, { context: e.target.value })}
                />
              </label>
            </div>

            <div className="ad-field">
              <div className="ad-label">
                <span>Achievement Bullets</span>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() =>
                    patch(index, {
                      bullets: appendItem(
                        role.bullets,
                        "[New achievement bullet]",
                      ),
                    })
                  }
                >
                  + Bullet
                </button>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                }}
              >
                {role.bullets.map((bullet, bulletIdx) => (
                  <div key={`${role.id}-b-${bulletIdx}`} className="ad-bullet-row">
                    <input
                      className="ad-input"
                      value={bullet}
                      onChange={(e) =>
                        patch(index, {
                          bullets: replaceAt(
                            role.bullets,
                            bulletIdx,
                            () => e.target.value,
                          ),
                        })
                      }
                    />
                    <button
                      type="button"
                      className="btn ad-btn-danger ad-btn-icon"
                      aria-label="Remove bullet"
                      onClick={() =>
                        patch(index, {
                          bullets: removeAt(role.bullets, bulletIdx),
                        })
                      }
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
