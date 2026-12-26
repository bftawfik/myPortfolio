import {
  appendItem,
  removeAt,
  replaceAt,
  type LeadershipData,
  type PracticeData,
} from "../../fp/portfolioSchema";

interface LeadershipEditorProps {
  readonly value: LeadershipData;
  readonly onChange: (next: LeadershipData) => void;
}

const createPractice = (barColor: string): PracticeData => ({
  id: `practice-${Date.now().toString(36)}`,
  title: "New Practice",
  description: "[Describe practice]",
  barColor,
});

export const LeadershipEditor = ({
  value,
  onChange,
}: LeadershipEditorProps) => (
  <section className="ad-card">
    <div className="ad-card-header">
      <div>
        <h2 className="ad-card-title">People Management &amp; DevOps SPOC</h2>
        <p className="ad-card-subtitle">
          Controls both leadership sections and editable SPOC metrics on the
          Leadership page.
        </p>
      </div>
    </div>

    <div className="ad-card-body">
      <div className="ad-subcard">
        <div className="ad-subcard-head">
          <strong className="text-sky" style={{ fontSize: "14px" }}>
            People Management Practices
          </strong>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={() =>
              onChange({
                ...value,
                peoplePractices: appendItem(
                  value.peoplePractices,
                  createPractice("#0284c7"),
                ),
              })
            }
          >
            + Add Card
          </button>
        </div>

        <label className="ad-field">
          <span className="ad-label">Intro Copy</span>
          <textarea
            className="ad-textarea"
            value={value.peopleIntro}
            onChange={(e) =>
              onChange({ ...value, peopleIntro: e.target.value })
            }
          />
        </label>

        <div className="ad-field-grid">
          {value.peoplePractices.map((item, index) => (
            <div
              key={item.id}
              className="ad-card"
              style={{
                padding: "12px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    width: "22px",
                    height: "4px",
                    borderRadius: "99px",
                    backgroundColor: item.barColor,
                  }}
                />
                <button
                  type="button"
                  className="btn btn-sm ad-btn-danger"
                  onClick={() =>
                    onChange({
                      ...value,
                      peoplePractices: removeAt(value.peoplePractices, index),
                    })
                  }
                >
                  ×
                </button>
              </div>
              <input
                className="ad-input"
                value={item.title}
                onChange={(e) =>
                  onChange({
                    ...value,
                    peoplePractices: replaceAt(
                      value.peoplePractices,
                      index,
                      (cur) => ({ ...cur, title: e.target.value }),
                    ),
                  })
                }
              />
              <textarea
                className="ad-textarea"
                style={{ minHeight: "68px" }}
                value={item.description}
                onChange={(e) =>
                  onChange({
                    ...value,
                    peoplePractices: replaceAt(
                      value.peoplePractices,
                      index,
                      (cur) => ({ ...cur, description: e.target.value }),
                    ),
                  })
                }
              />
            </div>
          ))}
        </div>
      </div>

      <div className="ad-subcard">
        <div className="ad-subcard-head">
          <strong className="text-amber" style={{ fontSize: "14px" }}>
            DevOps SPOC Ownership
          </strong>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={() =>
              onChange({
                ...value,
                devopsPractices: appendItem(
                  value.devopsPractices,
                  createPractice("#f7a432"),
                ),
              })
            }
          >
            + Add Card
          </button>
        </div>

        <div className="ad-field-grid-3">
          <label className="ad-field">
            <span className="ad-label">Release Cadence</span>
            <input
              className="ad-input ad-mono"
              value={value.devopsReleaseCadence}
              onChange={(e) =>
                onChange({ ...value, devopsReleaseCadence: e.target.value })
              }
            />
          </label>
          <label className="ad-field">
            <span className="ad-label">Pipelines Standardized</span>
            <input
              className="ad-input ad-mono"
              value={value.devopsPipelines}
              onChange={(e) =>
                onChange({ ...value, devopsPipelines: e.target.value })
              }
            />
          </label>
          <label className="ad-field">
            <span className="ad-label">Key Win</span>
            <input
              className="ad-input ad-mono"
              value={value.devopsKeyWin}
              onChange={(e) =>
                onChange({ ...value, devopsKeyWin: e.target.value })
              }
            />
          </label>
        </div>

        <div className="ad-field-grid">
          {value.devopsPractices.map((item, index) => (
            <div
              key={item.id}
              className="ad-card"
              style={{
                padding: "12px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    width: "22px",
                    height: "4px",
                    borderRadius: "99px",
                    backgroundColor: item.barColor,
                  }}
                />
                <button
                  type="button"
                  className="btn btn-sm ad-btn-danger"
                  onClick={() =>
                    onChange({
                      ...value,
                      devopsPractices: removeAt(value.devopsPractices, index),
                    })
                  }
                >
                  ×
                </button>
              </div>
              <input
                className="ad-input"
                value={item.title}
                onChange={(e) =>
                  onChange({
                    ...value,
                    devopsPractices: replaceAt(
                      value.devopsPractices,
                      index,
                      (cur) => ({ ...cur, title: e.target.value }),
                    ),
                  })
                }
              />
              <textarea
                className="ad-textarea"
                style={{ minHeight: "68px" }}
                value={item.description}
                onChange={(e) =>
                  onChange({
                    ...value,
                    devopsPractices: replaceAt(
                      value.devopsPractices,
                      index,
                      (cur) => ({ ...cur, description: e.target.value }),
                    ),
                  })
                }
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);
