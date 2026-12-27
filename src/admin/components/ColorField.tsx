interface ColorFieldProps {
  readonly label: string;
  readonly value: string;
  readonly onChange: (next: string) => void;
}

export const ColorField = ({ label, value, onChange }: ColorFieldProps) => (
  <div className="ad-field">
    <span className="ad-label">{label}</span>
    <div className="ad-color-row">
      <input
        type="color"
        className="ad-color-swatch"
        aria-label={`${label} color picker`}
        value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : "#4893cc"}
        onChange={(event) => onChange(event.target.value)}
      />
      <input
        type="text"
        className="ad-input ad-mono"
        aria-label={`${label} hex value`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  </div>
);
