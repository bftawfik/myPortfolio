import { useMemo, useRef, useState } from "react";
import {
  PORTFOLIO_SECTIONS,
  mergePortfolioSections,
  serializeExport,
  validatePartialPortfolio,
  type ImportStrategy,
  type PortfolioData,
  type PortfolioSectionKey,
} from "../../fp/portfolioSchema";

interface JsonStudioProps {
  readonly data: PortfolioData;
  readonly canUndo: boolean;
  readonly onApplyImport: (next: PortfolioData, summary: string) => void;
  readonly onUndo: () => void;
  readonly onNotify: (message: string) => void;
}

const ALL_KEYS: readonly PortfolioSectionKey[] = PORTFOLIO_SECTIONS.map(
  (s) => s.key,
);

type ValidationState =
  | { readonly kind: "idle" }
  | { readonly kind: "ok"; readonly message: string }
  | { readonly kind: "err"; readonly message: string };

export const JsonStudio = ({
  data,
  canUndo,
  onApplyImport,
  onUndo,
  onNotify,
}: JsonStudioProps) => {
  const [exportSections, setExportSections] =
    useState<readonly PortfolioSectionKey[]>(ALL_KEYS);
  const [indent, setIndent] = useState<0 | 2 | 4>(2);
  const [filename, setFilename] = useState("portfolio.json");
  const [includeMeta, setIncludeMeta] = useState(true);
  const [stripEmpty, setStripEmpty] = useState(false);

  const [importText, setImportText] = useState("");
  const [strategy, setStrategy] = useState<ImportStrategy>("replace");
  const [strictSchema, setStrictSchema] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [parsedData, setParsedData] = useState<Partial<PortfolioData> | null>(
    null,
  );
  const [detectedSections, setDetectedSections] = useState<
    readonly PortfolioSectionKey[]
  >([]);
  const [selectedImportSections, setSelectedImportSections] = useState<
    readonly PortfolioSectionKey[]
  >([]);
  const [validation, setValidation] = useState<ValidationState>({
    kind: "idle",
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const exportString = useMemo(
    () =>
      serializeExport(data, {
        sections: exportSections,
        indent,
        includeMeta,
        stripEmpty,
      }),
    [data, exportSections, indent, includeMeta, stripEmpty],
  );

  const exportSizeKb = useMemo(
    () => (new Blob([exportString]).size / 1024).toFixed(1),
    [exportString],
  );

  const toggleExportSection = (key: PortfolioSectionKey) => {
    setExportSections((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const handleDownload = () => {
    const cleanName = filename.trim() || "portfolio.json";
    const finalName = cleanName.endsWith(".json")
      ? cleanName
      : `${cleanName}.json`;
    const blob = new Blob([exportString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = finalName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    onNotify(`Downloaded ${finalName}`);
  };

  const handleCopyExport = () => {
    navigator.clipboard?.writeText(exportString).catch(() => {});
    onNotify("Copied JSON to clipboard");
  };

  const runValidation = (rawText: string) => {
    setParsedData(null);
    setDetectedSections([]);
    setSelectedImportSections([]);

    const trimmed = rawText.trim();
    if (!trimmed) {
      setValidation({ kind: "err", message: "Input is empty." });
      return;
    }

    let rawObj: unknown;
    try {
      rawObj = JSON.parse(trimmed);
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      setValidation({ kind: "err", message: `Invalid JSON syntax: ${msg}` });
      return;
    }

    const result = validatePartialPortfolio(rawObj, strictSchema);
    if (!result.ok) {
      setValidation({ kind: "err", message: result.error.join(" ") });
      return;
    }

    const { data: partial, detectedSections: detected } = result.value;
    setParsedData(partial);
    setDetectedSections(detected);
    setSelectedImportSections(detected);

    const summary = detected
      .map((key) => {
        const value = partial[key];
        return Array.isArray(value)
          ? `${key}: ${value.length} items`
          : `${key}: object`;
      })
      .join(" · ");

    setValidation({
      kind: "ok",
      message: `Valid JSON — detected ${detected.length} section(s) (${summary}).`,
    });
  };

  const loadFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? "");
      setImportText(text);
      runValidation(text);
      onNotify(`Loaded ${file.name}`);
    };
    reader.readAsText(file);
  };

  const handleFormatInput = () => {
    try {
      setImportText(JSON.stringify(JSON.parse(importText), null, 2));
      onNotify("Formatted JSON");
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      setValidation({ kind: "err", message: `Cannot format: ${msg}` });
    }
  };

  const toggleImportSection = (key: PortfolioSectionKey) => {
    setSelectedImportSections((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const handleApply = () => {
    if (!parsedData || selectedImportSections.length === 0) return;
    const merged = mergePortfolioSections(
      data,
      parsedData,
      selectedImportSections,
      strategy,
    );
    onApplyImport(
      merged,
      `Imported ${selectedImportSections.length} section(s) (${strategy})`,
    );
  };

  return (
    <div className="ad-json-grid">
      {/* EXPORT */}
      <section className="ad-card">
        <div className="ad-card-header">
          <div>
            <h2 className="ad-card-title">Export Portfolio JSON</h2>
            <p className="ad-card-subtitle">
              Choose sections, formatting, and schema options before downloading
              or copying.
            </p>
          </div>
          <span className="slot-chip">{exportSizeKb} KB</span>
        </div>

        <div className="ad-card-body">
          <div className="ad-field">
            <div className="ad-label">
              <span>Sections to include</span>
              <span style={{ display: "flex", gap: "6px" }}>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setExportSections(ALL_KEYS)}
                >
                  All
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setExportSections([])}
                >
                  None
                </button>
              </span>
            </div>

            <div className="ad-check-row">
              {PORTFOLIO_SECTIONS.map((section) => (
                <label key={section.key} className="ad-check-pill">
                  <input
                    type="checkbox"
                    checked={exportSections.includes(section.key)}
                    onChange={() => toggleExportSection(section.key)}
                  />
                  {section.label}
                </label>
              ))}
            </div>
          </div>

          <div className="ad-field-grid-3">
            <label className="ad-field">
              <span className="ad-label">Indentation</span>
              <select
                className="ad-select"
                value={indent}
                onChange={(event) =>
                  setIndent(Number(event.target.value) as 0 | 2 | 4)
                }
              >
                <option value={2}>Pretty (2 spaces)</option>
                <option value={4}>Pretty (4 spaces)</option>
                <option value={0}>Minified (compact)</option>
              </select>
            </label>

            <label className="ad-field">
              <span className="ad-label">File name</span>
              <input
                type="text"
                className="ad-input ad-mono"
                value={filename}
                onChange={(event) => setFilename(event.target.value)}
              />
            </label>

            <div className="ad-field">
              <span className="ad-label">Options</span>
              <div className="ad-check-row" style={{ paddingTop: "3px" }}>
                <label className="ad-check-pill">
                  <input
                    type="checkbox"
                    checked={includeMeta}
                    onChange={(event) => setIncludeMeta(event.target.checked)}
                  />
                  _meta
                </label>
                <label className="ad-check-pill">
                  <input
                    type="checkbox"
                    checked={stripEmpty}
                    onChange={(event) => setStripEmpty(event.target.checked)}
                  />
                  Omit empty
                </label>
              </div>
            </div>
          </div>

          <pre className="ad-code-preview">{exportString}</pre>

          <div className="actions-row" style={{ paddingTop: 0 }}>
            <button
              id="admin-download-json"
              type="button"
              className="btn btn-primary"
              onClick={handleDownload}
            >
              Download .json ↓
            </button>
            <button
              id="admin-copy-json"
              type="button"
              className="btn btn-secondary"
              onClick={handleCopyExport}
            >
              Copy JSON
            </button>
          </div>
        </div>
      </section>

      {/* IMPORT */}
      <section className="ad-card">
        <div className="ad-card-header">
          <div>
            <h2 className="ad-card-title">Import Portfolio JSON</h2>
            <p className="ad-card-subtitle">
              Upload or paste JSON, validate changes, then replace or merge by
              ID.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={() => {
              setImportText(exportString);
              runValidation(exportString);
            }}
          >
            Load Current Data
          </button>
        </div>

        <div className="ad-card-body">
          <div
            className={`ad-dropzone${isDragging ? " dragover" : ""}`}
            role="button"
            tabIndex={0}
            aria-label="Drop JSON file here or click to browse"
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragEnter={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={(event) => {
              event.preventDefault();
              setIsDragging(false);
            }}
            onDrop={(event) => {
              event.preventDefault();
              setIsDragging(false);
              loadFile(event.dataTransfer.files[0]);
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              style={{ display: "none" }}
              onChange={(event) => loadFile(event.target.files?.[0])}
            />
            <p style={{ margin: 0, fontWeight: 600 }}>
              Drop a <span className="ad-mono">.json</span> file here, or click
              to browse
            </p>
            <p
              style={{
                margin: "4px 0 0",
                fontSize: "12px",
                color: "var(--pf-muted)",
              }}
            >
              Supports full exports or partial sections (e.g., just projects or
              quotes)
            </p>
          </div>

          <label className="ad-field">
            <span className="ad-label">
              <span>Or paste JSON directly</span>
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={handleFormatInput}
              >
                Format
              </button>
            </span>
            <textarea
              id="admin-import-textarea"
              className="ad-textarea ad-mono"
              style={{ minHeight: "170px" }}
              placeholder='{"profile": { ... }, "featuredProjects": [ ... ]}'
              value={importText}
              onChange={(event) => setImportText(event.target.value)}
            />
          </label>

          <div className="ad-field-grid">
            <label className="ad-field">
              <span className="ad-label">Import strategy</span>
              <select
                className="ad-select"
                value={strategy}
                onChange={(event) =>
                  setStrategy(event.target.value as ImportStrategy)
                }
              >
                <option value="replace">Replace selected sections</option>
                <option value="merge">
                  Merge (update matching IDs, append new)
                </option>
              </select>
            </label>

            <div className="ad-field">
              <span className="ad-label">Validation</span>
              <div className="ad-check-row" style={{ paddingTop: "3px" }}>
                <label className="ad-check-pill">
                  <input
                    type="checkbox"
                    checked={strictSchema}
                    onChange={(event) => setStrictSchema(event.target.checked)}
                  />
                  Strict schema check
                </label>
              </div>
            </div>
          </div>

          {detectedSections.length > 0 && (
            <div className="ad-field">
              <span className="ad-label">Detected sections to apply</span>
              <div className="ad-check-row">
                {detectedSections.map((key) => {
                  const meta = PORTFOLIO_SECTIONS.find((s) => s.key === key);
                  const val = parsedData?.[key];
                  const count = Array.isArray(val) ? ` (${val.length})` : "";
                  return (
                    <label key={key} className="ad-check-pill">
                      <input
                        type="checkbox"
                        checked={selectedImportSections.includes(key)}
                        onChange={() => toggleImportSection(key)}
                      />
                      {(meta?.label ?? key) + count}
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {validation.kind !== "idle" && (
            <div className={`ad-validation ${validation.kind}`}>
              {validation.message}
            </div>
          )}

          <div className="actions-row" style={{ paddingTop: 0 }}>
            <button
              id="admin-validate-json"
              type="button"
              className="btn btn-secondary"
              onClick={() => runValidation(importText)}
            >
              Validate JSON
            </button>
            <button
              id="admin-apply-import"
              type="button"
              className="btn btn-primary"
              disabled={!parsedData || selectedImportSections.length === 0}
              onClick={handleApply}
            >
              Apply Import
            </button>
            <button
              id="admin-undo-import"
              type="button"
              className="btn btn-secondary"
              disabled={!canUndo}
              onClick={onUndo}
            >
              Undo
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
