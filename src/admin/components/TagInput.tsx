import { useState } from "react";
import { appendItem, removeAt } from "../../fp/portfolioSchema";

interface TagInputProps {
  readonly label: string;
  readonly tags: readonly string[];
  readonly onChange: (next: readonly string[]) => void;
}

export const TagInput = ({ label, tags, onChange }: TagInputProps) => {
  const [draft, setDraft] = useState("");

  const commitDraft = () => {
    const cleaned = draft.replace(/,/g, "").trim();
    if (!cleaned) return;
    onChange(appendItem(tags, cleaned));
    setDraft("");
  };

  return (
    <div className="ad-field">
      <span className="ad-label">{label}</span>
      <div className="ad-tags-box">
        {tags.map((tag, index) => (
          <span key={`${tag}-${index}`} className="ad-tag-item">
            {tag}
            <button
              type="button"
              className="ad-tag-rm"
              aria-label={`Remove ${tag}`}
              onClick={() => onChange(removeAt(tags, index))}
            >
              ×
            </button>
          </span>
        ))}
        <input
          type="text"
          className="ad-tag-input"
          placeholder="Add tag (Enter)…"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === ",") {
              event.preventDefault();
              commitDraft();
            }
          }}
          onBlur={commitDraft}
        />
      </div>
    </div>
  );
};
