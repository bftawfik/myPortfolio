import {
  appendItem,
  removeAt,
  replaceAt,
  type AboutData,
  type StackGroupData,
} from "../../fp/portfolioSchema";

interface AboutEditorProps {
  readonly value: AboutData;
  readonly onChange: (next: AboutData) => void;
}

const createStackGroup = (): StackGroupData => ({
  id: `stack-${Date.now().toString(36)}`,
  title: "New Category",
  items: "Tool A, Tool B",
  titleClass: "text-blue",
});

export const AboutEditor = ({ value, onChange }: AboutEditorProps) => (
  <section className="ad-card">
    <div className="ad-card-header">
      <div>
        <h2 className="ad-card-title">About &amp; Technical Stack</h2>
        <p className="ad-card-subtitle">
          Short bio paired with your grouped capability cards.
        </p>
      </div>
      <button
        type="button"
        className="btn btn-sm btn-primary"
        onClick={() =>
          onChange({
            ...value,
            stackGroups: appendItem(value.stackGroups, createStackGroup()),
          })
        }
      >
        + Add Group
      </button>
    </div>

    <div className="ad-card-body">
      <label className="ad-field">
        <span className="ad-label">Heading</span>
        <input
          className="ad-input"
          value={value.heading}
          onChange={(e) => onChange({ ...value, heading: e.target.value })}
        />
      </label>
      <label className="ad-field">
        <span className="ad-label">Bio Paragraph</span>
        <textarea
          className="ad-textarea"
          value={value.bio}
          onChange={(e) => onChange({ ...value, bio: e.target.value })}
        />
      </label>

      <div className="ad-field-grid">
        {value.stackGroups.map((group, index) => (
          <div key={group.id} className="ad-subcard">
            <div className="ad-subcard-head">
              <strong style={{ fontSize: "13px" }}>{group.title}</strong>
              <button
                type="button"
                className="btn btn-sm ad-btn-danger"
                onClick={() =>
                  onChange({
                    ...value,
                    stackGroups: removeAt(value.stackGroups, index),
                  })
                }
              >
                ×
              </button>
            </div>
            <label className="ad-field">
              <span className="ad-label">Group Title</span>
              <input
                className="ad-input"
                value={group.title}
                onChange={(e) =>
                  onChange({
                    ...value,
                    stackGroups: replaceAt(
                      value.stackGroups,
                      index,
                      (cur) => ({ ...cur, title: e.target.value }),
                    ),
                  })
                }
              />
            </label>
            <label className="ad-field">
              <span className="ad-label">Technologies</span>
              <textarea
                className="ad-textarea"
                style={{ minHeight: "62px" }}
                value={group.items}
                onChange={(e) =>
                  onChange({
                    ...value,
                    stackGroups: replaceAt(
                      value.stackGroups,
                      index,
                      (cur) => ({ ...cur, items: e.target.value }),
                    ),
                  })
                }
              />
            </label>
          </div>
        ))}
      </div>
    </div>
  </section>
);
